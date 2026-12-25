# scores-patch-points

**The Fold, assigned as a holarchy — a map for AI agents.**

Read this before you name a repo, pick an account, or write a file. Every noun
here is a real repository; every *where* is a real boundary. An assignment is a
**holon**: a whole that is also a part, governed at its own level. Each holon
declares its **boundary** — what it does and, as strictly, what it does **not**
include. A typed gap beats a guess: if the thing you need is not on this map,
say so; never invent a repo, an account, or a role.

## Elinor: the one way in

No repo holds Elinor. She is the instance the hub makes: `scores-patch-points/elinor` (private: ask for access).

- **To get, start or talk with her:** the hub. Follow its README: `./install.sh`, then `node start.mjs`, `node chat.mjs`. Whole or not at all. Do not put the parts together by hand, and do not start a part alone as her.
- **To read a text:** the one reader, `readDocument` in `reader/reading.js` of [Panini](https://github.com/scores-patch-points/Panini). No dictionary, no read.
- **To add work:** "Where to put what" below says which repo. Parts never call each other: they write to the instance's one log, Pharos.

Her parts, at the commits the hub's `published.json` names: pharos (the one log), Zenodotus (the library), Panini (the one reader), khora, janus, penelope, and tekne (private: the skill modules). The dictionary (the hyperlexicon, with Wiktionary) is served by janus's door, which the hub starts. A reader, a chat, an installer or a dictionary door found anywhere else is not hers.

The hub and tekne have no card below yet: a typed gap, the owner's to place.

---

## How the assignments are governed — Ostrom's design principles

The repos are a **common-pool resource** (shared ground, one record, many
producers), so they are assigned by Elinor Ostrom's rules for governing a
commons — not by org chart. Every assignment below must satisfy all eight:

1. **Clearly defined boundaries.** Every holon states its *does* and its
   *doesn't*, and which account it is published under. A holon with no stated
   boundary is not assigned.
2. **Congruence between rules and local conditions.** The assignment must match
   the holon's *actual* job — the package name and the README, not an intention.
3. **Collective-choice arrangements.** Those affected by a rule participate:
   agents propose, the record (penelope) decides.
4. **Monitoring.** The state of the commons is watched on the record — the
   append-only ledgers (`content-rules`, `user-memory`, `heimdall-derived-rules`,
   the dispatch ledger) — accountable to the users, never to a central tier.
5. **Graduated sanctions.** Failure is typed before it is fatal: a typed gap, a
   `refuse` lane, a disclosed wall — never a silent fill or a confident guess.
6. **Conflict-resolution mechanisms.** Cost of resolving a disagreement is low
   and local: the ant-swarm, falsification, the constitution — before any hard
   ruling.
7. **Minimal recognition of the right to organize.** Each satellite governs its
   own domain; no holon needs permission from a center to do its one job.
8. **Nested enterprises.** Governance is layered — the spine nests in the
   surfaces nests in the accounts. (A holarchy, not a hierarchy: the lower holon
   is self-governing *and* a part.)

**Assignment law (read the whole guide through it):**
*an agent puts a thing in the smallest holon whose boundary includes it, under the
account that matches its publication state, and finds a thing by its byte address
in that holon's ground — never by a pattern guessed over the whole.*

---

## The holarchy

```
L0  THE FOLD  (the commons — the whole system)
│
├── L1  THE THREE-BODY SPINE  (constitutional: how ground is made and kept)
│   ├── khora      Differentiate — the perceiver · ground-producer
│   ├── janus      Relate        — the reasoner · the mark
│   ├── penelope   Generate      — the keeper · the record · the mouth
│   └── pharos     the shared log — the medium the three share  (⚑ placement proposed)
│
├── L2  THE SURFACES  (constitutional-adjacent: where the ground is shown)
│   ├── holodeck   the fold — reading/research surface (vendors the chat app)
│   └── the-fold   the chat app (fold-chat) — the SOURCE the surface vendors
│
├── L2  THE SATELLITES  (operational: one job each, polycentric)
│   ├── heimdall          distributed local inference (the fleet)
│   ├── Alhazen           the optics pipeline (documents → legible)
│   ├── Zenodotus         the living corpus (live_priors)
│   ├── Panini            the reader: grammar tables and parsing  (⚑ placement proposed)
│   ├── eodb              the event layer (matrix-events)
│   ├── hyphae            seal what you write
│   ├── holodeck-proxy    no-record web gateway
│   ├── holodeck-samples  sample source sets (readings)
│   ├── foldcode        the agent's own doorway
│   ├── scholia           shows a machine reading as margin notes  (⚑ placement proposed)
│   ├── mnemosyne         the system's mind: one hash-chained log  (⚑ placement proposed)
│   └── proteus           makes projected files (the virtual mp4) from pharos placements  (⚑ placement proposed)
│
├── L3  THE ARCHIVES  (memory: frozen, read-only, superseded-not-edited)
│   ├── archive                           history of experiments (INDEX.md)
│   ├── khora-archive                     frozen prior khora
│   ├── khora-polyglot-session-2026-10-05 results/notes/design docs (no code)
│   └── eo-teachings                      verified byte-addressed teaching snips
│
└── L0g THE ACCOUNTS  (the boundary of the commons — where a holon is published)
    ├── scores-patch-points   THE NEXUS — formal, interconnected, no wrong door
    └── clovenbradshaw-ctrl   ITERATION — where work iterates; promoted into the nexus when its gate passes
```

---

## L1 — The three-body spine

The spine is the constitutional level: the three modes of one movement over the
ground. Each is a holon that owns one mode and **not** the other two.

### khora — Differentiate · the perceiver · ground-producer
*pkg `eoreader7` · formerly EOReader 7 · `scores-patch-points/khora`*

- **Does:** perception: perceives each saying it is handed and writes it to the
  shared log (`perceive` in `spine/perceive.mjs`); hears music with senses of
  its own (`hear` in `spine/hear.mjs`, `senses/`).
- **Doesn't include:** the reader (that is Panini: khora holds no reader of
  words; `native/`, the proxy and the installer its README still describes are
  not on main); artifact generation (that is penelope); reasoning to a
  conclusion (that is janus); the reading/research UI (that is holodeck).
