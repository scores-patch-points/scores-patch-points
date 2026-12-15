import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { findReaches, against, codeOf } from "./guards/independence-guard.mjs";

const CFG = { self: "khora", others: ["khora", "janus", "pharos", "Zenodotus", "Panini", "the-fold", "archive"], ordinary: ["archive"] };
function repo(files, links = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "guard-"));
  for (const [f, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); }
  for (const [f, to] of Object.entries(links)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.symlinkSync(to, path.join(dir, f)); }
  execFileSync("git", ["-C", dir, "init", "-q"]); execFileSync("git", ["-C", dir, "add", "-A"]);
  return dir;
}
const rules = (files, links, cfg = CFG) => findReaches(repo(files, links), cfg).reaches.map((r) => r.rule);
const HERE = 'import path from "node:path"; import { fileURLToPath } from "node:url";\nconst HERE = path.dirname(fileURLToPath(import.meta.url));\n';

// each of these is a reach that was really in one of the repos, or the same shape as one
const REACHES = {
  "a static import of a sibling": ["escape", { "spine/a.mjs": 'import { x } from "../../Zenodotus/native/reading.js";\n' }],
  "a dynamic import of a sibling": ["sibling", { "organs/a.mjs": 'const J = await import("../../janus/native/organs/aliases.mjs");\n' }],
  "a default sibling path behind an env var": ["sibling", { "spine/a.mjs": HERE + 'const P = process.env.KHORA_PRIORS_DIR ?? path.join(HERE, "..", "..", "janus", "priors");\n' }],
  "a climb out of the repo with no name in it": ["escape", { "spine/a.mjs": HERE + 'const ROOT = path.resolve(HERE, "..");\nconst ws = path.join(ROOT, "..");\n' }],
  "new URL out of the repo": ["escape", { "a.mjs": 'const u = new URL("../pharos/lib/pharos.mjs", import.meta.url);\n' }],
  "a sibling joined by name from a root the guard cannot trace": ["sibling", { "a.mjs": 'const p = path.join(root, "janus", "priors");\n' }],
  "a locator asked for another repo's file": ["sibling", { "organs/a.mjs": 'const m = await kernelImport("zenodotus", "native/reading.js");\n' }],
  "a folder under someone's home": ["sibling", { "a.mjs": 'const p = "~/Documents/janus/priors";\n' }],
  "one machine's absolute path": ["absolute", { "a.mjs": 'const L = process.env.PHAROS_LIB ?? "/Users/someone/work/pharos/lib/pharos.mjs";\n' }],
  "a raw file of another repo": ["url", { "a.sh": "curl -fsS https://raw.githubusercontent.com/scores-patch-points/scores-patch-points/main/nexus/x.mjs\n" }],
  "a clone instruction in an error message": ["url", { "a.mjs": 'const how = "gh repo clone scores-patch-points/janus ../janus";\n' }],
  "a fetch of another repo's file, whatever its name": ["url", { "a.mjs": 'await fetch("https://raw.githubusercontent.com/scores-patch-points/some-new-repo/main/x.json");\n' }],
  "another repo's published page at run time": ["url", { "a.js": 'await import("https://scores-patch-points.github.io/heimdall/x.js");\n' }],
  "another repo's release download": ["url", { "a.sh": "curl -LO https://github.com/clovenbradshaw-ctrl/thing/releases/download/v1/x.tar.gz\n" }],
  "a workflow that clones": ["workflow", { ".github/workflows/x.yml": '    run: git clone --depth 1 https://example.org/x.git "$GITHUB_WORKSPACE/../x"\n' }],
  "a workflow that checks out another repository": ["workflow", { ".github/workflows/x.yml": "      with:\n        repository: somebody/thing\n" }],
  "a dependency from a folder": ["dependency", { "package.json": '{"dependencies":{"pharos":"file:../pharos"}}' }],
  "a dependency from git": ["dependency", { "package.json": '{"devDependencies":{"p":"github:scores-patch-points/pharos"}}' }],
  "a holon need outside": ["holon", { "holon.json": '{"needs":[{"name":"priors","paths":["../janus/priors"]}]}' }],
  "a holon door the repo does not hold": ["holon", { "holon.json": '{"door":"native/the-fold/read-process.mjs#readToWeft"}' }],
};
for (const [what, [rule, files]] of Object.entries(REACHES)) test(`fails on ${what}`, () => assert.ok(rules(files).includes(rule), `${what}: ${JSON.stringify(rules(files))}`));
test("fails on a symlink that leaves the repo", () => assert.deepEqual(rules({ "a.txt": "x" }, { "native/priors": "../../janus/priors" }), ["link"]));

