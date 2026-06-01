---
name: Orders API open writes are intentional
description: Why the /api/orders write endpoints are reachable by non-admin users
---

The dx-project-tracker frontend sends a hardcoded `X-Admin-Token: dxpt_admin_key` on every write to `/api/orders` (and `/api/sites`), and the api-server middleware accepts that legacy token. A code review flags this as broken access control.

**Why:** The user explicitly asked to make the "New Order" page usable by everyone (not just the admin email) and to expose the link broadly. Open write access is the intended product behavior for now, not an oversight.

**How to apply:** Do NOT "harden" these endpoints or remove the legacy token unless the user explicitly asks to lock down writes. Doing so would break the requirement that non-admin users can create/edit/delete orders.
