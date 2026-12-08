import base64
import html
import importlib
import re
from html.parser import HTMLParser
from typing import Any, Dict, List, Optional


_EMAIL_DOMAIN_RE = re.compile(r"[\w.%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})")
_PLAIN_URL_RE = re.compile(r"https?://[^\s<>\"')]+", re.IGNORECASE)
_HTML_TAG_RE = re.compile(r"<[^>]+>")
_WHITESPACE_RE = re.compile(r"\s+")
_AUTH_RESULT_RE = re.compile(r"\b(spf|dkim|dmarc)=([a-z0-9_-]+)", re.IGNORECASE)
_MAX_BODY_CHARS = 8000
_MAX_LINKS = 50


class _AnchorLinkParser(HTMLParser):
    """Extracts <a href='...'>visible text</a> pairs cleanly without external dependencies."""

    def __init__(self) -> None:
        super().__init__()
        self.links: List[Dict[str, str]] = []
        self._current_href: Optional[str] = None
        self._text_parts: List[str] = []

    def handle_starttag(self, tag: str, attrs: List[tuple]) -> None:
        if tag.lower() == "a":
            attr_dict = {k.lower(): (v or "") for k, v in attrs}
            href = attr_dict.get("href", "").strip()
            if href:
                self._current_href = href
                self._text_parts = []

    def handle_data(self, data: str) -> None:
        if self._current_href is not None and data:
            self._text_parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "a" and self._current_href is not None:
            visible_text = _WHITESPACE_RE.sub(" ", "".join(self._text_parts)).strip()
            self.links.append({"href": self._current_href, "text": visible_text})
            self._current_href = None
            self._text_parts = []


