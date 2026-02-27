"""Rule-based mood analysis — no external API required.

Provides the same interface as the Claude-based version so routers are unchanged.
Uses keyword scoring + templates to produce warm, human-feeling output.
"""
import re
from collections import Counter
from dataclasses import dataclass

# ── Sentiment word lists ───────────────────────────────────────────────────────

_POSITIVE = {
    "happy", "great", "wonderful", "amazing", "fantastic", "love", "loved",
    "joyful", "excited", "grateful", "thankful", "blessed", "glad", "cheerful",
    "delighted", "elated", "content", "peaceful", "calm", "relaxed", "hopeful",
    "inspired", "motivated", "proud", "accomplished", "energised", "energized",
    "refreshed", "optimistic", "positive", "good", "better", "best", "nice",
    "beautiful", "lovely", "perfect", "excellent", "awesome", "incredible",
    "fun", "laugh", "laughed", "smile", "smiled", "joy", "pleasure", "enjoy",
    "enjoyed", "pleasant", "comfortable", "satisfied", "fulfilling", "bright",
    "warm", "connected", "supported", "appreciated", "valued",
}

_NEGATIVE = {
    "sad", "upset", "unhappy", "miserable", "terrible", "awful", "horrible",
    "bad", "worse", "worst", "anxious", "anxiety", "worried", "worry",
    "stressed", "stress", "overwhelmed", "exhausted", "tired", "drained",
    "depressed", "depression", "hopeless", "helpless", "lost", "empty",
    "numb", "hollow", "broken", "hurt", "pain", "angry", "anger", "furious",
    "frustrated", "annoyed", "irritated", "mad", "rage", "lonely", "alone",
    "isolated", "scared", "afraid", "fear", "nervous", "tense", "struggle",
    "struggling", "difficult", "hard", "tough", "fail", "failed", "failure",
    "disappointed", "disappointment", "regret", "guilt", "ashamed", "shame",
    "hate", "hated", "dislike", "wrong", "mistake", "problem", "issue",
}

_CALM_WORDS = {"quiet", "still", "gentle", "slow", "steady", "grounded", "present"}
_REFLECTIVE_WORDS = {"think", "thought", "wonder", "reflect", "realize", "realise", "question", "understand"}


def _tokenize(text: str) -> list[str]:
    return re.findall(r"\b[a-z]+\b", text.lower())


def _score(text: str) -> float:
    words = _tokenize(text)
    if not words:
        return 0.0
    pos = sum(1 for w in words if w in _POSITIVE)
    neg = sum(1 for w in words if w in _NEGATIVE)
    return (pos - neg) / len(words)


# ── Mood label mapping ─────────────────────────────────────────────────────────

def _mood_label(score: float, words: list[str]) -> str:
    if any(w in _CALM_WORDS for w in words):
        if score >= 0:
            return "calm"
    if any(w in _REFLECTIVE_WORDS for w in words):
        return "reflective"
    if score >= 0.08:
        return "grateful"
    if score >= 0.04:
        return "content"
    if score >= 0.01:
        return "hopeful"
    if score >= -0.01:
        return "steady"
    if score >= -0.05:
        return "contemplative"
    if score >= -0.1:
        return "restless"
    return "heavy"


# ── Insight templates ──────────────────────────────────────────────────────────

_INSIGHTS: dict[str, list[str]] = {
    "grateful": [
        "There's a warmth running through your words today — something clearly landed well. Hold onto that.",
        "Reading this, there's a quiet brightness here. You noticed what was good, and that matters.",
        "Your writing carries a real sense of appreciation today. Something made a difference.",
    ],
    "content": [
        "There's a settled quality to what you wrote. Not everything needs to be extraordinary to count.",
        "Your words today feel grounded. A quiet kind of okay — and that's worth recognising.",
        "Something steadied you today. The tone here is calm and present, which isn't nothing.",
    ],
    "hopeful": [
        "There's a forward-looking quality in your words today — like you're leaning into something.",
        "Reading this, there's a sense of possibility in the background. You're looking ahead.",
        "Something in your writing reaches toward what could be. That's a meaningful place to write from.",
    ],
    "steady": [
        "Your writing today feels balanced — neither soaring nor sinking. There's something honest in that.",
        "A measured day. Your words suggest you're holding things together, even if it doesn't feel remarkable.",
        "There's a quiet steadiness here. Not every day has to have a peak to matter.",
    ],
    "reflective": [
        "You were really thinking today. There's a depth to what you've written — questions forming, threads being pulled.",
        "This reads like a mind working things through. Give yourself credit for sitting with the complexity.",
        "Your writing today is inward-looking. Something is asking to be understood, and you're doing the work.",
    ],
    "calm": [
        "A stillness comes through in your words today. You were present with yourself in a quiet way.",
        "There's no urgency in this writing — just a gentle taking stock. That kind of day has its own value.",
        "Your words feel unhurried today. Something allowed you to slow down, and you let it.",
    ],
    "contemplative": [
        "Your writing today has a thoughtful weight to it — like you're carrying something and turning it over.",
        "There's a careful quality here. You're not rushing to conclusions, and that shows a kind of wisdom.",
        "Something is sitting with you today. Your writing reflects that — patient, considered, searching.",
    ],
    "restless": [
        "There's a current of unease running through your words today — something unsettled, looking for ground.",
        "Reading this, you seem to be carrying something that hasn't quite found a place to land yet.",
        "Your writing has an edge to it today. Something is bothering you, even if it's hard to name.",
    ],
    "heavy": [
        "This was a hard day to write about. The weight comes through — and the fact that you wrote anyway is worth something.",
        "Your words carry real difficulty today. That's honest, and honesty is where things can shift.",
        "Something heavy is present in this writing. You don't have to resolve it today — just acknowledging it is enough.",
    ],
}


