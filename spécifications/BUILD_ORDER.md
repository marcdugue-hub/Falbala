# Falbala — Build Order (Vertical Slices)

**Version:** 1.0  
**Date:** June 2026  
**Author:** Marc Dugué (with Claude Code)

This document defines the implementation sequence for Falbala V1 as a series of **vertical slices**. Each slice delivers one complete feature from the database layer to the UI — nothing is built horizontally (e.g. "all DB tables first"). The TDD protocol in `CLAUDE.md` is mandatory throughout.

---

## How to read this document

Each slice describes:
- **Objective** — what is deliverable and demonstrable at the end of the slice
- **Layers** — what is built, in order (DB → Service → API → Frontend)
- **Unit tests** — isolated, fast, no network/DB (or with SQLite in-memory for backend)
- **Integration tests** — full stack, real SQLite, real HTTP with `httpx.AsyncClient`
- **GUI tests** — Playwright against the Next.js dev server (`localhost:3000`)
- **Blocking prerequisite** — what must be resolved or completed before starting

### GUI testing strategy

The coding agent is not multimodal. **Playwright** is the GUI test framework — it does not require vision. Tests query the DOM using ARIA roles, text content, and `data-testid` attributes:

```ts
// Example — no vision needed
await page.getByRole('button', { name: 'Add a task' }).click()
await expect(page.getByRole('heading', { name: 'To do' })).toBeVisible()
```

Playwright tests run against the Next.js dev server (`npm run dev` on `localhost:3000`). They exercise the real React components and communicate with a test FastAPI instance backed by a temporary SQLite file. Tests live in `test/integration/` alongside the pytest integration tests.

For Tauri-level GUI testing (native window, file picker, wake lock), `tauri-driver` + Playwright WebDriver protocol is deferred to **Slice 15** (packaging). All feature GUI testing is done against the standalone Next.js app.

---

## Slice 0 — Foundation & Test Infrastructure

**Objective:** A running Next.js app and FastAPI server, connected, with all test harnesses wired and returning green on empty stubs.

**Blocking prerequisite:** None.

### Layers

#### 1. Database (`db/`)
- `db/schema.sql` — all tables defined up front (tasks, projects, habits, habit_entries, journal_entries, documents, routines, conversations, messages, mcp_servers, agent_memory, user_settings, calendar_events, calendar_sources). All use UUID primary keys. Migrations via `db/migrations/`.
- `db/connection.py` — SQLite connection pool with WAL mode enabled.
- `db/init.py` — runs schema on first launch, applies any pending migrations.

#### 2. Backend (`app/`)
- `app/api/main.py` — FastAPI app with CORS configured for `localhost:3000`, health endpoint `GET /api/health → { status: "ok" }`.
- Stub routers for all modules (tasks, habits, journal, calendar, documents, routines, agent, settings, mcp) — each returns `501 Not Implemented` for now.

#### 3. Frontend (`frontend/`)
- Bootstrap Next.js 14 with App Router, TypeScript, Tailwind CSS.
- `next.config.js` — set `output: 'export'` (static export for Tauri). **Resolves the open decision in `AGENTS_NOTES.md`.**
- Install: `next-intl`, `zustand`, `@tanstack/react-query`, `@dnd-kit/core`, `@dnd-kit/sortable`, `date-fns`.
- Copy `cadrage/design_handoff_falbala/tokens.css` into `frontend/src/app/globals.css` (import tokens, set up Tailwind custom properties).
- Font loading: Cormorant Garamond, DM Sans, DM Mono, Caveat via `next/font` or `@fontsource`.
- `frontend/src/lib/api.ts` — base fetch client pointing to `http://localhost:8000/api`.
- Single empty `app/page.tsx` rendering "Falbala" in Cormorant.
- i18n setup: `next-intl` with `fr/` and `en/` message files.

#### 4. Tauri (`src-tauri/`)
- Init Tauri project. Configure `tauri.conf.json` to point at `http://localhost:3000` for dev and `../frontend/out` for production.
- No Rust commands implemented yet — shell only.

#### 5. Test harnesses
- **pytest**: `pyproject.toml` or `pytest.ini` with `test/app/` and `test/agent/` paths, `httpx` + `pytest-asyncio` installed.
- **Vitest**: `frontend/vitest.config.ts`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`.
- **Playwright**: `playwright.config.ts` at repo root, targeting `localhost:3000`, using Chromium. Install `@playwright/test`. Test files in `test/integration/`.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_health.py` | `GET /api/health` returns 200 with `{ status: "ok" }` |
| `test/app/test_db.py` | Connection pool initialises, schema is applied, all expected tables exist |
| `test/frontend/lib/api.test.ts` | API client base URL is correct, adds Content-Type header |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/integration/health.spec.ts` | Playwright: navigate to `localhost:3000`, page title is "Falbala" |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/foundation.spec.ts` | Page loads without JS errors; at least one element with `data-testid="app-root"` is visible |

---

## Slice 1 — App Shell & Navigation

**Objective:** A working navigation rail (default) with all 8 nav items, clickable, switching views. Settings screen with language toggle and first name input, wired to the backend.

**Blocking prerequisite:** Slice 0 complete.

### Layers

#### 1. Database
- `db/schema.sql` — `user_settings` table already defined in Slice 0.

#### 2. Backend (`app/api/settings.py`, `app/settings/`)
- `GET /api/settings` — returns the single settings row (creates it with defaults on first call).
- `PUT /api/settings` — updates fields; returns updated row.
- `app/settings/service.py` — read/write logic; imports `db.connection`.

#### 3. Zustand store (`frontend/src/stores/`)
- `appStore.ts` — holds `view`, `navMode`, `lang`, `agentOpen`, `avatarMood`, `activeConversationId`.
- `useSettings.ts` (React Query hook) — fetches and mutates `/api/settings`.