- **Finds at:** `README.md`; `spine/`; `senses/`.

### janus — Relate · the logos · the mark
*pkg `janus` · extracted from khora 2026-10-04 · `scores-patch-points/janus`*

- **Does:** the **Relate** mode — what follows from the record; the reasoning
  closure; two faces at one door: the *reason* (what follows) and the *mark*
  (what stands first in that order).
- **Doesn't include:** perception/ground (khora); artifact generation
  (penelope); originating a fact (the record decides — the mouth only phrases a
  register, narrates a surfaced ground, or writes notes the kernel derives).
- **Finds at:** `README.md`; `content-rules.json`; `native/`, `priors/`.

### penelope — Generate · the keeper · the record · the mouth
*pkg `penelope` · `scores-patch-points/penelope`*

- **Does:** keeps the record; holds the mouth and the judgment (`organs/`,
  `spine/`). An Elinor instance enters by her `organs/`, on its one log. The app
  pipeline and the `POST /api/weave` servers her README still describes are not
  on main.
- **Doesn't include:** reading (Panini) or perceiving (khora); reasoning (janus);
  the reading surface (holodeck). The mouth is never the first resort.
- **Finds at:** `README.md`; `organs/`; `spine/`.

### pharos — the shared log · the medium of the spine  *(⚑ placement proposed 2026-11-18, owner to confirm)*
*`scores-patch-points/pharos` · Node 20+, built-ins only, zero dependencies*

