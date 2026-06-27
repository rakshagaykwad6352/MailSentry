import importlib
import re
from typing import Dict, Any


class GmailIngestionEngine:
    @staticmethod
    def _extract_domain_from_sender(from_header:str) -> str:
        """Parses raw From headers to extract standard isolated domain names."""
        
        email_match = re.search(r'[\w\.-]+@([\w\.-]+\.\w+)', from_header)
        return email_match.group(1).lower() if email_match else""
    
    def fetch_latest_message_context(self, access_token: str) -> Dict[str, Any]:
            """Authenticates directly with Google API resorce servers
                and extracts vital structrual tracking keys from the latest email."""
            if not access_token or not str(access_token).strip():
                return {"error": "A non-empty access token is required."}

            try:
                try:
                    credentials_module = importlib.import_module("google.oauth2.credentials")
                    discovery_module = importlib.import_module("googleapiclient.discovery")
                except ImportError:
                    return {"error": "Google API client dependencies are not installed. Install google-auth and google-api-python-client."}

                credentials_cls = credentials_module.Credentials
                build_client = discovery_module.build

                credentials = credentials_cls(token=access_token)
                service = build_client('gmail', 'v1', credentials=credentials)
            
                    
                messages_result = service.users().messages().list(userId='me', maxResults=1).execute()
                messages = messages_result.get('messages', [])
                    
                if not messages:
                    return {"error": "No messages found in target Google Profile container."}
                    
                latest_message_id = messages[0]['id']
                    
                message_detail = service.users().messages().get(userId='me', id=latest_message_id, format='full').execute()
                    
                snippet = message_detail.get('snippet', "")
                headers = message_detail.get('payload', {}).get('headers', [])
                from_header_value = ""
                subject_header_value = ""
                for header in headers:
                    name = (header.get('name') or '').lower()
                    value = header.get('value') or ""
                    if name == 'from':
                        from_header_value = value
                    if name == 'subject':
                        subject_header_value = value
                extracted_domain = self._extract_domain_from_sender(from_header_value)
                                                     
                return {
                    "message_id": latest_message_id,
                    "sender": from_header_value,
                    "sender_domain": extracted_domain,
                    "subject": subject_header_value,
                    "body_snippet": snippet,
                    "error": None
                }
                    
            except Exception as e:
                        
                return {"error": f"Gmail resource layer failure cascade: {str(e)}"}

if __name__ == "__main__":
    access_token = input("Enter Gmail access token:")
    engine = GmailIngestionEngine()
    result = engine.fetch_latest_message_context(access_token)
    
    print("\nResult:")
    print(result)                    
                    