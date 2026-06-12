# Falbala — Agents Notes

This file consolidates context, decisions, and open questions that all agents (Claude Code, OpenCode, etc.) working on this repo must know. It is the in-repo equivalent of the external memory system and should be kept up to date.

**Last updated:** June 2026

---

## About the Author

Marc Dugué is the sole user and author of Falbala. French-speaking, bilingual FR/EN.

- Strong designer sensibility: artisanal/editorial aesthetic, cares deeply about typography, color, and tone.
- Pragmatic about V1 scope — iterative mindset ("we'll see for V2").
- Tech-savvy and comfortable with full-stack decisions, but defers on implementation details and prefers a recommendation with justification over an open question.
- Specs and technical discussions are in English. UI copy is bilingual FR/EN per the i18n system.

---

## Architecture Decisions

| Layer | Choice | Notes |
|-------|--------|-------|
| Frontend | Next.js 14+ App Router + TypeScript + Tailwind | Statically exported (no SSR server). All data from Python FastAPI. |
| State | Zustand | |
| Shell | Tauri (macOS WebView = WKWebView) | `src-tauri/` name is fixed — do not rename. |
| Backend | Python + FastAPI (localhost) | All backend logic stays in Python, including calendar access. |
| macOS Calendar | PyObjC (fallback if no simpler Python library exists) | Python-first; all calendar logic in `app/calendar/`. |
| Backend startup | Tauri sidecar via PyInstaller | For the shipped app, Python is bundled as a PyInstaller binary and started by Tauri as a sidecar process. |
| Persistence | SQLite (local, no cloud) | |
| Vector index | **`sqlite-vec`** — pure C extension, loads via `sqlite3.load_extension()`, bundles cleanly with PyInstaller. | Extension `.so`/`.dylib` copied into the app bundle at build time. |
| Embedding model | **`intfloat/multilingual-e5-small`** (local, `sentence-transformers`) — 117 MB, 384-dim, FR+EN native. Downloaded on first launch, cached at `~/Library/Application Support/Falbala/models/`. Documents never sent to an embedding API. | Input format: `"passage: {text}"` for indexing, `"query: {text}"` for search. Shared by both document RAG and journal RAG. |
| LLM | Google Gemini API or Deepseek API (user-supplied key) | No local model in V1 — Ollama/Gemma 4 12B was too slow, deferred to V2. Embeddings are local (see above), so LLM API is not required for indexing. |
| Input Guard model | Cheap/fast tier (e.g. Gemini Flash or Deepseek lite) | Guard runs on a different, cheaper model than the main agent. |
| i18n | next-intl (FR / EN) | |

---

## Key V1 Scope Decisions

### What changed vs. early spec drafts

- **`view: 'logs'` → `view: 'journal'`**: The Zustand view key and all Next.js routes use `'journal'`, not `'logs'`. The nav item key is `journal`. Fix any occurrence of `logs` you encounter.
- **Journal voice input is deferred to V2.** The Journal screen is text-only in V1. The Entry Composer is a text card (title + body + tags). No mic button, no transcription, no voice flow.
- **Conversation history resumes in place.** Clicking a past conversation unlocks it and appends new messages to the existing thread. The interaction count continues from where it left off (does not reset).
- **Agent Card (Today dashboard) and Contextual Suggestions are cached with a 1-hour TTL.** The Agent Card cache also resets at midnight. Do not make a new LLM call if the cache is still valid.
- **Input Guard uses a cheaper/faster model**, not the main agent model. The main agent call only fires if the guard returns `{"safe": true}`.
- **MCP tools appear in the Routine `allowedTools` picker.** If the user has configured MCP servers in Settings, their tools are available for routines, grouped under "Serveurs MCP / MCP Servers", prefixed `mcp:servername:toolname`.

### What is explicitly out of scope for V1

Do not implement any of the following:
- Voice input for Journal
- Dark mode
- Data export
- Multi-user / authentication
- Configurable dashboard cards
- Task recurrence UI
- System-level habit reminders
- Calendar accent color customization
- More than 4 simultaneous calendars
- Document removal from the index
- Document disk sync / change detection
- Guest notifications on calendar event drag-and-drop (known limitation — flagged in the UI)
- Local LLM via Ollama
- More than 4 Kanban columns

---

## Open Decisions — Must Resolve Before Implementing Those Modules

All decisions resolved. See table below.

**Resolved decisions (do not re-open):**