- **Does:** the one shared, append-only log (weave, watch, fold) that khora, janus and
  penelope write to and read from, by kind and cell and never by author; the install
  doors that wire a repo to it (`node bin/pharos.mjs install | verify | doors |
  undo-door`: `pharos-core`, `agents-md`, and `reader-stack` behind explicit flags);
  holds the rules khora works under (khora refuses to read without the pharos gate).
- **Doesn't include:** reading, relating or generating (the three bodies are the
  spine; pharos is the medium they share, not a fourth mode); anything heavier than
  the two safe doors unless the human names the flag; writes outside the directory
  the human named, or in the real home.
- **Finds at:** `README.md` ("Do this", "Rules for agents", "Doors"); `bin/pharos.mjs`;
  `lib/gate.mjs` (the gate khora checks).

---

## L2 — The surfaces

Where the hand comes back to the loom. The surface is the **consumer**; the
spine is the **source**. Vendoring direction is fixed: app → surface, never the
reverse.

### holodeck — the fold · the reading/research surface
*pkg `the-fold-surface` · `scores-patch-points/holodeck`*

- **Does:** the single reading/research surface — paste, upload, or link
  anything; split into statements; trace every name, figure, and date back to
  where it appears; discover cross-document agreement, disagreement, and topical
  clusters; **vendors** `eoreader7/native/` + the fold engine and the chat app
  (`vendor/fold-chat/`, pinned `the-fold`); calls the proxy's `POST /v1/read`.
  No build step — `index.html` is the whole app.
- **Doesn't include:** the sample content (holodeck-samples); web fetching/storage
  (holodeck-proxy); the chat app's source (the-fold is upstream — the surface
  only vendors a pinned copy).
- **Finds at:** `README.md`; `VENDORING.md`; `docs/FOLD-CONSTITUTION.md` (the
  law); `docs/HOLODECK-FRAMEWORK.md`; `docs/CONSTITUTIVE-ETHOS-SPEC.md`.

### the-fold — The Fold's chat version · the chat app
*pkg `fold-chat` · `scores-patch-points/the-fold`*

- **Does:** the browser chat surface — **models are organs, the chat is the
  mouth**; the model runs in the tab (WebLLM on WebGPU); heimdall is embedded in
  the same server as the page; static, deployable to Pages. This is the **SOURCE**
  of the chat app that holodeck vendors.
- **Doesn't include:** document reading/research (holodeck); inference
  infrastructure (heimdall owns the fleet; the chat only embeds it); the surface.
- **Finds at:** `README.md`; `brand/`. **Note:** the former `the-fold` reading
  surface is absorbed by holodeck; this repo now names the chat app.

---

## L2 — The satellites

One job each, self-governing (Ostrom VII). A satellite may not be asked to do
another holon's job; if you need it done, assign it in the owning holon.

### heimdall — distributed local inference
*pkg `heimdall` · `scores-patch-points/heimdall`*

- **Does:** turns any phone or laptop into a managed compute node — a link,
  **Accept**, the device runs a small model in-browser and streams answers back;
  Matrix for signaling, WebRTC for data, WebLLM for local inference; the gate
  (typed admission), the fleet, the ledger.
- **Doesn't include:** any central datastore (no data on a central server); content
  reasoning/generation; the corpus or the reader.
- **Finds at:** `README.md`; `ACTIVITIES.md` (the whole map: doors, gate, the
  degradation ladder, executors, the test/security truth).

### Alhazen — the optics pipeline
*pkg `alhazen` · `scores-patch-points/Alhazen`*

- **Does:** the reading pipeline for document *images* — binarize a page (grayscale
  + Otsu), read its keys and **value formats** (the value's shape; content is
  discarded), read grid structure, propose rules; pure and dependency-free
  (ESM / CommonJS / `window.Alhazen`). Named for Ibn al-Haytham: vision is
  measured, not willed.
