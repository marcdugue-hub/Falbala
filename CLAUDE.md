# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What is Falbala

A personal AI copilot desktop app (Tauri/macOS) for Marc Dugué. Single-user, local-first, no cloud sync. Combines calendar, tasks, habits, journal, and documents with a conversational AI agent named Falbala. The register is artisanal, editorial, human — not productivity-maximization.

## Important: all project knowledge lives in this repo

**All decisions, architectural notes, open questions, and context about this project must be stored in this repository — not in any external memory system** (no `~/.claude/memory/`, no external notes, no agent-specific stores outside the repo).

The single source of truth for cross-agent knowledge is `spécifications/AGENTS_NOTES.md`. When you learn something new, make a decision, or resolve an open question during your work, update that file before ending your session.

## Specification files (read these before implementing)

- `spécifications/AGENTS_NOTES.md` — **read this first**: consolidated decisions, open questions, and cross-agent notes
- `spécifications/SPEC.md` — authoritative source of truth for all UI behavior; supersedes the prototype where they differ
- `spécifications/STRUCTURE.md` — canonical folder structure and rules for agents
- `spécifications/PRD.md` — product requirements and V1 non-goals
- `spécifications/PROMPTS.md` — Falbala's prompt architecture and system prompt
- `cadrage/design_handoff_falbala/` — high-fidelity reference prototype (visual/behavioral reference; do not ship)
- `cadrage/design_handoff_falbala/tokens.css` — complete CSS design tokens (colors, typography, spacing, shadows)

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14+ App Router · TypeScript · Tailwind CSS · CSS custom properties from `tokens.css` |
| State | Zustand |
| Data fetching | React Query / SWR |
| Drag-and-drop | @dnd-kit/core + @dnd-kit/sortable |
| Dates | date-fns |
| i18n | next-intl (FR / EN) |
| Desktop shell | Tauri (`src-tauri/` — name is fixed by Tauri tooling, do not rename) |
| Backend | Python + FastAPI (localhost HTTP/WebSocket) |
| Persistence | SQLite via Python backend |
| Vector index | SQLite + vector extension (or LanceDB) |
| LLM | Google Gemini API · Deepseek API |

## Project structure rules (from `spécifications/STRUCTURE.md`)

```
agent/          ← Python: AI agent logic ONLY
  llm/          ← LLM call logic, prompt templating, model routing
  tools/        ← One subfolder per agent tool (rag/, db/, tasks/, calendar/, habits/, journal/)

app/            ← Python: user-facing server logic ONLY
  api/          ← FastAPI route handlers (thin, delegates to submodules)
  tasks/ calendar/ habits/ journal/ documents/

db/             ← Shared infrastructure: schema, migrations, connection pool
                   NO business logic. Both agent/ and app/ import from here.

frontend/
  src/
    app/        ← Next.js App Router pages
    components/ ← Shared UI components
    hooks/      ← Custom React hooks
    stores/     ← Zustand stores
    lib/        ← Utilities, API client, i18n helpers
  public/

src-tauri/      ← Tauri/Rust shell (fixed name)

test/
  agent/        ← pytest: agent tools, LLM logic
  app/          ← pytest: API routes, user-facing services
  frontend/     ← Jest / Vitest: component and hook tests
  evals/        ← LLM evaluation scripts
  integration/  ← End-to-end tests

assets/         ← avatars/, fonts/, icons/, images/
spécifications/ ← Do not move
cadrage/        ← Do not move
```

**Dependency rule:** `agent → db ← app` (one-directional, no circular imports). Agent logic and app logic never import from each other.

**One tool, one subfolder** under `agent/tools/`. No generic catch-all tool files.

**pytest and Jest/Vitest** have incompatible configs — keep backend and frontend tests in separate subdirectories under `test/`.

## Test-driven development (mandatory)

**All implementation follows strict TDD. No production code is written before a failing test exists.**

### The cycle — no exceptions

1. **Write the test** for the behavior you intend to implement.
2. **Run it and confirm it fails for the right reason** — the assertion must fail, not the import or the test harness. A test that fails because the module doesn't exist yet is not enough: create the module stub (empty function, empty route, empty component) so the test can reach its assertion and fail there.
3. **Write the minimum code** to make the test pass. Nothing more.
4. **Run the full test suite** to confirm nothing regressed.
5. Refactor if needed, keeping tests green.

### What "failing for the right reason" means

