from datetime import date, datetime
from typing import Any

from pydantic import BaseModel, Field


# ── Entry schemas ──────────────────────────────────────────────────────────────

class EntryCreate(BaseModel):
    text: str = Field(..., min_length=1)
    emoji: str | None = None
    star_rating: int | None = Field(None, ge=1, le=5)
    entry_date: date | None = None  # defaults to today server-side if omitted


class EntryUpdate(BaseModel):
    text: str | None = Field(None, min_length=1)
    emoji: str | None = None
    star_rating: int | None = Field(None, ge=1, le=5)


class EntryResponse(BaseModel):
    id: Any  # UUID stored as string in JSON
    created_at: str
    updated_at: str
    entry_date: str
    text: str
    emoji: str | None
    star_rating: int | None
    ai_mood_label: str | None
    ai_insight: str | None
    divergence_flag: bool
    divergence_note: str | None

    model_config = {"from_attributes": True}


class CalendarEntry(BaseModel):
    id: Any
    entry_date: str
    emoji: str | None


class TrendPoint(BaseModel):
    entry_date: str
    star_rating: int | None
    ai_mood_label: str | None


class TrendsResponse(BaseModel):
    range: str
    data: list[TrendPoint]


# ── Digest schemas ─────────────────────────────────────────────────────────────

class DigestResponse(BaseModel):
    id: Any
    created_at: str
    digest_type: str
    period_start: str
    period_end: str
    narrative: str | None
    three_words: str | None
    pattern_obs: str | None
    best_moment: str | None
    observation: str | None
    strength: str | None
    nudge: str | None

    model_config = {"from_attributes": True}


# ── Trigger insight schemas ────────────────────────────────────────────────────

class TriggerInsightResponse(BaseModel):
    id: Any
    created_at: str
    insight_type: str
    insight_text: str
    computed_at: str

    model_config = {"from_attributes": True}


class TriggerInsightsBundle(BaseModel):
    high: TriggerInsightResponse | None
    low: TriggerInsightResponse | None
    entry_count: int