- **Doesn't include:** a vision model or the network (none); retained value
  content (format only); OCR-as-flat-text (the unit is the nested grounded
  record); the reading of text itself (khora).
- **Finds at:** `README.md`; `alhazen.js`. Vendored into `holodeck/alhazen.js`
  and `ab/vendor/`.

### Zenodotus — the living corpus
*pkg `live_priors` · `scores-patch-points/Zenodotus`*

- **Does:** **pulls** source texts (not merely catalogues them) by the 17
  categories from the corpus-sources doc, plus children's books (`18-`); fetch
  scripts for every API-accessible source; 2,100+ documents, each ≥ 600 words
  (one deliberate exception); holds derived priors.
- **Doesn't include:** the reading machinery (Panini reads; the corpus is source,
  not reader); the surface that displays it.
- **Finds at:** `README.md`; `SOURCES.md`; `POLICIES.md`; `derived-priors/`.

### Panini — the reader
*`scores-patch-points/Panini`*

- **Does:** reads natural language, and is the only reader: the front door
  (`readDocument` in `reader/reading.js`), the parsers, the grammar loader, the
  role labels and clauses (`reader/`), and the grammar tables learned from
  treebanks (`tables/`). Never sold: data may be non-commercial (CC BY-NC-SA) if labelled so; never no-derivatives, research-only or unknown.
- **Doesn't include:** the texts (Zenodotus holds them); the chat (the hub,
  `scores-patch-points/elinor`); the log (pharos). Still in Zenodotus `native/`:
  the holograph tree (`adapters/text/text-mereology.mjs`).
- **Finds at:** `README.md`; `HOW-WE-READ.md`; `MOVE-PLAN.md`; `reader/`;
  `tables/`.

### eodb — the event layer
*pkg `matrix-events` · `scores-patch-points/eodb`*

- **Does:** deletes the backend tier — the app is a single client over a commodity
  Matrix homeserver; one shared append-only, end-to-end-encrypted event stream
  with typed operators and a deterministic state projection (rooms are bases,
  events are transformations, the fold is the query).
- **Doesn't include:** any database, auth tier, or API tier of its own; plaintext
  at the homeserver (it holds ciphertext only); app-specific logic above the
  event layer.
- **Finds at:** `README.md`; `BUILDING.md`; `MEMORY.md`; `USE_ME.md`.

### hyphae — seal what you write
*pkg `hyphae` · `scores-patch-points/hyphae`*

- **Does:** a browser extension that turns text, Gmail messages, and Drive
  uploads into ciphertext **on your device**; a HYPHAE switch in Gmail compose, a
  HYPHAE button in Drive (seal / verify / undo a whole Drive); recipients
  suggested from a local directory.
- **Doesn't include:** keys traveling over the channel that carries the ciphertext
  (they never do); plaintext at the site (it stores sealed bytes only). **Phase 0**
  runs on mock data.
- **Finds at:** `README.md`; `GOAL.md`; `extension/`, `app/`.

### holodeck-proxy — no-record web gateway
*pkg `holodeck-proxy` · `scores-patch-points/holodeck-proxy`*

- **Does:** a Cloudflare Worker giving static pages the three things a browser
  cannot do alone — `GET /raw?url=` (fetch + CORS), `GET /search?scope=web|news|
  youtube&q=` (JSON results), `GET /yt?v=` (title, description, caption
  transcript).
- **Doesn't include:** any storage or logs (it stores nothing, writes none); a
  search index of its own (it reads DuckDuckGo/Brave).
- **Finds at:** `README.md`; `src/`; `wrangler.toml`.

### holodeck-samples — sample source sets
*`scores-patch-points/holodeck-samples`*

- **Does:** carries the **readings** for the fold demo (e.g.
  `titanic-1912/readings.json` — each source already read down to its passages,
  installed as the app installs them); the app carries only a pointer.
- **Doesn't include:** any content — recordings and scans are served from the VM,
  book texts live where they live; nothing is parsed or OCR'd in a visitor's
  browser.
