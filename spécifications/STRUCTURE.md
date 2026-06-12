# Falbala — Project Folder Structure

This is the canonical folder structure for the Falbala project. All coding agents must enforce it.

## Design Principle

Agent logic (Falbala acting autonomously) and user-facing app logic (user acting through the GUI) are **strictly separate top-level modules**. Neither imports business logic from the other.

Dependency flow: `agent → db ← app` (one-directional — no circular imports)

## Structure

```
agent/                ← Python: AI agent logic only
  llm/                ← LLM call logic, prompt templating, model routing (Gemini / Deepseek)
  tools/              ← One subfolder per agent tool
    rag/              ← Retrieval-augmented generation (journal RAG + document RAG)
    db/               ← Agent's SQLite query logic (read/write for agent actions)
    tasks/            ← Agent task tool (e.g. create task from chat)
    calendar/         ← Agent calendar tool
    habits/           ← Agent habit tool
    journal/          ← Agent journal tool

app/                  ← Python: User-facing server logic only
  api/                ← FastAPI route handlers (thin — delegates to submodules)
  tasks/              ← User-facing task CRUD logic (called by the Kanban board)
  calendar/           ← User-facing calendar logic
  habits/             ← User-facing habit logic
  journal/            ← User-facing journal logic
  documents/          ← User-facing document ingestion and retrieval logic

db/                   ← Shared infrastructure: schema, migrations, connection pool
                         NO business logic here. Both agent/ and app/ import from here.

frontend/             ← Next.js / TypeScript frontend
  src/
    app/              ← Next.js App Router pages (dashboard, tasks, journal, habits, docs, chat, settings)
    components/       ← Shared UI components
    hooks/            ← Custom React hooks
    stores/           ← Zustand state stores
    lib/              ← Utilities, API client, i18n helpers
  public/             ← Static assets served by Next.js at runtime

src-tauri/            ← Tauri/Rust shell (keep this name — Tauri tooling expects it)

test/                 ← All tests
  agent/              ← pytest: agent tools, LLM logic
  app/                ← pytest: API routes, user-facing services
  frontend/           ← Jest / Vitest: component and hook tests
  evals/              ← LLM evaluation scripts (prompt quality, tool call accuracy)
  integration/        ← End-to-end tests spanning frontend + backend

assets/               ← Source assets (shared by Tauri and Next.js build pipelines)
  avatars/            ← Falbala avatar states (friendly.png, concentrated.png, etc.)
  fonts/              ← Cormorant, DM Sans, DM Mono source files
  icons/              ← App icons, tray icons, toolbar icons
  images/             ← Illustrations, backgrounds

spécifications/       ← Product and technical specifications (do not move)
cadrage/              ← Design handoff, graphical assets (do not move)
```

## Rules for Agents

1. **Never put agent logic in `app/`** and never put user-facing logic in `agent/`. If code serves both, it belongs in `db/` (if DB-related) or should be refactored into a shared utility there.
2. **`db/` is infrastructure-only.** It holds the SQLite connection, ORM models, and migration scripts. No business logic, no route handlers.
3. **`frontend/` follows Next.js conventions.** Do not add Python or Tauri code inside `frontend/`.
4. **`src-tauri/` name is fixed.** Tauri's CLI and build config expect this exact path.
5. **`test/` is split by layer.** pytest and Jest/Vitest have incompatible configs — keep their test files in separate subdirectories.
6. **One tool, one subfolder** under `agent/tools/`. Do not create generic catch-all tool files.
7. **TDD is mandatory.** Write the test first, run it and confirm it fails on the right assertion (not on an import error — create stubs as needed), then write the implementation. No production code without a prior failing test. See `CLAUDE.md` for the full TDD protocol.
