import re
from turtle import clear
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from typing import Dict, Any, Tuple

class GmailIngestionEngine:
    @staticmethod
    def _extract_domain_from_sender(from_header:str) -> str:
        """Parses raw From headers to extract standard isolated domain names."""
        
        email_match = re.search(r'[\w\.-]+@([\w\.-]+\.\w+)', from_header)
        return email_match.group(1).lower() if email_match else""
    
    def fetch_latest_message_context(self, access_token: str) -> Dict[str, Any]:
            """Authenticates directly with Google API resorce servers
                and extracts vital structrual tracking keys from the latest email."""
            try:
                credentials = Credentials(token=access_token)
                service = build('gmail', 'v1', credentials=credentials)
            
                    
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
                    if header['name'].lower() =='from':
                            
                        from_header_value = header['value']
                    if header['name'].lower() == 'subject':
                        subject_header_value = header['value']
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
                    