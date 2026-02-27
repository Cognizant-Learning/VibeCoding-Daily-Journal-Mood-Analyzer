"""Business logic for word frequency and entry summarisation.

Works with plain dicts (JSON storage) instead of SQLAlchemy ORM objects.
"""
import re
from collections import Counter
from datetime import date

_STOPWORDS = {
    "a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "was", "are", "were", "be", "been",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "i", "me", "my", "we", "our", "you", "your",
    "he", "she", "it", "they", "them", "his", "her", "its", "their",
    "this", "that", "these", "those", "so", "if", "then", "as", "not",
    "no", "up", "out", "just", "about", "get", "got", "like", "really",
    "feel", "felt", "feeling", "today", "day", "time", "one", "know",
    "think", "thought", "still", "also", "very", "been", "what", "when",
    "where", "who", "how", "all", "some", "more", "much", "going", "went",
}


def _tokenize(text: str) -> list[str]:
    words = re.findall(r"\b[a-z]{3,}\b", text.lower())
    return [w for w in words if w not in _STOPWORDS]


def compute_trigger_word_lists(
    all_entries: list[dict],
) -> tuple[list[str], list[str]]:
    """Return (high_words, low_words) for high-star and low-star entries."""
    high_entries = [e for e in all_entries if (e.get("star_rating") or 0) >= 4 and e.get("text")]
    low_entries = [e for e in all_entries if (e.get("star_rating") or 0) <= 2 and e.get("text")]

    high_counter: Counter = Counter()
    low_counter: Counter = Counter()

    for e in high_entries:
        high_counter.update(_tokenize(e["text"]))
    for e in low_entries:
        low_counter.update(_tokenize(e["text"]))

    high_words = [w for w, _ in high_counter.most_common(20) if w not in low_counter]
    low_words = [w for w, _ in low_counter.most_common(20) if w not in high_counter]

    if not high_words:
        high_words = [w for w, _ in high_counter.most_common(10)]
    if not low_words:
        low_words = [w for w, _ in low_counter.most_common(10)]

    return high_words[:5], low_words[:5]


def build_entries_summary(entries: list[dict]) -> list[dict]:
    """Convert entry dicts into the structured format used by AI prompts."""
    result = []
    for e in entries:
        text = e.get("text", "")
        result.append({
            "date": e.get("entry_date", ""),
            "emoji": e.get("emoji") or "none",
            "star_rating": e.get("star_rating"),
            "ai_mood_label": e.get("ai_mood_label") or "unknown",
            "text_excerpt": (text[:200] + "...") if len(text) > 200 else text,
        })
    return result


def get_month_range(for_date: date) -> tuple[date, date]:
    """Return (first_day, last_day) for the month containing for_date."""
    import calendar
    first_day = for_date.replace(day=1)
    last_day_num = calendar.monthrange(for_date.year, for_date.month)[1]
    last_day = for_date.replace(day=last_day_num)
    return first_day, last_day
