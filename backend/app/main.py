"""Flask backend for Daily Journal & Mood Analyzer.

All endpoints return JSON. Same API contract as the original design.
Run from backend/ directory: python -m app.main
"""
import os
from datetime import date

from flask import Flask, jsonify, request
from flask_cors import CORS

from app import storage
from app.services import ai_service
from app.services.analysis_service import (
    build_entries_summary,
    compute_trigger_word_lists,
    get_month_range,
)

app = Flask(__name__)
CORS(app, origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","))

MIN_ENTRIES_FOR_TRIGGERS = 7


def _ok(data, status=200):
    return jsonify(data), status


def _err(msg, status=400):
    return jsonify({"detail": msg}), status


# ── Health ─────────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    return _ok({"status": "ok"})


# ── Entries ────────────────────────────────────────────────────────────────────

@app.post("/api/entries")
def create_entry():
    body = request.get_json(force=True) or {}
    text = (body.get("text") or "").strip()
    if not text:
        return _err("text is required", 422)

    emoji = body.get("emoji")
    star_rating = body.get("star_rating")
    if star_rating is not None:
        star_rating = int(star_rating)
        if not (1 <= star_rating <= 5):
            return _err("star_rating must be 1-5", 422)

    entry_date = body.get("entry_date") or date.today().isoformat()

    record = {
        "entry_date": entry_date,
        "text": text,
        "emoji": emoji,
        "star_rating": star_rating,
        "ai_mood_label": None,
        "ai_insight": None,
        "divergence_flag": False,
        "divergence_note": None,
    }

    # FR4 — mood analysis
    mood = ai_service.analyse_mood(text)
    record["ai_mood_label"] = mood.mood_label
    record["ai_insight"] = mood.insight

    # FR5 — divergence detection
    if emoji and star_rating and mood.mood_label:
        div = ai_service.detect_divergence(text, emoji, star_rating, mood.mood_label)
        record["divergence_flag"] = div.divergence
        record["divergence_note"] = div.note

    entry = storage.create_entry(record)

    # Auto weekly digest every 7 entries
    count = storage.count_entries()
    if count > 0 and count % 7 == 0:
        try:
            _do_generate_weekly()
        except Exception:
            pass

    return _ok(entry, 201)


@app.get("/api/entries")
def list_entries():
    limit = int(request.args.get("limit", 50))
    offset = int(request.args.get("offset", 0))
    return _ok(storage.list_entries(limit=limit, offset=offset))


@app.get("/api/entries/calendar")
def calendar_entries():
    return _ok(storage.calendar_entries())


@app.get("/api/entries/trends")
def trends():
    range_param = request.args.get("range", "7d")
    days = 30 if range_param == "30d" else 7
    rows = storage.trend_entries(days)
    points = [
        {
            "entry_date": r["entry_date"],
            "star_rating": r.get("star_rating"),
            "ai_mood_label": r.get("ai_mood_label"),
        }
        for r in rows
    ]
    return _ok({"range": range_param, "data": points})


@app.get("/api/entries/<entry_id>")
def get_entry(entry_id):
    entry = storage.get_entry(entry_id)
    if not entry:
        return _err("Entry not found", 404)
    return _ok(entry)


@app.patch("/api/entries/<entry_id>")
def update_entry(entry_id):
    existing = storage.get_entry(entry_id)
    if not existing:
        return _err("Entry not found", 404)

    body = request.get_json(force=True) or {}
    updates = {}
    text_changed = False

    if body.get("text"):
        updates["text"] = body["text"].strip()
        text_changed = updates["text"] != existing.get("text")
    if "emoji" in body:
        updates["emoji"] = body["emoji"]
    if body.get("star_rating") is not None:
        updates["star_rating"] = int(body["star_rating"])

    if text_changed:
        text = updates["text"]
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
    return _ok(entry)


@app.delete("/api/entries/<entry_id>")
def delete_entry(entry_id):
    if not storage.delete_entry(entry_id):
        return _err("Entry not found", 404)
    return "", 204


# ── Insights ──────────────────────────────────────────────────────────────────

def _do_generate_weekly():
    entries = storage.list_entries(limit=7)
    if not entries:
        raise ValueError("No entries available")
    summary = build_entries_summary(entries)
    result = ai_service.generate_weekly_digest(summary)
    dates = [e["entry_date"] for e in entries if e.get("entry_date")]
    return storage.save_digest({
        "digest_type": "weekly",
        "period_start": min(dates) if dates else date.today().isoformat(),
        "period_end": max(dates) if dates else date.today().isoformat(),
        "narrative": result.narrative,
        "three_words": result.three_words,
        "pattern_obs": result.pattern_obs,
        "best_moment": result.best_moment,
        "observation": None,
        "strength": None,
        "nudge": None,
        "raw_entry_ids": [e["id"] for e in entries],
    })


@app.post("/api/insights/weekly")
def generate_weekly():
    try:
        return _ok(_do_generate_weekly(), 201)
    except ValueError as e:
        return _err(str(e), 422)


@app.get("/api/insights/weekly")
def get_weekly():
    return _ok(storage.latest_digest("weekly"))


@app.post("/api/insights/monthly")
def generate_monthly():
    period_start, period_end = get_month_range(date.today())
    all_entries = storage.list_entries(limit=500)
    entries = [
        e for e in all_entries
        if period_start.isoformat() <= e.get("entry_date", "") <= period_end.isoformat()
    ]
    if not entries:
        return _err("No entries found for this month", 422)
    summary = build_entries_summary(entries)
    result = ai_service.generate_monthly_reflection(summary)
    digest = storage.save_digest({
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
    return _ok(digest, 201)


@app.get("/api/insights/monthly")
def get_monthly():
    return _ok(storage.latest_digest("monthly"))


@app.post("/api/insights/triggers")
def compute_triggers():
    entry_count = storage.count_entries()
    if entry_count < MIN_ENTRIES_FOR_TRIGGERS:
        return _err(f"Need at least {MIN_ENTRIES_FOR_TRIGGERS} entries", 422)
    all_entries = storage.list_entries(limit=500)
    high_words, low_words = compute_trigger_word_lists(all_entries)
    result = ai_service.generate_trigger_insights(high_words, low_words)
    high_rec, low_rec = storage.save_triggers(
        {"insight_text": result.high_insight or "Your good days have a pattern."},
        {"insight_text": result.low_insight or "Your harder days have a pattern."},
    )
    return _ok({"high": high_rec, "low": low_rec, "entry_count": entry_count}, 201)


@app.get("/api/insights/triggers")
def get_triggers():
    entry_count = storage.count_entries()
    if entry_count < MIN_ENTRIES_FOR_TRIGGERS:
        return _err(f"Need at least {MIN_ENTRIES_FOR_TRIGGERS} entries", 422)
    high = storage.latest_trigger("high")
    low = storage.latest_trigger("low")
    return _ok({"high": high, "low": low, "entry_count": entry_count})


if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    debug = os.getenv("ENV", "development") == "development"
    print(f"\n Daily Journal API at http://localhost:{port}")
    print(f" Health check at    http://localhost:{port}/health\n")
    app.run(host="0.0.0.0", port=port, debug=debug)
