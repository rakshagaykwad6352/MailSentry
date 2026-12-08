import re
from typing import Any, Dict, List, Optional
from urllib.parse import urlparse

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline


_PHISHING_SAMPLES: List[str] = [
    "urgent action required verify your account immediately or access will be suspended",
    "your bank account has been locked click here to confirm your password and billing details",
    "security alert unusual sign in detected reset your credentials now to avoid termination",
    "congratulations you are the lucky winner of a free gift card claim your prize now",
    "final notice invoice overdue wire transfer payment required today via link",
    "irs tax refund pending submit your social security and banking information immediately",
    "microsoft 365 password expires today keep same password by signing in here",
    "dhl package delivery failed pay small customs fee online to reschedule shipment",
    "apple id disabled due to suspicious activity update payment method within 24 hours",
    "limited time crypto giveaway send bitcoin now to double your investment",
    "paypal transaction unauthorized dispute immediately by logging into secure portal",
    "hr policy update mandatory payroll verification click attachment to confirm salary",
    "netflix billing failure update credit card immediately to prevent cancellation",
    "urgent ceo request purchase gift cards confidentially and reply with codes",
    "mailbox storage full 99 percent upgrade quota now or incoming messages will bounce",
    "verify your wallet recovery phrase immediately to prevent permanent asset loss",
    "you have a pending voicemail listen now by entering your corporate login",
    "claim unclaimed inheritance fund transfer fee required urgently",
    "are you at your desk need urgent wire payment processed confidentially before bank closes",
    "shared a confidential document via docusign review and sign using your corporate email password",
    "mfa security token expired re-enroll device immediately to keep corporate vpn access",
    "remittance advice attached open html invoice file to view payment confirmation",
]

_LEGITIMATE_SAMPLES: List[str] = [
    "hi team please find attached the quarterly roadmap slides for tomorrow morning meeting",
    "your github pull request was merged into main branch by the repository maintainer",
    "thank you for your order your receipt and tracking number are included below",
    "google calendar reminder weekly engineering sync starts in 15 minutes",
    "hi rahul let us catch up after lunch to review the database schema changes",
    "monthly cloud usage summary your invoice for this billing cycle is available in console",
    "welcome to our developer newsletter here are this week top articles on python",
    "appointment confirmed for tuesday at 10 am with dr sharma at city clinic",
    "flight itinerary confirmation booking reference and boarding pass details attached",
    "ci pipeline passed all unit tests and linting checks completed with zero errors",
    "thanks for reaching out i have shared the project documentation link on drive",
    "your subscription renewal receipt thank you for continuing to use our service",
    "reminder please submit your sprint retrospective notes before friday afternoon",
    "security code for your login attempt is 482910 do not share this code with anyone",
    "library book return reminder two items are due next monday",
    "meeting notes from architecture review covering api latency and caching strategy",
    "order shipped via courier expected delivery window is thursday afternoon",
    "happy birthday wishing you a wonderful year ahead best regards from the team",
    "your monthly bank statement is ready sign in through our official mobile app",
    "build succeeded deployment preview is now live on vercel for pull request 42",
]

_ZERO_WIDTH_RE = re.compile(r"[\u200b-\u200f\u2060\ufeff\u00ad]")
_URL_PATTERN = re.compile(r"https?://[^\s<>\"')]+", re.IGNORECASE)
_IP_URL_PATTERN = re.compile(r"https?://\d{1,3}(?:\.\d{1,3}){3}", re.IGNORECASE)
_DOMAIN_IN_TEXT_RE = re.compile(r"\b([a-z0-9-]+(?:\.[a-z0-9-]+)+)\b", re.IGNORECASE)
_OPEN_REDIRECT_RE = re.compile(r"(?:^|[?&])(?:url|redirect|redirect_uri|next|dest|destination|target)=https?(?:%3A|:)", re.IGNORECASE)
_DOUBLE_EXT_RE = re.compile(r"\.[a-z0-9]{2,5}\.(?:exe|scr|bat|cmd|vbs|js|jse|ps1|hta|html|htm|zip)$", re.IGNORECASE)

