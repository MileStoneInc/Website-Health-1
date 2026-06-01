---
name: Order Live sign-off names
description: How per-department "Signed Off By" works in DX tracker and how its data backfills must reach production
---

# Order Live "Signed Off By"

The Order Live screen already supports a name per department sign-off out of the box: `inlineSignOff` stores `{status, signedBy}` per team, the inline cards render an editable name input, and changes persist via `PATCH /sites/:id/signoff` (the API's allowed fields include `signedBy`). So "add a signed-off-by field" requests are usually already covered in the UI — the real work is data backfill + export.

The 8 teams (key → label → owner used for historical backfill): local→Local→Gaurav, paid→Paid→Mrugesh, iso_seo→SEO→Pratik, iso_analytics→Analytics→Rahul, website_qa→Website QA→Dhruv, design_qa→Design QA→Jignesh P, content_qa→Content QA→Kristi, iso_it→IT→Sai.

**Rule:** any data backfill (e.g. populating `signedBy`) only changes the dev DB. Dev and prod DBs are SEPARATE and publishing deploys CODE, not row data — so the same backfill must be re-run against production after publish.

**Why:** the agent can only write the dev DB; prod historical rows stay empty otherwise.

**How to apply:** use the idempotent committed script `artifacts/api-server/scripts/backfill-signoff-names.ts` (pnpm script `backfill:signoff-names`) against the target DB. It only fills teams with status `Good to Go` and empty `signedBy`, preserving existing names — safe to re-run.