- **Finds at:** `README.md`; `titanic-1912/`.

### foldcode — the agent's own doorway
*pkg `opencode` · `scores-patch-points/foldcode`*

- **Does:** a thin fork of the opencode AI coding agent whose delta is **add-only**
  and guarded (`fold-sync.sh` fails if it deletes an upstream line or leaves the
  allowed list): the doorway plugin (how this environment reaches The Fold's
  surfaces) and the **fold UI** — the side tabs the doorway feeds (Fold/Sent/
  Worktree/Holodeck/Perceive/Plans), among them the **Remember** window over the
  operator's standing stores.
- **Doesn't include:** any change to an upstream line (the delta only ever adds);
  the stores themselves (their content is the operator's — the fork only shows
  and appends them); the readers that decide what a store buys (that is khora).
- **Finds at:** `AGENTS.md`; `UPSTREAM.md` (the delta contract and its falsifying
  control); `packages/core/src/plugin/fold.ts` (the doorway plugin),
  `packages/gui-extensions/src/fold/` (the fold UI, incl. `remember.tsx`).

### scholia — shows a machine reading · the margin notes  *(⚑ placement proposed 2026-11-18, owner to confirm)*
*`scores-patch-points/scholia`*

- **Does:** renders one read (`readToWeft`) as one static HTML page: every word
  tinted by class, names, pronoun bindings (confident or contested), prepositional
  phrases, each sentence as a dependency tree and a clause nest, every top-level field
  of the entry raw. A read appends to no log; nothing is written but the HTML.
- **Doesn't include:** reading (Panini reads) or judging the read. Its build looks
  for the reader in a khora checkout (`--khora ../khora` or `KHORA_DIR`); khora
  main holds no reader now.
- **Finds at:** `README.md`; `build.mjs`; test `KHORA_DIR=../khora npm test` (skips when
  no khora checkout is found).

### mnemosyne — the system's mind · one binary hash-chained log  *(⚑ placement proposed 2026-11-18, owner to confirm)*
*`scores-patch-points/mnemosyne`*

- **Does:** `mind.eot`: one file, one hash chain, one writer at a time (append through a
  PR so the chain never forks), recording only the differences that make a difference
  as what was read changed the reader's conclusions; one immutable core, the Universal
  Declaration of Human Rights (the first records, pinned by `core.json`). Tools:
  `node eotm-cli.mjs mind.eot` (dump) and `... verify` (check the chain); test
  `node --test eotm.test.mjs`.
- **Doesn't include:** a library, a record of what sources say, or a second log or
  per-domain file (one log, many readings).
- **Finds at:** `README.md`; `core.json`; `eotm-cli.mjs`; `eotm.test.mjs`.

### proteus — makes projected files · the virtual mp4 of an edit  *(⚑ placement proposed 2026-11-19, owner to confirm)*
*`scores-patch-points/proteus` · Node 20+, built-ins only, zero dependencies (ffmpeg to build)*

- **Does:** reads the editor's `placement` entries from the pharos by kind, builds the virtual mp4 of an
  edit (a computed header over cached all-intra chunks, no render per edit), and weaves the recipe
  (`vfile`) and the evidence (`vfile-check`); honours the management entries (`vfile-pin`, `vfile-evict`)
  that another repo weaves, dropping only cached chunks that no live pinned or unrequested file needs,
  and answering with `vfile-evicted`.
