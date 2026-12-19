# Wyrd Media Labs — All Work Tracker

An exception-first redesign of a production studio's **All work** screen (`50` jobs across `5` clients), built with React, Vite, and Tailwind CSS v4.

- **Live deployment:** [View live application](https://wyrdmedialabsassign.vercel.app/)
- **Design note (1 page):** [docs/design-notes.md](docs/design-notes.md)

<p>
  <img src="docs/screenshots/desktop-light.png" alt="Redesigned Wyrd Media Labs All work tracker in desktop light theme showing the Normal (50) dataset defaulted to Needs attention (18) with Overdue (10), Blocked (4 including 1 overdue), and Due today (5)" width="860" />
</p>
<sub>Default landing view: desktop light theme, <strong>Normal (50)</strong> dataset, <strong>Needs attention (18)</strong>.</sub>

## Original Problem

In the starter screen, all 50 jobs sat in one flat table with identical visual weight. Overdue, blocked, and due-today jobs blended into routine future work and completed items, forcing anyone opening the tracker at 10 am to scan every row just to find what needed action first.

<p>
  <img src="docs/starting-screen.png" alt="Original starter All work screen displaying all 50 jobs in a single flat table with equal visual weight" width="760" />
</p>
<sub>Before redesign: original starter screen (<code>docs/starting-screen.png</code>).</sub>

All names, clients, brands, and jobs come unchanged from the original JSON files in `data/`.

## Application Preview

### Desktop — Dark Theme (Overloaded · 250 jobs)

<p>
  <img src="docs/screenshots/desktop-dark.png" alt="Desktop dark theme screenshot using warm dark surface tokens and adjusted semantic colours for overdue, blocked, and due-today work" width="860" />
</p>

### Mobile — Light & Dark Themes

<p>
  <img src="docs/screenshots/mobile-light.png" alt="Mobile light theme screenshot in Overloaded (250) mode showing compact top bar with theme icon and menu button, Demo data dropdown, three-column summary cards, and stacked expandable job cards" width="280" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-dark.png" alt="Mobile dark theme screenshot in Normal (50) mode showing Needs attention (18), Overdue (10), Blocked (4), Due today (5), and WRD-128 displaying both Overdue and Blocked flags" width="280" />
</p>
<sub>Left: light theme (<strong>Overloaded · 250 jobs</strong>). Right: dark theme (<strong>Normal · 50 jobs · Needs attention</strong>).</sub>

### Empty Dataset State

<p>
  <img src="docs/screenshots/empty-state.png" alt="Desktop dark theme empty dataset state showing zeroed counts, no empty table headers or filters, No work to display message, and Restore normal data button" width="860" />
</p>
<sub>Empty demo dataset (<code>0</code> jobs) showing zeroed statistics and a direct <strong>Restore normal data</strong> action.</sub>

### Overloaded Dataset State (250 jobs)

<p>
  <img src="docs/screenshots/overloaded-state.png" alt="Desktop light theme overloaded demo dataset showing 250 jobs, 50 overdue with initial cap of 12 of 50, 20 blocked including 5 overdue, 25 due today, and synthetic copy ID chips such as WRD-128-C2" width="860" />
</p>
<sub>Overloaded demo dataset (<code>250</code> jobs) showing progressive disclosure (<code>12 of 50</code>) and subtle synthetic copy ID chips (<code>WRD-128-C2</code>, <code>WRD-128-C3</code>).</sub>

## Three Primary User Questions

1. **Which jobs are overdue, and who is assigned to them?**
2. **Which jobs are blocked and require intervention?**
3. **What work must be completed today?**

## Design Rationale

- **Editorial Productivity:** Preserves the starter app's warm paper palette, hairline borders, double header rule, and `Newsreader` / `Inter` / `JetBrains Mono` font pairing while elevating contrast and hierarchy.
- **Exception-First Workspace:** Opens on **Needs attention** by default, surfacing the **18 unique jobs** that require action today (`10` overdue + `3` blocked not overdue + `5` due today) instead of diluting focus across all `50` jobs. All `50` remain one toggle away under **All work**.
- **Priority-First Grouped Table:** Replaces the flat list with collapsible, deterministically sorted groups in action order:
  1. **Overdue** (blocked first → oldest deadline → higher priority → ID)
  2. **Blocked — not overdue** (earliest deadline → higher priority → ID)
  3. **Due today** (higher priority → ID)
  4. **Other active work** (earliest deadline → higher priority → ID)
  5. **Completed** (latest deadline first → ID; collapsed by default)

*Note: This redesign optimizes scannability around the three questions above; formal timed usability testing (such as measuring a 5-second benchmark) has not been conducted.*

## What Was Removed, Grouped, and Moved

- **Removed:** Non-functional starter navigation links (`Shoots`, `Post`, `Deliveries`, `Admin`, `Hiring`), raw status strings (`in_progress`, `client_review`), and flat equal-weight row styling.
- **Grouped:** Jobs are organized into five exclusive, collapsible groups (`Overdue`, `Blocked — not overdue`, `Due today`, `Other active work`, `Completed`). `Client` and `Brand` share one compact two-line column on desktop so deadlines stay visible at `1280px+`.
- **Moved:**
  - `Job ID` and `Work type` (plus full owner names/roles and exact calendar dates) moved into keyboard-accessible expandable job details so rows stay scannable without losing any original field.
  - Workspace totals (`50 jobs · 41 active · 5 clients`) moved into the header subtitle instead of cluttering the screen with seven equal-weight statistic cards.
  - On narrow viewports (`< 1280px`), the 6-column table switches to compact cards; on mobile (`< 768px`), the sidebar collapses into a compact top bar alongside a quick theme icon and a `Demo data` dropdown.

## Key Implementation Decisions

- **Inclusive statistics vs. exclusive groups:** `WRD-128` (`blocked`, due `2026-11-16`) is both overdue and blocked. The **Overdue** card counts `10` and the **Blocked** card counts **`4`** (inclusive), so clicking **Blocked** retrieves all four blocked jobs including `WRD-128`. In grouped views, each job appears exactly once: `WRD-128` sits at the top of **Overdue** with both conditions visibly flagged (`Also blocked` / `Blocked`), and **Blocked — not overdue** shows `3` with a dynamic note (`1 also overdue (listed in Overdue above)`). Unique jobs needing attention total **`18`**.
- **Reference date & UTC math:** All overdue/due-today checks and day differences use `today` (`2026-11-20`) from `data/work-items.json` via UTC-safe calendar math in `src/utils/workUtils.js`, avoiding local timezone and DST drift.
- **Contextual filtering pipeline:** `Selected dataset → Search & general filters (AND logic) → Contextual summary statistics → Urgency card filter or view mode → Grouping & sorting → Rendering`. Search covers title, ID, client, brand, work type, and owner names or initials. Selecting a client filters the Brand dropdown and resets incompatible brands; sidebar client buttons and the toolbar dropdown share one state value.
- **Accurate result counts:** When groups are collapsed or capped in overloaded mode, the toolbar distinguishes jobs actually displayed from total matching jobs in the current view (e.g., `Showing 36 of 90 in Needs attention`), without double-counting desktop/mobile DOM nodes.
- **Responsive table & card layouts:** Full 6-column `table-fixed` layout renders at `1280px+` (`xl:`) with overdue/due-today deadlines set in readable sans-serif semibold. Below `1280px`, stacked expandable cards prevent horizontal scrolling.
- **Three dataset states:**
  - **Normal (`50`):** Original dataset (`41` active, `9` completed, `10` overdue, `4` blocked, `5` due today, `18` needs attention).
  - **Empty (`0`):** Zeroed counts, no empty table headers or filters, clear **No work to display** state with a **Restore normal data** button (distinct from **No matching jobs** when search/filters exclude everything).
  - **Overloaded (`250`):** Five cloned copies with unique IDs (`WRD-101`..`WRD-150`, `-C2`..`-C5`). Exact totals: `205` active, `45` completed, `50` overdue, `20` blocked (`15` not overdue), `25` due today, `90` needs attention, `115` other active. Large groups cap initially at `12` items with `Show 12 more` / `Show all` controls, and synthetic rows display subtle ID chips in overloaded mode only.

## Beyond the Brief

Three details in the original dataset influenced my design decisions:

- **Overlapping urgency:** A job can be both overdue and blocked. Summary filters include both conditions, but grouped views display each job only once, preventing double counting.
- **Priority is not urgency:** Assigned priority reflects a job's importance, while deadline urgency reflects its time sensitivity. Both remain independently visible instead of being combined into a misleading priority score.
- **Missing context:** A blocked status does not explain why a job is blocked or who can unblock it. Rather than inventing information, the interface preserves assigned owners and available job details.

The goal was not simply to make the work tracker look better, but to make its information more useful and trustworthy when deciding what to do first.

## Tech Stack

- **React 19** — component model and predictable derived UI state.
- **Vite 8** — fast dev server, direct JSON imports, and lean production bundling.
- **JavaScript (ES modules)** — matches the starter repo without unnecessary TypeScript migration overhead.
- **Tailwind CSS v4 (`@tailwindcss/vite`)** — utility styling wired to CSS custom properties for light/dark themes.
- **Lucide React** — consistent, minimal iconography.
- **Node built-in test runner (`node:test`)** — zero-dependency unit testing for pure business logic.

## Project Folder Structure

```text
Wyrd_media_labsAssign/
├── data/
│   ├── people-and-clients.json          # Original team & client/brand directory (unchanged)
│   └── work-items.json                  # Original 50 work items & today date (unchanged)
├── docs/
│   ├── design-notes.md                  # 1-page design rationale & AI disclosure
│   ├── screenshots/
│   │   ├── desktop-dark.png             # Final desktop dark theme (Overloaded · 250)
│   │   ├── desktop-light.png            # Primary desktop light theme (Normal · 50)
│   │   ├── empty-state.png              # Empty demo dataset state (0 jobs · dark)
│   │   ├── mobile-dark.png              # Final mobile dark theme (Normal · 50)
│   │   ├── mobile-light.png             # Final mobile light theme (Overloaded · 250)
│   │   └── overloaded-state.png         # Overloaded demo dataset state (250 jobs · light)
│   └── starting-screen.png              # Original starter screenshot (preserved)
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.jsx            # Responsive shell & skip link
│   │   │   ├── DatasetModeSelector.jsx  # Demo data mode switcher (select on mobile, pills on desktop)
│   │   │   ├── PageHeader.jsx           # Editorial heading, dynamic counts & reference date
│   │   │   ├── Sidebar.jsx              # Desktop rail / mobile top bar & client filter sync
│   │   │   └── ThemeToggle.jsx          # Light/dark toggle button
│   │   └── work/
│   │       ├── AttentionSummary.jsx     # 3 interactive exception cards
│   │       ├── WorkCard.jsx             # Mobile/tablet expandable job card
│   │       ├── WorkDetails.jsx          # Shared expandable full-field details panel
│   │       ├── WorkFilters.jsx          # Search, dropdowns, chips & accurate counts
│   │       ├── WorkGroup.jsx            # Collapsible priority-ordered group & show-more bar
│   │       ├── WorkRow.jsx              # Desktop 6-column table row
│   │       └── WorkViewToggle.jsx       # Needs attention / All work segmented toggle
│   ├── hooks/
│   │   └── useTheme.js                  # System-aware, explicitly persisted theme hook
│   ├── utils/
│   │   ├── datasetUtils.js              # normal / empty / overloaded generators
│   │   ├── datasetUtils.test.js
│   │   ├── filterUtils.js               # Search, AND filters & client-brand dependency
│   │   ├── filterUtils.test.js
│   │   ├── workFormat.js                # Human labels, UTC dates & relative deadlines
│   │   ├── workFormat.test.js
│   │   ├── workUtils.js                 # Core predicates, stats, grouping & sorting
│   │   └── workUtils.test.js
│   ├── App.jsx                          # State orchestration & 6-step data pipeline
│   ├── index.css                        # Tailwind v4 + light/dark design tokens
│   └── main.jsx                         # React entry point
├── app.js                               # Original starter script (preserved)
├── index.html                           # Vite root HTML & pre-paint theme script
├── package.json
├── package-lock.json
├── styles.css                           # Original starter styles (preserved)
└── vite.config.js
```

## Local Setup

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Testing & Build Commands

```bash
npm test
npm run build
```

Latest verified results (Node `v24.12.0`):
- **`npm test`:** `32` passed, `0` failed across `9` suites (`268.9ms`) — covers `workUtils`, `filterUtils`, `workFormat`, and `datasetUtils`.
- **`npm run build`:** succeeded in `1.65s` with zero errors or warnings (`dist/index.html` `1.09 kB`, `dist/assets/index-Bf3EUwIs.css` `27.92 kB`, `dist/assets/index-7YlOaL1X.js` `281.79 kB`).

## Evaluating Themes & Dataset States

- **Themes:** Click **Dark** / **Light** in the header controls on desktop (or the Sun/Moon icon in the mobile top bar). Until clicked, the app follows your OS colour scheme (`prefers-color-scheme`) without overwriting `localStorage`. After an explicit click, the preference persists across reloads and survives dataset mode switches.
- **Demo data states:** Use the **Demo data** control in the header (segmented pills on desktop, compact dropdown on mobile) to switch between **Normal (50)**, **Empty (0)**, and **Overloaded (250)**. Switching modes resets search, filters, urgency selection, expanded rows, and group caps, defaults the view to **Needs attention**, and preserves your active theme. Reloading always returns to **Normal (50)**.

## Known Limitations & Trade-Offs

- **No backend or persistence for edits:** Data is static from `data/` and bundled directly by Vite; job items are read-only.
- **No automated browser/E2E suite:** Unit tests (`node:test`), builds, and static SSR markup checks were automated; live visual/interactive browser testing relies on manual verification (`npm run dev`).
- **Dual responsive markup:** `WorkGroup` renders table rows (`xl:block`) and cards (`xl:hidden`) toggled via CSS for flash-free resizing. Fine for 50–250 rows; thousands of items would warrant virtualization or server-side pagination.
- **Static schema assumptions:** ISO dates (`YYYY-MM-DD`) and fixed-width IDs (`WRD-101`–`WRD-150`, `-C2`–`-C5`) are assumed for string comparisons and tie-breaking. Completed items sort by latest `due` date since no `completedAt` field exists.
- **Pre-paint inline theme script:** `index.html` uses a small `try/catch` script to prevent a light-mode flash on dark-mode reload; strict CSP setups would need a nonce/hash.

## AI Usage Disclosure

- Used ChatGPT to understand the assignment, explore design alternatives, and plan the implementation.
- Used Antigravity to assist with development, debugging, testing, and accessibility improvements.
- I selected the final design direction, reviewed the implementation, and evaluated it against the assignment requirements.