#### 4. Frontend components
- `components/nav/NavRail.tsx` — 68px, icons only, active bar, tooltips.
- `components/nav/NavSidebar.tsx` — 220px, icons + labels.
- `components/nav/NavTopbar.tsx` — 100% × 62px, logo left + tabs + avatar right.
- `components/nav/NavItem.tsx` — shared item with default/hover/active states.
- `components/AccountMenu.tsx` — popover with About and Settings links.
- `app/layout.tsx` — `AppShell` wrapping nav + `<main>` + agent panel placeholder.
- `app/settings/page.tsx` — language segmented control, first name input, nav mode segmented control. Saves to backend on change.
- Remaining view pages render a `<h1>` placeholder only (today, calendar, tasks, habits, journal, docs, routines, about).

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_settings.py` | `GET /api/settings` creates defaults on first call; `PUT /api/settings` persists firstName |
| `test/frontend/stores/appStore.test.ts` | `setView` changes `view`; `setNavMode` changes `navMode`; defaults are correct |
| `test/frontend/components/NavItem.test.tsx` | Renders label in sidebar mode; shows tooltip in rail mode; has `aria-current="page"` when active |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_settings_api.py` | Full round-trip: POST settings, GET settings, verify persistence across requests |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/navigation.spec.ts` | Click each of 8 nav items → correct `data-testid` view container appears |
| `test/integration/navigation.spec.ts` | Settings: change language to EN → all nav labels switch to English |
| `test/integration/navigation.spec.ts` | Settings: change nav mode to Sidebar → rail expands to 220px with labels |
| `test/integration/navigation.spec.ts` | Settings: type first name → value persists after page reload |

---

## Slice 2 — Tasks (Kanban + List)

**Objective:** Full task CRUD in the Kanban board and list view. Drag-and-drop between columns. No AI — pure user-driven CRUD. Projects management in Settings.

**Blocking prerequisite:** Slice 1 complete.

### Layers

#### 1. Database
- `tasks` table: `id, title, status (todo|doing|review|done), priority (high|med|low), due_date, project_id, tags (JSON array), assignee, estimated_minutes, created_at, updated_at`.
- `projects` table: `id, name, color`.
- Indexes on `status`, `priority`, `due_date`.

#### 2. Backend (`app/tasks/`, `app/api/tasks.py`, `app/api/projects.py`)
- `GET /api/tasks?status=&priority=&project_id=` — filtered list.
- `POST /api/tasks` — create; returns created task.
- `PUT /api/tasks/{id}` — update any field; returns updated task.
- `GET /api/projects` — all projects.
- `POST /api/projects` — create project.
- `DELETE /api/projects/{id}` — delete (with confirmation that no tasks reference it, or cascade).
- All service logic in `app/tasks/service.py` and `app/tasks/project_service.py`.

#### 3. Agent tool stubs (`agent/tools/tasks/`)
- `tasks_tool.py` — `read_tasks(status, priority, project_id)` and `create_task(title, priority, due_date, project_id, tags)` and `update_task(id, fields)` — call the same service layer as `app/`, not the HTTP API. Return structured dicts for LLM consumption. **Stubs only for now — wired to real DB calls, but no LLM invocation yet.**

#### 4. Frontend
- `hooks/useTasks.ts` — React Query: `useTasksQuery`, `useCreateTask`, `useUpdateTask`.
- `hooks/useProjects.ts` — React Query for projects.
- `components/tasks/KanbanBoard.tsx` — 4 columns, `@dnd-kit` drag-and-drop, drag overlay.
- `components/tasks/KanbanColumn.tsx` — column header + task list + "Add task" inline composer.
- `components/tasks/TaskCard.tsx` — checkbox, title, meta line (priority, due date, project, tags, assignee, duration), drag handle, chevron buttons.
- `components/tasks/ListTable.tsx` — sortable columns, filter bar.
- `components/tasks/AssignControl.tsx` — delegatee popover.
- `app/tasks/page.tsx` — view toggle (Board / List), renders KanbanBoard or ListTable.
- `app/settings/page.tsx` — add Projects section (name + color picker, delete with confirmation).

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_tasks_service.py` | `create_task` inserts row, returns dict with UUID; `update_task` changes `status`; filter by `priority` returns correct subset |
| `test/app/test_tasks_service.py` | Priority scoring algorithm: high=0, med=1, low=2; due today adds −0.5 |
| `test/agent/test_tasks_tool.py` | `read_tasks()` returns list with correct fields; `create_task` returns the created task dict; `update_task` mutates the right field |
| `test/frontend/components/TaskCard.test.tsx` | Renders title and priority pill; checking checkbox calls `onUpdate` with `status: done`; delegated card has `--lin` background |
| `test/frontend/components/KanbanBoard.test.tsx` | Renders 4 columns with correct labels (FR + EN); "Add a task" button is present in Todo column |
| `test/frontend/components/ListTable.test.tsx` | Filter by priority=high reduces visible rows; sort by due date reorders rows |
| `test/frontend/hooks/useTasks.test.ts` | `useCreateTask` optimistically adds task to cache before server response |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_tasks_api.py` | POST /api/tasks → 201 with id; GET /api/tasks → includes new task; PUT /api/tasks/{id} status=done → task.status is "done" |
| `test/app/test_tasks_api.py` | POST /api/projects → 201; DELETE /api/projects/{id} → 204 |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/tasks.spec.ts` | Click "Tasks" nav item → Kanban board with 4 columns appears |
| `test/integration/tasks.spec.ts` | Click "Add a task" → inline composer appears → type title → press Enter → card appears in "To do" column |
| `test/integration/tasks.spec.ts` | Click chevron → on TaskCard → card moves to "In progress" column |
| `test/integration/tasks.spec.ts` | Toggle Board / List → list table appears with sortable headers |
| `test/integration/tasks.spec.ts` | Filter by priority "High" in list view → only high-priority tasks shown |
| `test/integration/tasks.spec.ts` | Assign delegatee → card background turns `--lin` (check CSS custom property value) |

---

## Slice 3 — Habits

**Objective:** Full habit CRUD. Toggle today's habit completion. Rolling 7-day display. Streak calculation. Archiving via context menu.

**Blocking prerequisite:** Slice 1 complete.

### Layers

#### 1. Database
- `habits` table: `id, name, archived (bool), created_at`.
- `habit_entries` table: `habit_id, date (YYYY-MM-DD), done (bool)`. Composite PK `(habit_id, date)`.

#### 2. Backend (`app/habits/service.py`, `app/api/habits.py`)
- `GET /api/habits?date=` — all non-archived habits with their entry for `date` (default today). Returns `streak` computed server-side.
- `POST /api/habits` — create habit (name required).
- `PUT /api/habits/{id}` — update name or archived flag.
- `POST /api/habits/{id}/check` `{ date, done }` — upsert a `habit_entry` row.
- Streak algorithm: count consecutive `done=true` entries ending on `date` (or yesterday if today not yet done).

#### 3. Agent tool stubs (`agent/tools/habits/`)
- `habits_tool.py` — `read_habits(date)`, `create_habit(name)`, `check_habit(habit_id, date)` — return structured dicts.

