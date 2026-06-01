---
name: DX Project Tracker quirks
description: Non-obvious facts about the dx-project-tracker artifact (Full Order Live app)
---

- The whole frontend lives in one large `artifacts/dx-project-tracker/index.html` (~8000 lines, vanilla HTML/JS, no framework).
- The `read` tool MISREPORTS this file's length (reports far fewer lines than actual). Use `sed`/`grep`/`rg` to locate and view code, not `read` line counts.
- Auth is client-side only: a hardcoded password plus a single admin-email gate, both held in `sessionStorage`. There is no server-side session. (Do not record the actual values here.)
- Dev DB and prod DB are SEPARATE. The agent can only write the dev DB (via API/executeSql). Changes reach prod only after the user clicks Publish and re-enters data through the UI.
- The orders API (`/api/orders`) stores flexible per-order state as a JSON `data` column that the API spreads to top-level fields on read.
- The "New Order" feature is a milestone tracker: Main page (page 7) = order table + Add/Edit modal for baseline/actual dates; Detail page (page 8) = per-order timeline + table where Status and Comments are edited. Status is read-only on the main page and drives progress (% = milestones marked Complete / total).
- Per-order milestone shape: `{ baseline, actual, status, comments }` under `data.milestones.{mpc,onboarding,website}`, plus `data.orderPlacedDate`.
- Legacy orders may still have an old `{ tasks: [...] }` shape with no `milestones`; milestone code normalizes missing milestones to empty — keep that graceful path.
