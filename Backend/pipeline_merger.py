from typing import Any, Dict, Optional

try:
    from .ml_engine import LinguisticSafetyClassifier
except ImportError:
    from ml_engine import LinguisticSafetyClassifier

try:
    from .network_engine import NetworkSecurityResolver
except ImportError:
    from network_engine import NetworkSecurityResolver

try:
    from .gmail_engine import GmailIngestionEngine
except ImportError:
    from gmail_engine import GmailIngestionEngine


class ProductionOrchestrationPipeline:
    def __init__(self) -> None:
        self.ml_classifier = LinguisticSafetyClassifier()
        self.dns_resolver = NetworkSecurityResolver()
        self.gmail_extractor = GmailIngestionEngine()

    def list_recent_inbox_messages(self, access_token: str, max_results: int = 10) -> Dict[str, Any]:
        """Lists recent INBOX email summaries so users can optionally inspect any specific message."""
        if not access_token or not str(access_token).strip():
            return {"messages": [], "error": "A non-empty access token is required."}
        return self.gmail_extractor.list_recent_messages(access_token, max_results=max_results)

    def execute_live_analysis_cycle(
        self, access_token: str, message_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """Coordinates the full analysis workflow across the isolated backend engines."""
        if not access_token or not str(access_token).strip():
            return {"pipeline_execution_status": "FAILED", "error_details": "A non-empty access token is required."}

        gmail_data = self.gmail_extractor.fetch_latest_message_context(access_token, message_id=message_id)
        if gmail_data.get("error") is not None:
            return {"pipeline_execution_status": "FAILED", "error_details": gmail_data["error"]}

        email_subject = gmail_data.get("subject", "")
        email_body = gmail_data.get("body_text") or gmail_data.get("body_snippet", "")
        sender_raw = gmail_data.get("sender", "")
        sender_domain = gmail_data.get("sender_domain", "")
        links = gmail_data.get("links", [])
        attachments = gmail_data.get("attachments", [])

        ml_analysis = self.ml_classifier.compute_risk_probability(
            email_body,
            subject=email_subject,
            sender_raw=sender_raw,
            sender_domain=sender_domain,
            links=links,
            attachments=attachments,
        )

        dns_analysis = self.dns_resolver.analyze_domain_security(sender_domain)

        return {
            "pipeline_execution_status": "COMPLETED",
            "email_metadata": {
                "id": gmail_data.get("message_id", ""),
                "sender_raw": sender_raw,
                "parsed_domain": sender_domain,
                "subject_line": email_subject,
                "reply_to_domain": gmail_data.get("reply_to_domain"),
                "return_path_domain": gmail_data.get("return_path_domain"),
                "links_count": len(links),
                "attachments_count": len(attachments),
                "attachment_names": [a.get("filename", "") for a in attachments if a.get("filename")],
            },
            "security_vectors": {
                "linguistic_ml_risk": ml_analysis.get("spam_probability", 0.0),
                "ml_model": ml_analysis.get("model", "tfidf_multinomial_nb"),
                "ml_signals": ml_analysis.get("signals", []),
                "dkim_present": gmail_data.get("has_dkim_signature", False),
                "auth_results": gmail_data.get("auth_results", {}),
                "header_anomalies": gmail_data.get("header_anomalies", []),
                "dns_infrastructure": {
                    "has_valid_mx": dns_analysis.get("has_mx", False),
                    "spf_string": dns_analysis.get("spf_record"),
                    "spf_policy": dns_analysis.get("spf_policy"),
                    "dmarc_string": dns_analysis.get("dmarc_record"),
                    "dmarc_policy": dns_analysis.get("dmarc_policy"),
                    "dns_lookup_error": dns_analysis.get("dns_lookup_error", False),
                    "dns_error_details": dns_analysis.get("dns_error_details", []),
                },
            },
        }


if __name__ == "__main__":
    print("[ORCHESTRATOR]: Initializing unified multi-engine context mapping...")
    pipeline = ProductionOrchestrationPipeline()
    print("[ORCHESTRATOR]: Core sub-engines locked and operational. Awaiting token parameters.")
