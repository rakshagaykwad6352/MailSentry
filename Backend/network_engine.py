import importlib
import re
from typing import Any, Dict, List, Optional


_DMARC_POLICY_RE = re.compile(r"\bp\s*=\s*(none|quarantine|reject)\b", re.IGNORECASE)


class NetworkSecurityResolver:
    def __init__(self) -> None:
        try:
            self._dns_resolver = importlib.import_module("dns.resolver")
            self._dns_exception = importlib.import_module("dns.exception")
        except ImportError:
            self._dns_resolver = None
            self._dns_exception = None
            self.resolver = None
            return

        self.resolver = self._dns_resolver.Resolver()
        self.resolver.timeout = 3.0
        self.resolver.lifetime = 3.0

    @staticmethod
    def _sanitize_domain(domain: str) -> str:
        if not domain:
            return ""
        cleaned = domain.strip().lower()
        cleaned = re.sub(r"^https?://", "", cleaned)
        cleaned = cleaned.strip(" .")
        return re.sub(r"[^a-z0-9.-]", "", cleaned)

    @staticmethod
    def _decode_txt_record(record: Any) -> str:
        """Joins multi-chunk DNS TXT strings cleanly without embedded quotes."""
        strings = getattr(record, "strings", None)
        if strings:
            return b"".join(strings).decode("utf-8", errors="ignore").strip()
        return record.to_text().strip('"')

    @staticmethod
    def _parse_spf_policy(spf_record: Optional[str]) -> Optional[str]:
        if not spf_record:
            return None
        lowered = spf_record.lower()
        if "-all" in lowered:
            return "hardfail"
        if "~all" in lowered:
            return "softfail"
        if "?all" in lowered:
            return "neutral"
        if "+all" in lowered:
            return "allow_all"
        return "unspecified"

    @staticmethod
    def _parse_dmarc_policy(dmarc_record: Optional[str]) -> Optional[str]:
        if not dmarc_record:
            return None
        match = _DMARC_POLICY_RE.search(dmarc_record)
        return match.group(1).lower() if match else "unspecified"

    def _is_absent_record_error(self, exc: Exception) -> bool:
        if self._dns_resolver is None:
            return False
        absent_types = tuple(
            cls
            for cls in (
                getattr(self._dns_resolver, "NXDOMAIN", None),
                getattr(self._dns_resolver, "NoAnswer", None),
                getattr(self._dns_resolver, "NoRootSOA", None),
            )
            if cls is not None
        )
        return isinstance(exc, absent_types)

    def analyze_domain_security(self, domain: str) -> Dict[str, Any]:
        """Queries DNS zones for MX, SPF, and DMARC records while tracking transient lookup errors."""
        report: Dict[str, Any] = {
            "domain": domain,
            "has_mx": False,
            "spf_record": None,
            "spf_policy": None,
            "dmarc_record": None,
            "dmarc_policy": None,
            "dns_lookup_error": False,
            "dns_error_details": [],
        }

        sanitized_domain = self._sanitize_domain(domain)
        if not sanitized_domain or "." not in sanitized_domain:
            return report

        if self.resolver is None:
            report["dns_lookup_error"] = True
            report["dns_error_details"] = ["dnspython dependency not installed"]
            return report

        errors: List[str] = []

        # 1. Query MX Records
        try:
            mx_records = self.resolver.resolve(sanitized_domain, "MX")
            report["has_mx"] = len(mx_records) > 0
        except Exception as exc:
            report["has_mx"] = False
            if not self._is_absent_record_error(exc):
                report["dns_lookup_error"] = True
                errors.append(f"MX: {type(exc).__name__}")

        # 2. Query SPF Records
        try:
            txt_records = self.resolver.resolve(sanitized_domain, "TXT")
            for record in txt_records:
                record_text = self._decode_txt_record(record)
                if "v=spf1" in record_text.lower():
                    report["spf_record"] = record_text
                    report["spf_policy"] = self._parse_spf_policy(record_text)
                    break
        except Exception as exc:
            report["spf_record"] = None
            if not self._is_absent_record_error(exc):
                report["dns_lookup_error"] = True
                errors.append(f"SPF: {type(exc).__name__}")

        # 3. Query DMARC Records
        try:
            dmarc_records = self.resolver.resolve(f"_dmarc.{sanitized_domain}", "TXT")
            for record in dmarc_records:
                record_text = self._decode_txt_record(record)
                if "v=dmarc1" in record_text.lower():
                    report["dmarc_record"] = record_text
                    report["dmarc_policy"] = self._parse_dmarc_policy(record_text)
                    break
        except Exception as exc:
            report["dmarc_record"] = None
            if not self._is_absent_record_error(exc):
                report["dns_lookup_error"] = True
                errors.append(f"DMARC: {type(exc).__name__}")

        report["dns_error_details"] = errors
        return report


if __name__ == "__main__":
    resolver = NetworkSecurityResolver()
    target_domain = "google.com"
    telemetry = resolver.analyze_domain_security(target_domain)
    print(f"\n---DNS TELEMETRY RESULTS FOR: {target_domain}---")
    print(f"Valid MX Entry: {telemetry['has_mx']}")
    print(f"SPF Policy Tag: {telemetry['spf_record']} ({telemetry['spf_policy']})")
    print(f"DMARC Policy Tag: {telemetry['dmarc_record']} ({telemetry['dmarc_policy']})")
    print(f"DNS Lookup Error: {telemetry['dns_lookup_error']}\n")
