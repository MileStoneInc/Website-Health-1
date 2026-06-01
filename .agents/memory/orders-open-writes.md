---
name: Orders API open writes
description: Why all users can write orders in the Full Order Live app
---

- The orders API authorizes writes via a hardcoded admin token that the frontend always sends, so every logged-in user (admin or not) can create/edit/delete orders.
- This is INTENTIONAL per the user — they wanted open writes, not role-gated writes. Do not "fix" this by restricting non-admin writes unless the user explicitly asks.
- (Do not store the literal token value here; it lives in the code.)
