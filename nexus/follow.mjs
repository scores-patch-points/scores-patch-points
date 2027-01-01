#!/usr/bin/env node
// nexus/follow.mjs — GITHUB IS CANON: a file one repo carries for another follows the source's default branch by itself.
// No repo reaches into another (rule 15). A repo that carries copies says so in its own copies.json; this, outside all of them, brings each copy up to date.
//   copies.json: { "copies": [ { "from": "<repo>", "at": "<commit taken from>", "files": { "<here>": "<there>" }, "test": "<command run here>",
//                  "pins": ["<files that quote a copy's sha256 or the commit>"], "hold": "<why it must stay at this commit>", "publish": true } ] }
//   node nexus/follow.mjs                    what is behind (changes nothing)
//   node nexus/follow.mjs --take [repo …]    merge, test and commit in a clone made for it; says what it would push
//   node nexus/follow.mjs --push [repo …]    the same, and pushes to the default branch (never by force)
// A copy changed here keeps its change: source-then, copy and source-now are merged three ways. A set moves whole or not at all. It is HELD, with the reason, when the
// merge conflicts, a file is gone from its source, the recorded commit is not on GitHub, its tests fail, it reaches into another repo anew, or nothing tests it.
// What comes from a private repo into a public one is never pushed unless its entry says "publish": true: following must not publish what nobody chose to publish.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const OWNER = "scores-patch-points", LIST = "copies.json", GUARD = ".github/independence-guard.mjs", FULL = /^[0-9a-f]{40}$/;   // regex-ok: a commit id
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const run = (args, opts = {}) => execFileSync("git", args, { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28, ...opts });
const line = (args, opts) => run(args, opts).toString("utf8").trim();
const MINUTES = 10;   // typed gap: how long one set's tests may run

/** the organization's repos on GitHub: [{ name, branch, private }] */
export const onGitHub = () => JSON.parse(execFileSync("gh", ["repo", "list", OWNER, "--no-archived", "--limit", "500", "--json", "name,isPrivate,defaultBranchRef"], { encoding: "utf8" }))
  .filter((r) => r.defaultBranchRef?.name).map((r) => ({ name: r.name, branch: r.defaultBranchRef.name, private: r.isPrivate }));

/** why a path may not be written: outside the checkout, or through a link */
const unsafe = (root, rel) => {
  const full = path.resolve(root, rel);
  if (path.isAbsolute(rel) || !full.startsWith(root + path.sep) || rel.split("/").includes(".git")) return true;
  for (let p = full; p !== root; p = path.dirname(p)) if (fs.lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink()) return true;
  return false;
};

/** source commits, fetched one at a time and without history */
function sources(tmp, urlOf) {
  const dirs = new Map(), have = new Map();
  const dir = (name) => { if (!dirs.has(name)) { const d = path.join(tmp, "src", name); fs.mkdirSync(d, { recursive: true }); run(["init", "-q", "--bare", d]); run(["-C", d, "remote", "add", "origin", urlOf(name)]); dirs.set(name, d); } return dirs.get(name); };
  return {
    commit(name, ref) {
      const k = `${name} ${ref}`;
      if (!have.has(k)) { let c = null; try { run(["-C", dir(name), "fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", ref]); c = line(["-C", dir(name), "rev-parse", "FETCH_HEAD"]); } catch { /* not there: said by the caller */ } have.set(k, c); }
      return have.get(k);
    },
    idOf: (name, c, file) => { try { return line(["-C", dir(name), "rev-parse", "--verify", "-q", `${c}:${file}`]); } catch { return null; } },
    read: (name, c, file) => run(["-C", dir(name), "cat-file", "blob", `${c}:${file}`]),
  };
}

/** the files of one set that moved at the source since the commit it was taken at */
export function behind(set, repos, src) {
  const from = repos.find((r) => r.name === set.from);
  if (!from) return { held: `${set.from} is not on GitHub` };
  const now = src.commit(from.name, from.branch);
  if (!now) return { held: `${set.from} could not be fetched` };
  if (set.hold) return { now, held: set.hold, chosen: true };
  if (!FULL.test(set.at ?? "")) return { now, held: "no full commit is recorded for it" };
  if (set.at === now) return { now, moved: [] };
  if (!src.commit(from.name, set.at)) return { now, held: `the commit it was taken at (${set.at.slice(0, 7)}) is not on GitHub` };
  const moved = [], gone = [];
  for (const [here, there] of Object.entries(set.files)) {
    const a = src.idOf(from.name, set.at, there), b = src.idOf(from.name, now, there);
    if (!a) return { now, held: `${there} was not in ${set.from} at ${set.at.slice(0, 7)}` };
    if (!b) gone.push(there); else if (a !== b) moved.push([here, there]);
  }
  return gone.length ? { now, moved, held: `gone from ${set.from}: ${gone.join(", ")}` } : { now, moved };
}

