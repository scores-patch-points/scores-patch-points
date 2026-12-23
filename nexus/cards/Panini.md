### Panini — the reader
*`scores-patch-points/Panini`*

- **Does:** reads natural language, and is the only reader: the front door
  (`readDocument` in `reader/reading.js`), the parsers, the grammar loader, the
  role labels and clauses, referents (`reader/`), and the grammar tables learned
  from treebanks (`tables/`). Releases only data whose licence allows commercial use.
- **Doesn't include:** the texts (Zenodotus holds them); the chat; the log
  (pharos). Still in Zenodotus `native/`: the holograph tree
  (`adapters/text/text-mereology.mjs`).
- **Finds at:** `README.md`; `HOW-WE-READ.md`; `MOVE-PLAN.md`; `reader/`;
  `tables/`.