#### 4. Frontend
- `hooks/useHabits.ts` — React Query for habits + mutations.
- `components/habits/InkRing.tsx` — SVG circle 30px, empty vs. done states, click handler.
- `components/habits/WeekGrid.tsx` — 7-day rolling window, day letter headers.
- `components/habits/StreakCounter.tsx` — flame icon + Cormorant number + "SÉRIE"/"STREAK".
- `components/habits/HabitRow.tsx` — InkRing + name + WeekGrid + streak + `…` menu (archive).
- `components/habits/HabitComposer.tsx` — inline composer (InkRing preview + name input, Enter/Escape).
- `app/habits/page.tsx` — "New habit" button, HabitComposer (when open), list of HabitRows.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_habits_service.py` | Streak = 0 when no entries; streak = 3 after 3 consecutive done days; streak continues from yesterday if today not yet done |
| `test/app/test_habits_service.py` | `check_habit` upserts (second call for same date updates, not duplicates) |
| `test/agent/test_habits_tool.py` | `read_habits` returns list with `done`, `streak` fields; `check_habit` returns updated entry |
| `test/frontend/components/InkRing.test.tsx` | Renders empty ring when `done=false`; renders filled ring with check when `done=true`; fires `onToggle` on click |
| `test/frontend/components/WeekGrid.test.tsx` | Renders 7 cells; rightmost cell is today; correct day letter in FR and EN |
| `test/frontend/components/StreakCounter.test.tsx` | Displays streak count; shows "SÉRIE" in FR, "STREAK" in EN |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_habits_api.py` | POST /api/habits → 201; GET /api/habits → includes new habit with streak=0; POST /api/habits/{id}/check done=true → GET returns streak=1; check again done=false → streak=0 |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/habits.spec.ts` | Navigate to Habits → empty state with "New habit" button |
| `test/integration/habits.spec.ts` | Click "New habit" → inline composer opens → type name → Enter → habit row appears |
| `test/integration/habits.spec.ts` | Click InkRing on new habit → ring fills orange → streak counter shows 1 |
| `test/integration/habits.spec.ts` | Click `…` menu on habit row → "Archive" option → habit disappears from list |

---

## Slice 4 — Journal

**Objective:** Full journal entry CRUD. Entry Composer (text mode, V1 — no voice). Entry Timeline with reverse-chrono display. Tags required, color optional. Draft guard on navigation.

**Blocking prerequisite:** Slice 1 complete.

### Layers

#### 1. Database
- `journal_entries` table: `id, date (YYYY-MM-DD), time (HH:MM), title, body, tags (JSON array), color (hex), draft (bool), created_at, updated_at`.
- Index on `date DESC`.

#### 2. Backend (`app/journal/service.py`, `app/api/journal.py`)
- `GET /api/journal?limit=&before=` — paginated timeline, newest first.
- `POST /api/journal` — create entry; `draft: false` always on creation (draft is UI-only).
- `PUT /api/journal/{id}` — update title, body, tags, color.
- `DELETE /api/journal/{id}` — permanent deletion (user-only; agent cannot call this).
- Note: the FastAPI route for delete must exist; the **agent tool** deliberately does NOT expose delete.

#### 3. Agent tool stub (`agent/tools/journal/`)
- `journal_tool.py` — `write_journal(title, body, tags, color)` — creates entry via service, returns entry dict. **No `delete_journal` tool — by design.**

#### 4. Frontend
- `hooks/useJournal.ts` — React Query: paginated fetch, create, update, delete mutations.
- `components/journal/EntryComposer.tsx` — at-rest state (avatar + question placeholder + "Write an entry" button) and open state (title input, body textarea, tags input, color puce, Save/Cancel).
- `components/journal/ColorPuce.tsx` — 11px dot, click opens small palette.
- `components/journal/EntryCard.tsx` — date/time, puce + connector line, title, body, tags pills, `…` menu (edit inline / delete with confirm dialog).
- `components/journal/EntryTimeline.tsx` — reverse-chrono list of EntryCards with pagination.
- `app/journal/page.tsx` — EntryComposer at top, EntryTimeline below. Draft guard: listen to `beforeunload` and `router.push` if composer has unsaved content.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_journal_service.py` | `create_entry` stores tags as JSON array; returns entry with generated `date` and `time`; `body` is optional (empty string) |
| `test/app/test_journal_service.py` | Pagination: 20 entries, `GET ?limit=10&before=<11th-id>` returns entries 11–20 |
| `test/app/test_journal_service.py` | `delete_entry` removes row; subsequent `GET /api/journal/{id}` returns 404 |
| `test/agent/test_journal_tool.py` | `write_journal` with no `color` succeeds; returned dict has all expected fields |
| `test/frontend/components/EntryComposer.test.tsx` | Save button disabled until title and ≥1 tag are filled; "Cancel" clears form |
| `test/frontend/components/EntryCard.test.tsx` | Renders title, date, tags; `…` menu reveals Delete; delete triggers confirm dialog |
| `test/frontend/components/EntryTimeline.test.tsx` | Entries rendered newest-first; loads more on scroll to bottom |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_journal_api.py` | POST /api/journal → 201; GET /api/journal → includes entry; PUT /api/journal/{id} → title updated; DELETE /api/journal/{id} → 204; second DELETE → 404 |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/journal.spec.ts` | Navigate to Journal → composer at top, empty timeline |
| `test/integration/journal.spec.ts` | Click "Write an entry" → composer expands → fill title and tags → Save button becomes active → click Save → entry appears in timeline |
| `test/integration/journal.spec.ts` | Save button remains disabled when only title is filled (no tags) |
| `test/integration/journal.spec.ts` | Navigate away with unsaved composer content → confirmation dialog appears |
| `test/integration/journal.spec.ts` | Click `…` on entry → Delete → confirm dialog → entry disappears |

---

## Slice 5 — Calendar

**Objective:** Calendar views (Day, Week, Month). DayGrid component shared with Today view. Event creation via slot click. Drag-and-drop to reschedule. macOS iCal integration (local events). Guest-notification limitation banner on drag.

**Blocking prerequisite:** Slice 1 complete. macOS environment for PyObjC iCal integration (CI may mock this layer).

### Layers

#### 1. Database
- `calendar_sources` table: `id, name, type (macos|google|exchange), active (bool), color_slot (1–4)`.
- `calendar_events` table: `id, calendar_id (FK), title, start (ISO 8601), end (ISO 8601), location, description, guests (JSON), event_type (focus|meeting|workshop|break|personal), source_id`.
- Index on `start`, `calendar_id`.

#### 2. Backend (`app/calendar/service.py`, `app/calendar/ical.py`, `app/api/calendar.py`)
- `GET /api/calendar/events?from=&to=` — events in date range, merged from all active sources.
- `POST /api/calendar/events` — create event. Writes to local DB and to the connected source (macOS iCal via PyObjC for type=macos).
- `PUT /api/calendar/events/{id}` — update start/end (drag-and-drop). Propagates to source.
- `GET /api/calendar/sources` — list configured calendar sources.
- `app/calendar/ical.py` — PyObjC wrapper for macOS EventKit: list calendars, read events, create event, update event. Stub for Google/Exchange (V1 macOS iCal only; Google/Exchange UI wired in Settings but backend stubs 501 for now).
- `event_type` inference: `app/calendar/type_inference.py` — keyword heuristic on title/description.

#### 3. Agent tool stub (`agent/tools/calendar/`)
- `calendar_tool.py` — `read_calendar(from_date, to_date)` and `create_event(title, start, end, calendar_id, location, guests, description)`.