def _pick_insight(label: str, score: float) -> str:
    import hashlib
    options = _INSIGHTS.get(label, _INSIGHTS["steady"])
    idx = int(hashlib.md5(str(round(score, 4)).encode()).hexdigest(), 16) % len(options)
    return options[idx]


# ── Emoji sentiment mapping (for divergence) ──────────────────────────────────

_EMOJI_SENTIMENT: dict[str, float] = {
    "Happy": 1.0, "Grateful": 1.0, "Energised": 0.8, "Calm": 0.3,
    "Numb": -0.2, "Anxious": -0.6, "Sad": -0.8, "Angry": -0.9,
}

_LABEL_SENTIMENT: dict[str, float] = {
    "grateful": 0.9, "content": 0.6, "hopeful": 0.4, "calm": 0.3,
    "steady": 0.0, "reflective": 0.0, "contemplative": -0.2,
    "restless": -0.5, "heavy": -0.8,
}

_DIVERGENCE_NOTES_HIGH = [
    "You picked a bright emoji — but your words carry more weight than that. Both can be true at once.",
    "There's a gap between the mood you chose and what comes through in your writing. You don't have to be okay.",
    "Your emoji says one thing, but your words suggest something quieter underneath. Worth sitting with.",
]

_DIVERGENCE_NOTES_LOW = [
    "You chose a difficult emoji, but there's more lightness in your words than you might realise.",
    "Your writing has warmer moments than the mood you selected. Sometimes we're doing better than we think.",
    "Interesting — your words carry something hopeful even on a day you marked as hard.",
]


@dataclass
class MoodAnalysisResult:
    mood_label: str | None
    insight: str | None


@dataclass
class DivergenceResult:
    divergence: bool
    note: str | None


@dataclass
class WeeklyDigestResult:
    narrative: str | None
    three_words: str | None
    pattern_obs: str | None
    best_moment: str | None


@dataclass
class TriggerInsightResult:
    high_insight: str | None
    low_insight: str | None


@dataclass
class MonthlyReflectionResult:
    narrative: str | None
    observation: str | None
    strength: str | None
    nudge: str | None


# ── Public API (same interface as Claude version) ─────────────────────────────

def analyse_mood(entry_text: str) -> MoodAnalysisResult:
    words = _tokenize(entry_text)
    score = _score(entry_text)
    label = _mood_label(score, words)
    insight = _pick_insight(label, score)
    return MoodAnalysisResult(mood_label=label, insight=insight)


def detect_divergence(
    entry_text: str,
    emoji: str,
    star_rating: int,
    ai_mood_label: str,
) -> DivergenceResult:
    import hashlib
    emoji_val = _EMOJI_SENTIMENT.get(emoji, 0.0)
    star_val = (star_rating - 3) / 2  # maps 1-5 → -1.0 to 1.0
    declared = (emoji_val + star_val) / 2
    detected = _LABEL_SENTIMENT.get(ai_mood_label, 0.0)

    gap = declared - detected
    if abs(gap) < 0.5:
        return DivergenceResult(divergence=False, note=None)

    notes = _DIVERGENCE_NOTES_HIGH if gap > 0 else _DIVERGENCE_NOTES_LOW
    idx = int(hashlib.md5(entry_text[:20].encode()).hexdigest(), 16) % len(notes)
    return DivergenceResult(divergence=True, note=notes[idx])


