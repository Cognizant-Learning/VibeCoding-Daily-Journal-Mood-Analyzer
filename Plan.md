# Plan.md — Daily Journal & Mood Analyzer

## Phased Build Plan

---

## Phase 1 — Project Foundation
**Goal:** Establish project documentation, requirements, and architecture decisions.

- [x] Create `projectbrief.md` — original challenge brief
- [x] Create `requirements.md` — functional (FR1–FR12) and non-functional (NFR1–NFR4) requirements
- [x] Create `CLAUDE.md` — project-level instructions for Claude Code
- [x] Create `Plan.md` — this file; phased build plan
- [x] Create `prompts.md` — prompt log across all sessions

**Done-means check:**
- All documentation files present at project root
- FR1–FR12 fully enumerated with acceptance criteria in requirements.md

---

## Phase 2 — Backend Scaffold
**Goal:** Flask API running, JSON storage working, all endpoints returning correct shapes.

- [x] Create `backend/` folder with `app/` package
- [x] `requirements.txt` — flask, flask-cors, python-dotenv
- [x] `app/storage.py` — JSON file CRUD for entries, digests, trigger_insights
- [x] `app/services/analysis_service.py` — word frequency, entry summarisation
- [x] `app/services/ai_service.py` — rule-based mood analysis + templated insights
- [x] `app/main.py` — Flask app with all API routes
- [x] `app/schemas/entry.py` — Pydantic input/output schemas
- [x] `backend/data/` auto-created on first run

**Done-means check:**
- `python -m app.main` starts without errors
- `GET /health` returns `{"status": "ok"}`
- `POST /api/entries` with text returns entry with `ai_mood_label` and `ai_insight`
- `GET /api/entries/calendar` returns array of `{id, entry_date, emoji}`
- `GET /api/entries/trends?range=7d` returns trend points

---

## Phase 3 — Frontend Scaffold
**Goal:** React app running, connected to backend, routing working.

- [x] `frontend/package.json` — React, Vite, TypeScript, Zustand, Recharts, Axios, React Router
- [x] `frontend/vite.config.ts` + `tsconfig.json`
- [x] `frontend/src/types/index.ts` — shared TypeScript interfaces + `MOOD_EMOJIS` constant
- [x] `frontend/src/api/entries.ts` + `api/insights.ts` — Axios API clients
- [x] `frontend/src/store/entriesSlice.ts` + `store/uiSlice.ts` — Zustand state
- [x] `frontend/.env` — `VITE_API_URL=http://localhost:8000`
- [x] `npm install` completed successfully

**Done-means check:**
- `npm run dev` starts without errors at `http://localhost:5173`
- Browser loads the app without console errors

---

## Phase 4 — Core Components & Pages
**Goal:** All UI components built; primary user flow (write → save → insight) works end to end.

### Entry Flow (FR1–FR5)
- [x] `EmojiPicker.tsx` — 8 large tappable emoji buttons with `aria-pressed`
- [x] `StarRating.tsx` — 5 SVG star buttons, hover states, no `<select>`
- [x] `JournalTextArea.tsx` — textarea with serif font, focus styling
- [x] `NewEntryPage.tsx` — orchestrates form, calls `createEntry()`, navigates to insight

### Daily Insight (FR9)
- [x] `DailyInsightCard.tsx` — mood word of day + AI insight paragraph + divergence note
- [x] `DailyInsightPage.tsx` — reads `selectedEntry` from Zustand, renders card

### History (FR7)
- [x] `CalendarView.tsx` — manual month grid, emoji per day, keyboard navigable
- [x] `EntryModal.tsx` — overlay showing full entry + AI insight
- [x] `EntryCard.tsx` — reusable entry display with edit/delete buttons
- [x] `HistoryPage.tsx` — calendar + reverse-chronological list + delete confirmation

### Dashboard / Trends (FR8, FR10–FR12)
- [x] `StarTrendChart.tsx` — Recharts LineChart for star scores
- [x] `EmojiBreakdown.tsx` — Recharts BarChart for emoji frequency
- [x] `MoodCurve.tsx` — AI mood trend (positive/neutral/negative) line chart
- [x] `WeeklyDigestCard.tsx` — narrative + three words + pattern observation
- [x] `TriggerInsightCard.tsx` — high/low day pattern sentences
- [x] `MonthlyReflectionCard.tsx` — monthly arc + observation + strength + nudge
- [x] `DashboardPage.tsx` — all charts + generate buttons for digest/reflection/triggers

### Layout & Common
- [x] `AppShell.tsx` — sticky header nav (Write / History / Trends)
- [x] `LoadingSpinner.tsx`, `ErrorBanner.tsx`, `ConfirmDialog.tsx`
- [x] `styles/tokens.css` — warm CSS custom properties
- [x] `styles/global.css` — reset + base styles

**Done-means check:**
- Write a journal entry → emoji + stars selected → save → redirected to `/insight/:id`
- Insight page shows mood word + AI paragraph
- History page shows calendar with emoji dots on entry days
- Dashboard shows trend charts
- "Generate Weekly Digest" button produces a narrative card

---

## Phase 5 — Integration & Verification
**Goal:** Full end-to-end verified, both servers running, data persists across reloads.

- [x] Backend `python -m app.main` starts on port 8000
- [x] Frontend `npm run dev` starts on port 5173
- [x] `POST /api/entries` tested — returns AI mood label and insight
- [x] `GET /health` confirmed `200 OK`
- [x] Frontend `200 OK` confirmed
- [x] `backend/data/entries.json` auto-created on first entry
- [ ] Verify edit/delete flow works (edit entry → AI re-runs)
- [ ] Verify divergence note appears when emoji mood ≠ text sentiment
- [ ] Verify trigger insights available after 7+ entries

**Done-means check:**
- All 12 FRs exercisable in the running app
- Data survives browser refresh (stored in backend JSON files)
- No console errors in browser DevTools on primary flow

---

## Phase 6 — Polish & Documentation (optional)
**Goal:** Production-ready hardening and documentation.

- [ ] Add error boundaries in React for graceful failures
- [ ] Add loading states for all async operations
- [ ] Mobile responsive testing (iPhone viewport)
- [ ] Update `README.md` with full setup instructions
- [ ] Add `backend/data/.gitignore` to exclude journal data from git
- [ ] Consider adding Claude API key support as opt-in enhancement to ai_service.py

---

## Architecture Decisions Log

| Decision | Chosen | Rationale |
|---|---|---|
| Storage | JSON files | No PostgreSQL installed; single-user app; zero setup |
| AI | Rule-based keyword analysis | No Anthropic API key; Python 3.14 incompatible with anthropic SDK |
| Backend | Flask (not FastAPI) | Python 3.14 has no pre-built pydantic-core wheel; Flask has no compiled deps |
| Frontend state | Zustand | Lightweight; avoids React Query complexity for single-user app |
| Charts | Recharts | React-native, TypeScript-friendly, tree-shakable |
| No auth | Single user | Confirmed requirement; CORS is only boundary |