/** merge one set into the checkout; returns why not, or null */
function merge(root, set, b, src, tmp) {
  const swaps = [[set.at, b.now]];
  for (const [here, there] of b.moved) {
    if (unsafe(root, here)) return `${here} is not a plain file inside the repo`;
    const file = path.join(root, here);
    if (!fs.existsSync(file)) return `${here} is not here`;
    const [o, base, next] = ["ours", "base", "next"].map((n) => path.join(tmp, n));
    const mine = fs.readFileSync(file), was = src.read(set.from, set.at, there), is = src.read(set.from, b.now, there);
    let out = is;
    if (!mine.equals(was)) {
      fs.writeFileSync(o, mine); fs.writeFileSync(base, was); fs.writeFileSync(next, is);
      const m = spawnSync("git", ["merge-file", "-p", "-q", o, base, next], { maxBuffer: 1 << 28 });
      if (m.status !== 0) return `${here} was changed here and in ${set.from} at the same place`;
      out = m.stdout;
    }
    fs.writeFileSync(file, out); swaps.push([sha256(mine), sha256(out)]);
  }
  for (const p of set.pins ?? []) {
    if (unsafe(root, p)) return `${p} is not a plain file inside the repo`;
    const file = path.join(root, p); let t = fs.readFileSync(file, "utf8");
    for (const [a, z] of swaps) t = t.replaceAll(a, z);
    fs.writeFileSync(file, t);
  }
  return null;
}

