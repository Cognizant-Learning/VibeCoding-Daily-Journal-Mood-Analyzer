from datetime import date

from fastapi import APIRouter, BackgroundTasks, HTTPException

from app import storage
from app.schemas.entry import (
    CalendarEntry,
    EntryCreate,
    EntryResponse,
    EntryUpdate,
    TrendPoint,
    TrendsResponse,
)
from app.services import ai_service

router = APIRouter(prefix="/api/entries", tags=["entries"])


def _trigger_weekly_digest_if_needed() -> None:
    from app.routers.insights import _generate_weekly_digest_internal
    count = storage.count_entries()
    if count > 0 and count % 7 == 0:
        _generate_weekly_digest_internal()


@router.post("", response_model=EntryResponse, status_code=201)
def create_entry(payload: EntryCreate, background_tasks: BackgroundTasks) -> dict:
    entry_date = (payload.entry_date or date.today()).isoformat()

    record: dict = {
        "entry_date": entry_date,
        "text": payload.text,
        "emoji": payload.emoji,
        "star_rating": payload.star_rating,
        "ai_mood_label": None,
        "ai_insight": None,
        "divergence_flag": False,
        "divergence_note": None,
    }

    # FR4 — mood analysis
    mood = ai_service.analyse_mood(payload.text)
    record["ai_mood_label"] = mood.mood_label
    record["ai_insight"] = mood.insight

    # FR5 — divergence detection
    if payload.emoji and payload.star_rating and mood.mood_label:
        div = ai_service.detect_divergence(
            payload.text, payload.emoji, payload.star_rating, mood.mood_label
        )
        record["divergence_flag"] = div.divergence
        record["divergence_note"] = div.note

    entry = storage.create_entry(record)
    background_tasks.add_task(_trigger_weekly_digest_if_needed)
    return entry


@router.get("", response_model=list[EntryResponse])
def list_entries(limit: int = 50, offset: int = 0) -> list[dict]:
    return storage.list_entries(limit=limit, offset=offset)


@router.get("/calendar", response_model=list[CalendarEntry])
def calendar_entries() -> list[dict]:
    return storage.calendar_entries()


@router.get("/trends", response_model=TrendsResponse)
def trends(range: str = "7d") -> TrendsResponse:
    days = 30 if range == "30d" else 7
    rows = storage.trend_entries(days)
    points = [
        TrendPoint(
            entry_date=r["entry_date"],
            star_rating=r.get("star_rating"),
            ai_mood_label=r.get("ai_mood_label"),
        )
        for r in rows
    ]
    return TrendsResponse(range=range, data=points)


@router.get("/{entry_id}", response_model=EntryResponse)
def get_entry(entry_id: str) -> dict:
    entry = storage.get_entry(entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    return entry


@router.patch("/{entry_id}", response_model=EntryResponse)
def update_entry(entry_id: str, payload: EntryUpdate) -> dict:
    existing = storage.get_entry(entry_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Entry not found")

    updates: dict = {}
    text_changed = payload.text is not None and payload.text != existing.get("text")

    if payload.text is not None:
        updates["text"] = payload.text
    if payload.emoji is not None:
        updates["emoji"] = payload.emoji
    if payload.star_rating is not None:
        updates["star_rating"] = payload.star_rating

    if text_changed:
        text = payload.text or existing["text"]
        mood = ai_service.analyse_mood(text)
        updates["ai_mood_label"] = mood.mood_label
        updates["ai_insight"] = mood.insight
        emoji = updates.get("emoji") or existing.get("emoji")
        stars = updates.get("star_rating") or existing.get("star_rating")
        if emoji and stars and mood.mood_label:
            div = ai_service.detect_divergence(text, emoji, stars, mood.mood_label)
            updates["divergence_flag"] = div.divergence
            updates["divergence_note"] = div.note

    entry = storage.update_entry(entry_id, updates)
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    return entry


@router.delete("/{entry_id}", status_code=204)
def delete_entry(entry_id: str) -> None:
    if not storage.delete_entry(entry_id):
        raise HTTPException(status_code=404, detail="Entry not found")
