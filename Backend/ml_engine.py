import re
from typing import Any, Dict, List

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline


# Balanced baseline training corpus covering common phishing/spam vectors vs. legitimate email traffic.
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
]

_URL_PATTERN = re.compile(r"https?://[^\s<>\"']+", re.IGNORECASE)
_IP_URL_PATTERN = re.compile(r"https?://\d{1,3}(?:\.\d{1,3}){3}", re.IGNORECASE)
_SHORTENER_DOMAINS = ("bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "rb.gy")


class LinguisticSafetyClassifier:
    """TF-IDF + Multinomial Naive Bayes phishing/spam risk classifier with structural URL heuristics."""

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
                        max_features=3000,
                    ),
                ),
                ("nb", MultinomialNB(alpha=0.5)),
            ]
        )
        self.pipeline.fit(texts, labels)

    @staticmethod
    def _extract_structural_signals(text: str) -> List[str]:
        signals: List[str] = []
        lowered = text.lower()

        if _IP_URL_PATTERN.search(text):
            signals.append("ip_literal_url")

        urls = _URL_PATTERN.findall(text)
        if any("@" in url for url in urls):
            signals.append("credential_at_symbol_in_url")
        if any("xn--" in url.lower() for url in urls):
            signals.append("punycode_idn_url")
        if any(shortener in url.lower() for url in urls for shortener in _SHORTENER_DOMAINS):
            signals.append("url_shortener_detected")
        if len(urls) >= 5:
            signals.append("high_link_density")

        urgency_phrases = ("immediately", "24 hours", "suspended", "verify your account", "wire transfer")
        if sum(1 for phrase in urgency_phrases if phrase in lowered) >= 2:
            signals.append("multi_urgency_pressure")

        return signals

    def compute_risk_probability(self, text: str, subject: str = "") -> Dict[str, Any]:
        combined = f"{subject or ''} {text or ''}".strip()
        if not combined:
            return {
                "spam_probability": 0.0,
                "model": "tfidf_multinomial_nb",
                "signals": [],
            }

        probs = self.pipeline.predict_proba([combined])[0]
        nb_risk = float(probs[1])

        signals = self._extract_structural_signals(combined)
        signal_boost = min(len(signals) * 0.12, 0.35)
        blended_risk = min(0.99, nb_risk + signal_boost * (1.0 - nb_risk))

        return {
            "spam_probability": round(blended_risk, 6),
            "model": "tfidf_multinomial_nb",
            "signals": signals,
        }
