// nexus/follow.test.mjs — copies follow their source: on real git repos made here, no network
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { follow } from "./follow.mjs";

const who = { GIT_AUTHOR_NAME: "t", GIT_COMMITTER_NAME: "t", GIT_AUTHOR_EMAIL: "t@users.noreply.github.com", GIT_COMMITTER_EMAIL: "t@users.noreply.github.com" };
const sha = (t) => createHash("sha256").update(t).digest("hex");
const LINES = "one\ntwo\nthree\nfour\nfive\nsix\nseven\n";
function world(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "follow-test-")); t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (r, ...a) => execFileSync("git", ["-C", path.join(dir, r), ...a], { encoding: "utf8", env: { ...process.env, ...who }, stdio: ["ignore", "pipe", "pipe"] }).trim();
  const put = (r, files) => {
    if (fs.existsSync(path.join(dir, r))) git(r, "reset", "-q", "--hard");
    if (!fs.existsSync(path.join(dir, r))) { fs.mkdirSync(path.join(dir, r)); git(r, "init", "-q", "-b", "main"); git(r, "config", "uploadpack.allowAnySHA1InWant", "true"); git(r, "config", "uploadpack.allowFilter", "true"); git(r, "config", "receive.denyCurrentBranch", "ignore"); }
    for (const [f, x] of Object.entries(files)) { const p = path.join(dir, r, f); if (x === null) { fs.rmSync(p); continue; } fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof x === "string" ? x : JSON.stringify(x, null, 1)); }
    git(r, "add", "-A"); git(r, "commit", "-q", "-m", "x"); return git(r, "rev-parse", "HEAD");
  };
  const read = (r, f) => execFileSync("git", ["-C", path.join(dir, r), "show", `HEAD:${f}`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });   // what was pushed
  const go = (o = {}) => follow({ repos: [{ name: "a", branch: "main", private: !!o.hidden }, { name: "b", branch: "main", private: false }], urlOf: (n) => `file://${path.join(dir, n)}`, who, ...o });
  return { put, read, go, git };
}
const start = (w, more = {}, mine = LINES) => { const at = w.put("a", { "lib/x.txt": LINES, "lib/y.txt": "y\n" }); w.put("b", { "v/x.txt": mine, "v/y.txt": "y\n", "PINS": `${sha(mine)}  x.txt\nfrom ${at}\n`, "copies.json": { copies: [{ from: "a", at, files: { "v/x.txt": "lib/x.txt", "v/y.txt": "lib/y.txt" }, test: "true", pins: ["PINS"], ...more }] } }); return at; };
const say = (w) => w.go().map((r) => r.state);

test("a copy that is behind is named, taken, pinned and pushed; then it is current", (t) => {
  const w = world(t); start(w); assert.deepEqual(say(w), ["current"]);
  const next = LINES.replace("two", "TWO"), now = w.put("a", { "lib/x.txt": next });
  const before = w.git("b", "rev-parse", "HEAD"); assert.deepEqual(say(w), ["behind"]); assert.equal(w.go({ take: true })[0].state, "ready"); assert.equal(w.git("b", "rev-parse", "HEAD"), before, "looking and taking push nothing");
  const [r] = w.go({ take: true, push: true }); assert.equal(r.state, "pushed"); assert.deepEqual(r.moved, ["v/x.txt"]);
  assert.equal(w.read("b", "v/x.txt"), next); assert.equal(w.read("b", "PINS"), `${sha(next)}  x.txt\nfrom ${now}\n`); assert.equal(JSON.parse(w.read("b", "copies.json")).copies[0].at, now);
  assert.deepEqual(say(w), ["current"]);
});
test("a change made here is kept when the source moves elsewhere in the file, and held when both changed the same place", (t) => {
  const w = world(t), mine = LINES.replace("seven", "seven, ours"); start(w, {}, mine);
  w.put("a", { "lib/x.txt": LINES.replace("one", "ONE") }); assert.equal(w.go({ take: true, push: true })[0].state, "pushed"); assert.equal(w.read("b", "v/x.txt"), mine.replace("one", "ONE"));
  w.put("a", { "lib/x.txt": LINES.replace("seven", "SEVEN") }); const [r] = w.go({ take: true, push: true }); assert.equal(r.state, "held"); assert.match(r.why, /same place/); assert.equal(w.read("b", "v/x.txt"), mine.replace("one", "ONE"));
});
test("failing tests, no tests, a file gone, a lost commit, a chosen hold: each is held with its reason and nothing is pushed", (t) => {
  for (const [more, change, why] of [[{ test: "echo broken; exit 1" }, {}, /tests fail/], [{ test: undefined }, {}, /nothing tests/], [{}, { "lib/y.txt": null }, /gone from a: lib\/y.txt/], [{ at: "0".repeat(40) }, {}, /not on GitHub/], [{ hold: "a model learned on it" }, {}, /learned/]]) {
    const w = world(t); start(w, more); w.put("a", { "lib/x.txt": "new\n", ...change }); const head = w.git("b", "rev-parse", "HEAD");
    const [r] = w.go({ take: true, push: true }); assert.equal(r.state, "held"); assert.match(r.why, why); assert.equal(w.git("b", "rev-parse", "HEAD"), head);
  }
});
test("a private source never reaches a public repo unless its entry says so", (t) => {
  const w = world(t); start(w); w.put("a", { "lib/x.txt": "new\n" });
  const [r] = w.go({ take: true, push: true, hidden: true }); assert.equal(r.state, "ready"); assert.match(r.why, /private/); assert.equal(w.read("b", "v/x.txt"), LINES);
  const v = world(t); start(v, { publish: true }); v.put("a", { "lib/x.txt": "new\n" }); assert.equal(v.go({ take: true, push: true, hidden: true })[0].state, "pushed");
});
test("a path outside the repo is refused, and what tests leave behind is not committed", (t) => {
  const w = world(t), at = start(w, { test: "echo junk > junk; echo junk >> v/y.txt" }); w.put("a", { "lib/x.txt": "new\n" });
  assert.equal(w.go({ take: true, push: true })[0].state, "pushed"); assert.equal(w.read("b", "v/y.txt"), "y\n"); assert.throws(() => w.read("b", "junk"));
  w.put("b", { "copies.json": { copies: [{ from: "a", at, files: { "../out.txt": "lib/x.txt" }, test: "true" }] } }); const [r] = w.go({ take: true, push: true }); assert.equal(r.state, "held"); assert.match(r.why, /inside the repo/);
});
test("a reach into another repo that the copy adds holds it; one that was there before does not", (t) => {
  const guard = `import fs from "node:fs"; const n = fs.readFileSync("v/x.txt", "utf8").split("\\n").filter((l) => l.startsWith("REACH")); console.log("x:"); for (const l of ["old", ...n]) console.log("  [url] v/x.txt:1  " + l); process.exit(1);`;
  for (const [next, state] of [["fine\n", "pushed"], ["REACH\n", "held"]]) { const w = world(t); start(w); w.put("b", { ".github/independence-guard.mjs": guard }); w.put("a", { "lib/x.txt": next }); const [r] = w.go({ take: true, push: true }); assert.equal(r.state, state); if (state === "held") assert.match(r.why, /rule 15/); }
});
