# prompts.md — Complete Prompt Log

This file records all prompts used across all sessions for the Daily Journal & Mood Analyzer project.

---

## Session 1 — Project Initialisation

### Prompt 1
```
claude
```
*Initial invocation of Claude Code in the project directory.*

---

### Prompt 2
```
Reference projectbrief.md
```
*Requested Claude to read and summarise the project brief.*

---

### Prompt 3 — /init skill
```
/init
```
*Invoked the built-in `/init` skill to analyse the codebase and generate an initial `CLAUDE.md` file with commands, architecture, and structure.*

---

### Prompt 4 — Architecture Confirmation
```
as a senior developer, based on the projectbrief.md and requirements.md files, develop the web
application using tech stack react as frontend and python + fast api for backend and database for
postgresql with respective application folders use AI Toolkit for automatically analyse the mood.
Confirm the understanding before proceed
```

**Clarification questions answered:**
- Storage: FastAPI + PostgreSQL (override requirements.md localStorage spec)
- AI Toolkit: Claude API (Anthropic SDK)

---

## Session 2 — Full Application Build

### Prompt 5 — Full-Stack Implementation
*(Approved plan — proceeded to implement)*

**Plan approved covering:**
- React + Vite + TypeScript frontend
- Python FastAPI backend (later switched to Flask)
- PostgreSQL storage (later switched to JSON files)
- Claude API AI analysis (later switched to rule-based)
- All 12 functional requirements (FR1–FR12)

**Files created — Backend:**
- `backend/requirements.txt`
- `backend/app/config.py`
- `backend/app/database.py`
- `backend/app/dependencies.py`
- `backend/app/models/__init__.py`
- `backend/app/models/entry.py`
- `backend/app/schemas/__init__.py`
- `backend/app/schemas/entry.py`
- `backend/app/services/__init__.py`
- `backend/app/services/ai_service.py`
- `backend/app/services/analysis_service.py`
- `backend/app/routers/__init__.py`
- `backend/app/routers/entries.py`
- `backend/app/routers/insights.py`
- `backend/app/main.py`
- `backend/alembic.ini`
- `backend/alembic/env.py`
- `backend/alembic/versions/001_initial_schema.py`

**Files created — Frontend:**
- `frontend/package.json`
- `frontend/vite.config.ts`
- `frontend/tsconfig.json`
- `frontend/tsconfig.node.json`
- `frontend/index.html`
- `frontend/src/types/index.ts`
- `frontend/src/api/client.ts`
- `frontend/src/api/entries.ts`
- `frontend/src/api/insights.ts`
- `frontend/src/store/entriesSlice.ts`
- `frontend/src/store/uiSlice.ts`
- `frontend/src/styles/tokens.css`
- `frontend/src/styles/global.css`
- `frontend/src/components/layout/AppShell.tsx`
- `frontend/src/components/common/LoadingSpinner.tsx`
- `frontend/src/components/common/ErrorBanner.tsx`
- `frontend/src/components/common/ConfirmDialog.tsx`
- `frontend/src/components/entry/EmojiPicker.tsx`
- `frontend/src/components/entry/StarRating.tsx`
- `frontend/src/components/entry/JournalTextArea.tsx`
- `frontend/src/components/entry/EntryCard.tsx`
- `frontend/src/components/insight/DailyInsightCard.tsx`
- `frontend/src/components/insight/WeeklyDigestCard.tsx`
- `frontend/src/components/insight/TriggerInsightCard.tsx`
- `frontend/src/components/insight/MonthlyReflectionCard.tsx`
- `frontend/src/components/history/EntryModal.tsx`
- `frontend/src/components/history/CalendarView.tsx`
- `frontend/src/components/dashboard/StarTrendChart.tsx`
- `frontend/src/components/dashboard/EmojiBreakdown.tsx`
- `frontend/src/components/dashboard/MoodCurve.tsx`
- `frontend/src/pages/NewEntryPage.tsx`
- `frontend/src/pages/DailyInsightPage.tsx`
- `frontend/src/pages/HistoryPage.tsx`
- `frontend/src/pages/DashboardPage.tsx`
- `frontend/src/App.tsx`
- `frontend/src/main.tsx`

**Files created — Root:**
- `.env.example`
- `CLAUDE.md`

---

## Session 3 — Runtime Environment Fix