| Layer | Right failure | Wrong failure |
|-------|--------------|---------------|
| Backend | `AssertionError: expected 201, got 404` | `ImportError: cannot import 'create_task'` |
| Frontend | `Expected element to be in document` (component renders but logic missing) | `TypeError: TaskCard is not a function` |
| Agent tool | `AssertionError: tool returned None` | `ModuleNotFoundError` |

Fix import/syntax errors before considering a test "red". The test must reach the assertion.

### Test locations and commands

| What | Location | Command |
|------|----------|---------|
| FastAPI routes & services | `test/app/` | `pytest test/app/` |
| Agent tools & LLM logic | `test/agent/` | `pytest test/agent/` |
| React components & hooks | `test/frontend/` | `cd frontend && npx vitest` |
| LLM eval scripts | `test/evals/` | `pytest test/evals/` |
| End-to-end | `test/integration/` | `pytest test/integration/` |
| Single test file | — | `pytest test/app/test_tasks.py` or `npx vitest test/frontend/TaskCard.test.tsx` |

### Layer-specific rules

**Backend (pytest):**
- Test each FastAPI route before writing the handler. Use `httpx.AsyncClient` with `app` mounted.
- Test each service function in isolation before writing the service. Mock the SQLite layer via `db/` interfaces, not raw SQL.
- For agent tools: test the tool's input/output contract (what it receives, what it returns to the LLM) before implementing the tool body.

**Frontend (Vitest + Testing Library):**
- Test component rendering and interactions before writing the component.
- Test custom hooks in isolation (`renderHook`) before using them in components.
- Do not test implementation details (internal state, private functions). Test observable behavior.

**Integration tests:**
- Write integration tests for any flow that crosses the frontend/backend boundary (e.g., creating a task from the chat panel and verifying it appears in the Kanban board).
- These run against a real SQLite test database, not mocks.

### Running the project

The project is not yet implemented (all directories contain only `.gitkeep`). When implementing:

- **Frontend dev server:** `cd frontend && npm run dev`
- **Backend:** `cd` to project root, run FastAPI with `uvicorn app.api.main:app --reload`
- **Tauri dev:** `cargo tauri dev` from `src-tauri/`
- **Backend tests:** `pytest test/agent/ test/app/`
- **Frontend tests:** `cd frontend && npx vitest` (or `jest`)

## Design system (do not deviate)

Full token definitions are in `cadrage/design_handoff_falbala/tokens.css`. Key constraints:

- **No dark mode** in V1
- **No gradients, no glassmorphism, no emojis** in the UI (✦ punctuates eyebrows only)
- **Shadows always tinted charcoal** `rgba(40,32,28,…)`, never black
- Typography: Cormorant Garamond (titles) · DM Sans (body/UI) · DM Mono (metadata/labels/timestamps) · Caveat (Falbala annotations only)
- Motion: `--dur-fast: 140ms` hover/focus · `--dur-med: 260ms` layout · `prefers-reduced-motion` must disable all transitions
- Easing: `cubic-bezier(.22,.61,.36,1)` everywhere

Key color tokens: `--charbon: #28201c` · `--orange-vif: #E9722D` · `--ciel-profond: #4aadcc` · `--creme: #f7ede1` · `--lin: #ede5d6`

`--bleu-ciel: #84D0E4` is **only valid on dark backgrounds** (≥ 36px elements or on `--charbon`).

## Falbala agent architecture

- **Two separate RAGs:** journal RAG (private, intimate) and document heap RAG. They are queried independently and results merged.
- **Agent tools** (17 total): `read_calendar`, `create_event`, `read_tasks`, `create_task`, `update_task`, `read_habits`, `create_habit`, `check_habit`, `write_journal`, `search_docs`, `search_journal`, `update_memory`
- **Routines** are scheduled agent prompts (cron-based). Each routine specifies its own `allowedTools` subset.
- Agent prompts are in English; output language is injected via `{{lang}}` at runtime.
- Falbala cannot delete tasks, journal entries, or calendar events.

## V1 scope boundaries

Explicitly out of scope for V1 (do not implement): local LLM via Ollama, dark mode, multi-user, mobile, configurable dashboard cards, task recurrence UI, system habit reminders, calendar accent color customization, document removal from index, document disk sync, guest notifications on event drag-and-drop, **journal voice input** (journal is text-only in V1). See `spécifications/PRD.md §4` for the full list.