class GmailIngestionEngine:
    @staticmethod
    def _extract_domain_from_sender(from_header: str) -> str:
        """Parses raw From/Reply-To/Return-Path headers to extract normalized domain names."""
        if not from_header:
            return ""
        email_match = _EMAIL_DOMAIN_RE.search(from_header)
        return email_match.group(1).lower().strip(".") if email_match else ""

    @staticmethod
    def _extract_display_name(from_header: str) -> str:
        if not from_header:
            return ""
        if "<" in from_header:
            return from_header.split("<", 1)[0].strip().strip("\"'")
        return ""

    @staticmethod
    def _decode_base64url(data: str) -> str:
        if not data:
            return ""
        padded = data + "=" * (-len(data) % 4)
        try:
            return base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8", errors="replace")
        except Exception:
            return ""

    @classmethod
    def _extract_body_links_and_attachments(cls, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Recursively extracts text body, HTML/plain links, and attachment metadata from MIME payload."""
        if not payload:
            return {"body_text": "", "links": [], "attachments": []}

        plain_chunks: List[str] = []
        html_chunks: List[str] = []
        links: List[Dict[str, str]] = []
        seen_links = set()
        attachments: List[Dict[str, str]] = []

        def add_link(href: str, text: str = "") -> None:
            if len(links) >= _MAX_LINKS:
                return
            key = (href, text)
            if key not in seen_links:
                seen_links.add(key)
                links.append({"href": href, "text": text})

        def walk(part: Dict[str, Any]) -> None:
            mime_type = (part.get("mimeType") or "").lower()
            filename = (part.get("filename") or "").strip()
            body = part.get("body") or {}
            body_data = body.get("data")

            if filename:
                attachments.append({"filename": filename, "mime_type": mime_type or "application/octet-stream"})

            if body_data and not filename:
                decoded = cls._decode_base64url(body_data)
                if decoded:
                    if mime_type == "text/plain":
                        plain_chunks.append(decoded)
                        for url in _PLAIN_URL_RE.findall(decoded):
                            add_link(url, "")
                    elif mime_type == "text/html":
                        parser = _AnchorLinkParser()
                        try:
                            parser.feed(decoded)
                            parser.close()
                        except Exception:
                            pass
                        for item in parser.links:
                            add_link(item["href"], item["text"])
                        text = html.unescape(_HTML_TAG_RE.sub(" ", decoded))
                        html_chunks.append(_WHITESPACE_RE.sub(" ", text).strip())

            for child in part.get("parts") or []:
                walk(child)

        walk(payload)
        combined = "\n".join(plain_chunks).strip() or "\n".join(html_chunks).strip()
        return {
            "body_text": combined[:_MAX_BODY_CHARS],
            "links": links,
            "attachments": attachments,
        }

    @staticmethod
    def _parse_auth_results(auth_header: str) -> Dict[str, str]:
        results: Dict[str, str] = {}
        if not auth_header:
            return results
        for mechanism, verdict in _AUTH_RESULT_RE.findall(auth_header):
            key = mechanism.lower()
            if key not in results:
                results[key] = verdict.lower()
        return results

    @staticmethod
    def _build_gmail_service(access_token: str) -> Any:
        credentials_module = importlib.import_module("google.oauth2.credentials")
        discovery_module = importlib.import_module("googleapiclient.discovery")
        credentials = credentials_module.Credentials(token=access_token)
        return discovery_module.build("gmail", "v1", credentials=credentials, cache_discovery=False)

    def list_recent_messages(self, access_token: str, max_results: int = 10) -> Dict[str, Any]:
        """Lists recent INBOX message summaries (id, sender, subject, snippet, date) for 1-click selection."""
        if not access_token or not str(access_token).strip():
            return {"messages": [], "error": "A non-empty access token is required."}

        try:
            try:
                service = self._build_gmail_service(access_token)
            except ImportError:
                return {
                    "messages": [],
                    "error": "Google API client dependencies are not installed. Install google-auth and google-api-python-client.",
                }

            limit = max(1, min(int(max_results), 15))
            listing = (
                service.users().messages().list(userId="me", labelIds=["INBOX"], maxResults=limit).execute()
            )
            refs = listing.get("messages", [])
            if not refs:
                listing = service.users().messages().list(userId="me", maxResults=limit).execute()
                refs = listing.get("messages", [])

            summaries: List[Dict[str, str]] = []
            for ref in refs:
                msg_id = ref.get("id")
                if not msg_id:
                    continue
                detail = (
                    service.users()
                    .messages()
                    .get(
                        userId="me",
                        id=msg_id,
                        format="metadata",
                        metadataHeaders=["From", "Subject", "Date"],
                    )
                    .execute()
                )
                headers = {
                    (h.get("name") or "").lower(): (h.get("value") or "")
                    for h in (detail.get("payload") or {}).get("headers", [])
                }
                from_val = headers.get("from", "")
                summaries.append(
                    {
                        "id": msg_id,
                        "sender_raw": from_val,
                        "parsed_domain": self._extract_domain_from_sender(from_val),
                        "subject": headers.get("subject", "") or "(No subject)",
                        "date": headers.get("date", ""),
                        "snippet": detail.get("snippet", ""),
                    }
                )

            return {"messages": summaries, "error": None}
        except Exception as exc:
            return {"messages": [], "error": f"Gmail resource layer failure cascade: {str(exc)}"}

    def fetch_latest_message_context(
        self, access_token: str, message_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """Authenticates with Gmail API and extracts headers, auth telemetry, links, attachments, and body text."""
        if not access_token or not str(access_token).strip():
            return {"error": "A non-empty access token is required."}

        try:
            try:
                service = self._build_gmail_service(access_token)
            except ImportError:
                return {
                    "error": "Google API client dependencies are not installed. Install google-auth and google-api-python-client."
                }

            target_message_id = (message_id or "").strip()
            if not target_message_id:
                messages_result = (
                    service.users().messages().list(userId="me", labelIds=["INBOX"], maxResults=1).execute()
                )
                messages = messages_result.get("messages", [])
                if not messages:
                    messages_result = service.users().messages().list(userId="me", maxResults=1).execute()
                    messages = messages_result.get("messages", [])

                if not messages:
                    return {"error": "No messages found in target Google Profile container."}
                target_message_id = messages[0]["id"]

            message_detail = (
                service.users().messages().get(userId="me", id=target_message_id, format="full").execute()
            )

            snippet = message_detail.get("snippet", "")
            payload = message_detail.get("payload", {})
            headers = payload.get("headers", [])

            header_map: Dict[str, str] = {}
            for header in headers:
                name = (header.get("name") or "").lower()
                value = header.get("value") or ""
                if name and name not in header_map:
                    header_map[name] = value

            from_header = header_map.get("from", "")
            subject_header = header_map.get("subject", "")
            reply_to_header = header_map.get("reply-to", "")
            return_path_header = header_map.get("return-path", "")
            auth_results_header = header_map.get("authentication-results", "")
            has_dkim_signature = "dkim-signature" in header_map

            sender_domain = self._extract_domain_from_sender(from_header)
            display_name = self._extract_display_name(from_header)
            reply_to_domain = self._extract_domain_from_sender(reply_to_header)
            return_path_domain = self._extract_domain_from_sender(return_path_header)
            auth_results = self._parse_auth_results(auth_results_header)

            anomalies: List[str] = []
            if reply_to_domain and sender_domain and reply_to_domain != sender_domain:
                anomalies.append(f"reply_to_domain_mismatch:{reply_to_domain}")
            if return_path_domain and sender_domain and return_path_domain != sender_domain:
                anomalies.append(f"return_path_domain_mismatch:{return_path_domain}")
            for mech in ("spf", "dkim", "dmarc"):
                verdict = auth_results.get(mech)
                if verdict in ("fail", "softfail", "permerror", "temperror"):
                    anomalies.append(f"header_{mech}_{verdict}")

            extracted = self._extract_body_links_and_attachments(payload)
            body_text = extracted["body_text"] or snippet

            return {
                "message_id": target_message_id,
                "sender": from_header,
                "display_name": display_name,
                "sender_domain": sender_domain,
                "subject": subject_header,
                "body_snippet": snippet,
                "body_text": body_text,
                "links": extracted["links"],
                "attachments": extracted["attachments"],
                "reply_to_domain": reply_to_domain or None,
                "return_path_domain": return_path_domain or None,
                "has_dkim_signature": has_dkim_signature,
                "auth_results": auth_results,
                "header_anomalies": anomalies,
                "error": None,
            }

        except Exception as exc:
            return {"error": f"Gmail resource layer failure cascade: {str(exc)}"}


if __name__ == "__main__":
    access_token = input("Enter Gmail access token:")
    engine = GmailIngestionEngine()
    print("\nResult:")
    print(engine.fetch_latest_message_context(access_token))
