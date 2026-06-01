---
name: DX Tracker index.html structure
description: How the dx-project-tracker single-file app is organized and its non-obvious quirks
---

The DX Project Tracker (`artifacts/dx-project-tracker/index.html`) is a single
~8000-line vanilla HTML/JS/CSS app (no framework, no build step beyond Vite
serving the static file).

**Quirks to know:**
- The `read` tool MISREPORTS the file length for lines past ~5233. Use
  `sed -n 'A,Bp'` / `rg` to inspect lines beyond that.
- There are multiple `<script>` blocks but they all share the global `window`
  scope, so a helper defined in one block is callable from any other (and from
  inline `onclick=` handlers).
- The Website Health page (page4) renders its UI **inside an iframe** whose
  markup lives in the `srcdoc` attribute, HTML-encoded (`&lt;`, `&quot;`,
  `&amp;`). A naive regex that extracts `<script>` blocks will pick up the
  iframe's encoded inner scripts and report false "Unexpected token '&'" syntax
  errors — those are not real. To inject parent-page controls over the iframe
  (e.g. a toolbar), add an absolutely-positioned element in page4 OUTSIDE the
  iframe with a higher z-index.

- Order detail (OT module) data round-trips through `order.data` (incl.
  `milestones`) which the API stores as jsonb **wholesale** — it does not strip
  unknown fields. The ONLY place that drops unknown milestone fields is the
  frontend `otMilestones()` normalizer, which rebuilds each milestone from a
  fixed field list. So when you add a new per-milestone field, you MUST also add
  it in `otMilestones()` or it silently vanishes on the next reload/render.

**How to apply:** when editing, locate code with `rg`/`sed`, and to
syntax-check only your own changes, filter inline script blocks to the ones
containing your new identifiers before running `new Function(code)`.
