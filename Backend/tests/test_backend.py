import base64
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

import dns.exception
import dns.resolver
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from gmail_engine import GmailIngestionEngine
from main import app, orchestrator_pipeline
from ml_engine import LinguisticSafetyClassifier
from network_engine import NetworkSecurityResolver
from pipeline_merger import ProductionOrchestrationPipeline


class _FakeTxtRecord:
    def __init__(self, chunks):
        self.strings = chunks


class BackendReliabilityTests(unittest.TestCase):
    def test_app_imports_and_health(self) -> None:
        client = TestClient(app)
        resp = client.get("/health")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["status"], "ONLINE")

    def test_pipeline_initializes(self) -> None:
        pipeline = ProductionOrchestrationPipeline()
        self.assertTrue(hasattr(pipeline, "ml_classifier"))
        self.assertTrue(hasattr(pipeline, "dns_resolver"))
        self.assertTrue(hasattr(pipeline, "gmail_extractor"))

    def test_ml_classifier_separates_phishing_from_legitimate(self) -> None:
        clf = LinguisticSafetyClassifier()
        phish = clf.compute_risk_probability(
            "Urgent action required: click http://192.168.1.50/verify to confirm your bank password immediately or account suspended",
            subject="Account Suspended",
        )
        legit = clf.compute_risk_probability(
            "Hi team, please find the sprint retrospective meeting notes and calendar reminder attached.",
            subject="Sprint Retrospective Notes",
        )
        self.assertEqual(phish["model"], "tfidf_multinomial_nb")
        self.assertGreater(phish["spam_probability"], 0.70)
        self.assertIn("ip_literal_url", phish["signals"])
        self.assertLess(legit["spam_probability"], 0.30)

    def test_sender_domain_parsing_and_mime_decoding(self) -> None:
        engine = GmailIngestionEngine()
        self.assertEqual(
            engine._extract_domain_from_sender("Security <alerts@Example.com>"),
            "example.com",
        )
        encoded = base64.urlsafe_b64encode(b"Hello security team").decode("ascii").rstrip("=")
        payload = {
            "mimeType": "multipart/alternative",
            "parts": [{"mimeType": "text/plain", "body": {"data": encoded}}],
        }
        self.assertEqual(engine._extract_body_from_payload(payload), "Hello security team")
        auth = engine._parse_auth_results("mx.google.com; dkim=pass; spf=fail; dmarc=pass")
        self.assertEqual(auth, {"dkim": "pass", "spf": "fail", "dmarc": "pass"})

    def test_invalid_domain_is_handled(self) -> None:
        resolver = NetworkSecurityResolver()
        report = resolver.analyze_domain_security("bad")
        self.assertFalse(report["has_mx"])
        self.assertIsNone(report["spf_record"])
        self.assertIsNone(report["dmarc_record"])
        self.assertFalse(report["dns_lookup_error"])

    def test_dns_multichunk_txt_and_timeout_tracking(self) -> None:
        resolver = NetworkSecurityResolver()
        txt = _FakeTxtRecord([b"v=spf1 ", b"include:_spf.google.com -all"])
        self.assertEqual(resolver._decode_txt_record(txt), "v=spf1 include:_spf.google.com -all")
        self.assertEqual(resolver._parse_spf_policy("v=spf1 include:_spf.google.com -all"), "hardfail")
        self.assertEqual(resolver._parse_dmarc_policy("v=DMARC1; p=reject; rua=mailto:sec@example.com"), "reject")

        mock_resolver = MagicMock()
        mock_resolver.resolve.side_effect = [
            dns.resolver.NoAnswer(),
            dns.exception.Timeout(),
            dns.resolver.NXDOMAIN(),
        ]
        resolver.resolver = mock_resolver
        report = resolver.analyze_domain_security("example.com")
        self.assertFalse(report["has_mx"])
        self.assertTrue(report["dns_lookup_error"])
        self.assertEqual(report["dns_error_details"], ["SPF: Timeout"])

    def test_analyze_live_endpoint_validation_and_success(self) -> None:
        client = TestClient(app)
        bad_resp = client.post("/api/analyze-live", json={"token": "short"})
        self.assertEqual(bad_resp.status_code, 400)

        mock_gmail = {
            "message_id": "msg-123",
            "sender": "Billing <alerts@example.com>",
            "sender_domain": "example.com",
            "subject": "Weekly Report",
            "body_snippet": "Quarterly engineering update",
            "body_text": "Hi team, attached is the quarterly engineering update and sprint notes.",
            "reply_to_domain": None,
            "return_path_domain": "example.com",
            "has_dkim_signature": True,
            "auth_results": {"dkim": "pass", "spf": "pass", "dmarc": "pass"},
            "header_anomalies": [],
            "error": None,
        }
        mock_dns = {
            "domain": "example.com",
            "has_mx": True,
            "spf_record": "v=spf1 -all",
            "spf_policy": "hardfail",
            "dmarc_record": "v=DMARC1; p=reject",
            "dmarc_policy": "reject",
            "dns_lookup_error": False,
            "dns_error_details": [],
        }

        with patch.object(orchestrator_pipeline.gmail_extractor, "fetch_latest_message_context", return_value=mock_gmail), \
             patch.object(orchestrator_pipeline.dns_resolver, "analyze_domain_security", return_value=mock_dns):
            resp = client.post("/api/analyze-live", json={"access_token": "ya29.valid_mock_access_token"})
            self.assertEqual(resp.status_code, 200)
            data = resp.json()
            self.assertEqual(data["pipeline_execution_status"], "COMPLETED")
            self.assertEqual(data["email_metadata"]["parsed_domain"], "example.com")
            self.assertTrue(data["security_vectors"]["dkim_present"])
            self.assertEqual(data["security_vectors"]["dns_infrastructure"]["dmarc_policy"], "reject")


if __name__ == "__main__":
    unittest.main()
