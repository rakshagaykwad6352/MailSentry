import dns.resolver
from typing import Dict, Any
class NetworkSecurityResolver:
    def __init__(self) -> None:
        self.resolver = dns.resolver.Resolver()
        self.resolver.timeout = 3.0
        self.resolver.lifetime = 3.0
    def analyze_domain_security(self, domain: str) -> Dict[str, Any]:
            """Queries DNS infractructure zones for target Mail Exchange
                Second Policy Framework, and DMARC verification records. """

            report = {"domain": domain, 
                      "has_mx": False, 
                      "spf_record": None, 
                      "dmarc_record": None, 
                      "dns_lookup_error": False
                      }
            if not domain or "." not in domain:
                return report
            #1 Query MX Records

            try:
                mx_records = self.resolver.resolve(domain, 'MX')
                if len(mx_records) > 0:
                    report["has_mx"] = True
            except Exception:
                report["has_mx"] = False
            
            #2 Query SPF Records
            try:
                txt_records = self.resolver.resolve(domain, 'TXT')
                for record in txt_records:
                    record_text = record.to_text().strip('"')
                    if "v=spf1" in record_text:
                        report["spf_record"] = record_text
                        break
            except Exception:
                report["spf_record"] = None
                
            #3 Query DMARC Recored
            try:
                dmarc_records = self.resolver.resolve(f"_dmarc.{domain}",'TXT')
                for record in dmarc_records:
                    record_text = record.to_text().strip('"')
                    if "v=DMARC1" in record_text:
                        report["dmarc_record"] = record_text
                        break
            except Exception:
                report["dmarc_record"] = None
                
            return report
        
if __name__ == "__main__":
    print("[NETWORK ENG]: Instantiating DNS socket query verification loop...")
    resolver = NetworkSecurityResolver()
            
    target_domain = "google.com"
    telemetry = resolver.analyze_domain_security(target_domain)
    print(f"\n---DNS TELEMETRY RESULTS FOR: {target_domain}---")
    print(f"Valid MX Entry: {telemetry['has_mx']}")
    print(f"SPF Policy Tag: {telemetry['spf_record']}")
    print(f"DMARC Policy Tag: {telemetry['dmarc_record']}\n")

        