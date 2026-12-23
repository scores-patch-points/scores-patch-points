### scholia — shows a machine reading · the margin notes  *(⚑ placement proposed 2026-11-18, owner to confirm)*
*`scores-patch-points/scholia`*

- **Does:** renders one read (`readToWeft`) as one static HTML page: every word
  tinted by class, names, pronoun bindings (confident or contested), prepositional
  phrases, each sentence as a dependency tree and a clause nest, every top-level field
  of the entry raw. A read appends to no log; nothing is written but the HTML.
- **Doesn't include:** reading (Panini reads) or judging the read. Its build still
  looks for the reader in an old khora checkout, which khora no longer holds.
- **Finds at:** `README.md`; `build.mjs`; `npm test` (skips when the old khora
  layout is not found).
