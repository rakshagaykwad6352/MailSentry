from typing import Any, Dict


class LinguisticSafetyClassifier:
    """A lightweight fallback classifier for spam-like risk scoring."""

    def compute_risk_probability(self, text: str) -> Dict[str, Any]:
        if not text:
            return {"spam_probability": 0.0}

        lowered = text.lower()
        risky_terms = ["urgent", "verify", "password", "click", "winner", "free", "prize", "limited", "suspicious"]
        score = sum(0.12 for term in risky_terms if term in lowered)
        score = min(score, 0.95)
        return {"spam_probability": round(score, 6)}