#### 4. Frontend
- `components/calendar/DayGrid.tsx` — reusable, `dayStart=7, dayEnd=20, pxPerHour=112`. Now-line (orange). Accepts `events[]` prop.
- `components/calendar/EventBlock.tsx` — absolutely positioned, left border color, short vs. standard layout, drag handle via `@dnd-kit`.
- `components/calendar/WeekGrid.tsx` — 5 or 7 columns of DayGrids. Hour labels on first column only. Weekend toggle.
- `components/calendar/MonthGrid.tsx` — standard month grid with event pills. Click day → Day view.
- `components/calendar/EventForm.tsx` — modal/popover form: title, start, end, calendar selector (color dots), location, guests, description.
- `components/calendar/CalendarViewToggle.tsx` — Day/Week/Month segmented control.
- `hooks/useCalendar.ts` — React Query: events in range, create, update.
- `app/calendar/page.tsx` — CalendarViewToggle, DayGrid/WeekGrid/MonthGrid. Click free slot → EventForm. Drag event → PUT update. Guest warning banner on drag.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_calendar_service.py` | `get_events(from, to)` returns only events in range; events from multiple sources are merged |
| `test/app/test_calendar_service.py` | `create_event` stores in DB; returns event with generated `id` |
| `test/app/test_calendar_type_inference.py` | Title "Weekly sync" → type=meeting; "Deep work" → type=focus; "Lunch" → type=personal |
| `test/agent/test_calendar_tool.py` | `read_calendar` returns list with `start`, `end`, `title` fields |
| `test/frontend/components/DayGrid.test.tsx` | Renders hour lines from 07:00 to 20:00; now-line is present with `data-testid="now-line"` |
| `test/frontend/components/EventBlock.test.tsx` | Height = (end−start) × 112px − 4; short event (height < 56px) shows no meta line |
| `test/frontend/components/MonthGrid.test.tsx` | Correct number of day cells; events render as pills |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_calendar_api.py` | POST /api/calendar/events → 201; GET /api/calendar/events?from=…&to=… → includes new event; PUT event → updated start is returned |
| `test/app/test_calendar_ical.py` | Mocked PyObjC: `list_calendars()` returns list; `create_event()` is called with correct args (mock asserts) |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/calendar.spec.ts` | Navigate to Calendar → DayGrid renders with now-line |
| `test/integration/calendar.spec.ts` | Click Day/Week/Month toggle → correct view appears |
| `test/integration/calendar.spec.ts` | Click free slot → EventForm opens pre-filled with clicked time |
| `test/integration/calendar.spec.ts` | Fill EventForm title and submit → event block appears on grid |
| `test/integration/calendar.spec.ts` | Week view: toggle weekend → column count changes from 5 to 7 |

---

## Slice 6 — LLM Infrastructure & Chat Panel

**Objective:** A working chat panel. Falbala responds to freeform messages. Input guard runs before every message. Avatar state machine (idle → thinking → replied). Conversation history. No tool use yet — text-only responses.

**Blocking prerequisite:** Slice 1 complete. LLM API key configured in Settings (Gemini or Deepseek).

### Layers

#### 1. Database
- `conversations` table: `id, started_at, context (chat|journal|routine:id), interaction_count`.
- `messages` table: `id, conversation_id (FK), role (user|assistant), content, timestamp`.
- `agent_memory` table: `id (single row), content (markdown), updated_at`.

#### 2. Backend (`agent/llm/`, `app/api/agent.py`)
- `agent/llm/client.py` — LLM client abstraction. Supports Gemini and Deepseek. `complete(messages, model, system_prompt)` → string.
- `agent/llm/guard.py` — Input guard: calls cheap model tier, parses `{ safe: bool, category?, reason? }` JSON response. Returns `GuardResult`.
- `agent/llm/prompt_builder.py` — assembles the main system prompt from `PROMPTS.md §1`. Injects `user_first_name`, `lang`, `agent_memory`, `current_date/time`, etc.
- `app/api/agent.py`:
  - `POST /api/conversations` — create new conversation; returns `conversation_id`.
  - `GET /api/conversations` — list all conversations (for history panel).
  - `GET /api/conversations/{id}` — get full conversation with messages.
  - `POST /api/conversations/{id}/messages` — send user message. Runs guard → if safe, builds prompt, calls LLM, stores assistant message, returns response. If unsafe, returns fixed "cannot process" message. Increments `interaction_count`.
- Settings endpoints (add to Slice 1 settings):
  - `PUT /api/settings` — now also persists `llmProvider`, `llmModel`, `llmApiKey`, `maxConversationInteractions`.
  - `POST /api/settings/test-connection` — pings the configured LLM provider; returns `{ ok: bool, error? }`.

#### 3. Frontend
- `components/agent/ChatPanel.tsx` — 372px panel, full height, header + message thread + input area.
- `components/agent/AgentHeader.tsx` — avatar (74×74), status dot, name, status line, "New conversation" + "History" buttons.
- `components/agent/Avatar.tsx` — image swap with fade animation keyed on `avatarMood`.
- `components/agent/MessageBubble.tsx` — user (orange) and assistant (card bg) variants. Markdown rendering in assistant bubbles.
- `components/agent/TypingIndicator.tsx` — 3-dot animation + "Falbala réfléchit" / "Falbala is thinking".
- `components/agent/ContextualSuggestions.tsx` — 3 pill buttons, click fills and sends input.
- `components/agent/ChatInput.tsx` — auto-grow textarea, Enter = send, Shift+Enter = newline.
- `components/agent/HistoryPanel.tsx` — slide-in, list of past conversations.
- `components/agent/AgentFAB.tsx` — pill FAB when panel is hidden.
- `hooks/useConversation.ts` — manages active conversation, sends messages, streams/polls response.
- `hooks/useContextualSuggestions.ts` — fetches 3 suggestions for current view with 1h TTL cache.
- App shell update: add `ChatPanel` to `app/layout.tsx`. FAB when `agentOpen = false`.
- Settings additions: LLM provider section (radio, API key input masked, model selector, "Test connection" button).

### Unit tests

| File | What is tested |
|------|----------------|
| `test/agent/test_guard.py` | Safe message → `{ safe: true }`; prompt injection attempt → `{ safe: false, category: "prompt_injection_direct" }`; ambiguous input → `{ safe: true }` (fail-safe) |
| `test/agent/test_prompt_builder.py` | Assembled prompt contains `{{user_first_name}}` replaced with actual name; `{{lang}}` replaced; `{{agent_memory}}` section present |
| `test/agent/test_llm_client.py` | Mocked HTTP: correct endpoint called for Gemini; correct endpoint for Deepseek; response parsed to string |
| `test/app/test_conversations_service.py` | `create_conversation` returns dict with `id` and `interaction_count=0`; `add_message` increments count by 1 per message (user + assistant = 2 per exchange) |
| `test/frontend/components/ChatPanel.test.tsx` | Panel renders with "New conversation" and "History" buttons; FAB appears when `agentOpen=false` |
| `test/frontend/components/MessageBubble.test.tsx` | User bubble has orange background; assistant bubble renders markdown bold correctly |
| `test/frontend/components/Avatar.test.tsx` | Changes image src when `avatarMood` prop changes; applies fade animation class |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_agent_api.py` | POST /api/conversations → 201 with id; POST .../messages with safe input → 200 with assistant content; POST .../messages with prompt injection → 200 with "cannot process" message (non-LLM response) |
| `test/app/test_settings_llm.py` | PUT /api/settings llmProvider=gemini + api_key → 200; POST /api/settings/test-connection with valid mock key → { ok: true } |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/chat.spec.ts` | Chat panel visible on right; type "Bonjour" → send → typing indicator appears → assistant response appears |
| `test/integration/chat.spec.ts` | Click avatar "×" close → FAB appears; click FAB → panel reopens |
| `test/integration/chat.spec.ts` | Conversation reaches limit (mock maxInteractions=4) → warning banner appears after 4 messages |
| `test/integration/chat.spec.ts` | Click "History" → history panel slides in with past conversation listed |
| `test/integration/chat.spec.ts` | Click past conversation → loads messages from that conversation |

---

## Slice 7 — Agent Tools via Chat (Tasks, Habits, Journal)

**Objective:** Falbala can create tasks, update tasks, create habits, check habits, and write journal entries directly from the chat panel. Tool calls are dispatched server-side after the LLM decides to use them.

**Blocking prerequisite:** Slices 2, 3, 4, 6 complete.

### Layers

#### 1. Backend additions (`agent/`)
- `agent/tools/tasks/tasks_tool.py` — promote from stub: full implementation with real DB calls.
- `agent/tools/habits/habits_tool.py` — promote from stub.
- `agent/tools/journal/journal_tool.py` — promote from stub.
- `agent/llm/tool_dispatcher.py` — receives LLM tool-call requests, dispatches to the right tool module, returns structured result to LLM for final response synthesis.
- Update `app/api/agent.py` `POST .../messages` — when LLM response includes a tool call: dispatch → get result → second LLM call with tool result → final response.

#### 2. Frontend
- No new components. After a tool call that creates/updates data, the relevant React Query cache is invalidated so the board/habit/journal view updates in real time.
- `hooks/useConversation.ts` — handle `tool_used` field in API response; trigger cache invalidation for affected resource.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/agent/test_tasks_tool.py` | (promote from stub) `create_task("Buy milk", priority="low")` → returns task dict with correct fields and DB row exists |
| `test/agent/test_habits_tool.py` | `check_habit(habit_id, date=today)` → returns updated entry; calling again is idempotent |
| `test/agent/test_journal_tool.py` | `write_journal(title, body=None, tags=["work"])` → entry exists in DB with `body=""` |
| `test/agent/test_tool_dispatcher.py` | Mocked LLM returns `tool_call: create_task` → dispatcher calls `create_task_tool` and returns result; unknown tool → returns error dict |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_agent_tools_api.py` | POST .../messages "Create a task called Buy milk with low priority" → response confirms creation AND GET /api/tasks includes "Buy milk" |
| `test/app/test_agent_tools_api.py` | "Mark my yoga habit as done today" → GET /api/habits shows done=true for today |
| `test/app/test_agent_tools_api.py` | "Write a journal entry titled 'Good day'" → GET /api/journal includes the entry |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/agent_tools.spec.ts` | Type "Create a high priority task: Review proposal" → send → response confirms → navigate to Tasks → card present in "To do" column |
| `test/integration/agent_tools.spec.ts` | Navigate to Habits → add "Meditation" habit → return to chat → "Mark meditation done today" → navigate to Habits → ring is filled |