/** the reaches the repo's own guard names. A repo may already have some: a copy is held for what it adds, not for what was there */
const reaches = (root) => fs.existsSync(path.join(root, GUARD)) ? spawnSync(process.execPath, [GUARD], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 }).stdout.split("\n").filter((l) => l.startsWith("  [")).map((l) => l.replace(/:\d+ +/, " ")) : [];   // regex-ok: the guard's own line format
const tail = (r) => `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n").slice(-12).join("\n");

/** follow for every repo named (or all): returns one record per set */
export function follow({ repos = onGitHub(), only = [], take = false, push = false, urlOf = (n) => `https://github.com/${OWNER}/${n}.git`, who = {}, say = () => {} } = {}) {
  const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "follow-"))), out = [], src = sources(tmp, urlOf);
  try {
    for (const name of only) if (!repos.some((r) => r.name === name)) throw new Error(`${name} is not on GitHub`);
    for (const repo of repos.filter((r) => !only.length || only.includes(r.name))) {
      const head = src.commit(repo.name, repo.branch);
      if (!head) { const r = { repo: repo.name, state: "held", why: "it could not be fetched" }; out.push(r); say(r); continue; }
      if (!src.idOf(repo.name, head, LIST)) continue;
      let sets; try { sets = JSON.parse(src.read(repo.name, head, LIST)).copies; if (!Array.isArray(sets)) throw 0; } catch { const r = { repo: repo.name, state: "held", why: `${LIST} cannot be read` }; out.push(r); say(r); continue; }
      let root = null; const done = [];
      const tell = (r) => { out.push(r); say(r); return r; };
      for (const [i, set] of sets.entries()) {
        const b = behind(set, repos, src), r = { repo: repo.name, from: set.from, at: set.at, now: b.now, moved: (b.moved ?? []).map(([h]) => h), of: Object.keys(set.files).length };
        if (b.held) { tell({ ...r, state: "held", why: b.held, chosen: !!b.chosen }); continue; }
        if (!b.moved.length) { tell({ ...r, state: "current" }); continue; }
        if (!take) { tell({ ...r, state: "behind" }); continue; }
        if (!set.test) { tell({ ...r, state: "held", why: "nothing tests it here" }); continue; }
        if (!root) { root = path.join(tmp, "into", repo.name); run(["clone", "-q", "--depth", "1", "--branch", repo.branch, urlOf(repo.name), root]); }
        const before = new Set(reaches(root));
        const undo = () => { run(["-C", root, "reset", "-q", "--hard"]); run(["-C", root, "clean", "-qfdx"]); };
        const stop = (why, more) => { undo(); tell({ ...r, state: "held", why, more }); };
        const no = merge(root, set, b, src, tmp);
        if (no) { stop(no); continue; }
        const file = path.join(root, LIST), list = JSON.parse(fs.readFileSync(file, "utf8"));
        list.copies[i].at = b.now; fs.writeFileSync(file, JSON.stringify(list, null, 1) + "\n");
        // only what was merged goes in the commit, whatever the tests leave behind
        run(["-C", root, "add", "--", LIST, ...r.moved, ...(set.pins ?? [])]);
        const t = spawnSync("sh", ["-c", set.test], { cwd: root, encoding: "utf8", timeout: MINUTES * 60_000, maxBuffer: 1 << 28 });
        if (t.status !== 0) { stop("its tests fail with the newer files", tail(t)); continue; }
        const added = reaches(root).filter((l) => !before.has(l));
        if (added.length) { stop("it would reach into another repo (rule 15)", added.join("\n")); continue; }
        run(["-C", root, "commit", "-q", "-m", `${set.from}'s newer files, from its ${b.now.slice(0, 7)}\n\n${r.moved.join("\n")}\n\nTaken by nexus/follow.mjs: merged with what was changed here; tests pass.`], { env: { ...process.env, ...who } });
        run(["-C", root, "checkout", "-q", "--", "."]); run(["-C", root, "clean", "-qfdx"]);
        done.push({ ...r, state: "ready", wait: !repo.private && repos.find((x) => x.name === set.from).private && !set.publish });
      }
      // one set that must wait keeps the whole push back: a push carries every commit under it
      const wait = done.some((r) => r.wait);
      if (done.length && push && !wait) {
        try { run(["-C", root, "push", "-q", "origin", `HEAD:${repo.branch}`]); for (const r of done) r.state = "pushed"; }
        catch (e) { for (const r of done) { r.state = "held"; r.why = "the push was refused (somebody pushed meanwhile, or no right to): run it again"; r.more = String(e.stderr ?? e.message).slice(0, 400); } }
      }
      for (const { wait: w, ...r } of done) tell(w ? { ...r, why: `${r.from} is private and ${repo.name} is public: "publish": true in its entry lets it go` } : wait && r.state === "ready" ? { ...r, why: "waits with another set of this repo" } : r);
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  return out;
}

export const words = (r) => `${{ current: "CURRENT", behind: "BEHIND ", held: "HELD   ", ready: "READY  ", pushed: "PUSHED " }[r.state]} ${r.repo}${r.from ? ` ← ${r.from}` : ""}${r.of ? `  ${r.moved.length} of ${r.of} files moved` : ""}${r.why ? `: ${r.why}` : ""}${r.moved?.length && r.state !== "current" ? `\n          ${r.moved.join(", ")}` : ""}${r.more ? `\n${r.more.replace(/^/gm, "          ")}` : ""}`;

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), push = args.includes("--push"), take = push || args.includes("--take");
  const bad = args.filter((a) => a.startsWith("--") && !["--push", "--take"].includes(a));
  if (bad.length) { console.error(`not known: ${bad.join(" ")}`); process.exit(2); }
  let who = {};
  if (take) { const [id, login] = execFileSync("gh", ["api", "user", "--jq", ".id,.login"], { encoding: "utf8" }).trim().split("\n"), mail = `${id}+${login}@users.noreply.github.com`; who = { GIT_AUTHOR_NAME: OWNER, GIT_COMMITTER_NAME: OWNER, GIT_AUTHOR_EMAIL: mail, GIT_COMMITTER_EMAIL: mail }; }
  const all = follow({ only: args.filter((a) => !a.startsWith("--")), take, push, who, say: (r) => console.log(words(r)) });
  const n = (s) => all.filter((r) => r.state === s).length;
  console.log(`${n("current") + n("pushed")} of ${all.length} sets follow GitHub; ${n("behind")} behind, ${n("ready")} ready, ${n("held")} held`);
  process.exitCode = all.some((r) => r.state === "behind" || (r.state === "held" && !r.chosen)) ? 1 : 0;
}
