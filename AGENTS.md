# AGENTS.md

**Read `CLAUDE.md` first** — this file is a compact supplement, not a replacement.

---

## State of the project

The entire codebase is a **scaffold**. Every directory contains only `.gitkeep`. No package.json, no pyproject.toml, no tsconfig, no lint/format config, no CI, no tests. All implementation remains to be written.

## Before writing any code

Read these files in order:
1. `CLAUDE.md` — TDD protocol, design tokens, agent architecture, V1 scope boundaries
2. `spécifications/SPEC.md` — authoritative UI behavior
3. `spécifications/STRUCTURE.md` — folder layout and import rules
4. `spécifications/PRD.md` — product requirements and non-goals
5. `cadrage/design_handoff_falbala/tokens.css` — exact CSS custom properties

## Strict TDD

No production code without a prior failing test. The test must fail on its **assertion**, not on an import/syntax error — create stubs first so the test can reach its assertion and fail there.

| Layer | Test command |
|-------|-------------|
| Python backend | `pytest test/app/` or `pytest test/agent/` |
| React components/hooks | `cd frontend && npx vitest` |
| Single file | `pytest test/app/test_X.py` or `npx vitest test/frontend/X.test.tsx` |

`pytest` and `vitest` configs are incompatible — keep test files in their respective `test/app/`, `test/agent/`, `test/frontend/` subdirectories.

## Dependency rule (no exceptions)

```
agent → db ← app
```

Agent logic (`agent/`) and app logic (`app/`) never import from each other. Shared infrastructure (schema, migrations, connection pool) goes in `db/`.

## Design system (do not deviate)

- **No dark mode, no gradients, no glassmorphism, no emojis** (✦ is for eyebrows only)
- Typography: Cormorant Garamond (titles), DM Sans (body/UI), DM Mono (metadata/labels), Caveat (Falbala annotations only)
- Shadows: always tinted `rgba(40,32,28,…)`, never black
- Motion: `140ms` hover/focus, `260ms` layout, easing `cubic-bezier(.22,.61,.36,1)`. `prefers-reduced-motion` disables all transitions.
- `--bleu-ciel: #84D0E4` is valid **only on dark backgrounds** (≥36px elements or on `--charbon`)

## V1 scope — do not implement

Dark mode, multi-user, mobile, configurable dashboard cards, task recurrence UI, system habit reminders, calendar accent color customization, document removal from index, document disk sync, guest notifications on event drag-and-drop. See `spécifications/PRD.md §4` for full list.

## Set-up context

Once the project has actual code, run:
- **Frontend:** `cd frontend && npm run dev` (needs `package.json`, `next.config*`, `tsconfig*` to be created)
- **Backend:** `uvicorn app.api.main:app --reload` from project root (needs `pyproject.toml` or `requirements*.txt`)
- **Tauri:** `cargo tauri dev` from `src-tauri/` (needs `Cargo.toml`)
- **Backend tests:** `pytest test/agent/ test/app/`
- **Frontend tests:** `cd frontend && npx vitest`

## Falbala's agent tools (17 total)

`read_calendar`, `create_event`, `read_tasks`, `create_task`, `update_task`, `read_habits`, `create_habit`, `check_habit`, `write_journal`, `search_docs`, `search_journal`, `update_memory`

Each tool gets its own subfolder under `agent/tools/`. No generic catch-all tool files.

Two separate RAGs: journal RAG (private/intimate) and document heap RAG. Queried independently, results merged.

Falbala cannot delete tasks, journal entries, or calendar events.
