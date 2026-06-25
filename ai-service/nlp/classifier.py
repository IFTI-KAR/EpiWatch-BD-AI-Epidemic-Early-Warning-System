"""
Bangla + English news headline classifier.
Primary implementation: rule-based keyword classifier.
Interface is identical to what a Bangla BERT model would expose —
swap `classify()` to the BERT version with zero changes elsewhere.

Signal categories:
  WATERBORNE_SIGNAL   — cholera, diarrhea, typhoid, dysentery
  DENGUE_SIGNAL       — dengue, Aedes, hemorrhagic fever
  RESPIRATORY_SIGNAL  — influenza, pneumonia, respiratory illness
  GENERAL_HEALTH      — general health news without specific signal
  NO_SIGNAL           — irrelevant / non-health news
"""

import re
from typing import TypedDict

# ---------------------------------------------------------------------------
# Keyword banks  (Bangla script + English romanizations/translations)
# ---------------------------------------------------------------------------
WATERBORNE_KEYWORDS = [
    # Bangla
    "কলেরা", "ডায়রিয়া", "টাইফয়েড", "আমাশয়", "পানিবাহিত",
    "বমি", "পানি দূষণ", "জলবাহিত", "বন্যা রোগ",
    # English
    "cholera", "diarrhea", "diarrhoea", "typhoid", "dysentery",
    "waterborne", "water-borne", "gastroenteritis", "dehydration",
    "contaminated water", "water contamination", "flooding disease",
    "water logging illness", "watery stool",
]

DENGUE_KEYWORDS = [
    # Bangla
    "ডেঙ্গু", "ডেঙ্গি", "এডিস", "রক্তক্ষরণজনিত জ্বর", "মশাবাহিত",
    "মশার লার্ভা", "এডিস মশা",
    # English
    "dengue", "dengue fever", "aedes", "hemorrhagic fever",
    "haemorrhagic fever", "mosquito-borne", "mosquito breeding",
    "platelet", "dengue shock", "DHF",
]

RESPIRATORY_KEYWORDS = [
    # Bangla
    "ইনফ্লুয়েঞ্জা", "নিউমোনিয়া", "শ্বাসকষ্ট", "কফ", "সর্দি জ্বর",
    "ফুসফুস", "ব্রংকাইটিস",
    # English
    "influenza", "pneumonia", "respiratory", "flu outbreak",
    "bronchitis", "breathing difficulty", "lung infection",
    "ARDS", "COVID", "SARS",
]

GENERAL_HEALTH_KEYWORDS = [
    # Bangla
    "স্বাস্থ্য", "রোগ", "হাসপাতাল", "চিকিৎসা", "মহামারী",
    "প্রাদুর্ভাব", "সংক্রমণ", "জ্বর",
    # English
    "outbreak", "epidemic", "disease", "hospital", "health",
    "infection", "illness", "fever", "mortality", "death toll",
    "IEDCR", "health ministry", "surgeon", "WHO Bangladesh",
]


class ClassificationResult(TypedDict):
    category: str
    confidence: float
    matched_keywords: list[str]
    model: str


def _match_keywords(text_lower: str, keywords: list[str]) -> list[str]:
    matched = []
    for kw in keywords:
        if kw.lower() in text_lower:
            matched.append(kw)
    return matched


def _compute_confidence(matches: int, total_keywords: int, base: float = 0.55) -> float:
    """
    Heuristic: each keyword match beyond the first adds ~0.08 confidence.
    Capped at 0.95 (rule-based systems should not claim certainty).
    """
    if matches == 0:
        return 0.0
    conf = base + min((matches - 1) * 0.08, 0.40)
    return round(min(conf, 0.95), 3)


def classify(headline: str) -> ClassificationResult:
    """
    Classify a Bangla or English health news headline.

    Returns:
        {
          "category":         str,   # signal category
          "confidence":       float, # 0.0–1.0
          "matched_keywords": list,  # keywords that triggered the category
          "model":            str    # identifies this as rule-based
        }

    Drop-in replacement target (BERT version):
        from nlp.bert_classifier import classify  # same signature
    """
    if not headline or not headline.strip():
        return ClassificationResult(
            category="NO_SIGNAL",
            confidence=0.0,
            matched_keywords=[],
            model="rule-based-v1"
        )

    text_lower = headline.lower()

    waterborne_hits  = _match_keywords(text_lower, WATERBORNE_KEYWORDS)
    dengue_hits      = _match_keywords(text_lower, DENGUE_KEYWORDS)
    respiratory_hits = _match_keywords(text_lower, RESPIRATORY_KEYWORDS)
    general_hits     = _match_keywords(text_lower, GENERAL_HEALTH_KEYWORDS)

    # Priority order: specific signals > general
    if waterborne_hits:
        return ClassificationResult(
            category="WATERBORNE_SIGNAL",
            confidence=_compute_confidence(len(waterborne_hits), len(WATERBORNE_KEYWORDS)),
            matched_keywords=waterborne_hits,
            model="rule-based-v1"
        )

    if dengue_hits:
        return ClassificationResult(
            category="DENGUE_SIGNAL",
            confidence=_compute_confidence(len(dengue_hits), len(DENGUE_KEYWORDS)),
            matched_keywords=dengue_hits,
            model="rule-based-v1"
        )

    if respiratory_hits:
        return ClassificationResult(
            category="RESPIRATORY_SIGNAL",
            confidence=_compute_confidence(len(respiratory_hits), len(RESPIRATORY_KEYWORDS)),
            matched_keywords=respiratory_hits,
            model="rule-based-v1"
        )

    if general_hits:
        return ClassificationResult(
            category="GENERAL_HEALTH",
            confidence=_compute_confidence(len(general_hits), len(GENERAL_HEALTH_KEYWORDS), base=0.45),
            matched_keywords=general_hits,
            model="rule-based-v1"
        )

    return ClassificationResult(
        category="NO_SIGNAL",
        confidence=0.0,
        matched_keywords=[],
        model="rule-based-v1"
    )


# ---------------------------------------------------------------------------
# Quick sanity test
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    test_headlines = [
        "ঢাকায় ডায়রিয়া ও কলেরার প্রাদুর্ভাব বাড়ছে",
        "Cholera outbreak reported in Sylhet district after floods",
        "ডেঙ্গু জ্বরে আক্রান্তের সংখ্যা বাড়ছে, এডিস মশার লার্ভা পাওয়া গেছে",
        "Dengue cases surge in Dhaka as mosquito breeding sites found",
        "Hospital capacity under strain across Chittagong",
        "New road opened between Comilla and Feni",
    ]
    for h in test_headlines:
        result = classify(h)
        print(f"[{result['category']:22s}] {result['confidence']:.2f}  — {h[:60]}")