### Prompt 6 — Run the Application
```
we can able to see the application files created under respective folder. now, we want to run the
application., to verify the functionality
```

**Issues discovered and resolved:**
1. PostgreSQL not installed → switched to JSON file storage
2. No Anthropic API key → switched to rule-based mood analysis
3. Python 3.14 incompatible with `pydantic-core` (needs Rust compilation) → switched from FastAPI to Flask
4. Windows console UnicodeEncodeError on `→` character → fixed print statement

**Clarification questions answered:**
- Storage: Use JSON file or local storage (no PostgreSQL)
- AI: Use alternative way (no API key)

**Files updated:**
- `backend/requirements.txt` — replaced with flask, flask-cors, python-dotenv
- `backend/app/config.py` — removed database_url, anthropic_api_key
- `backend/app/storage.py` — NEW: JSON file CRUD layer
- `backend/app/services/ai_service.py` — rewritten: keyword-based mood analysis
- `backend/app/services/analysis_service.py` — updated: works with dicts not ORM
- `backend/app/schemas/entry.py` — updated: string types instead of UUID/date objects
- `backend/app/main.py` — rewritten: Flask app replacing FastAPI
- `backend/app/routers/entries.py` — rewritten: uses storage.py
- `backend/app/routers/insights.py` — rewritten: uses storage.py
- `frontend/.env` — created: VITE_API_URL=http://localhost:8000

**Verification:**
- Backend `python -m app.main` → running on port 8000
- Frontend `npm run dev` → running on port 5173
- `POST /api/entries` → returns `ai_mood_label: "grateful"` with insight paragraph
- Both `GET /health` and `GET http://localhost:5173` return `200 OK`

---

## Session 4 — Documentation Completion

### Prompt 7 — Documentation Audit
```
Make sure all below files created or updated in the project folder
[ ] projectbrief.md — original brief (provided, do not modify)
[ ] CLAUDE.md — project-level Claude Code instructions
[ ] requirements.md — extracted and refined requirements
[ ] Plan.md — phased build plan with done-means checks
[ ] prompts.md — complete log of all prompts across all missions, including a dedicated
    Plugins/Hooks/Skills section
```

**Files updated/created:**
- `CLAUDE.md` — updated to reflect Flask/JSON/rule-based AI stack (was FastAPI/PostgreSQL/Claude)
- `Plan.md` — NEW: 6-phase build plan with done-means checks and architecture decisions log
- `prompts.md` — NEW: this file

---

## Plugins / Hooks / Skills

### Skills Used

| Skill | Invocation | Purpose |
|---|---|---|
| `/init` | `Prompt 3` | Auto-analyse codebase and generate `CLAUDE.md` with commands and architecture |

### How `/init` Works
The `/init` skill is a built-in Claude Code skill that:
1. Scans the current repository for existing files (package.json, config files, source code)
2. Identifies the tech stack, build commands, test commands, and project structure
3. Generates a `CLAUDE.md` file at the project root with:
   - Common dev commands (build, lint, test, run single test)
   - High-level architecture description
   - Important patterns and conventions

### Hooks
No custom hooks were configured for this project. To add hooks, edit `.claude/settings.json`:
```json
{
  "hooks": {
    "PreToolUse": [...],
    "PostToolUse": [...],
    "Notification": [...]
  }
}
```

### MCP Servers
No MCP (Model Context Protocol) servers were configured for this project.

---

## AI Analysis Approach Notes

The original design called for Claude API (`claude-sonnet-4-6`) with structured JSON prompts for:
- **FR4** — Mood label + 2-3 sentence insight
- **FR5** — Divergence detection between declared mood and text sentiment
- **FR10** — Weekly narrative digest
- **FR11** — Trigger word insights
- **FR12** — Monthly reflection card

The implemented approach uses **rule-based keyword analysis** in `backend/app/services/ai_service.py`:
- Positive/negative word lists for sentiment scoring
- Mood label mapped from compound score (8 labels: grateful → heavy)
- Templated insights (3 variants per label, selected by hash of score)
- Divergence detection via emoji sentiment mapping vs label sentiment
- Weekly/monthly digests generated from aggregate star averages and dominant mood

To upgrade to Claude API in future: replace `ai_service.py` with the original Claude-based version and set `ANTHROPIC_API_KEY` in `backend/.env`. No other files need to change.
