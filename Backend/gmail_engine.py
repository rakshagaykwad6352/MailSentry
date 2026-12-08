import base64
import html
import importlib
import re
from typing import Any, Dict, List


_EMAIL_DOMAIN_RE = re.compile(r"[\w.%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})")
_HTML_TAG_RE = re.compile(r"<[^>]+>")
_WHITESPACE_RE = re.compile(r"\s+")
_AUTH_RESULT_RE = re.compile(r"\b(spf|dkim|dmarc)=([a-z0-9_-]+)", re.IGNORECASE)
_MAX_BODY_CHARS = 8000


class GmailIngestionEngine:
    @staticmethod
    def _extract_domain_from_sender(from_header: str) -> str:
        """Parses raw From/Reply-To/Return-Path headers to extract normalized domain names."""
        if not from_header:
            return ""
        email_match = _EMAIL_DOMAIN_RE.search(from_header)
        return email_match.group(1).lower().strip(".") if email_match else ""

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
    def _extract_body_from_payload(cls, payload: Dict[str, Any]) -> str:
        """Recursively extracts plain-text body (or stripped HTML fallback) from Gmail MIME payload."""
        if not payload:
            return ""

        plain_chunks: List[str] = []
        html_chunks: List[str] = []

        def walk(part: Dict[str, Any]) -> None:
            mime_type = (part.get("mimeType") or "").lower()
            body_data = (part.get("body") or {}).get("data")

            if body_data:
                decoded = cls._decode_base64url(body_data)
                if decoded:
                    if mime_type == "text/plain":
                        plain_chunks.append(decoded)
                    elif mime_type == "text/html":
                        text = html.unescape(_HTML_TAG_RE.sub(" ", decoded))
                        html_chunks.append(_WHITESPACE_RE.sub(" ", text).strip())

            for child in part.get("parts") or []:
                walk(child)

        walk(payload)
        combined = "\n".join(plain_chunks).strip() or "\n".join(html_chunks).strip()
        return combined[:_MAX_BODY_CHARS]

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

    def fetch_latest_message_context(self, access_token: str) -> Dict[str, Any]:
        """Authenticates with Gmail API and extracts headers, auth telemetry, and body text."""
        if not access_token or not str(access_token).strip():
            return {"error": "A non-empty access token is required."}

        try:
            try:
                credentials_module = importlib.import_module("google.oauth2.credentials")
                discovery_module = importlib.import_module("googleapiclient.discovery")
            except ImportError:
                return {
                    "error": "Google API client dependencies are not installed. Install google-auth and google-api-python-client."
                }

            credentials = credentials_module.Credentials(token=access_token)
            service = discovery_module.build("gmail", "v1", credentials=credentials, cache_discovery=False)

            messages_result = (
                service.users().messages().list(userId="me", labelIds=["INBOX"], maxResults=1).execute()
            )
            messages = messages_result.get("messages", [])
            if not messages:
                messages_result = service.users().messages().list(userId="me", maxResults=1).execute()
                messages = messages_result.get("messages", [])

            if not messages:
                return {"error": "No messages found in target Google Profile container."}

            latest_message_id = messages[0]["id"]
            message_detail = (
                service.users().messages().get(userId="me", id=latest_message_id, format="full").execute()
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

            body_text = self._extract_body_from_payload(payload) or snippet

            return {
                "message_id": latest_message_id,
                "sender": from_header,
                "sender_domain": sender_domain,
                "subject": subject_header,
                "body_snippet": snippet,
                "body_text": body_text,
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
