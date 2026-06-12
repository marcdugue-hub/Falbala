# Falbala

A personal AI copilot desktop app for Marc Dugué. Single-user, local-first, no cloud sync. Combines calendar, tasks, habits, journal, and documents with a conversational AI agent named Falbala.

The register is artisanal, editorial, human — not productivity-maximization.

---

## What was done to reach this point

### Design phase (commit `e6a640a`)

- High-fidelity interactive prototype built in React (`cadrage/design_handoff_falbala/`)
- Full design token system (`tokens.css`): colors, typography, spacing, shadows, motion
- Complete avatar set (10 emotional states: calm, concentrated, excited, friendly, neutral, smile_gear, surprised, thinking, thumbsup, working)
- Visual assets: logo, mascotte illustration, paper texture, background illustration

### Architecture & specification phase (this commit)

**Specification documents** (`spécifications/`):
- `PRD.md` — product requirements, V1 scope, explicit non-goals
- `SPEC.md` — authoritative source of truth for all UI behavior
- `STRUCTURE.md` — canonical folder structure and dependency rules
- `PROMPTS.md` — Falbala's full prompt architecture (system prompt, guard, routines, memory, contextual suggestions)
- `AGENTS_NOTES.md` — consolidated architecture decisions, resolved open questions, design system rules, TDD protocol
- `BUILD_ORDER.md` — 16 vertical implementation slices with full test specs (unit, integration, GUI)

**All architecture decisions resolved** (documented in `AGENTS_NOTES.md`):
| Decision | Resolution |
|----------|-----------|
| Frontend | Next.js 14+ App Router + TypeScript + Tailwind, `output: 'export'` for Tauri |
| State | Zustand |
| Desktop shell | Tauri (WKWebView, no Rust sidecar commands in V1 except file picker) |
| Backend | Python + FastAPI (localhost), PyInstaller sidecar for shipping |
| macOS Calendar | PyObjC (EventKit) — all calendar logic stays in Python |
| Persistence | SQLite with WAL mode |
| Vector index | `sqlite-vec` (pure C, bundles cleanly with PyInstaller) |
| Embedding model | `intfloat/multilingual-e5-small` — local, 117 MB, FR+EN, downloaded on first launch |
| LLM | Google Gemini API or Deepseek API (user-supplied key); no local model in V1 |
| Input guard | Cheap/fast model tier (Gemini Flash or Deepseek lite) |
| Calendar sync | One-way read from source at query time — no background polling, no conflict resolution |
| Wake Lock | Try `navigator.wakeLock.request('screen')`, fail silently if unavailable in WKWebView |
| i18n | next-intl (FR / EN) |
| Chunking | 250–350 tokens, paragraph-aware, 50-token overlap; journal = 1 chunk per entry |

**Project scaffold** — directory structure created with stubs:
```
agent/          llm/ + tools/ (one subfolder per tool)
app/            api/ + tasks/ calendar/ habits/ journal/ documents/
db/             schema, migrations, connection pool
frontend/       src/app/ components/ hooks/ stores/ lib/
src-tauri/      Tauri/Rust shell
test/           agent/ app/ frontend/ evals/ integration/
assets/         avatars/ fonts/ icons/ images/
```

**Agent guidance** — two files ensure any AI coding agent works correctly:
- `CLAUDE.md` — instructions for Claude Code (TDD protocol, design system rules, stack, structure)
- `AGENTS.md` — equivalent guidance for other agents (OpenCode, etc.)

**Secret management**:
- `agent/.env.example` — LLM API keys, model config
- `app/.env.example` — Calendar OAuth, app config
- `.gitignore` — blocks all `.env` files from being committed

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14+ App Router · TypeScript · Tailwind CSS |
| State | Zustand |
| Data fetching | React Query |
| Drag-and-drop | @dnd-kit/core + @dnd-kit/sortable |
| Dates | date-fns |
| i18n | next-intl (FR / EN) |
| Desktop shell | Tauri |
| Backend | Python + FastAPI |
| Persistence | SQLite |
| Vector index | sqlite-vec |
| LLM | Google Gemini API · Deepseek API |

---

## Implementation plan

16 vertical slices defined in `spécifications/BUILD_ORDER.md`. Each slice delivers one complete feature from DB to UI, with full test specs.

| # | Slice | Deliverable |
|---|-------|------------|
| 0 | Foundation | Running Next.js + FastAPI + all test harnesses green |
| 1 | App Shell & Navigation | Nav rail + Settings |
| 2 | Tasks | Kanban + list view + CRUD |
| 3 | Habits | Tracking + streaks + InkRing |
| 4 | Journal | Entry composer + timeline |
| 5 | Calendar | DayGrid + Week + Month + events |
| 6 | LLM + Chat | Chat panel + input guard + history |
| 7 | Agent Tools | Falbala creates tasks/habits/journal via chat |
| 8 | Today View | Dashboard with 7 cards |
| 9 | Document Heap | File indexing + semantic search |
| 10 | Journal RAG | Separate journal vector index |
| 11 | Routines | Cron scheduler + SSE toasts |
| 12 | Agent Memory | Memory file + Settings editor |
| 13 | MCP Servers | Config UI + tools in routines |
| 14 | Calendar Agent | `read_calendar`/`create_event` from chat |
| 15 | Tauri + Packaging | Native app binary + sidecar |

---

## Design system

Full token definitions in `cadrage/design_handoff_falbala/tokens.css`.

- **No dark mode** in V1
- **No gradients, no glassmorphism, no emojis** in UI
- **Shadows** always tinted charcoal `rgba(40,32,28,…)`, never black
- Typography: Cormorant Garamond (titles) · DM Sans (body/UI) · DM Mono (metadata) · Caveat (Falbala annotations only)
- Motion: `--dur-fast: 140ms` hover · `--dur-med: 260ms` layout · `prefers-reduced-motion` disables all transitions
- Easing: `cubic-bezier(.22,.61,.36,1)` everywhere

Key colors: `--charbon: #28201c` · `--orange-vif: #E9722D` · `--ciel-profond: #4aadcc` · `--creme: #f7ede1` · `--lin: #ede5d6`

---

## Development

Nothing is implemented yet — all directories contain only stubs. Start with Slice 0.

```bash
# Frontend dev server
cd frontend && npm run dev

# Backend
uvicorn app.api.main:app --reload

# Tauri dev
cargo tauri dev   # from src-tauri/

# Backend tests
pytest test/agent/ test/app/

# Frontend tests
cd frontend && npx vitest
```

TDD is mandatory. No production code without a prior failing test. See `CLAUDE.md` for the full protocol.