_SHORTENER_DOMAINS = ("bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "rb.gy", "cutt.ly")
_SUSPICIOUS_TLDS = (".zip", ".mov", ".tk", ".ml", ".ga", ".cf", ".gq", ".top", ".xyz", ".click", ".work")
_RISKY_ATTACHMENT_EXTS = (
    ".html", ".htm", ".svg", ".exe", ".scr", ".bat", ".cmd", ".vbs", ".js",
    ".jse", ".ps1", ".iso", ".img", ".lnk", ".hta", ".docm", ".xlsm", ".pptm",
    ".zip", ".rar", ".7z",
)

_BRAND_DOMAINS: Dict[str, List[str]] = {
    "paypal": ["paypal.com"],
    "google": ["google.com", "gmail.com", "youtube.com", "accounts.google.com"],
    "microsoft": ["microsoft.com", "outlook.com", "live.com", "office.com"],
    "apple": ["apple.com", "icloud.com"],
    "amazon": ["amazon.com", "amazon.in", "aws.amazon.com"],
    "netflix": ["netflix.com"],
    "dhl": ["dhl.com"],
    "fedex": ["fedex.com"],
    "chase": ["chase.com"],
    "hdfc": ["hdfcbank.com", "hdfcbank.net"],
    "sbi": ["sbi.co.in", "onlinesbi.sbi"],
    "icici": ["icicibank.com"],
}

_SIGNAL_WEIGHTS: Dict[str, float] = {
    "brand_display_name_spoofing": 0.42,
    "display_name_embedded_email": 0.35,
    "lookalike_sender_domain": 0.42,
    "punycode_sender_domain": 0.35,
    "homoglyph_sender_domain": 0.40,
    "suspicious_sender_tld": 0.22,
    "anchor_href_domain_mismatch": 0.40,
    "executable_or_data_uri": 0.45,
    "open_redirect_url": 0.22,
    "ip_literal_url": 0.30,
    "credential_at_symbol_in_url": 0.32,
    "punycode_idn_url": 0.30,
    "url_shortener_detected": 0.16,
    "suspicious_link_tld": 0.18,
    "zero_width_obfuscation": 0.35,
    "double_extension_attachment": 0.45,
    "risky_attachment": 0.28,
    "multi_urgency_pressure": 0.18,
    "high_link_density": 0.04,
}


def _matches_domain_or_subdomain(domain: str, allowed_roots: List[str]) -> bool:
    d = domain.lower().strip(".")
    return any(d == root or d.endswith(f".{root}") for root in allowed_roots)


def _levenshtein(a: str, b: str) -> int:
    if a == b:
        return 0
    if len(a) < len(b):
        a, b = b, a
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        curr = [i]
        for j, cb in enumerate(b, 1):
            cost = 0 if ca == cb else 1
            curr.append(min(curr[-1] + 1, prev[j] + 1, prev[j - 1] + cost))
        prev = curr
    return prev[-1]


def _normalize_homoglyphs(label: str) -> str:
    return (
        label.lower()
        .replace("0", "o")
        .replace("1", "l")
        .replace("3", "e")
        .replace("5", "s")
        .replace("rn", "m")
        .replace("vv", "w")
    )


class LinguisticSafetyClassifier:
    """TF-IDF + Multinomial Naive Bayes phishing classifier with spoofing, link, obfuscation, and attachment heuristics."""

    def __init__(self) -> None:
        texts = _PHISHING_SAMPLES + _LEGITIMATE_SAMPLES
        labels = [1] * len(_PHISHING_SAMPLES) + [0] * len(_LEGITIMATE_SAMPLES)

        self.pipeline: Pipeline = Pipeline(
            [
                (
                    "tfidf",
                    TfidfVectorizer(
                        lowercase=True,
                        stop_words="english",
                        ngram_range=(1, 2),
                        sublinear_tf=True,
                        max_features=4000,
                    ),
                ),
                ("nb", MultinomialNB(alpha=0.5)),
            ]
        )
        self.pipeline.fit(texts, labels)

    @staticmethod
    def _inspect_sender_signals(sender_raw: str, sender_domain: str) -> List[str]:
        signals: List[str] = []
        domain = (sender_domain or "").lower().strip(".")
        display_name = sender_raw.split("<", 1)[0].strip().strip("\"'") if "<" in (sender_raw or "") else ""
        lowered_display = display_name.lower()

        if lowered_display:
            if "@" in lowered_display and domain and domain not in lowered_display:
                signals.append("display_name_embedded_email")

            for brand, official_domains in _BRAND_DOMAINS.items():
                if re.search(rf"\b{re.escape(brand)}\b", lowered_display):
                    if domain and not _matches_domain_or_subdomain(domain, official_domains):
                        signals.append("brand_display_name_spoofing")
                        break

        if domain:
            if "xn--" in domain:
                signals.append("punycode_sender_domain")
            if any(ord(ch) > 127 for ch in domain):
                signals.append("homoglyph_sender_domain")
            if any(domain.endswith(tld) for tld in _SUSPICIOUS_TLDS):
                signals.append("suspicious_sender_tld")

            all_official = [d for roots in _BRAND_DOMAINS.values() for d in roots]
            if not _matches_domain_or_subdomain(domain, all_official):
                sender_sld = domain.split(".")[0]
                norm_sender_sld = _normalize_homoglyphs(sender_sld)
                for brand, official_domains in _BRAND_DOMAINS.items():
                    if len(brand) >= 4 and (
                        norm_sender_sld == brand
                        or _levenshtein(sender_sld, brand) == 1
                        or _levenshtein(norm_sender_sld, brand) == 1
                    ):
                        if not _matches_domain_or_subdomain(domain, official_domains):
                            signals.append("lookalike_sender_domain")
                            break

        return signals

    @staticmethod
    def _inspect_link_signals(text: str, links: Optional[List[Dict[str, str]]]) -> List[str]:
        signals: List[str] = []
        link_items = list(links or [])
        body_urls = _URL_PATTERN.findall(text or "")
        all_hrefs = [item.get("href", "") for item in link_items if item.get("href")] + body_urls

        if _IP_URL_PATTERN.search(text or "") or any(_IP_URL_PATTERN.search(u) for u in all_hrefs):
            signals.append("ip_literal_url")

        for item in link_items:
            href = (item.get("href") or "").strip()
            anchor_text = (item.get("text") or "").strip()
            lower_href = href.lower()

            if lower_href.startswith(("javascript:", "data:")):
                signals.append("executable_or_data_uri")

            if anchor_text and ("http://" in anchor_text.lower() or "https://" in anchor_text.lower() or _DOMAIN_IN_TEXT_RE.search(anchor_text)):
                href_host = (urlparse(href).hostname or "").lower()
                text_match = _DOMAIN_IN_TEXT_RE.search(anchor_text.lower())
                claimed_host = text_match.group(1).lower() if text_match else ""
                if href_host and claimed_host and "." in claimed_host:
                    if href_host != claimed_host and not href_host.endswith(f".{claimed_host}"):
                        signals.append("anchor_href_domain_mismatch")

        for url in all_hrefs:
            lowered = url.lower()
            parsed = urlparse(url)
            host = (parsed.hostname or "").lower()
            if "@" in (parsed.netloc or ""):
                signals.append("credential_at_symbol_in_url")
            if "xn--" in host:
                signals.append("punycode_idn_url")
            if any(host == s or host.endswith(f".{s}") for s in _SHORTENER_DOMAINS):
                signals.append("url_shortener_detected")
            if any(host.endswith(tld) for tld in _SUSPICIOUS_TLDS):
                signals.append("suspicious_link_tld")
            if _OPEN_REDIRECT_RE.search(lowered):
                signals.append("open_redirect_url")

        if len(set(all_hrefs)) >= 5:
            signals.append("high_link_density")

        return signals

    @staticmethod
    def _inspect_attachment_signals(attachments: Optional[List[Dict[str, str]]]) -> List[str]:
        signals: List[str] = []
        for att in attachments or []:
            filename = (att.get("filename") or "").strip().lower()
            if not filename:
                continue
            if _DOUBLE_EXT_RE.search(filename):
                signals.append("double_extension_attachment")
            elif any(filename.endswith(ext) for ext in _RISKY_ATTACHMENT_EXTS):
                signals.append("risky_attachment")
        return signals

    def compute_risk_probability(
        self,
        text: str,
        subject: str = "",
        sender_raw: str = "",
        sender_domain: str = "",
        links: Optional[List[Dict[str, str]]] = None,
        attachments: Optional[List[Dict[str, str]]] = None,
    ) -> Dict[str, Any]:
        raw_combined = f"{subject or ''} {text or ''}".strip()
        has_zero_width = bool(_ZERO_WIDTH_RE.search(raw_combined))
        cleaned_combined = _ZERO_WIDTH_RE.sub("", raw_combined).strip()

        if not cleaned_combined and not attachments and not links and not sender_raw:
            return {
                "spam_probability": 0.0,
                "model": "tfidf_multinomial_nb",
                "signals": [],
            }

        nb_risk = float(self.pipeline.predict_proba([cleaned_combined])[0][1]) if cleaned_combined else 0.0

        signals: List[str] = []
        if has_zero_width:
            signals.append("zero_width_obfuscation")

        lowered = cleaned_combined.lower()
        urgency_phrases = ("immediately", "24 hours", "suspended", "verify your account", "wire transfer")
        if sum(1 for phrase in urgency_phrases if phrase in lowered) >= 2:
            signals.append("multi_urgency_pressure")

        signals.extend(self._inspect_sender_signals(sender_raw, sender_domain))
        signals.extend(self._inspect_link_signals(cleaned_combined, links))
        signals.extend(self._inspect_attachment_signals(attachments))

        unique_signals = list(dict.fromkeys(signals))
        signal_boost = min(sum(_SIGNAL_WEIGHTS.get(sig, 0.12) for sig in unique_signals), 0.85)
        blended_risk = min(0.99, nb_risk + signal_boost * (1.0 - nb_risk))

        return {
            "spam_probability": round(blended_risk, 6),
            "model": "tfidf_multinomial_nb",
            "signals": unique_signals,
        }