---

## Slice 8 — Today View (Dashboard)

**Objective:** The Today screen with all 7 cards: Greeting, Now/Next, Today's Agenda (DayGrid), Three Priorities, Today's Habits, Day Load, Agent Card (with 1h cache).

**Blocking prerequisite:** Slices 2, 3, 5, 6 complete (tasks, habits, calendar, LLM).

### Layers

#### 1. Backend (`app/api/today.py`, `app/today/service.py`)
- `GET /api/today/summary` — returns a combined snapshot: current event, next event, top 3 tasks by scoring algorithm, all today's habits with done status, day load segments.
- `GET /api/today/agent-card` — returns cached Agent Card content (markdown). Cache: `{content, generated_at}` in memory (or a small `agent_card_cache` table). If `generated_at` < 1h ago AND same calendar day: return cached. Else: call LLM with Agent Card prompt, cache, return.

#### 2. Frontend
- `components/today/GreetingCard.tsx` — time-of-day greeting, Cormorant title with first name italic.
- `components/today/NowNextCard.tsx` — two tiles side by side. "Now" tile (blue tint) + "Up next" tile.
- `components/today/AgendaCard.tsx` — wraps `DayGrid` component (from Slice 5) in read-only mode.
- `components/today/PrioritiesCard.tsx` — 3 compact task cards, priority + due date pills.
- `components/today/HabitsCard.tsx` — today's habits with InkRing toggles (from Slice 3).
- `components/today/DayLoadCard.tsx` — proportional bar with colored segments by event type.
- `components/today/AgentCard.tsx` — header (mascot icon + "Falbala" label) + rendered Markdown body.
- `hooks/useTodaySummary.ts` — React Query fetch of `/api/today/summary`, refetch every 5 minutes.
- `hooks/useAgentCard.ts` — React Query fetch of `/api/today/agent-card`.
- `app/today/page.tsx` — renders all 7 cards in order.
- Update `app/layout.tsx` to default route to `/today`.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_today_service.py` | Priority scoring: task with high priority + due today scores 0 + (−0.5) = −0.5, ranked first |
| `test/app/test_today_service.py` | Day load: 2h meeting + 1h focus block → segments sum to 3h, correct event_type colors |
| `test/app/test_today_service.py` | Now/Next: given events list with one spanning current time → `current` returned; next = soonest future event |
| `test/app/test_agent_card_cache.py` | First call → LLM called once, result cached; second call within 1h → LLM NOT called; call after midnight → LLM called again |
| `test/frontend/components/GreetingCard.test.tsx` | Before 12:00 → "Bonne matinée"; 14:00 → "Bel après-midi"; 19:00 → "Bonne soirée" |
| `test/frontend/components/NowNextCard.test.tsx` | When no current event → renders "Libre jusqu'à…" text |
| `test/frontend/components/DayLoadCard.test.tsx` | Bar renders 3 segments; widths are proportional to event durations |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_today_api.py` | GET /api/today/summary → contains `current_event`, `next_event`, `top_tasks` (≤3), `habits`, `day_load` |
| `test/app/test_today_api.py` | GET /api/today/agent-card → 200 with markdown content; second call within 1h → same content, no LLM call (assert mock not called) |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/today.spec.ts` | Navigate to Today → 7 card containers are present (by `data-testid`) |
| `test/integration/today.spec.ts` | Greeting shows user's first name from settings |
| `test/integration/today.spec.ts` | Click InkRing on Habits card → ring fills → streak increments |
| `test/integration/today.spec.ts` | Agent Card container renders with Falbala label and non-empty text |

---

## Slice 9 — Document Heap

**Objective:** Users can add PDF/PNG/JPG/MD files. Files are indexed in the background. Semantic search returns relevant documents. `search_docs` agent tool is wired.

**Blocking prerequisite:** Slices 1 and 6 complete. ✅ `sqlite-vec` confirmed as vector extension (pure C, bundles cleanly with PyInstaller). ✅ Embedding model confirmed: `intfloat/multilingual-e5-small` (local, see below).

### Embedding model

**`intfloat/multilingual-e5-small`** — downloaded on first launch via `huggingface_hub.snapshot_download()`, cached at `~/Library/Application Support/Falbala/models/`. Not bundled in the binary.

- 117 MB, 384 dimensions, French + English supported natively
- Instruction format (mandatory): `"passage: {text}"` when indexing; `"query: {text}"` when searching
- Fully local — no API call for indexing or search. Documents remain private.
- Reranking at query time still uses the configured LLM (Gemini/Deepseek) — that's fine, it only processes snippets the user already chose to query.

Show a progress bar in the Documents screen status area on first launch while the model downloads.

### Chunking strategy

**Documents (PDF, MD, image OCR text):**
- Target: **250–350 tokens** per chunk (model limit is 512 with prefix; this leaves room and keeps each chunk to one coherent idea)
- Split order: Markdown headings → paragraph breaks → sentence boundaries (never mid-sentence)
- Minimum chunk: **60 tokens** — merge upward into the previous chunk if smaller
- Overlap: **50 tokens** (~2–3 sentences) at each boundary
- Chunk stored with prefix: `"passage: Title: {doc_title}\n\n{chunk_content}"` — used for embedding; the raw `chunk_content` alone is stored in the `content` column for display as snippet

**Journal entries (separate chunking rules):**
- **One chunk per entry** — title + body embedded as a single unit, prefix: `"passage: Date: {date} — {title}\n\n{body}"`
- Only split if body > 350 tokens: split at paragraph boundaries, each sub-chunk prefixed with title+date
- Preserves the temporal and emotional unity of each entry; a journal entry should be retrieved whole, not by paragraph

### Layers

#### 1. Database
- `documents` table: `id, title, type, file_path, snippet, tags (JSON), added_at, indexed_at, indexed (bool)`.
- `document_chunks` table: `id, document_id, chunk_index, content, embedding BLOB`. sqlite-vec virtual table `vss_document_chunks` over it.
- `db/init.py` — loads `sqlite-vec` extension; creates virtual tables.

#### 2. Backend (`app/documents/`, `app/api/documents.py`, `agent/tools/rag/`)
- `app/documents/embed.py` — loads `multilingual-e5-small` via `sentence_transformers`; exposes `embed_passage(text) → np.ndarray` and `embed_query(text) → np.ndarray`. Downloads model on first call if not cached.
- `app/documents/ingest.py` — file text extraction: `pdfplumber` for PDF; `Pillow` + LLM vision for images (OCR); native read for MD. Chunking per strategy above (paragraph-aware, 250–350 tokens, 50-token overlap).
- `app/documents/index.py` — embeds each chunk via `embed.py`; stores in `document_chunks`; updates `indexed=true` on the parent document. Runs in a background thread.
- `app/documents/search.py` — embed query; cosine similarity search top-K; rerank via LLM; return top 6 with scores.
- API endpoints:
  - `GET /api/documents` — list all documents.
  - `POST /api/documents` — accept `file_path` (Tauri sends native path); trigger background indexing.
  - `GET /api/documents/search?q=` — search.
  - `GET /api/documents/index-status` — `{ indexed: n, total: m, status: "idle"|"indexing" }`.
  - `POST /api/documents/reindex` — trigger full re-index.
- `agent/tools/rag/docs_tool.py` — `search_docs(query)` calls `app/documents/search.py` via direct import (no HTTP), returns list of `{ title, snippet, score }`.

#### 3. Frontend
- `components/docs/SearchPanel.tsx` — charcoal block: search bar (loupe icon, debounce 400ms), Add file button, Add folder button, `×` clear button.
- `components/docs/DocumentCard.tsx` — type icon, title, snippet, tags, relevance bar (in search results), "Proche" / "Related" badge.
- `hooks/useDocuments.ts` — React Query: list, search, add, index status.
- `app/docs/page.tsx` — SearchPanel + DocumentCard grid. On file add: optimistic "indexing…" card.
- Settings additions: Document Heap section (index status pill, stats, Re-index button).

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_docs_ingest.py` | PDF extraction returns non-empty string; MD extraction returns file content; chunking of 1000-word text produces ≥2 chunks of 250–350 tokens with 50-token overlap and no chunk < 60 tokens |
| `test/app/test_docs_search.py` | Given 3 chunks stored, query returns chunk with highest cosine similarity first; score < 0.3 results excluded |
| `test/agent/test_docs_tool.py` | `search_docs("governance AI")` with mocked index returns list with `title`, `snippet`, `score` fields |
| `test/frontend/components/DocumentCard.test.tsx` | Renders title, snippet; relevance bar width = `score × 100%`; "Proche" badge appears when score < 0.7 |
| `test/frontend/components/SearchPanel.test.tsx` | `×` button appears when query non-empty; fires `onChange` after 400ms debounce |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_docs_api.py` | POST /api/documents with a test MD file → 202 (accepted); poll /api/documents/index-status until `indexed=1`; GET /api/documents/search?q=keyword → returns the document |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/docs.spec.ts` | Navigate to Documents → search bar visible, empty state message |
| `test/integration/docs.spec.ts` | (Mock file add) Document card appears with "indexing…" snippet, then updates after indexing completes |
| `test/integration/docs.spec.ts` | Type search query → results update after debounce; relevance bars visible |

