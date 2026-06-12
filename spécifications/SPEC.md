# Falbala — Functional Specification

**Version:** 1.0  
**Date:** June 2026  
**Author:** Marc Dugué  
**Reference prototype:** `cadrage/design_handoff_falbala/`

This document is the authoritative source of truth for the behavior of every element of Falbala. It supersedes the prototype where they differ.

---

## Table of Contents

1. [Design System](#1-design-system)
2. [Architecture Overview](#2-architecture-overview)
3. [App Shell & Navigation](#3-app-shell--navigation)
4. [Account Menu](#4-account-menu)
5. [Today View (Dashboard)](#5-today-view-dashboard)
6. [Calendar](#6-calendar)
7. [Tasks](#7-tasks)
8. [Habits](#8-habits)
9. [Journal](#9-journal)
10. [Document Heap](#10-document-heap)
11. [Routines](#11-routines)
12. [Falbala Chat Panel](#12-falbala-chat-panel)
13. [Settings](#13-settings)
14. [About](#14-about)
15. [Toast Notification System](#15-toast-notification-system)
16. [Data Models](#16-data-models)
17. [Agent Actions Reference](#17-agent-actions-reference)

---

## 1. Design System

> Full token definitions live in `cadrage/design_handoff_falbala/tokens.css`. This section summarizes the values that drive product decisions.

### 1.1 Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `--charbon` | `#28201c` | Main background (dark surfaces), titles |
| `--orange-vif` | `#E9722D` | Primary accent, CTA buttons, active nav item |
| `--ciel-profond` | `#4aadcc` | Links, icons on light backgrounds |
| `--bleu-ciel` | `#84D0E4` | On dark backgrounds (≥ 36px elements) only |
| `--creme` | `#f7ede1` | Main content background, text on dark |
| `--lin` | `#ede5d6` | Rail, agent panel, settings background; delegated task fill |
| `--gris-chaud` | `#7a6e65` | Meta text, placeholders |
| `--sauge` | `#CDD0AB` | Mascot halo |

### 1.2 Typography

| Role | Font | Weight | Notes |
|------|------|--------|-------|
| Titles | Cormorant Garamond | 300 | Italic for emphasis; min 20px |
| Body / UI | DM Sans | 300 / 400 / 500 | Nav labels, buttons, body text |
| Code / labels | DM Mono | 300 / 400 / 500 | Eyebrows (uppercase + letter-spacing), timestamps, numbers |
| Annotations | Caveat | 400 / 600 | Now-line on calendar, Falbala notes only |

### 1.3 Motion

| Token | Duration | Usage |
|-------|----------|-------|
| `--dur-fast` | 140ms | Hover, focus, color changes |
| `--dur-med` | 260ms | Layout shifts, rail width |
| `--dur-slow` | 520ms | Draw-on SVG, view transitions |
| Easing | `cubic-bezier(.22,.61,.36,1)` | All transitions |

`prefers-reduced-motion`: all animations and transitions disabled.

### 1.4 Calendar Accent Colors (Fixed in V1)

| Slot | Color | Hex |
|------|-------|-----|
| Calendar 1 | Orange | `#E9722D` |
| Calendar 2 | Blue | `#4aadcc` |
| Calendar 3 | Green | `#7d9a3e` |
| Calendar 4 | Muted rose-red | `#C87B78` |

Events on the timeline use their parent calendar's accent color for the left border. Event type (focus, meeting, workshop, break, personal) is stored as metadata and used for day-load calculation; it does not drive timeline color.

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│  Tauri Shell (macOS WebView)                                 │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Next.js Frontend (TypeScript + Tailwind)             │  │
│  │  ┌──────────┐  ┌───────────────────┐  ┌───────────┐  │  │
│  │  │ Left Nav │  │   Main Content    │  │  Falbala  │  │  │
│  │  │  (rail)  │  │  (active view)    │  │   Panel   │  │  │
│  │  └──────────┘  └───────────────────┘  └───────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
│                          │ HTTP / WebSocket                  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Python FastAPI Backend (localhost)                   │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │  │
│  │  │  LLM     │  │  RAG     │  │  Routine         │   │  │
│  │  │  Proxy   │  │  Engine  │  │  Scheduler       │   │  │
│  │  └────┬─────┘  └────┬─────┘  └──────────────────┘   │  │
│  │       │             │                                  │  │
│  │  ┌────▼─────────────▼───────────────────────────┐    │  │
│  │  │  SQLite (tasks, habits, journal, docs,        │    │  │
│  │  │          conversations, routines, memory)     │    │  │
│  │  └──────────────────────────────────────────────┘    │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌─────────────────────────────────────────┐               │
│  │  LLM Providers                          │               │
│  │  Gemini API · Deepseek API              │               │
│  └─────────────────────────────────────────┘               │
└─────────────────────────────────────────────────────────────┘
```

### 2.1 Frontend State (Zustand)

```ts
{
  // Navigation
  view: 'today' | 'calendar' | 'tasks' | 'habits' | 'journal'
       | 'docs' | 'routines' | 'settings' | 'about'
  navMode: 'rail' | 'sidebar' | 'topbar'

  // Agent panel
  agentOpen: boolean
  avatarMood: 'friendly' | 'concentrated' | 'thumbsup' | 'working'
               | 'thinking' | 'calm' | 'excited' | 'surprised'

  // Calendar
  calView: 'day' | 'week' | 'month'
  showWeekend: boolean
  calSelectedDate: Date

  // Tasks
  taskView: 'board' | 'list'

  // Preferences (persisted via backend)
  lang: 'fr' | 'en'
  maxConversationInteractions: number  // default: 100

  // Active conversation
  activeConversationId: string | null
}
```

---

## 3. App Shell & Navigation

### 3.1 Layout

```
height: 100vh
display: flex
flex-direction: column
overflow: hidden
background: var(--bg)  // crème + optional paper grain SVG
```

The content area (`<main>`) is the only scrollable region. All other panels are fixed height.

### 3.2 Navigation Modes

Three modes, persisted in user settings and switchable from the Settings screen.

| Mode | Width | Behavior |
|------|-------|----------|
| `rail` (default) | 68px | Icons only. Active indicator: 3×18px orange bar on left edge of active item. |
| `sidebar` | 220px | Icons + labels. Width transition: `260ms ease-soft`. |
| `topbar` | 100% × 62px | Logo left + nav tabs as text + avatar right. |

### 3.3 Navigation Items

**Main group (top to bottom):**

| Key | Label (FR) | Label (EN) | Icon |
|-----|-----------|-----------|------|
| `today` | Aujourd'hui | Today | `today` |
| `calendar` | Agenda | Calendar | `calendar` |
| `tasks` | Tâches | Tasks | `tasks` |
| `habits` | Habitudes | Habits | `habits` |
| `journal` | Journal | Journal | `journal` |
| `docs` | Documents | Documents | `docs` |

**Bottom group (separated by `border-top: 1px solid var(--border)`):**

| Key | Label (FR) | Label (EN) | Icon |
|-----|-----------|-----------|------|
| `routines` | Routines | Routines | `routines` |
| `settings` | Réglages | Settings | `settings` |
| — | — | — | AccountMenu (avatar) |

### 3.4 NavItem States

| State | Style |
|-------|-------|
| Default | Transparent background, charcoal color, weight 400 |
| Hover | `background: rgba(40,32,28,.05)` |
| Active | `background: rgba(233,114,45,.13)`, orange color, weight 500, 3×18px orange left bar (rail only) |

`border-radius: 12px`. Tooltip = translated label (important in rail mode).

### 3.5 Brand / Logo

| Mode | Display |
|------|---------|
| Rail (68px) | Mascot PNG 36px in sauge halo (`assets/mascotte.png`) |
| Sidebar (220px) | Main logo PNG, height 34px (`assets/logo.png`) |
| Topbar | Logo PNG, height 28px, left-aligned |

Brand zone is decorative only — not interactive.

---

## 4. Account Menu

### 4.1 Trigger Button

| Nav mode | Shape |
|----------|-------|
| Rail | Round avatar 30px, charcoal background, white initial (Cormorant 16px), full-width button, no label |
| Sidebar | Avatar 30px + first name (DM Sans 14px) + chevron-up icon right |
| Topbar | Avatar 32px, compact, no label |

Default avatar: charcoal circle, white initial "U" (first letter of user's first name, default "Utilisateur").

### 4.2 Popover

- Position: `bottom: calc(100% + 8px); left: 0` (rail/sidebar) · `top: calc(100% + 8px); right: 0` (topbar)
- Background: `var(--bg-card)`, border, `var(--r-md)`, `var(--shadow-lg)`, padding 6px, z-index 41
- Fixed overlay z-40, click to close
- Header: avatar 36px + first name Cormorant 17px + "Votre copilote du quotidien" / "Your everyday copilot" 12px muted
- Items: icon + label 14px, hover `rgba(40,32,28,.06)`, r-8

**Menu items:**

| Icon | FR | EN | Action |
|------|----|----|--------|
| ✦ | À propos | About | `setView('about')` |
| ⚙ | Réglages | Settings | `setView('settings')` |

---

## 5. Today View (Dashboard)

### 5.1 Overview

The Today view is the default landing screen. It presents a fixed set of cards. Cards are **not configurable in V1** (order, visibility, and custom cards are V2 features).

### 5.2 Greeting Card

- Eyebrow: `today` icon 14px orange + date in DM Mono uppercase
- Greeting formula:
  - Before 12:00 → "Bonne matinée" / "Good morning"
  - 12:00–17:59 → "Bel après-midi" / "Good afternoon"
  - 18:00+ → "Bonne soirée" / "Good evening"
- Title: Cormorant `clamp(2.1rem, 4vw, 3.4rem)`, user first name in italic
- Subtitle: DM Sans 16px, muted, max 56 characters — "Voici le cap pour aujourd'hui." / "Here's the bearing for today."

### 5.3 Now / Next Card

Two tiles side by side:

**"Maintenant" / "Now"**
- `background: rgba(74,173,204,.14)`, `border: 1px solid #4aadcc33`
- Eyebrow: blue `#4aadcc`, 7px blue dot
- Shows the currently running calendar event
- If no event is running: "Libre jusqu'à [next event time]" / "Free until [time]"
- If no more events today: "Temps libre" / "Free time"

**"À suivre" / "Up next"**
- `background: var(--bg-card)`, `border: var(--border)`
- Shows the next upcoming calendar event
- If none: tile not rendered

Each tile shows: event title (Cormorant 21px), time range (DM Mono), calendar color dot, location if present (link if "visio/zoom/meet" detected, with camera icon).

### 5.4 Today's Agenda Card

Full day timeline using the shared `DayGrid` component (same as Calendar day view).

- Day range: 07:00–20:00, 112px per hour
- Now-line: 2px orange-vif horizontal + 9px orange dot left, z-5
- Event blocks use parent calendar accent color

### 5.5 Three Priorities Card

Title: "Trois priorités" / "Three priorities"

Displays the 3 highest-priority tasks using this scoring algorithm:
```
score = priority_weight + due_bonus
priority_weight: high = 0, med = 1, low = 2
due_bonus: due today = −0.5
Lowest score = highest priority
```

Each task shown as a compact card with title, priority pill, due date pill (red if today or overdue).

### 5.6 Today's Habits Card

Title: "Habitudes du jour" / "Today's habits"

Shows all non-archived habits. Each habit:
- InkRing 30px (SVG circle): empty = border only, done = orange fill + white checkmark
- Habit name
- Streak counter: flame icon 18px orange + Cormorant 26px + "SÉRIE" / "STREAK" DM Mono 10.5px uppercase

Tapping the InkRing toggles `doneToday` and updates the streak.

### 5.7 Day Load Card

Title: "Charge de la journée" / "Day's load"

A single proportional bar (14px height, r-pill) composed of colored segments calculated from calendar events for the day.

Event type is inferred from event title/description keywords (V1 heuristic) or set explicitly by the agent:

| Type | Color |
|------|-------|
| Focus | `#E9722D` |
| Meeting | `#4aadcc` |
| Workshop | `#7d9a3e` |
| Break | `#7a6e65` |
| Personal | `#b8743a` |

### 5.8 Agent Card

An agent-generated card containing Markdown-formatted text. Falbala decides the content at load time based on available context (calendar, tasks, habits, recent journal). This is a free-format card — Falbala may use it for a daily summary, a recommendation, a reminder, or a reflection prompt.

**Cache:** The card content is cached with a 1-hour TTL. If the cached version is less than 1 hour old, it is displayed without a new LLM call. The cache is invalidated at midnight (new calendar day) regardless of TTL.

See `PROMPTS.md` → Agent Card prompt.

Card style:
- `background: var(--bg-card)`, border, r-md
- Header: mascot icon 28px + "Falbala" label DM Mono 11px uppercase muted
- Body: rendered Markdown, DM Sans 14.5px, line-height 1.65

---

## 6. Calendar

### 6.1 Views

| View | Description |
|------|-------------|
| Day | Single day, full 07:00–20:00 timeline |
| Week | 5 or 7 columns (Mon–Fri or Mon–Sun), same timeline |
| Month | Standard month grid |

Toggle between views via segmented control in the view header (Jour/Semaine/Mois · Day/Week/Month).

The weekend toggle (show/hide Sat + Sun) is visible **only** in Week view. When hidden: 5 columns. When shown: 7 columns, Sat/Sun labeled in muted grey.

### 6.2 DayGrid Component (Day + Week)

Constants:
```js
dayStart = 7       // 07:00
dayEnd = 20        // 20:00
pxPerHour = 112    // 28px per 15-min slot
totalHeight = 1456px  // 13h × 112px
```

- Hour labels: DM Mono 11.5px, muted, right-aligned at −52px from grid left
- In Week view: hour labels shown only on the first column (Monday)
- Now-line: 2px orange-vif + 9px orange dot, z-index 5, positioned at current time

### 6.3 Event Block

```css
position: absolute;
top: (eventStart - dayStart) * pxPerHour + 2px;
height: (eventEnd - eventStart) * pxPerHour - 4px;
left: 6px;
right: 8px;
border-left: 3px solid {calendarAccentColor};
background: {calendarAccentColor at 12% opacity};
border-radius: 8px;
overflow: hidden;
```

**Short event (height < 56px):** padding 3×9px, title centered, no-wrap ellipsis, no meta line.  
**Standard event (height ≥ 56px):** padding 7×10px, multi-line title, time range + location on second line.  
**Font size:** 14px if height < 70px, 16px if height ≥ 70px.

### 6.4 Event Creation

- **Trigger:** click on a free slot in Day or Week view
- **Form fields:**
  - Title (required)
  - Start time (pre-filled from clicked slot)
  - End time (pre-filled: start + 1 hour)
  - Calendar selector (dropdown, shows the 4 available calendars with color dots)
  - Location (optional free text)
  - Guests (optional, comma-separated email addresses)
  - Description / notes (optional)
- **Submit:** creates event locally and syncs to the connected calendar source
- The agent can also create events directly from the chat panel

### 6.5 Drag-and-Drop (Events)

- Events can be dragged to a new time slot within Day or Week view
- Implemented via @dnd-kit
- **Known limitation (V1):** when an event with guests is rescheduled, guests are **not** automatically notified. A banner or tooltip informs the user: "Guests will not be notified automatically. Please notify them manually." Guest notification is a V2 item.

### 6.6 Month View

Standard month grid. Events shown as compact pills (calendar accent color, title truncated). Clicking a day opens Day view for that date.

### 6.7 Calendar Sources

Up to 4 simultaneous calendars. Sources:

| Source | Notes |
|--------|-------|
| macOS Calendar (iCal) | Default if macOS detected. Badge "Par défaut" / "Default" + green "Connecté" / "Connected". |
| Google Calendar | OAuth flow, user-supplied credentials. |
| Microsoft Exchange | EWS or Exchange OAuth. |

Calendar color is assigned in order (Orange → Blue → Green → Muted rose) regardless of source. The 4th calendar added gets the 4th color. V2 will allow color customization.

---

## 7. Tasks

### 7.1 Views

Toggle between **Board** (Kanban) and **List** via segmented control in the view header.

### 7.2 Kanban Board

#### Columns (fixed in V1)

| Key | FR | EN |
|-----|----|----|
| `todo` | À faire | To do |
| `doing` | En cours | Doing |
| `review` | En revue | Review |
| `done` | Fait | Done |

Columns cannot be added, renamed, or removed in V1.

#### Task Creation

- Button "Ajouter une tâche" / "Add a task" in the **To Do** column header area
- Creates a new task inline at the top of the To Do column
- Minimal form: title input (required) + confirm/cancel
- Additional fields editable after creation by opening the task card

#### Drag-and-Drop

Uses @dnd-kit. During drag:
- All column borders switch to `1.5px dashed var(--border-strong)`
- Hovered column: `background: rgba(233,114,45,.08)` + orange dashed border + "Déposer ici" / "Drop here" placeholder
- Dragged card: orange border, `var(--shadow-md)`, opacity 0.45
- Banner at top of board: DM Mono uppercase — "Déposez la carte dans une colonne" / "Drop the card into a column"

Chevron buttons (← →) on each card move it to the previous/next column. Disabled at extremes.

#### TaskCard

```
Normal:    bg-card, var(--border), var(--shadow-xs)
Delegated: --lin (#ede5d6) background, border rgba(.18), no shadow
In drag:   orange border, var(--shadow-md), opacity 0.45
cursor:    grab (Board) / default (List)
```

**Checkbox** 20×20px, r-6, border-strong:
- Unchecked: empty
- Checked: orange fill + white check 12px
- Checking a task sets status to `done`; title gets `text-decoration: line-through; opacity: 0.55`

**Meta line** (flex-wrap, gap 7px), from left to right:
1. Priority pill (orange = high, blue = med, grey = low)
2. Due date pill (if set):
   - Today: "auj." / "today" — color `#c0533f`
   - Tomorrow: "demain" / "tomorrow"
   - Yesterday or earlier: color `#c0533f`
   - Other: "13 juin" / "Jun 13"
3. Project pill (if assigned)
4. Hashtag pills (from inline tags — see below)
5. Estimated duration DM Mono 11px (if set)
6. Delegatee chip (if delegated): 18px avatar initial + name 12px

**Inline hashtags:**
The user types `#tagname` anywhere in the task title or a dedicated tag field. On confirm, `#tagname` is extracted and rendered as a removable pill below the title. Hovering a pill reveals an `×` button to remove the tag.

**Delegatee (AssignControl):**
- Button 24×24px, r-8: `person` icon if unassigned / initials on charcoal if assigned
- Click opens popover (z-41, overlay z-40) with a free-text input for the delegatee name
- A list of previously used names is shown for convenience
- "Reprendre pour moi" / "Take back" option clears the assignee
- When assigned: card background changes to `--lin`
- `stopPropagation` on all clicks to avoid triggering DnD

**Drag handle (Board only):** 2×3 grid of 3px dots, grey at rest, orange during drag.

### 7.3 List View

A table with the following sortable columns:
- Title
- Priority
- Due date
- Project
- Assignee (delegated to)
- Status

**Filters (filter bar above the list):**
- Priority: All / High / Med / Low
- Project: All / [list of projects]
- Assignee: All / Delegated / Mine
- Due date: All / Today / This week / Overdue

### 7.4 Projects

- Projects are managed in Settings → Projects section
- Each project has a name (required) and optional color
- Projects appear as a dropdown selector on task cards
- Tasks can have zero or one project

### 7.5 Agent and Tasks

Falbala can, from the chat panel:
- Create a task (infers title, priority, due date, project from conversation)
- Move a task to a different column
- Mark a task done
- Assign/unassign a delegatee
- List tasks by status, priority, or project

---

## 8. Habits

### 8.1 Habit Structure

| Field | Type | Notes |
|-------|------|-------|
| `id` | string | UUID |
| `name` | string | Required |
| `archived` | boolean | Default false |
| `createdAt` | date | |
| `history` | HabitEntry[] | One entry per day, from creation |

**HabitEntry:** `{ date: date, done: boolean }`

A habit is **binary**: done or not done. No numeric targets in V1.

### 8.2 Weekly Display

The 7-day rolling window shows the **7 most recent days**, with today as the **rightmost** cell.

Each cell:
- Width/height: 16×16px, `border-radius: 5px`
- Done: orange fill
- Not done: border only (empty)
- **Header above each cell:** single uppercase day letter (L, M, M, J, V, S, D in FR / M, T, W, T, F, S, S in EN), DM Mono 10px

This display resets visually each day as "today" moves right. The full history is saved in the database and accessible to the agent.

### 8.3 Streak Counter

- Flame icon 18px orange + streak count Cormorant 26px + "SÉRIE" / "STREAK" DM Mono 10.5px uppercase
- Streak = number of consecutive days with `done: true` ending today
- If today not yet done: streak is the consecutive run ending yesterday

### 8.4 InkRing Toggle

SVG circle 30px:
- Empty: `stroke: var(--border-strong)`, stroke-width 2.4px, no fill
- Done: `stroke: var(--orange-vif)`, stroke-width 2.6px + white checkmark path

Clicking toggles `doneToday` and recalculates the streak.

### 8.5 Adding a Habit

Button "Nouvelle habitude" / "New habit" in the section header (right side, primary button style).

Opens an **inline composer** at the top of the habit list:
```css
background: rgba(233,114,45,.05);
border-bottom: 1px solid var(--border);
```
- InkRing 30px (preview, empty)
- Name input (flex 1, min 180px)
- `Enter` → save, `Escape` → cancel
- Validation: name must be non-empty

### 8.6 Archiving

Each habit row has an archive action (accessible via a `…` menu or swipe/right-click context menu):
- "Archiver" / "Archive" → sets `archived: true`
- Archived habits disappear from the tracking board
- Their full history remains in the database and is accessible to the agent
- No "restore from archive" UI in V1 (agent can restore via chat command)

### 8.7 Reminders

No system-level reminders in V1. Habit reminders can be configured through agent Routines (e.g., a routine that runs every evening and checks which habits haven't been completed).

---

## 9. Journal

### 9.1 Screen Layout

The Journal screen has two areas stacked vertically:

1. **Entry Composer** (fixed, top of screen)
2. **Entry Timeline** (scrollable, below)

> **V1 note:** Voice input is deferred to V2. In V1, journal entries are text-only. The Entry Composer is a text-based card; voice recording and real-time transcription are not implemented.

### 9.2 Entry Composer Block

A card displayed at the top of the journal screen. It serves as the primary entry creation interface (text-only in V1).

**At rest:**
- Falbala avatar: `assets/avatars/friendly.png`, 56×56px, `var(--r-lg)`
- A contextually generated question (see `PROMPTS.md` → Journal Opening Question) — cached for 1 hour TTL
- "Écrire une entrée" / "Write an entry" — primary button (orange) that opens the inline text composer

**Inline text composer (open state):**
- Title input (required, single line)
- Body textarea (optional, auto-grow, min 80px)
- Tags input: the user types tags (comma-separated or `#tagname` inline). At least 1 tag is required to save.
- Color puce selector (11px dot, opens a small palette on click)
- "Sauvegarder" / "Save" button (orange) — disabled until title and ≥1 tag are filled
- "Annuler" / "Cancel" link

**After saving:**
- New entry appears at the top of the timeline
- Composer returns to resting state

**Draft state:**
- Only the entry currently being composed in the Entry Composer may have `draft: true`
- Once saved, `draft` is always `false`
- If the user navigates away with unsaved content, a confirmation dialog appears: "Abandonner le brouillon ?" / "Discard draft?"

### 9.3 Entry Structure

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | string | — | UUID |
| `date` | date | auto | Set at creation |
| `time` | time | auto | Set at creation |
| `title` | string | Yes | Suggested by agent if voice input |
| `body` | string | No | Transcribed and/or typed content |
| `tags` | string[] | Yes | Min 1 tag. Suggested by agent; user can edit/add/remove |
| `color` | string (hex) | No | Free color choice by user — no label, no mood mapping |
| `draft` | boolean | — | True only during active voice session |

**Color picker:** A small dot (the "puce") next to the entry title. Clicking it opens a color palette. The user assigns meaning freely — no labels or moods are imposed by the application.

### 9.4 Entry Timeline

Entries displayed in reverse chronological order (newest first).

Each entry:
- Date: Cormorant 24px (day) + DM Mono 11px (time)
- Color puce: 11px circle in the user's chosen color + 2px vertical connector line between entries
- Title: h3 19px + "brouillon" / "draft" orange pill if `draft: true`
- Body: DM Sans 14.5px, line-height 1.65
- Tags: pills styled `#tagname`

### 9.5 Entry Actions

- **Delete:** accessible via `…` menu on each entry card → confirmation dialog → permanent deletion
- **Edit body/title/tags:** inline edit on click (V1: simple text field; richer editor is V2)
- Only the user can delete entries. The agent cannot delete journal entries.

### 9.6 Journal RAG

Journal entries are indexed in a **separate RAG** from the Document Heap. This keeps personal intimate content distinct from professional documents.

The agent queries both RAGs independently and merges results based on the nature of the question.

---

## 10. Document Heap

### 10.1 Overview

A flat, unstructured semantic search index. The user dumps documents; the agent finds what's relevant.

Supported formats (V1): **PNG, JPG, PDF, Markdown (.md)**

### 10.2 Search Panel (Charcoal block)

```css
background: var(--charbon);
border-radius: var(--r-lg);
padding: 14px;
margin-bottom: 24px;
```

**Search bar:**
- `background: rgba(247,237,225,.08)`, border `var(--border-dark)`, r-pill
- Loupe icon 20px `#84D0E4` (valid use on dark background)
- Input placeholder: "Demandez plutôt qu'un mot-clé : « notes sur la gouvernance IA »…"
- `×` button (visible when query non-empty) clears the input
- Search fires on Enter or after 400ms debounce

**Tool buttons (same row, marginTop 12px):**
- "Ajouter un fichier" / "Add a file": opens native file picker (multiple), accepts PNG/JPG/PDF/MD
- "Ajouter un répertoire" / "Add a folder": opens native folder picker, indexes all supported files recursively

**On file add:** each file is prepended to the document list with `snippet: "Ajouté à l'instant · en cours d'indexation…"` / `"Just added · indexing…"` and `tags: ["added"]`. Indexing runs in the background.

### 10.3 Document Card

```css
background: var(--bg-card);
border: var(--border);
border-radius: var(--r-md);
hover: translateY(-2px) + var(--shadow-md);
```

- Type icon 40×40px, r-10, `rgba(.05)` background
- Document title (DM Sans 500)
- Snippet / first relevant excerpt (DM Sans 14px muted)
- Tags as pills
- **Relevance bar** (visible in search results only): 56×5px orange fill at `score × 100%`
- **"Proche"** / "Related" badge if semantically related but score < 0.7

### 10.4 RAG Engine

Indexing pipeline (Python backend):
1. Extract text from file (PDFplumber for PDF, Pillow+Tesseract or LLM vision for images, native read for MD)
2. Chunk text (512 tokens, 64 overlap)
3. Embed with the active LLM (Gemini or Deepseek embedding endpoint)
4. Store vectors in SQLite vector extension

Search pipeline:
1. Embed the query
2. Cosine similarity search, top-K candidates
3. Rerank with Falbala's LLM (prompt: "Given the query, rank these excerpts by relevance")
4. Return top 6 results with scores

Score threshold: `> 0.3`. Max results: 6.

**V1 limitations:**
- Documents cannot be removed from the index once added
- No disk sync — adding the same file twice creates a duplicate
- Both are flagged as known limitations in the UI (tooltip on "Ajouter un fichier")

---

## 11. Routines

### 11.1 What Is a Routine

A routine is a **scheduled agent prompt** that Falbala executes autonomously at a specified time. It can be one-off or recurring (cron-based). The agent has access to a restricted subset of tools during execution.

### 11.2 Routine Structure

| Field | Type | Notes |
|-------|------|-------|
| `id` | string | UUID |
| `name` | string | Display name |
| `prompt` | string | The instruction given to Falbala |
| `schedule` | string | Cron expression (e.g. `0 8 * * 1-5`) |
| `active` | boolean | On/off toggle |
| `allowedTools` | string[] | Subset of available tools (see §11.4) |
| `createdAt` | datetime | |
| `lastRunAt` | datetime | null if never run |
| `nextRunAt` | datetime | Computed from schedule |

### 11.3 Routine Card UI

```css
opacity: 1  /* active */
opacity: 0.72  /* paused */
```

Each card shows:
- Routine name (DM Sans 500)
- Cron schedule in human-readable form ("Tous les jours à 08:00" / "Every day at 08:00")
- Prompt preview (first 80 chars, truncated)
- "Prochaine exécution" / "Next run" timestamp
- Allowed tools pills (ciel-profond color, sparkle icon)
- Active/Pause toggle (44×26px pill)

### 11.4 Available Tools

The following tools can be granted to a routine. Each routine specifies its own allowed subset:

| Tool key | Description |
|----------|-------------|
| `read_calendar` | Read calendar events |
| `create_event` | Create a calendar event |
| `read_tasks` | Read task list |
| `create_task` | Create a task |
| `update_task` | Update a task status or fields |
| `read_habits` | Read habit completion status |
| `check_habit` | Mark a habit as done |
| `write_journal` | Create a journal entry |
| `search_docs` | Search the document heap |
| `search_journal` | Search journal entries |
| `update_memory` | Update agent memory file |

**MCP tools:** If the user has configured MCP servers in Settings, their registered tools are also available in the `allowedTools` picker. MCP tool keys are prefixed with the server name (e.g. `mcp:servername:toolname`). The picker groups them under a "Serveurs MCP / MCP Servers" section, below the built-in tools.

### 11.5 "Keep Awake" Toggle

A pill toggle at the top of the Routines screen:

- Label: "Garder éveillé" / "Keep awake"
- Sub-label: "Maintient l'ordinateur allumé pour que les routines s'exécutent." / "Keeps the computer running so routines can execute."
- Implementation: **Wake Lock API** (`navigator.wakeLock.request('screen')`) via Tauri's WebView. Handle errors and cleanup on navigation away.
- OFF: grey background `rgba(40,32,28,.18)`
- ON: orange background, orange text, orange-tinted border

### 11.6 Execution & Results

When a routine finishes:
1. A **toast notification** appears (see §15) with the routine name and a summary
2. Clicking the toast navigates to the routine's execution conversation in the Falbala panel history
3. The toast can be dismissed without viewing the conversation
4. The conversation is stored in the conversation history, tagged with `context: 'routine:{routineId}'`

---

## 12. Falbala Chat Panel

### 12.1 Panel Structure

```
Panel (372px wide, full height)
├── Header (~110px)
│   ├── Avatar (74×74px)
│   ├── Status dot
│   ├── Name "Falbala"
│   ├── Status line "Votre copilote du quotidien"
│   ├── "Nouvelle conversation" button
│   └── "Historique" button
├── Message thread (flex-grow, overflow-y auto)
└── Input area
    ├── Contextual suggestions bar
    └── Textarea + Send button
```

### 12.2 Avatar

```css
width: 74px; height: 74px;
border-radius: var(--r-lg);  /* 22px — square with rounded corners */
object-fit: cover;
object-position: center 8%;
border: 1.5px solid var(--border);
background: var(--lin);
```

**Avatar states:**

| State | Image | Trigger |
|-------|-------|---------|
| Idle | `assets/avatars/friendly.png` | Default / after reset |
| Thinking | `assets/avatars/concentrated.png` | On message send (immediate) |
| Replied | `assets/avatars/thumbsup.png` | 2200ms after response received |

Transition: `@keyframes avatarFade { from { opacity:0; transform:scale(0.93) } to { opacity:1; transform:scale(1) } }` — triggered via React `key={avatarMood}`.

**Status dot** (bottom-right of avatar):
- 11px circle, `background: #5fa83f`, `border: 2.5px solid var(--bg-alt)`
- Pulsing ring: `box-shadow: 0 0 0 2px rgba(95,168,63,.18)`

### 12.3 Messages

**User bubble:**
```css
background: var(--orange-vif);
color: #fff;
border-radius: 16px;
border-bottom-right-radius: 5px;
```

**Agent bubble:**
```css
background: var(--bg-card);
border: var(--border);
color: var(--charbon);
border-radius: 16px;
border-bottom-left-radius: 5px;
```

**Typing indicator:** 3 animated dots (`.dots span`), bulle bg-card, italic DM Mono 12px muted — "Falbala réfléchit" / "Falbala is thinking".

**Rendered Markdown** in agent bubbles (bold, italic, lists, inline code, links). No raw Markdown visible.

### 12.4 Contextual Suggestions

A horizontal row of suggestion pills above the input field. These are **generated by the LLM** based on the current screen and displayed data (not hard-coded). See `PROMPTS.md` → Contextual Suggestions Prompt.

Pills: r-pill, border `var(--border)`, DM Sans 13px, hover `rgba(40,32,28,.05)`. Clicking a pill fills the input with the suggestion text and sends immediately.

Maximum 3 suggestions shown at a time.

**Cache:** Suggestions are cached per active view with a 1-hour TTL. They are regenerated when the view changes or when the cache expires — not on every navigation to the same view.

### 12.5 Input Area

- Textarea: rows=1, auto-grow to max 120px, resize none
- Placeholder: "Demandez, planifiez, déléguez…" / "Ask, plan, delegate…"
- Send: `Enter` (without Shift) or orange button 38px r-12
- Shift+Enter: newline

### 12.6 Conversation Management

**New conversation:**
- Button "Nouvelle conversation" / "New conversation" in header
- Resets message thread, clears input, resets `avatarMood` to `friendly`
- Previous conversation is saved to history

**Conversation history:**
- Button "Historique" / "History" opens a history panel (slide-in from right within the agent panel)
- Shows conversations in reverse chronological order
- Each conversation: first message preview, timestamp, conversation type (chat / journal / routine name)
- Clicking a conversation **resumes it**: the conversation is loaded and unlocked; the user can append new messages to it. New messages are added to the existing thread; the existing interaction count is preserved and continues counting toward the limit.

**Conversation limit:**
- Default: 100 interactions (user messages + agent responses = 2 interactions per exchange → ~50 exchanges)
- When the limit is approached (within 10 interactions): a banner appears — "Cette conversation approche de sa limite. Pensez à en démarrer une nouvelle." / "This conversation is approaching its limit. Consider starting a new one."
- When the limit is reached: input is disabled, banner shows "Limite atteinte — Nouvelle conversation" / "Limit reached — New conversation" with a direct action button
- The limit is configurable in Settings (see §13)

### 12.7 Panel Visibility

- Default: visible (open)
- Toggle: click the close button in the panel header
- When hidden: a FAB (Floating Action Button) appears at bottom-right
  - Shape: pill, charcoal background, shadow-lg
  - Content: `assets/avatars/friendly.png` 28px + "Falbala" label DM Sans 13px white
  - Click: opens the panel (removes FAB)
- State persisted in localStorage / user settings

### 12.8 Falbala's Capabilities from Chat

The agent can perform the following actions when instructed by the user:

| Action | Description |
|--------|-------------|
| Create task | Creates a task in the To Do column |
| Update task | Changes status, priority, due date, or assignee |
| Create calendar event | Creates an event on the selected calendar |
| Create journal entry | Creates a journal entry with title, body, and tags |
| Create habit | Adds a new habit |
| Check habit | Marks a habit as done for today |
| Read calendar | Fetches and summarizes upcoming events |
| Read tasks | Summarizes pending tasks |
| Read habits | Reports today's habit completion status |
| Search documents | Queries the document RAG |
| Search journal | Queries the journal RAG |

---

## 13. Settings

### 13.1 Screen Layout

Settings screen: scrollable single-column layout, sections separated by `border-top`.

Accessible from: nav bottom group (Réglages / Settings item) or AccountMenu.

### 13.2 Sections

#### Language

Segmented control: **Français** / **English**

Change applies immediately to the entire interface.

#### User Profile

- First name input field (DM Sans, r-sm)
- This name is used in the greeting and the avatar initial
- Default: "Utilisateur"

#### LLM Provider

Two options via radio group or segmented control:

| Provider | Notes |
|----------|-------|
| Google Gemini | API key input (masked). Model selector. |
| Deepseek | API key input (masked). Model selector. |

A "Test connection" button pings the selected provider and shows a green "OK" or red error message.

#### Agent Memory

A section titled "Mémoire de Falbala" / "Falbala's memory".

- **View mode:** renders the memory file as formatted Markdown. Button "Modifier" / "Edit" top-right.
- **Edit mode:** plain textarea showing the raw Markdown content. Buttons "Sauvegarder" / "Save" (orange, primary) and "Annuler" / "Cancel".
- The memory file has a suggested structure (see `PROMPTS.md` → Memory File Template) but the user can edit it freely.
- Falbala reads this file at the start of every conversation.
- Falbala can update this file via the `update_memory` tool when she learns something important.

#### Conversation Limit

- Label: "Limite de conversation" / "Conversation limit"
- Sub-label: "Nombre maximum d'interactions avant de recommander une nouvelle conversation." / "Maximum interactions before recommending a new conversation."
- Number input, min 20, max 500, default 100

#### Document Heap (RAG status)

- Pill "Index à jour" / "Index up to date" (green) or "Indexation en cours" / "Indexing…" (orange, animated)
- Stats: number of documents (Cormorant 34px), number of indexed words, number of chunks
- Progress bar: 8px, gradient `var(--ciel-profond) → #5fa83f`
- Button "Réindexer" / "Re-index": triggers full re-indexing of all documents

#### Calendars

Three calendar sources, each as a card:

| Source | Default state |
|--------|--------------|
| macOS Calendar | Connected by default on macOS. Badge "Par défaut" / "Default" + green "Connecté". On non-macOS: opacity 0.55 + "Indisponible sur ce système" / "Unavailable on this system". |
| Google Calendar | Disconnected. Button "Connecter" / "Connect" (ghost style). |
| Microsoft Exchange | Disconnected. Button "Connecter" / "Connect" (ghost style). |

#### Projects

- List of all projects (name + color dot)
- "Ajouter un projet" / "Add a project" button opens inline form: name input + color picker
- Each project has a delete button (with confirmation modal)

#### MCP Servers

Title: "Serveurs MCP" / "MCP Servers"

- List of configured MCP servers, each showing:
  - Server name
  - URL
  - Active toggle (on/off)
  - Delete button → confirmation dialog "Supprimer ce serveur MCP ?" / "Delete this MCP server?" with "Confirmer" / "Confirm" and "Annuler" / "Cancel"
- "Ajouter un serveur" / "Add a server" button: opens inline form
  - Name (required)
  - URL (required)
  - Configuration JSON (optional textarea)
  - "Ajouter" / "Add" button

#### Navigation Mode

Segmented control: Rail / Volet / Barre haute (Rail / Sidebar / Top bar)

---

## 14. About

Accessible from AccountMenu → À propos / About.

```
Centered layout, sauge wash background
Avatar: assets/avatars/friendly.png, 90×90px, var(--r-lg)
Name: "Falbala" Cormorant 30px
Sub: "Votre copilote du quotidien" / "Your everyday copilot" 13.5px muted

Body prose: 16px, centered, max 620px
  [FR] "Falbala est votre copilote du quotidien — elle lit votre agenda, 
       vos tâches et votre journal pour vous aider à tenir le cap, 
       sans jamais décider à votre place."
  [EN] "Falbala is your everyday copilot — it reads your calendar, tasks 
       and journal to help you hold your bearing, without ever deciding 
       for you."

Version line: DM Mono label uppercase / "1.0 · juin 2026"
Author line:  "Une démarche de Marc Dugué" / "A practice by Marc Dugué"
              link: lesensdelia.fr → _blank
```

---

## 15. Toast Notification System

### 15.1 Triggers

| Event | Content |
|-------|---------|
| Routine completed | Routine name + brief result summary (1 line) |
| Task due today | Task title + "Échéance aujourd'hui" / "Due today" |
| Upcoming meeting (15 min before) | Event title + time |

### 15.2 Toast Anatomy

- Position: bottom-right, above the FAB if visible
- Stack: up to 3 toasts, newest on top
- Width: 320px
- `background: var(--charbon)`, `color: var(--creme)`, r-md, shadow-lg
- Icon left (16px): routine → `routines`, task → `clock`, meeting → `calendar`
- Title (DM Sans 500 14px) + subtitle (DM Sans 13px muted)
- Auto-dismiss: 6 seconds (routine), 8 seconds (task/meeting)
- Manual dismiss: `×` button top-right
- **Click action:**
  - Routine toast → open Falbala panel + navigate to that routine's conversation
  - Task toast → navigate to Tasks view + highlight the task
  - Meeting toast → navigate to Calendar view + highlight the event

---

## 16. Data Models

### User Settings
```ts
interface UserSettings {
  firstName: string           // default: "Utilisateur"
  lang: 'fr' | 'en'
  navMode: 'rail' | 'sidebar' | 'topbar'
  agentPanelOpen: boolean
  maxConversationInteractions: number  // default: 100
  llmProvider: 'gemini' | 'deepseek'
  llmModel: string
  llmApiKey: string           // encrypted at rest
}
```

### Calendar Event
```ts
interface CalendarEvent {
  id: string
  calendarId: string
  title: string
  start: string               // ISO 8601
  end: string
  location?: string
  description?: string
  guests?: string[]           // email addresses
  eventType?: 'focus' | 'meeting' | 'workshop' | 'break' | 'personal'
  sourceId?: string           // ID from external calendar source
}
```

### Task
```ts
interface Task {
  id: string
  title: string
  status: 'todo' | 'doing' | 'review' | 'done'
  priority: 'high' | 'med' | 'low'
  dueDate?: string            // YYYY-MM-DD
  projectId?: string
  tags: string[]              // from inline #hashtags
  assignee?: string           // free text name
  estimatedMinutes?: number
  createdAt: string
  updatedAt: string
}
```

### Project
```ts
interface Project {
  id: string
  name: string
  color?: string              // hex
}
```

### Habit
```ts
interface Habit {
  id: string
  name: string
  archived: boolean
  createdAt: string           // YYYY-MM-DD
}

interface HabitEntry {
  habitId: string
  date: string                // YYYY-MM-DD
  done: boolean
}
```

### Journal Entry
```ts
interface JournalEntry {
  id: string
  date: string                // YYYY-MM-DD
  time: string                // HH:MM
  title: string               // required
  body: string
  tags: string[]              // required, min 1
  color?: string              // hex, free choice, no label
  draft: boolean
  createdAt: string
  updatedAt: string
}
```

### Document
```ts
interface Document {
  id: string
  title: string
  type: 'pdf' | 'image' | 'markdown' | 'note'
  filePath: string
  snippet: string
  tags: string[]
  addedAt: string
  indexedAt?: string
  indexed: boolean
}
```

### Routine
```ts
interface Routine {
  id: string
  name: string
  prompt: string
  schedule: string            // cron expression
  active: boolean
  allowedTools: ToolKey[]
  createdAt: string
  lastRunAt?: string
  nextRunAt?: string
}
```

### Conversation
```ts
interface Conversation {
  id: string
  startedAt: string
  context: 'chat' | 'journal' | `routine:${string}`
  messages: Message[]
  interactionCount: number
}

interface Message {
  id: string
  conversationId: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}
```

### MCP Server
```ts
interface MCPServer {
  id: string
  name: string
  url: string
  config?: Record<string, unknown>
  active: boolean
}
```

### Agent Memory
```ts
interface AgentMemory {
  content: string             // markdown text
  updatedAt: string
}
```

---

## 17. Agent Actions Reference

These are the structured tool calls Falbala can make during a conversation or routine execution.

| Tool | Input | Output |
|------|-------|--------|
| `read_calendar` | `{ from, to }` | List of events |
| `create_event` | `{ title, start, end, calendarId, location?, guests?, description? }` | Created event |
| `read_tasks` | `{ status?, priority?, projectId? }` | List of tasks |
| `create_task` | `{ title, priority?, dueDate?, projectId?, tags? }` | Created task |
| `update_task` | `{ id, fields: Partial<Task> }` | Updated task |
| `read_habits` | `{ date? }` | List of habits with completion status |
| `create_habit` | `{ name }` | Created habit |
| `check_habit` | `{ habitId, date? }` | Updated habit entry |
| `write_journal` | `{ title, body, tags, color? }` | Created journal entry |
| `search_docs` | `{ query }` | List of matching documents with scores |
| `search_journal` | `{ query }` | List of matching journal entries with scores |
| `update_memory` | `{ content }` | Updated agent memory file |
