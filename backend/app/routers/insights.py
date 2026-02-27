from datetime import date

from fastapi import APIRouter, HTTPException

from app import storage
from app.schemas.entry import DigestResponse, TriggerInsightResponse, TriggerInsightsBundle
from app.services import ai_service
from app.services.analysis_service import (
    build_entries_summary,
    compute_trigger_word_lists,
    get_month_range,
)

router = APIRouter(prefix="/api/insights", tags=["insights"])

MIN_ENTRIES_FOR_TRIGGERS = 7


# ── Weekly Digest ──────────────────────────────────────────────────────────────

def _generate_weekly_digest_internal() -> dict:
    entries = storage.list_entries(limit=7)
    if not entries:
        raise ValueError("No entries available")

    summary = build_entries_summary(entries)
    result = ai_service.generate_weekly_digest(summary)

    dates = [e["entry_date"] for e in entries if e.get("entry_date")]
    period_start = min(dates) if dates else date.today().isoformat()
    period_end = max(dates) if dates else date.today().isoformat()

    return storage.save_digest({
        "digest_type": "weekly",
        "period_start": period_start,
        "period_end": period_end,
        "narrative": result.narrative,
        "three_words": result.three_words,
        "pattern_obs": result.pattern_obs,
        "best_moment": result.best_moment,
        "observation": None,
        "strength": None,
        "nudge": None,
        "raw_entry_ids": [e["id"] for e in entries],
    })


@router.post("/weekly", response_model=DigestResponse, status_code=201)
def generate_weekly() -> dict:
    try:
        return _generate_weekly_digest_internal()
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))


@router.get("/weekly", response_model=DigestResponse | None)
def get_weekly() -> dict | None:
    return storage.latest_digest("weekly")


# ── Monthly Reflection ─────────────────────────────────────────────────────────

@router.post("/monthly", response_model=DigestResponse, status_code=201)
def generate_monthly() -> dict:
    period_start, period_end = get_month_range(date.today())
    all_entries = storage.list_entries(limit=500)
    entries = [
        e for e in all_entries
        if period_start.isoformat() <= e.get("entry_date", "") <= period_end.isoformat()
    ]

    if not entries:
        raise HTTPException(status_code=422, detail="No entries found for this month")

    summary = build_entries_summary(entries)
    result = ai_service.generate_monthly_reflection(summary)

    return storage.save_digest({
        "digest_type": "monthly",
        "period_start": period_start.isoformat(),
        "period_end": period_end.isoformat(),
        "narrative": result.narrative,
        "three_words": None,
        "pattern_obs": None,
        "best_moment": None,
        "observation": result.observation,
        "strength": result.strength,
        "nudge": result.nudge,
        "raw_entry_ids": [e["id"] for e in entries],
    })


@router.get("/monthly", response_model=DigestResponse | None)
def get_monthly() -> dict | None:
    return storage.latest_digest("monthly")


# ── Trigger Insights ──────────────────────────────────────────────────────────

@router.post("/triggers", response_model=TriggerInsightsBundle, status_code=201)
def compute_triggers() -> TriggerInsightsBundle:
    entry_count = storage.count_entries()
    if entry_count < MIN_ENTRIES_FOR_TRIGGERS:
        raise HTTPException(
            status_code=422,
            detail=f"Need at least {MIN_ENTRIES_FOR_TRIGGERS} entries for trigger insights",
        )

    all_entries = storage.list_entries(limit=500)
    high_words, low_words = compute_trigger_word_lists(all_entries)
    result = ai_service.generate_trigger_insights(high_words, low_words)

    today = date.today().isoformat()
    high_rec, low_rec = storage.save_triggers(
        {"insight_text": result.high_insight or "Your good days have a pattern."},
        {"insight_text": result.low_insight or "Your harder days have a pattern."},
    )

    return TriggerInsightsBundle(
        high=TriggerInsightResponse.model_validate(high_rec),
        low=TriggerInsightResponse.model_validate(low_rec),
        entry_count=entry_count,
    )


@router.get("/triggers", response_model=TriggerInsightsBundle)
def get_triggers() -> TriggerInsightsBundle:
    entry_count = storage.count_entries()
    if entry_count < MIN_ENTRIES_FOR_TRIGGERS:
        raise HTTPException(
            status_code=422,
            detail=f"Need at least {MIN_ENTRIES_FOR_TRIGGERS} entries",
        )

    high = storage.latest_trigger("high")
    low = storage.latest_trigger("low")

    return TriggerInsightsBundle(
        high=TriggerInsightResponse.model_validate(high) if high else None,
        low=TriggerInsightResponse.model_validate(low) if low else None,
        entry_count=entry_count,
    )