---

## Slice 10 — Journal RAG

**Objective:** Journal entries are indexed in a **separate** vector store from documents. `search_journal` agent tool enables semantic journal search from the chat panel.

**Blocking prerequisite:** Slice 4 (Journal) and Slice 9 (vector extension chosen and set up) complete.

### Layers

#### 1. Database
- `journal_chunks` table — same schema as `document_chunks` but keyed to `journal_entry_id`. Shares the same vector extension and sqlite-vec virtual table.

#### 2. Backend (`app/journal/`, `agent/tools/rag/`)
- `app/journal/index.py` — index a journal entry after creation or update. Chunking: one chunk per entry (`"passage: Date: {date} — {title}\n\n{body}"`), split at paragraphs only if body > 350 tokens. Uses `app/documents/embed.py` (`embed_passage`) — same model, shared module.
- Hook into `POST /api/journal` and `PUT /api/journal/{id}` to trigger indexing.
- `app/journal/search.py` — embed query; cosine similarity over `journal_chunks`; rerank; return top 6.
- `agent/tools/rag/journal_tool.py` — `search_journal(query)` → list of `{ date, title, snippet, score }`.

#### 3. Frontend
- No new UI. The `search_journal` tool is invoked from the chat panel via existing chat infrastructure.
- Settings: add journal index stats next to document index stats.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_journal_index.py` | After `create_entry`, one journal chunk exists in DB with correct prefix format; short entry (< 350 tokens) → exactly 1 chunk; long entry (> 350 tokens) → splits at paragraph boundaries |
| `test/app/test_journal_search.py` | Given 3 journal entries indexed, query returns highest-similarity entry first |
| `test/agent/test_journal_rag_tool.py` | `search_journal("difficult week")` returns list with `date`, `title`, `snippet`, `score` fields |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_journal_rag_api.py` | POST /api/journal (creates + indexes entry); POST .../agent/messages "Find my entries about the project launch" → response cites the entry |

---

## Slice 11 — Routines

**Objective:** User can create, enable/disable, and delete routines. Routines run on schedule via APScheduler. Results appear as toast notifications. "Keep awake" toggle implemented.

**Blocking prerequisite:** Slices 6 and 7 complete (LLM + agent tools operational).

### Layers

#### 1. Database
- `routines` table: `id, name, prompt, schedule (cron), active (bool), allowed_tools (JSON), created_at, last_run_at, next_run_at`.

