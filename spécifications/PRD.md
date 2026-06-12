# Falbala — Product Requirements Document

**Version:** 1.0  
**Date:** June 2026  
**Author:** Marc Dugué  
**Language:** English (UI available in French and English)

---

## 1. Vision

Falbala is a personal AI copilot designed to reduce the cognitive load of everyday life. It brings together calendar, tasks, habits, personal journal, and documents into a single, calm, editorially-designed desktop application, animated by a conversational AI agent named Falbala.

This is **not** a productivity-maximization tool. It is a companion for maintaining clarity and bearing — helping the user stay oriented without deciding for them. The register is artisanal, editorial, human. No tech-dystopian aesthetics.

---

## 2. Target User — V1

Single user: Marc Dugué. Personal and professional use. French-speaking, bilingual FR/EN interface.

---

## 3. Core Features — V1

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Today View** | Landing screen with fixed daily overview cards: greeting, current/next event, day schedule, 3 priority tasks, today's habits, day load, one agent-generated card |
| 2 | **Calendar** | Up to 4 calendar sources (macOS iCal, Google, Exchange). Views: Day, Week (optional weekend), Month. Event creation and drag-and-drop. |
| 3 | **Tasks** | Kanban (4 fixed columns) + list/table view. Priority, due date, project, inline hashtag tags, optional delegatee. Agent can create and manage tasks. |
| 4 | **Habit Tracker** | Binary daily habits on a rolling 7-day display. Full history from creation. Archivable. |
| 5 | **Journal** | Agent-assisted personal journal (text-only in V1; voice deferred to V2). Entries: title (required), body, tags (required), color. Stored in a dedicated RAG separate from documents. |
| 6 | **Document Heap** | Local semantic search over PNG, JPG, PDF, Markdown files. Flat structure, no folders. Indexed locally, reranked by Falbala's LLM. |
| 7 | **Routines** | Scheduled agent prompts (cron-based). Each routine runs autonomously with a restricted toolset. Results delivered as toast notifications. |
| 8 | **Falbala Chat Panel** | Persistent 372px right panel. Avatar reacts to agent state. Falbala can create tasks, events, journal entries, habits, and check habits from conversation. History limited to 100 interactions by default (configurable). |
| 9 | **Settings** | Language, LLM provider + API key, agent memory (editable markdown), calendars, MCPs, max conversation length, user first name. |

---

## 4. Non-Goals — V1

The following are explicitly out of scope for V1. They are recorded in the V2 backlog.

- Dark mode
- Data export
- Authentication / multi-user support
- Mobile / iOS / Android
- Configurable dashboard cards (order, visibility, custom cards)
- Task recurrence UI (handled via agent routines)
- System-level habit reminders (handled via agent routines)
- Configurable calendar accent colors
- More than 4 simultaneous calendars
- Document collection / folder organization
- Document removal from the index
- Document disk sync / change detection
- Video and audio document indexing
- Email notifications when delegating tasks
- Guest notifications on calendar event drag-and-drop (known limitation — flagged in UI)
- More than 4 Kanban columns
- Local LLM via Ollama (deferred — latency unacceptable at Gemma 4 12B on target hardware)
- Journal voice input (deferred — speech transcription tech unresolved in V1; journal is text-only)

---

## 5. Technical Constraints

- **Private-first**: all data stored locally in SQLite. No cloud sync.
- **Desktop only**: Tauri shell, macOS first.
- **LLM via API**: Google Gemini API or Deepseek API (user-supplied key). No local model in V1.
- **No authentication**: single-user, no login screen.
- **Offline-capable**: tasks, habits, journal, and documents work without an active LLM. Agent features degrade gracefully when no LLM is reachable.

---

## 6. Tech Stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Frontend | Next.js 14+ (App Router) + TypeScript | |
| Styling | Tailwind CSS + CSS custom properties (tokens.css) | |
| State | Zustand | view, nav mode, agent panel, preferences |
| Data fetching | React Query / SWR | |
| Drag-and-drop | @dnd-kit/core + @dnd-kit/sortable | Kanban and calendar |
| Date handling | date-fns | |
| i18n | next-intl | FR / EN |
| Desktop shell | Tauri | macOS first; uses system WebView |
| Backend | Python + FastAPI | LLM proxy, SQLite access, RAG, routine scheduler |
| LLM | Google Gemini API, Deepseek API | User-supplied API key in settings |
| Persistence | SQLite | via Python backend |
| Vector index | SQLite + vector extension (or LanceDB) | local, no cloud |
| Reranking | Falbala's own LLM | same model used for chat |
| Calendar access | macOS EventKit (iCal), Google Calendar OAuth, Exchange EWS | |

---

## 7. Design Principles

1. Artisanal, editorial, human — no SaaS-dense or tech-dystopian aesthetics.
2. No gradients, no glassmorphism, no emoji in the UI (✦ punctuates eyebrows only).
3. Typography-led: Cormorant Garamond (titles), DM Sans (body/UI), DM Mono (metadata/labels), Caveat (facilitation annotations).
4. Deliberate, minimal motion: 140ms hover, 260ms layout transitions, `prefers-reduced-motion` respected.
5. Formal, warm French register: "vous" — vocabulary: sens, discernement, cap, démarche. Avoid: disrupter, optimiser, scaler.
6. French guillemets « … » in French mode.
7. Shadows always tinted charcoal (`rgba(40,32,28,…)`), never black.

---

## 8. V2 Backlog

> Ideas gathered during V1 design. Not committed to any timeline.

- Configurable dashboard cards (show/hide, reorder, resize, custom agent-generated cards)
- Calendar agenda list view
- Additional Kanban columns (user-defined)
- Configurable calendar accent colors per source
- Calendar event drag-and-drop with guest notification (requires CalDAV / API write access)
- Task recurrence UI
- Habit reminders via agent-scheduled notifications
- Event-based routine triggers (in addition to cron)
- Additional document formats: Word, Pages, audio, video
- Document removal from index
- Document disk sync and automatic re-indexing on change
- Dark mode
- Data export (JSON / CSV)
- Mobile companion app
- Email notification on task delegation
- Structured tag memory for journal (agent learns and suggests tags)
- Multiple user profiles on the same machine
- Configurable dashboard composition (timeline / cards / editorial) per user
- Local LLM via Ollama (Gemma 4 12B or equivalent)
