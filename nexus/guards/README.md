# nexus/guards: the one canonical copy of the language-is-read-by-the-reader guard (nexus rule 8)

- `text-regex-ratchet.mjs`: the detector and the ratchet (the count of regex applications may not grow; baseline `text-regex-baseline.jsonl`, in `gym/` if the repo has one, else the repo root; `--list`, `--record --why`, `--tighten --why`).
- `hook-no-text-regex.mjs`: a Claude Code PreToolUse hook (Edit | Write | MultiEdit) that blocks a write that adds an undeclared regex on language. Wire it in the repo's `.claude/settings.json` (see `claude-settings.json`; adjust the path if the file is not under `gym/`).
- CI: every managed repo's generated `.github/workflows/nexus.yml` runs the repo's own copy of the ratchet against its own baseline (nothing is fetched). A repo with no baseline yet gets a typed gap (a notice that says how to record one), never a pass that checked nothing.
- A pattern on a path, hash, id or file format is declared on its line: `// regex-ok: <why it is not language>`.

## independence-guard.mjs: a repo reaches no other repo (nexus rule 15)

- What it fails on is written at the top of the file. It reads tracked code and configuration, not comments or prose; a path assembled at run time from variables is not seen, and there is no per-line pass.
- Each repo carries a generated copy (`.github/independence-guard.mjs`) and its own workflow (`independence.yml`), kept apart from the gate so it can be required to merge whatever else is red. The copy is deliberate: fetching it at run time would be the very link it forbids.
- CI judges a change with the guard and the record of the branch it merges into, so a change cannot record its own new link or soften the guard that judges it.
- `independence.ratchet: true` in the manifest is a repo that still has links: they are listed in its `.github/independence-baseline.json`, which may only shrink (`--write-baseline` after removing some). It is not independent.
- A new repo: add it to `nexus.json` with `independence`, run `npm run ci:gen`, put `nexus/ci/<name>/independence.yml` and `independence-guard.mjs` in it. A private repo the public map does not name: `node nexus/gen-ci.mjs --repo <name> --others <names> --out <checkout>`.
- CI only reports. To stop a merge, the `independence` check must be required on the default branch (a repository setting, the owner's to make).
- The text-regex ratchet is no longer fetched either: a repo that keeps a baseline keeps its own copy of the ratchet beside it.