#### 2. Backend (`app/routines/`, `app/api/routines.py`)
- `GET /api/routines` — all routines.
- `POST /api/routines` — create routine; validate cron expression.
- `PUT /api/routines/{id}` — update fields (name, prompt, schedule, active, allowed_tools).
- `DELETE /api/routines/{id}` — delete routine.
- `POST /api/routines/{id}/run` — manual trigger (for testing); runs immediately.
- `app/routines/scheduler.py` — APScheduler (background scheduler started at FastAPI startup). Loads active routines from DB. For each routine: builds routine system prompt (from `PROMPTS.md §7`), calls LLM with `allowed_tools` subset, stores result as a conversation with `context: routine:{id}`, emits SSE event for toast notification.
- Next-run computation: `next_run_at` updated after each execution.
- `app/api/events.py` — SSE endpoint `GET /api/events` — server-sent events stream. Frontend subscribes to receive routine completion and reminder events.

#### 3. Frontend
- `components/routines/RoutineCard.tsx` — name, human-readable schedule, prompt preview, next run, tool pills, active toggle.
- `components/routines/RoutineForm.tsx` — modal form: name, prompt, cron schedule (with human-readable preview below), allowed tools multi-checkbox (built-in tools + MCP tools grouped).
- `components/routines/KeepAwakeToggle.tsx` — pill toggle calling `navigator.wakeLock.request('screen')`. Graceful error handling if WebView doesn't support it.
- `hooks/useRoutines.ts` — React Query for routine CRUD.
- `hooks/useSSE.ts` — subscribes to `/api/events` SSE stream; dispatches events to toast system.
- `components/toast/ToastStack.tsx` — bottom-right, stacks up to 3 toasts. Auto-dismiss timers. Click actions.
- `components/toast/Toast.tsx` — charcoal bg, icon, title, subtitle, `×`, click action.
- `app/routines/page.tsx` — KeepAwakeToggle at top, list of RoutineCards, "New routine" button.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_routines_service.py` | Cron `"0 8 * * 1-5"` → human-readable "Weekdays at 08:00"; invalid cron → `ValueError` raised |
| `test/app/test_routines_service.py` | `next_run_at` computed correctly from cron + now |
| `test/app/test_routines_scheduler.py` | Mocked LLM: routine executes → conversation created with `context: routine:{id}`; `last_run_at` updated |
| `test/frontend/components/RoutineCard.test.tsx` | Active routine renders with full opacity; inactive at 0.72 opacity; toggle fires `onToggle` |
| `test/frontend/components/Toast.test.tsx` | Auto-dismiss: routine toast dismisses after 6s; task toast after 8s; `×` dismisses immediately |
| `test/frontend/components/ToastStack.test.tsx` | Maximum 3 toasts rendered; 4th toast replaces oldest |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_routines_api.py` | POST /api/routines → 201; GET /api/routines → includes new routine; PUT active=false → routine paused; DELETE → 204 |
| `test/app/test_routines_run.py` | POST /api/routines/{id}/run → 200; GET /api/conversations → includes conversation with `context: routine:{id}` |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/routines.spec.ts` | Navigate to Routines → KeepAwakeToggle + empty list |
| `test/integration/routines.spec.ts` | Click "New routine" → RoutineForm opens → fill name + prompt + schedule → Save → card appears |
| `test/integration/routines.spec.ts` | Toggle active/pause → card opacity changes |
| `test/integration/routines.spec.ts` | (Mock routine completion SSE event) Toast appears bottom-right with routine name |
| `test/integration/routines.spec.ts` | Click routine toast → Falbala panel opens on that routine's conversation |

---

## Slice 12 — Agent Memory

**Objective:** Falbala reads the memory file at conversation start and can update it via `update_memory`. The memory file is editable by the user in Settings.

**Blocking prerequisite:** Slice 6 complete (LLM infrastructure and system prompt assembly).

### Layers

#### 1. Database
- `agent_memory` table already defined in Slice 6. Single-row table: `id=1, content (markdown), updated_at`.
- On first run: insert default memory template from `PROMPTS.md §6`.

#### 2. Backend
- `GET /api/agent/memory` — returns `{ content, updated_at }`.
- `PUT /api/agent/memory` — replaces content (user edit from Settings). Validates: content length ≤ 800 words; returns 400 if exceeded.
- `agent/tools/db/memory_tool.py` — `update_memory(content)` — LLM-side update. Validates word count. Merges (does not replace) if called during a conversation: uses LLM to merge old + new gracefully. Stores via service.
- Wire `agent/llm/prompt_builder.py` — fetch memory from DB and inject into `{{agent_memory}}`.

#### 3. Frontend (Settings additions)
- `components/settings/MemoryEditor.tsx` — view mode (rendered Markdown) + edit mode (plain textarea). "Modifier"/"Edit" button, "Sauvegarder"/"Save" (disabled if >800 words), "Annuler"/"Cancel". Word count displayed.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_memory_service.py` | Default memory inserted on first launch; update replaces content; content > 800 words → `ValueError` |
| `test/agent/test_memory_tool.py` | `update_memory(new_content)` stores new content; word count enforced |
| `test/agent/test_prompt_builder.py` | Memory content appears in assembled system prompt at `{{agent_memory}}` position |
| `test/frontend/components/MemoryEditor.test.tsx` | View mode renders Markdown (not raw); "Edit" switches to textarea; word count displayed; Save disabled when >800 words |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_memory_api.py` | GET /api/agent/memory → returns default template; PUT with new content → 200; GET → new content returned; PUT > 800 words → 400 |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/memory.spec.ts` | Navigate to Settings → memory section shows rendered Markdown |
| `test/integration/memory.spec.ts` | Click "Edit" → textarea appears with raw markdown → edit text → Save → returns to view mode with updated content |
| `test/integration/memory.spec.ts` | Paste text > 800 words → Save button stays disabled, word count shown in red |

---

## Slice 13 — MCP Servers

**Objective:** Users can configure MCP servers in Settings. MCP tools appear in the Routines `allowedTools` picker.

**Blocking prerequisite:** Slice 11 (Routines) complete.

### Layers

#### 1. Database
- `mcp_servers` table: `id, name, url, config (JSON), active (bool)`.

#### 2. Backend (`app/api/mcp.py`, `app/mcp/service.py`)
- `GET /api/mcp` — list all MCP servers.
- `POST /api/mcp` — create server (name + url required; config optional JSON).
- `PUT /api/mcp/{id}` — update fields.
- `DELETE /api/mcp/{id}` — delete with confirmation (frontend sends `?confirm=true`).
- `app/mcp/client.py` — when a routine uses an `mcp:{server}:{tool}` key, this client calls the MCP server's tool endpoint. Stubbed for now (returns mock response).
- Update `agent/tools/` tool dispatcher: handle `mcp:` prefixed tool keys by routing to `mcp/client.py`.

