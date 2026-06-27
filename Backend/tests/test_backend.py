import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from gmail_engine import GmailIngestionEngine
from main import app
from network_engine import NetworkSecurityResolver
from pipeline_merger import ProductionOrchestrationPipeline


class BackendReliabilityTests(unittest.TestCase):
    def test_app_imports(self) -> None:
        self.assertTrue(hasattr(app, "routes"))

    def test_pipeline_initializes(self) -> None:
        pipeline = ProductionOrchestrationPipeline()
        self.assertTrue(hasattr(pipeline, "ml_classifier"))
        self.assertTrue(hasattr(pipeline, "dns_resolver"))
        self.assertTrue(hasattr(pipeline, "gmail_extractor"))

    def test_invalid_domain_is_handled(self) -> None:
        resolver = NetworkSecurityResolver()
        report = resolver.analyze_domain_security("bad")
        self.assertFalse(report["has_mx"])
        self.assertIsNone(report["spf_record"])
        self.assertIsNone(report["dmarc_record"])

    def test_sender_domain_parsing(self) -> None:
        engine = GmailIngestionEngine()
        self.assertEqual(engine._extract_domain_from_sender("Security <alerts@Example.com>"), "example.com")


if __name__ == "__main__":
    unittest.main()
