# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A full-stack Daily Journal & Mood Analyzer. Users write journal entries, select a mood emoji and star rating, and receive AI-generated mood analysis with insights. See [projectbrief.md](projectbrief.md) and [requirements.md](requirements.md) for full requirements.

**Storage decision:** requirements.md specifies localStorage-only, but the implemented stack uses JSON file storage on a Flask backend by deliberate decision (no PostgreSQL required).

**AI decision:** requirements.md specifies Claude API, but the implemented stack uses rule-based keyword sentiment analysis (no API key required).

---

## Tech Stack

- **Frontend:** React 18 + Vite + TypeScript, Zustand (state), React Router v6, Recharts (charts), Axios
- **Backend:** Python Flask 3.1, python-dotenv, flask-cors
- **Storage:** JSON files in `backend/data/` (no database required)
- **AI:** Rule-based keyword sentiment analysis (no external API)

---

## Repository Structure

```
/
├── backend/
│   ├── app/
│   │   ├── main.py              Flask app — all API routes defined here
│   │   ├── storage.py           JSON file CRUD (entries, digests, triggers)
│   │   ├── config.py            Settings via pydantic-settings (CORS_ORIGINS, ENV)
│   │   ├── schemas/entry.py     Pydantic schemas (input validation + response shapes)
│   │   └── services/
│   │       ├── ai_service.py    Keyword-based mood analysis + templated insights
│   │       └── analysis_service.py  Word frequency, entry summarisation helpers
│   ├── data/                    Auto-created; holds entries.json, digests.json, trigger_insights.json
│   ├── venv/                    Python virtual environment
│   └── requirements.txt         flask, flask-cors, python-dotenv
└── frontend/
    └── src/
        ├── api/                 Axios clients: entries.ts, insights.ts
        ├── store/               Zustand slices: entriesSlice.ts, uiSlice.ts
        ├── types/index.ts       TypeScript interfaces + MOOD_EMOJIS constant
        ├── components/          entry/, insight/, history/, dashboard/, common/, layout/
        └── pages/               NewEntryPage, DailyInsightPage, HistoryPage, DashboardPage
```

---

## Dev Commands

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt --trusted-host pypi.org --trusted-host files.pythonhosted.org
python -m app.main             # runs on http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
# frontend/.env must contain: VITE_API_URL=http://localhost:8000
npm run dev                    # runs on http://localhost:5173
npm run build
npm run lint
```

---

## Key Architectural Notes

**AI analysis (no API key):** `ai_service.py` scores text via keyword matching (positive/negative word lists), maps the score to a mood label (`grateful`, `content`, `reflective`, `restless`, `heavy`, etc.), and picks from pre-written insight templates. Divergence detection compares declared emoji/star sentiment vs detected mood — flags if gap > 0.5.

**Post-save flow:** `POST /api/entries` runs mood analysis + divergence synchronously, stores the result in the JSON file, then checks `count % 7 == 0` to auto-trigger a weekly digest.

**Frontend state:** Zustand `entriesSlice` stores the latest saved entry as `selectedEntry`. After save, the app navigates to `/insight/:id` and reads `selectedEntry` directly — no second fetch needed.

**JSON storage:** All data lives in `backend/data/`. Three files: `entries.json`, `digests.json`, `trigger_insights.json`. No migration step needed — files are created on first run.

**Single user, no auth.** CORS is the only security boundary.

---

## Environment Variables

**`frontend/.env`**
```
VITE_API_URL=http://localhost:8000
```

**`backend/.env`** (optional — all have defaults)
```
CORS_ORIGINS=http://localhost:5173
ENV=development
PORT=8000
```

---

## API Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/entries` | Create entry + AI analysis |
| GET | `/api/entries` | List entries (`?limit=&offset=`) |
| GET | `/api/entries/<id>` | Single entry |
| PATCH | `/api/entries/<id>` | Edit (re-runs AI if text changed) |
| DELETE | `/api/entries/<id>` | Delete |
| GET | `/api/entries/calendar` | Date/emoji array for calendar view |
| GET | `/api/entries/trends` | Trend data (`?range=7d\|30d`) |
| POST/GET | `/api/insights/weekly` | Generate/fetch weekly digest |
| POST/GET | `/api/insights/monthly` | Generate/fetch monthly reflection |
| POST/GET | `/api/insights/triggers` | Compute/fetch trigger insights (min 7 entries) |