def generate_weekly_digest(entries_summary: list[dict]) -> WeeklyDigestResult:
    if not entries_summary:
        return WeeklyDigestResult(None, None, None, None)

    stars = [e["star_rating"] for e in entries_summary if e.get("star_rating")]
    avg = sum(stars) / len(stars) if stars else 3.0
    moods = [e.get("ai_mood_label", "") for e in entries_summary if e.get("ai_mood_label")]
    top_mood = Counter(moods).most_common(1)[0][0] if moods else "reflective"

    if avg >= 4.2:
        narrative = (
            f"This was a genuinely good week. Your writing carried a consistent warmth — "
            f"a sense of things going well, or at least being managed well. "
            f"The dominant tone was {top_mood}, which says something real about where you've been."
        )
        three_words = "warm, steady, present"
        pattern_obs = "You tend to engage more deeply when things are going well — your better days show it."
        best_moment = "The highest point this week came through clearly: something worked, and you noticed it."
    elif avg >= 3.0:
        narrative = (
            f"A mixed week — honest in the way most weeks are. Some days carried weight, "
            f"others felt lighter. Your writing mostly landed in {top_mood} territory, "
            f"which reflects a week that asked something of you but didn't break you."
        )
        three_words = "honest, varied, real"
        pattern_obs = "Your week had a rhythm — the harder days and lighter ones weren't random."
        best_moment = "Even in an uneven week, there was at least one moment your words brightened."
    else:
        narrative = (
            f"This was a harder week. The weight comes through in your writing — "
            f"a recurring sense of {top_mood} that didn't fully lift. "
            f"But you wrote, and that matters more than it might seem."
        )
        three_words = "heavy, honest, persisting"
        pattern_obs = "You kept writing through difficult days — that takes a particular kind of discipline."
        best_moment = "Even this week had one moment that felt less heavy. It's there in the writing, even if small."

    return WeeklyDigestResult(
        narrative=narrative,
        three_words=three_words,
        pattern_obs=pattern_obs,
        best_moment=best_moment,
    )


def generate_trigger_insights(
    high_words: list[str], low_words: list[str]
) -> TriggerInsightResult:
    high_str = ", ".join(high_words[:3]) if high_words else "connection and progress"
    low_str = ", ".join(low_words[:3]) if low_words else "pressure and uncertainty"

    high_insight = (
        f"Your good days have something in common — words like '{high_str}' keep appearing. "
        f"Whatever brings those things into your life seems to lift everything else."
    )
    low_insight = (
        f"On harder days, themes around '{low_str}' tend to surface. "
        f"Your body and mind may be telling you something worth paying attention to."
    )
    return TriggerInsightResult(high_insight=high_insight, low_insight=low_insight)


def generate_monthly_reflection(entries_summary: list[dict]) -> MonthlyReflectionResult:
    if not entries_summary:
        return MonthlyReflectionResult(None, None, None, None)

    stars = [e["star_rating"] for e in entries_summary if e.get("star_rating")]
    avg = sum(stars) / len(stars) if stars else 3.0
    count = len(entries_summary)
    moods = [e.get("ai_mood_label", "") for e in entries_summary if e.get("ai_mood_label")]
    top_mood = Counter(moods).most_common(1)[0][0] if moods else "reflective"

    narrative = (
        f"Across {count} entries this month, your writing traced an arc that moved through "
        f"{top_mood} more than anywhere else. Average star rating: {avg:.1f}/5. "
        f"That's not just a number — it's a month of real days, honestly recorded."
    )

    if avg >= 4:
        observation = "You had more high-star days than low ones this month — that's not always true, and it's worth acknowledging."
        strength = "You bring consistency to the difficult moments. Even when things were hard, you showed up and wrote."
        nudge = "Next month, keep noticing what worked. The pattern matters."
    elif avg >= 3:
        observation = f"A balanced month — neither your best nor your hardest. The honesty in {top_mood} days stands out."
        strength = "You kept writing through the ordinary days — not just the dramatic ones. That's the real discipline."
        nudge = "One small thing: notice what made the good days good. It's in there somewhere."
    else:
        observation = "This was a month that asked a lot of you. The fact that you kept a record of it matters."
        strength = "You wrote through difficulty without flinching. That's a form of courage, even when it doesn't feel like it."
        nudge = "Be a little gentler with yourself next month. You don't have to earn ease."

    return MonthlyReflectionResult(
        narrative=narrative,
        observation=observation,
        strength=strength,
        nudge=nudge,
    )
