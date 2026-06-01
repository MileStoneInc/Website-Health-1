---
name: DX Project Tracker quirks
description: Non-obvious facts about the dx-project-tracker artifact (Full Order Live app)
---

- The whole frontend lives in one large `artifacts/dx-project-tracker/index.html` (~8000 lines, vanilla HTML/JS, no framework).
- The `read` tool MISREPORTS this file's length (reports far fewer lines than actual). Use `sed`/`grep`/`rg` to locate and view code, not `read` line counts.
- Auth is client-side: password `*Mile123*`; admin email gates `is-admin` body class; auth stored in `sessionStorage`. There is no server-side session.
- Dev DB and prod DB are SEPARATE. Agent can only write the dev DB (via API/executeSql). Changes reach prod only after the user clicks Publish and re-enters data through the UI buttons.
- The orders API (`/api/orders`) stores flexible per-order state as JSON in a `data` column. The "New Order" page (page 7) is a milestone tracker: `data` = `{ orderPlacedDate, milestones: { mpc, onboarding, website: { baseline, actual, status } } }`. `customerName` is a top-level column.
- Legacy orders may still have the old `{ tasks: [...] }` shape (no `milestones`); milestone rendering normalizes missing milestones to empty and shows em-dashes — keep that graceful path.