#### 3. Frontend
- `components/settings/McpServerCard.tsx` — name, URL, active toggle, delete button (confirmation dialog).
- `components/settings/McpServerForm.tsx` — inline form: name, URL, config JSON textarea.
- Update `components/routines/RoutineForm.tsx` — `allowedTools` picker now has two sections: built-in tools + "Serveurs MCP / MCP Servers" section listing MCP tools.
- Settings screen: add MCP Servers section.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_mcp_service.py` | Create MCP server → stored with `active=true`; delete → removed; list excludes deleted |
| `test/frontend/components/McpServerCard.test.tsx` | Renders name and URL; toggle fires `onToggle`; Delete shows confirmation dialog before firing `onDelete` |
| `test/frontend/components/RoutineForm.test.tsx` | With MCP servers configured, allowedTools picker has "MCP Servers" section |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_mcp_api.py` | POST /api/mcp → 201; GET /api/mcp → list includes server; DELETE → 204 |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/mcp.spec.ts` | Navigate to Settings → MCP Servers section visible |
| `test/integration/mcp.spec.ts` | Click "Add a server" → fill name + URL → Add → server card appears |
| `test/integration/mcp.spec.ts` | Delete server → confirmation dialog → confirm → card disappears |

---

## Slice 14 — Calendar Agent Tool

**Objective:** Falbala can `read_calendar` and `create_event` from the chat panel. Contextual suggestions are wired to the current view. Calendar integration complete.

**Blocking prerequisite:** Slices 5 and 7 complete (calendar + agent tools dispatch).

### Layers

#### 1. Backend additions
- `agent/tools/calendar/calendar_tool.py` — promote from stub: `read_calendar(from_date, to_date)` and `create_event(...)` — call `app/calendar/service.py` via direct import.
- Wire calendar tools into `agent/llm/tool_dispatcher.py`.
- `app/api/agent.py` additions:
  - `GET /api/agent/suggestions?view=` — calls LLM with Contextual Suggestions prompt; cached 1h per view.

#### 2. Frontend
- `hooks/useContextualSuggestions.ts` — fetch from `/api/agent/suggestions?view={activeView}`; respect 1h cache with `staleTime`.

### Unit tests

| File | What is tested |
|------|----------------|
| `test/agent/test_calendar_tool.py` | (promote from stub) `read_calendar(from, to)` returns list with required fields; `create_event` returns created event dict |
| `test/agent/test_suggestions.py` | Suggestions prompt assembled with correct `active_view` and `lang`; response parsed as JSON array of 3 strings |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/app/test_calendar_agent_api.py` | "Create a focus block tomorrow at 10am for 2 hours" → GET /api/calendar/events for tomorrow → event present |
| `test/app/test_suggestions_api.py` | GET /api/agent/suggestions?view=tasks → 200, array of 3 strings; second call within 1h → same content (cache hit, LLM not called) |

### GUI tests

| File | Scenario |
|------|----------|
| `test/integration/calendar_agent.spec.ts` | Type "What's on my agenda tomorrow?" → Falbala lists events from calendar |
| `test/integration/calendar_agent.spec.ts` | Navigate to Tasks view → 3 contextual suggestion pills appear in chat input |

---

## Slice 15 — Tauri Shell & Packaging

**Objective:** The app runs as a native macOS desktop app. Python backend is bundled as a PyInstaller sidecar. macOS Calendar permission prompt is handled. App is buildable.

**Blocking prerequisite:** All feature slices complete. No new features introduced here.

### Layers

#### 1. Tauri (`src-tauri/`)
- `tauri.conf.json` — `devUrl: http://localhost:3000`, `frontendDist: ../frontend/out`.
- Tauri Rust commands:
  - `open_file_dialog` — native file picker (replaces `<input type="file">`). Returns array of file paths.
  - `open_folder_dialog` — native folder picker. Returns folder path.
  - `request_wake_lock(active: bool)` — if `navigator.wakeLock` fails in WKWebView, fallback to `IOPMAssertion` via macOS API. **Resolves the open decision in `AGENTS_NOTES.md`.**
- `tauri.conf.json` — macOS permissions: `NSCalendarsUsageDescription` for EventKit access.

#### 2. Backend sidecar
- `Makefile` or `scripts/build.sh` — PyInstaller command to bundle Python backend into a single binary.
- `src-tauri/tauri.conf.json` — configure `sidecar` to launch the Python binary on app start.
- Test that the sidecar starts and responds to `GET /api/health`.

#### 3. Frontend Tauri integration
- Update `components/docs/SearchPanel.tsx` — "Add a file" and "Add a folder" buttons call `invoke('open_file_dialog')` / `invoke('open_folder_dialog')`.
- Update `components/routines/KeepAwakeToggle.tsx` — try `navigator.wakeLock` first; fall back to `invoke('request_wake_lock')`.

#### 4. App icons and assets
- `assets/icons/` — macOS `.icns` file for the app icon. Configured in `tauri.conf.json`.
- `assets/avatars/` — all Falbala avatar states must be present (friendly, concentrated, thumbsup).

### Unit tests

| File | What is tested |
|------|----------------|
| `test/app/test_sidecar.py` | Sidecar binary exists and responds to health check (subprocess call, 5s timeout) |
| `test/frontend/hooks/useWakeLock.test.ts` | Falls back to Tauri invoke when `navigator.wakeLock` is undefined |

### Integration tests

| File | What is tested |
|------|----------------|
| `test/integration/tauri.spec.ts` | (Playwright WebDriver via `tauri-driver`) App window opens; all nav items are present; no JS errors in console |

---

## Summary Table

| # | Slice | Key deliverable | Depends on |
|---|-------|----------------|-----------|
| 0 | Foundation | Running stack + test harnesses | — |
| 1 | App Shell & Navigation | Nav rail + Settings (lang, profile, nav mode) | 0 |
| 2 | Tasks | Kanban board + list view + CRUD | 1 |
| 3 | Habits | Habit tracking + streak + InkRing | 1 |
| 4 | Journal | Entry composer + timeline + CRUD | 1 |
| 5 | Calendar | DayGrid + Week + Month + events | 1 |
| 6 | LLM + Chat | Chat panel + input guard + conversation history | 1 |
| 7 | Agent Tools | Falbala creates tasks/habits/journal via chat | 2,3,4,6 |
| 8 | Today View | Dashboard with 7 cards + Agent Card cache | 2,3,5,6 |
| 9 | Document Heap | ⚠️ Vector extension needed. File indexing + semantic search | 1,6 |
| 10 | Journal RAG | Separate journal vector index + `search_journal` | 4,9 |
| 11 | Routines | Cron scheduler + SSE toasts + KeepAwake | 6,7 |
| 12 | Agent Memory | Memory file + Settings editor + `update_memory` tool | 6 |
| 13 | MCP Servers | Config UI + MCP tools in routines picker | 11 |
| 14 | Calendar Agent | `read_calendar`/`create_event` from chat + suggestions | 5,7 |
| 15 | Tauri + Packaging | Native app binary + sidecar + file dialogs + wake lock | all |

---

## Open decisions to resolve before starting affected slices

| Decision | Blocks | Action |
|----------|--------|--------|
| **SQLite vector extension** | Slice 9, 10 | ✅ Resolved: `sqlite-vec`. Updated in `AGENTS_NOTES.md`. |
| **Embedding model** | Slice 9, 10 | ✅ Resolved: `intfloat/multilingual-e5-small` (local, downloaded on first launch). Updated in `AGENTS_NOTES.md`. |
| **Calendar sync strategy** | Slice 5 | V1 = one-way read from source at query time (no background polling). Document in `AGENTS_NOTES.md`. |
| **Wake Lock fallback** | Slice 15 | Use `IOPMAssertion` Tauri Rust command if `navigator.wakeLock` unavailable. Document in `AGENTS_NOTES.md`. |
| **Next.js static export** | Slice 0 | ✅ Resolved: `output: 'export'` in `next.config.js`. |