test("passes what an independent repo does: its own files, what it is handed, prose, and its own release", () => {
  const files = {
    "spine/a.mjs": HERE + [
      'import { beingsOf } from "./beings.mjs";',
      'import { y } from "../lib/y.mjs";',
      'const data = path.join(HERE, "..", "tables", "who.json");',
      "const P = process.env.PHAROS_LIB ? await import(process.env.PHAROS_LIB) : null; // the sibling ../pharos is no default",
      'export function open(codec, { priorsDir = process.env.KHORA_PRIORS_DIR } = {}) { return ["ZENODOTUS", "PHAROS_REPO"].join(", "); }',
      '// Where pharos is: PHAROS_REPO or the sibling ../pharos',
      'const cache = path.join(os.homedir(), ".fold", "ud-codecs"), words = missing.join(" archive ");',
      'const lib = path.join(homeOf("pharos"), "lib", "pharos.mjs"), defs = await load("ZENODOTUS", "native/organs/x.js");',
    ].join("\n"),
    "reader/kernel/b.mjs": 'import { p } from "../the-fold/prior-source.mjs";\n',
    "reader/the-fold/prior-source.mjs": "export const p = 1;\n",
    "scripts/fetch.mjs": 'const url = "https://github.com/scores-patch-points/khora/releases/download/v1/x.tar.gz";\n',
    "index.html": '<a href="https://github.com/scores-patch-points/janus">source</a>\n',
    "README.md": "Clone janus beside khora: ../janus and https://github.com/scores-patch-points/janus\n",
    ".github/workflows/x.yml": "      - uses: actions/checkout@v4\n      - run: npm test\n",
    "package.json": '{"name":"eoreader7","dependencies":{"mathjs":"^15.2.0"}}',
    "holon.json": '{"needs":[],"door":"spine/a.mjs#open"}',
  };
  assert.deepEqual(findReaches(repo(files), CFG).reaches, []);
});

test("a comment marker inside a string is not a comment", () => {
  assert.match(codeOf('const u = "https://github.com/x"; // gone', "a.mjs"), /github\.com\/x"; $/);
  assert.equal(codeOf("  # git clone x", "a.yml"), "");
});

test("the ratchet fails on a new reach and lets a recorded one stand, counting each copy", () => {
  const a = { rule: "escape", file: "a.mjs", line: 1, text: 'import "../x";' };
  assert.deepEqual(against([a], [a]).fresh, []);
  assert.equal(against([a, { ...a, line: 2 }], [a]).fresh.length, 1, "a second copy of a recorded reach is new");
  assert.equal(against([], [a]).gone.length, 1);
  assert.equal(against([{ ...a, file: "moved/a.mjs" }], [a]).fresh.length, 0, "moving a file is not growth");
});

test("as CI runs it: a change cannot add a reach, even by rewriting the baseline or the guard", async () => {
  const { guardFile } = await import("./gen-ci.mjs");
  const dir = repo({ "a.mjs": 'import "../old/x.js";\n' });
  const git = (...a) => execFileSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { encoding: "utf8" });
  const run = (...a) => { try { execFileSync(process.execPath, a, { cwd: dir, stdio: "pipe" }); return 0; } catch (e) { return e.status; } };
  fs.mkdirSync(path.join(dir, ".github"));
  fs.writeFileSync(path.join(dir, ".github/independence-guard.mjs"), guardFile({ self: "khora", others: ["janus"], ratchet: true, skip: [] }));
  const G = ".github/independence-guard.mjs";
  assert.equal(run(G), 1, "with nothing recorded, the old reach fails");
  assert.equal(run(G, "--write-baseline"), 0);
  git("add", "-A"); git("commit", "-qm", "base");
  const base = git("rev-parse", "HEAD").trim();
  const theirs = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "base-")), "guard.mjs");
  fs.writeFileSync(theirs, git("show", `${base}:${G}`));
  assert.equal(run(theirs, ".", "--base", base), 0, "what was recorded stands");
  fs.appendFileSync(path.join(dir, "a.mjs"), 'import "../../janus/y.js";\n');
  git("add", "-A"); run(G, "--write-baseline"); git("add", "-A");
  assert.equal(run(G), 0, "rewriting the baseline silences the working copy");
  assert.equal(run(theirs, ".", "--base", base), 1, "but not the target branch's judgement");
});

test("a path that goes up and back in by the repo's own name is not a reach, whatever the checkout's folder is called", () => {
  const dir = repo({ "native/organs/a.mjs": HERE + 'const P = new URL("../../../khora/data/x.txt", import.meta.url);\nconst Q = path.join(HERE, "..", "..", "..", "khora", "data");\n' });
  assert.notEqual(path.basename(dir), "khora");
  assert.deepEqual(findReaches(dir, CFG).reaches, []);
  assert.ok(rules({ "native/organs/a.mjs": 'const P = new URL("../../../janus/data/x.txt", import.meta.url);\n' }).includes("escape"));
});
