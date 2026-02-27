"""JSON file-based persistence layer.

Each collection is stored as a JSON array in backend/data/<name>.json.
Provides simple CRUD helpers used by the routers.
"""
import json
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

# Data files stored in backend/data/ by default; override with DATA_DIR env var
DATA_DIR = Path(os.getenv("DATA_DIR", Path(__file__).parent.parent / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)

ENTRIES_FILE = "entries.json"
DIGESTS_FILE = "digests.json"
TRIGGERS_FILE = "trigger_insights.json"


# ── Low-level helpers ──────────────────────────────────────────────────────────

def _path(filename: str) -> Path:
    return DATA_DIR / filename


def _load(filename: str) -> list[dict]:
    p = _path(filename)
    if not p.exists():
        return []
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return []


def _save(filename: str, data: list[dict]) -> None:
    _path(filename).write_text(
        json.dumps(data, indent=2, default=str, ensure_ascii=False),
        encoding="utf-8",
    )


def _now() -> str:
    return datetime.now(tz=timezone.utc).isoformat()


# ── Entries ────────────────────────────────────────────────────────────────────

def list_entries(limit: int = 50, offset: int = 0) -> list[dict]:
    data = _load(ENTRIES_FILE)
    data.sort(key=lambda e: e.get("created_at", ""), reverse=True)
    return data[offset : offset + limit]


def get_entry(entry_id: str) -> dict | None:
    return next((e for e in _load(ENTRIES_FILE) if e["id"] == entry_id), None)


def create_entry(payload: dict) -> dict:
    data = _load(ENTRIES_FILE)
    now = _now()
    entry: dict[str, Any] = {
        "id": str(uuid.uuid4()),
        "created_at": now,
        "updated_at": now,
        **payload,
        "divergence_flag": payload.get("divergence_flag", False),
        "divergence_note": payload.get("divergence_note"),
        "ai_mood_label": payload.get("ai_mood_label"),
        "ai_insight": payload.get("ai_insight"),
    }
    data.append(entry)
    _save(ENTRIES_FILE, data)
    return entry


def update_entry(entry_id: str, updates: dict) -> dict | None:
    data = _load(ENTRIES_FILE)
    for i, e in enumerate(data):
        if e["id"] == entry_id:
            data[i] = {**e, **updates, "updated_at": _now()}
            _save(ENTRIES_FILE, data)
            return data[i]
    return None


def delete_entry(entry_id: str) -> bool:
    data = _load(ENTRIES_FILE)
    filtered = [e for e in data if e["id"] != entry_id]
    if len(filtered) == len(data):
        return False
    _save(ENTRIES_FILE, filtered)
    return True


def calendar_entries() -> list[dict]:
    return [
        {"id": e["id"], "entry_date": e["entry_date"], "emoji": e.get("emoji")}
        for e in _load(ENTRIES_FILE)
    ]


def trend_entries(days: int) -> list[dict]:
    from datetime import date, timedelta
    cutoff = (date.today() - timedelta(days=days)).isoformat()
    data = _load(ENTRIES_FILE)
    return sorted(
        [e for e in data if e.get("entry_date", "") >= cutoff],
        key=lambda e: e.get("entry_date", ""),
    )


def count_entries() -> int:
    return len(_load(ENTRIES_FILE))


# ── Digests ────────────────────────────────────────────────────────────────────

def save_digest(digest: dict) -> dict:
    data = _load(DIGESTS_FILE)
    digest = {"id": str(uuid.uuid4()), "created_at": _now(), **digest}
    data.append(digest)
    _save(DIGESTS_FILE, data)
    return digest


def latest_digest(digest_type: str) -> dict | None:
    data = _load(DIGESTS_FILE)
    matches = [d for d in data if d.get("digest_type") == digest_type]
    if not matches:
        return None
    return max(matches, key=lambda d: d.get("created_at", ""))


# ── Trigger Insights ──────────────────────────────────────────────────────────

def save_triggers(high: dict, low: dict) -> tuple[dict, dict]:
    data = _load(TRIGGERS_FILE)
    from datetime import date
    today = date.today().isoformat()
    high_rec = {"id": str(uuid.uuid4()), "created_at": _now(), "insight_type": "high", "computed_at": today, **high}
    low_rec = {"id": str(uuid.uuid4()), "created_at": _now(), "insight_type": "low", "computed_at": today, **low}
    data.extend([high_rec, low_rec])
    _save(TRIGGERS_FILE, data)
    return high_rec, low_rec


def latest_trigger(insight_type: str) -> dict | None:
    data = _load(TRIGGERS_FILE)
    matches = [d for d in data if d.get("insight_type") == insight_type]
    if not matches:
        return None
    return max(matches, key=lambda d: d.get("created_at", ""))