| Decision | Resolution |
|----------|-----------|
| SQLite vector extension | ✅ `sqlite-vec` |
| Embedding model | ✅ `intfloat/multilingual-e5-small`, local, downloaded on first launch |
| Chunking strategy | ✅ 250–350 tokens, paragraph-aware, 50-token overlap; journal = 1 chunk per entry |
| Next.js static export | ✅ `output: 'export'` in `next.config.js` |
| Calendar sync strategy | ✅ One-way read from source at query time. No background polling (data is fetched only when the user or agent explicitly requests it). No conflict resolution needed because Falbala never writes back to the calendar source — diverging copies cannot exist. |
| Wake Lock API | ✅ Try `navigator.wakeLock.request('screen')` in the frontend. If the browser API is unavailable (WKWebView), fail silently — no fallback. Tauri is kept as a GUI shell only; no Rust commands for OS-level wake lock. Post-V1 if screen-awake becomes a real need. |

---

## Design System Rules (Do Not Deviate)

Full tokens: `cadrage/design_handoff_falbala/tokens.css`

Key constraints every agent must respect:
- **No dark mode** in V1
- **No gradients, no glassmorphism, no emojis** in the UI (✦ punctuates eyebrows only)
- **Shadows always tinted charcoal** `rgba(40,32,28,…)`, never black
- Typography: Cormorant Garamond (titles) · DM Sans (body/UI) · DM Mono (metadata/labels) · Caveat (Falbala annotations only)
- Motion: `--dur-fast: 140ms` hover · `--dur-med: 260ms` layout · `prefers-reduced-motion` disables all transitions
- Easing: `cubic-bezier(.22,.61,.36,1)` everywhere

Key tokens:
| Token | Value | Use |
|-------|-------|-----|
| `--charbon` | `#28201c` | Main background (dark), titles |
| `--orange-vif` | `#E9722D` | Primary accent, CTAs, active nav, now-line |
| `--ciel-profond` | `#4aadcc` | Links, icons on light backgrounds |
| `--bleu-ciel` | `#84D0E4` | **Dark backgrounds only** (≥ 36px or on `--charbon`) |
| `--creme` | `#f7ede1` | Main content background, text on dark |
| `--lin` | `#ede5d6` | Rail, agent panel, delegated task fill |
| `--gris-chaud` | `#7a6e65` | Meta text, placeholders |

---

## Agent Architecture Notes

- **Two RAGs, queried independently:** journal RAG (private) and document heap RAG. The agent has separate tools for each (`search_journal`, `search_docs`). Merge results in the agent response, not at the data layer.
- **Agent tools (12):** `read_calendar`, `create_event`, `read_tasks`, `create_task`, `update_task`, `read_habits`, `create_habit`, `check_habit`, `write_journal`, `search_docs`, `search_journal`, `update_memory`
- **Falbala cannot delete** tasks, journal entries, or calendar events. Any tool that would delete must be refused.
- **Routines** run unattended with a restricted `allowedTools` subset. Routine system prompt is in `PROMPTS.md §7`.
- **Input Guard** (fast, cheap model) runs before every user message. Unsafe → fixed non-LLM response, silent log. See `PROMPTS.md §9`.
- **Agent memory file** is a user-editable markdown file, read at conversation start, updated via `update_memory` tool. Max 800 words. Preserve structure on update.
- **Contextual suggestions** are LLM-generated per screen, not hard-coded. 3 suggestions max, 4–8 words each. 1h TTL cache per view.

---

## Secret Management

All secrets live in `.env` files that are gitignored. The split follows the dependency boundary:

| Secret | File | Examples |
|--------|------|---------|
| LLM API keys, agent model config | `agent/.env` | `GEMINI_API_KEY`, `DEEPSEEK_API_KEY` |
| Calendar OAuth, app-level config | `app/.env` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |

**Rules:**
- Never hardcode secrets or commit real `.env` files.
- `.env.example` files (in `agent/` and `app/`) are committed and document required variables.
- The root `.gitignore` blocks all `.env` and `.env.*.local` patterns.
- No shared/root `.env` — each layer owns its secrets.

---

## Dependency Rules

```
agent → db ← app      (one-directional, no circular imports)
```

- `agent/` and `app/` **never import from each other**
- `db/` is infrastructure only — schema, migrations, connection pool. No business logic.
- One tool, one subfolder under `agent/tools/`
- pytest (`test/agent/`, `test/app/`) and Vitest (`test/frontend/`) must stay in separate subdirectories — incompatible configs

---

## TDD Protocol (Mandatory)

No production code without a prior failing test. The cycle:
1. Write the test
2. Run it — confirm it fails **on the assertion**, not on an import error (create stubs if needed)
3. Write the minimum code to pass
4. Run full suite — confirm no regressions
5. Refactor if needed, tests stay green

See `CLAUDE.md` for the full TDD protocol and layer-specific rules.
