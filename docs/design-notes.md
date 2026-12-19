# Design Notes — "What Do I Do First?"

## The Three Questions (10 am Check-In)

Opening the studio's work tracker at 10 am, a producer or account manager needs to answer:

1. **Which jobs are overdue, and who is assigned to them?**
2. **Which jobs are blocked and require intervention?**
3. **What work must be completed today?**

The starter **All work** screen gave all 50 jobs equal visual weight in one flat table, hiding overdue and blocked work among routine future tasks and completed items.

## Design Approach

This redesign follows an **Editorial Productivity / Exception-First** direction. It preserves the starter's warm paper palette, serif/sans/mono pairing (`Newsreader`, `Inter`, `JetBrains Mono`), and quiet rules while reordering hierarchy around action.

Instead of landing on 50 equal rows, the default view opens on **Needs attention** — **18 unique jobs** grouped by urgency: **Overdue (10)**, **Blocked — not overdue (3)**, and **Due today (5)**. **Other active work (23)** and **Completed (9)** stay one toggle away under **All work**, with completed items collapsed.

Three interactive summary cards (**Overdue**, **Blocked**, **Due today**) act as quick filters using **inclusive** counts, so **Blocked (4)** retrieves every blocked job, including `WRD-128` (both overdue and blocked). In grouped views, each job appears once: `WRD-128` leads **Overdue** with both flags shown, keeping totals unambiguous.

## What Was Removed, Grouped, and Moved

- **Removed:** Dead starter links (`Shoots`, `Post`, `Deliveries`, `Admin`, `Hiring`), raw status keys (`in_progress`, `client_review`), and uniform row styling.
- **Grouped:** Jobs into five collapsible, deterministically sorted groups using the dataset's reference date (`2026-11-20`). Client and brand share one desktop column so deadlines stay visible at `1280px+`.
- **Moved:** Job IDs, work types, full owner names/roles, and exact dates into expandable details (no data lost). Reference totals moved into the header subtitle. Cards replace the table below `1280px`, with a compact mobile header and dropdown.

## Reasoning

Separating deadline urgency (semantic accents and sans-semibold relative labels) from assigned priority (editorial typography) keeps urgent future tasks from masking late work. Contextual counts recalculate after filtering, and overloaded mode (`250` copies) caps large groups at `12` with clear counts. No formal timed usability test (such as measuring a 5-second benchmark) was conducted.

## AI Usage Disclosure

- Used ChatGPT to understand the assignment, explore design alternatives, and plan the implementation.
- Used Antigravity to assist with development, debugging, testing, and accessibility improvements.
- I selected the final design direction, reviewed the implementation, and evaluated it against the assignment requirements.
