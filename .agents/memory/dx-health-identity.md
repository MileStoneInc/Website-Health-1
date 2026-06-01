---
name: Website Health identity model
description: Why Wrike ID is the required primary key for health data in the DX tracker
---

In the DX Project Tracker, Website Health data is keyed on **wrikeId**.

- `HEALTH_EDITS[wrikeId] = {…}` holds the per-site health metrics.
- `loadDB()` only maps a record's health edits when `r.wrikeId` is present.
- `collectOrderLiveSites()` skips any record without a `wrikeId`
  (`if (!r.wrikeId || seen[r.wrikeId]) return;`).

**Why:** a site record created without a Wrike ID can be POSTed and look
"saved", but it will never appear in the Website Health UI or export and its
health edits will never be re-keyed after reload — i.e. silent data loss.

**How to apply:** any import / create path that should feed Website Health
must REQUIRE a non-empty Wrike ID (hard-fail the row otherwise), not just
brand/domain.
