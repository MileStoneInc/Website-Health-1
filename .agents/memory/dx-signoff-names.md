---
name: Order Live sign-off names
description: Per-department "Signed Off By" lives in inlineSignOff; data backfills must be re-applied to prod
---

# Order Live "Signed Off By"

The Order Live screen already records a name per department sign-off: `inlineSignOff` stores `{status, signedBy}` per team, the inline cards render an editable name input, and changes persist via `PATCH /sites/:id/signoff` (allowed fields include `signedBy`). So "add a signed-off-by field" requests are usually already covered in the UI — the real work is data backfill + export.

**Rule:** any data backfill (e.g. populating `signedBy`) only changes the dev DB. Dev and prod DBs are SEPARATE and publishing deploys CODE, not row data — so the same backfill must be re-run against production after publish.

**Why:** the agent can only write the dev DB; prod historical rows stay empty otherwise.

**How to apply:** use the committed idempotent backfill script under `artifacts/api-server/scripts/` (pnpm script `backfill:signoff-names`) against the target DB. It only fills teams already "Good to Go" with an empty `signedBy`, preserving existing names — safe to re-run. The department→owner mapping lives in that script.