- **Doesn't include:** editing (the editor weaves the placements); deciding what to keep or when to
  drop (the management entries are another repo's); serving a file from a recipe id; audio, overlays or
  effects (only the V1 picture is folded); the bytes in the log (chunks are a rebuildable cache); any
  call to another repo (it loads only the pharos library, through the sha256-pinned pointer in `door/`).
- **Finds at:** `README.md`; `docs/VFILE.md` (the entry contract); `bin/proteus.mjs`; `door/` (the pharos door).

---

## L3 — The archives

Frozen memory. Superseded-not-edited (Ostrom: monitoring without rewriting the
record). Do not start new work here; bring what is needed *out* into a live
holon.

### archive — *private*
- **Does:** keeps the history of experiments (what was asked, what came out, with its split) and code removed from the live repos. Start at `INDEX.md`.
- **Doesn't include:** live code. Bring what is needed *out* into a live holon; add new records as new folders.
- **Finds at:** `INDEX.md`; each top-level folder has its own README.

### khora-archive — *private*
- **Does:** a frozen prior state of the khora (same perceiver/ground discipline).
- **Doesn't include:** the live khora — new reading work goes to `khora`.
- **Finds at:** its `KHORA.md` (mirrors the live re-claim).

### khora-polyglot-session-2026-10-05 — *private*
- **Does:** keeps the **results, notes, and design documents** of the
  2026-10-05/06 polyglot session (how well the khora reads many languages,
  programming languages, and notations).
- **Doesn't include:** code (it lives in `khora`) or priors; the numbers are
  instrument-computed, the *explanations* are AI-written and NOT verified.
- **Finds at:** `README.md`; `docs/COMPETENCE-CARD.md`, `docs/POLYGLOT-CARD.md`.

### eo-teachings — *private*
- **Does:** verified, **byte-addressed snips** of what the archons were taught;
  archon activation/swarm, the ethos pipeline, AntiStrauss, logos-yield.
- **Doesn't include:** the sources publicly — `sources/` holds fair-use excerpts
  (hence private).
- **Finds at:** `ETHOS-ARCHONS.md`; `manifest/`; `falsify/`; `research/`.

---

## L0g — The accounts (the boundary of the commons)

An assignment is only real once it names its account. One boundary rule:

| Account | Boundary |
|---|---|
| **scores-patch-points** | The **NEXUS**: the formal, interconnected body of the Fold. Publicly released work goes here only, every repo is a door into the whole (**no wrong door**), and nothing lands without its gate and its record. |
| **clovenbradshaw-ctrl** | The **ITERATION** account: where work iterates (in-progress, experimental, private drafts, apps, other projects). A thing is **promoted** into the nexus when its gate passes and its claims are on the ledger with their split labels and pinned measures. The `*-legacy` repos here are frozen: salvage only. |

Before any push, check which account your credentials act as (`gh auth status`, and the git credential, which can differ). Iterate under
`clovenbradshaw-ctrl`; publish into `scores-patch-points`.

---

## Where to put what — the assignment table

| When you have… | Put it in… | Because its boundary includes it |
|---|---|---|
| installing, starting or talking with Elinor; which versions of her parts belong together | **elinor** (the hub, private) | the hub makes the instance; no part runs alone as her |
| a change to how language is read | **Panini** | Panini is the one reader |
| a change to perception / ground | **khora** | khora Differentiates |
| a rule for what follows from the record | **janus** | janus Relates |
| the dictionary (the hyperlexicon, with Wiktionary) | **janus** (`native/organs/hyperlexicon/door.mjs`) | janus serves it; the hub starts it, never by hand |
| an artifact generator, the mouth, the record | **penelope** | penelope Generates |
| a change to the reading/research surface | **holodeck** | the surface is the consumer |
| a change to the chat app | **the-fold**, then re-vendor into holodeck | the app is the source |
| a corpus text / source set | **Zenodotus** | the corpus is source, not reader |
| a skill she uses in a chat (story, meaning, coding, acting on web pages) | **tekne** (private) | tekne holds the skill modules |
| an optics / OCR / document-image rule | **Alhazen** | the optics pipeline |
| the event / data layer | **eodb** | the backend-free event layer |
| sealed-writing / extension work | **hyphae** | seal what you write |
| a web fetch/search gateway change | **holodeck-proxy** | the no-record gateway |
| sample readings for a demo | **holodeck-samples** | it carries the readings |
| a doorway/plugin or fold-UI change to the agent | **foldcode** | the delta is the add-only doorway + its fold UI |
| frozen session results / notes | an **archive** (L3) | memory is read-only |
| a public release | **scores-patch-points** | the formal account |
| in-progress / experimental / iterating work | **clovenbradshaw-ctrl** | the iteration account |
| the one shared log, its install doors or its rules | **pharos** | pharos is the medium the three share |
| a rendering of what a read returned | **scholia** | scholia renders a read; Panini reads |
| the system's hash-chained mind (`mind.eot`) or its core | **mnemosyne** | mnemosyne is the one binary log of conclusions |
| the map, the nexus manifest, or a repo's self-description | **scores-patch-points** | the map is generated from the manifest |

## Where to find what — the ground table

| You need… | Read… |
|---|---|
| Elinor whole: how to get, start and talk with her | `elinor/README.md` (the hub, private) |
| the law / constitution | `holodeck/docs/FOLD-CONSTITUTION.md` |
| the framework and the ethos | `holodeck/docs/HOLODECK-FRAMEWORK.md`, `CONSTITUTIVE-ETHOS-SPEC.md` |
| standing reading rules (agent side) | `~/.config/opencode/content-rules.md` |
| standing reading rules (surface side) | TYPED GAP: was `khora/content-rules.json`, not on khora main (2026-12-25) |
| the agent policy (swarm protocol) | `~/.config/opencode/AGENTS.md` |
| facts about the operator and their world | `~/.config/opencode/user-memory.md` ↔ `holodeck/user-memory.json` |
| what the system may read on demand, and the prompts attached to an ask | `~/.config/opencode/user-refs.md`, `~/.config/opencode/system-prompts.json` (agent side; written from the Remember window, injected only when an ask bears on them — **no surface mirror yet**) |
| derived rules for surface material | TYPED GAP: was `khora/heimdall-derived-rules.json`, not on khora main (2026-12-25) |
| how the repos relate (vendoring direction) | `holodeck/VENDORING.md` |
| the doors / ports | `elinor/instance.config.json` (`door`: the dictionary, http://127.0.0.1:11460); `elinor/chat.mjs` (the chat, http://127.0.0.1:8795) |
| the generation inventory | TYPED GAP: was `penelope/organs/GENERATION-INVENTORY.md`, not on penelope main (2026-12-25) |
| how a session learns the rules at its start | TYPED GAP: was `penelope/BRIEF.md` and `penelope/gym/session-brief-hook.sh`, not on penelope main (2026-12-25) |
| what a repo claims, with its split label, stamp and pinned measure | TYPED GAP: was `penelope/experiments/zero-overlap/LEDGER.md`, `measures.jsonl`, not on penelope main (2026-12-25) |
| the nexus manifest and its survey | `scores-patch-points/nexus/nexus.json`, `nexus/survey.json` |
| the shared log and its install doors | `pharos/README.md` |

---

## The nexus — what is true of every repo *(proposed 2026-11-18; agents propose, the record decides)*

A repo is part of the nexus, not merely beside it, when:

1. **It declares itself.** One manifest entry (`nexus/nexus.json`): its role, what it does **not** include, its doors, its gate, its siblings. This map and the repo's `CLAUDE.md` are generated from the manifest and the cards, and a test fails when they drift.
2. **It can say what it is, by command:** its commit, its siblings' commits, which priors and data it has, its gate state, its known red, and its claims with their labels.
3. **Its doors are declared and tested.** A missing sibling, prior or dataset is a typed refusal that says how to get it, never a silent skip.
4. **It has a gate that runs on every push and can only get less red** (penelope's ratchet is the model). A repo with no CI is a typed gap in the table below.
5. **Its seams are contracts.** The mark kinds khora, janus and penelope write into pharos have one registry, and each repo's tests check against it.
6. **It iterates before it enters.** Work iterates under `clovenbradshaw-ctrl`; it is promoted here when its gate passes and its claims are on a ledger (split label, stamp, pinned measure).
7. **Every result is stamped with its environment:** repo commit, sibling commits, prior hashes.

Where the nexus stands: a read-only survey of the public repos on 2026-11-18 (`nexus/survey.json`). `?` = not surveyed; `typed gap` = the manifest names no gate or door yet, which is the honest state, not a failure to look. Private repos are not visible to the survey.

| repo | CLAUDE.md | BRIEF | CI | gate named | main protected | door declared |
|---|---|---|---|---|---|---|
| `khora` | yes | NO | 3 | `npm test` | NO | 2 |
| `janus` | yes | NO | 1 | `npm test` | NO | typed gap |
| `penelope` | yes | yes | 1 | `npm test` | NO | typed gap |
| `pharos` | yes | NO | 1 | `npm test` | NO | 1 |
| `holodeck` | yes | NO | 1 | typed gap | NO | typed gap |
| `the-fold` | yes | NO | 4 | `npm test` | NO | typed gap |
| `heimdall` | yes | NO | 2 | `npm test` | NO | typed gap |
| `Alhazen` | yes | NO | 1 | typed gap | NO | typed gap |
| `Zenodotus` | yes | NO | 2 | `node --test native/tests/reading-baseline.test.mjs native/tests/link-writer-gap.test.mjs` | NO | typed gap |
| `Panini` | NO | NO | 0 | `node --test reader/tests/reading-baseline.test.mjs` | NO | 1 |
| `eodb` | yes | NO | 2 | typed gap | NO | typed gap |
| `hyphae` | yes | NO | 4 | typed gap | NO | typed gap |
| `holodeck-proxy` | yes | NO | 1 | typed gap | NO | typed gap |
| `holodeck-samples` | yes | NO | 1 | typed gap | NO | typed gap |
| `foldcode` | yes | NO | 30 | typed gap | NO | typed gap |
| `scholia` | yes | NO | 1 | `KHORA_DIR=../khora npm test` | NO | 1 |
| `mnemosyne` | yes | NO | 2 | `node --test eotm.test.mjs` | NO | 1 |
| `proteus` | NO | NO | 1 | `npm test` | NO | 2 |
| `scores-patch-points` | yes | NO | 1 | `npm test` | NO | 2 |

---

## The assignment law, for the agent

1. **Read the ground before you name anything.** Read `AGENTS.md`,
   `content-rules`, and `user-memory` before you name a repo or account
   canonical.
2. **Find by address, never by pattern.** A thing is found by its byte address
   in its holon's field, and snipped at its permanent address — never by a match
   guessed over the whole.
3. **Put it in the smallest holon whose boundary includes it**, under the account
   that matches its publication state.
4. **Respect the boundary.** If a holon's *doesn't include* names your thing, it
   belongs in another holon — do not cross the boundary because it is convenient.
5. **The mouth never originates a fact and never reasons to a conclusion.** It
   phrases a register, narrates a surfaced ground, or writes notes the kernel
   derives.
6. **Falsify or die.** Every artifact carries its dissent — scars, refusals,
   non-convergence, named gaps. Never report a confident meaning over a swarm
   that did not converge.
7. **A typed gap beats a guess.** An unknown repo, account, or role is stated as
   a gap — never filled silently.
8. **No wrong door.** Whichever repo you enter, you can learn the whole from it:
   read its `CLAUDE.md`, run its gate, follow the map. To Elinor there is one way
   in, the hub (the section at the top). A missing sibling, prior or
   dataset is a typed refusal that says how to get it — never a silent degrade.

*This README is the front door of the commons. It is a holon too: it **does**
assign every repo its level, boundary, and account; it **does not include** the
ground itself — that is the record the map points to.*
