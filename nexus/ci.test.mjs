import test from "node:test";
import assert from "node:assert/strict";
import { ciFor, generateCi, readCi, ciTargets, generateIndependence, readIndependence, independenceConfig, independenceWorkflow } from "./gen-ci.mjs";
import { checkNexus } from "./check-nexus.mjs";
import { load, generate } from "./gen-map.mjs";
import { generateKits, readKits } from "./gen-kits.mjs";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clone = (x) => JSON.parse(JSON.stringify(x));
const full = () => { const l = load(); return { ...l, readme: fs.readFileSync(path.join(ROOT, "README.md"), "utf8"), kits: readKits(), ci: readCi(), own: readIndependence() }; };
const sha = (t) => createHash("sha256").update(t).digest("hex");

test("the committed workflows are exactly what the manifest generates, and the whole nexus check passes with them", () => {
  assert.deepEqual(readCi(), generateCi());
  assert.deepEqual(checkNexus(full()), []);
});
test("every workflow is named nexus, checks out, and has the kit-freshness step exactly where the nexus manages CLAUDE.md", () => {
  const l = load();
  for (const r of ciTargets(l.manifest)) {
    const t = ciFor(r);
    assert.match(t, /^name: nexus$/m); assert.match(t, /actions\/checkout@v4/); assert.match(t, /Do not edit by hand/);
    assert.equal(t.includes("CLAUDE.md is the generated kit"), r.kit === "managed", `${r.name}: kit step iff managed`);
    if (r.kit === "managed") assert.ok(t.includes(sha(generateKits(l)[r.name])), `${r.name}: holds its own kit's hash`);
  }
  const pen = ciFor(l.manifest.repos.find((r) => r.name === "penelope"));
  assert.ok(!pen.includes("generated kit"), "penelope keeps its own CLAUDE.md");
  assert.ok(pen.includes("nexus block in CLAUDE.md is the generated block"), "penelope checks only its block");
});
test("the gate runs only where it was verified in a clean checkout; elsewhere it is a typed gap with its reason, never a vacuous pass", () => {
  const l = load(), by = (n) => ciFor(l.manifest.repos.find((r) => r.name === n));
  assert.match(by("pharos"), /run: \|\n\s+npm test/); assert.doesNotMatch(by("pharos"), /typed gap/);
  assert.match(by("hyphae"), /gate is a typed gap/); assert.doesNotMatch(by("hyphae"), /run: \|\n\s+npm test/);
  assert.match(by("scholia"), /skips itself without a khora checkout/);
});
test("drift is caught: a hand-edited workflow, a missing one, and a gate flagged true with no command", () => {
  const f = full();
  const edited = { ...f, ci: { ...f.ci, pharos: f.ci.pharos + "# hand edit\n" } };
  assert.ok(checkNexus(edited).some((p) => /ci pharos: .*out of date/.test(p)));
  const missing = { ...f, remoteCi: { ...generateCi(), janus: null } };
  assert.ok(checkNexus(missing).some((p) => /janus: its .github\/workflows\/nexus.yml is not installed/.test(p)));
  const handEdit = { ...f, remoteCi: { ...generateCi(), eodb: generateCi().eodb + "x" } };
  assert.ok(checkNexus(handEdit).some((p) => /eodb: its .github\/workflows\/nexus.yml differs/.test(p)));
  const m = clone(f.manifest); m.repos.find((r) => r.name === "hyphae").ci.gate = true;
  assert.ok(checkNexus({ ...f, manifest: m }).some((p) => /hyphae: ci.gate is true but the manifest names no gate command/.test(p)));
});

test("every managed repo's workflow runs its own copy of the text-regex ratchet when it keeps a baseline, and says it checked nothing when it does not (nexus rule 8)", async () => {
  const l = load();
  for (const r of l.manifest.repos.filter((x) => x.ci?.workflow === "managed")) { const y = ciFor(r); assert.match(y, /node gym\/text-regex-ratchet\.mjs; else node text-regex-ratchet\.mjs/); assert.match(y, /checked NOTHING here/); }
  const { addedHits } = await import("./guards/text-regex-ratchet.mjs");
  assert.equal(addedHits("organs/a.mjs", "const m = q.match(/where.*live/i);").length, 1, "the canonical detector flags a language regex");
  assert.equal(addedHits("organs/a.mjs", "const m = q.match(/\\d+/); // regex-ok: a page number").length, 0);
});

test("no generated workflow fetches anything from another repo, except the sibling checkouts a repo not yet independent still declares (nexus rule 15)", () => {
  const l = load();
  for (const r of ciTargets(l.manifest)) {
    const t = ciFor(r);
    assert.doesNotMatch(t, /raw\.githubusercontent|\bcurl\b|api\.github/, r.name);
    for (const m of t.matchAll(/git clone[^\n]*\/([\w-]+)\.git/g)) assert.ok(r.independence.ratchet && r.ci.checkouts.includes(m[1]), `${r.name}: clones ${m[1]}`);
  }
});

test("every repo on the map gets the independence check, apart from its gate, with a config that fits it", () => {
  const l = load(), own = generateIndependence(l), priv = l.manifest.repos.filter((r) => r.private).map((r) => r.name);
  assert.deepEqual(Object.keys(own).sort(), l.manifest.repos.map((r) => r.name).sort());
  for (const r of l.manifest.repos) {
    assert.ok(r.independence && typeof r.independence.ratchet === "boolean", `${r.name}: says whether it is independent yet`);
    const c = independenceConfig(l.manifest, r);
    assert.ok(!c.others.includes(r.name), `${r.name}: is not "another repo" to itself`);
    if (!r.private) for (const p of priv) assert.ok(!c.others.includes(p), `${r.name} is public: its guard must not name the private ${p}`);
    assert.match(own[r.name]["independence-guard.mjs"], /^#!.*\n\/\/ GENERATED /);
  }
  assert.match(independenceWorkflow(), /^name: independence$/m);
  for (const n of ["khora", "janus", "penelope", "Panini"]) assert.equal(independenceConfig(l.manifest, l.manifest.repos.find((r) => r.name === n)).ratchet, false, `${n} may hold no link at all`);
  const f = full();
  assert.ok(checkNexus({ ...f, own: { ...f.own, khora: { ...f.own.khora, "independence-guard.mjs": "// softened" } } }).some((p) => /independence khora: .*out of date/.test(p)));
  const m = clone(f.manifest); m.repos.find((r) => r.name === "khora").ci.checkouts = ["Panini"];
  assert.ok(checkNexus({ ...f, manifest: m }).some((p) => /cannot be independent/.test(p)));
});

test("a generated workflow is valid YAML where it matters: no step name holds a colon-space (it turns a plain scalar into a mapping and GitHub refuses the whole file)", () => {
  const l = load();
  for (const r of l.manifest.repos.filter((x) => x.ci?.workflow === "managed")) for (const m of ciFor(r).matchAll(/^ +- name: (.*)$/gm)) assert.ok(!m[1].includes(": ") && !m[1].includes(" #"), `${r.name}: step name ${JSON.stringify(m[1])}`);
});

test("a repo that is not yet independent gets the siblings its gate still needs, cloned before it; an independent one gets none", () => {
  const l = load();
  for (const r of ciTargets(l.manifest).filter((x) => x.ci.gate)) {
    const t = ciFor(r), gate = t.indexOf("- name: gate (");
    for (const s of r.ci.checkouts ?? []) { const at = t.indexOf(`${s}.git "$GITHUB_WORKSPACE/../${s}"`); assert.ok(at > 0 && at < gate, `${r.name}: clones ${s} before the gate`); }
    for (const x of r.ci.setup ?? []) { const at = t.indexOf(x.run); assert.ok(at > 0 && at < gate, `${r.name}: runs setup before the gate`); }
  }
  for (const n of ["khora", "penelope", "janus"]) assert.doesNotMatch(ciFor(l.manifest.repos.find((r) => r.name === n)), /git clone|fetch-priors/, n);
  const f = full(), m = clone(f.manifest); const z = m.repos.find((r) => r.name === "Zenodotus"); z.ci.checkouts = ["khora-archive"];
  assert.ok(checkNexus({ ...f, manifest: m }).some((p) => /not a public scores-patch-points repo/.test(p)));
});

test("Zenodotus's gate runs the reading-baseline guard, with pharos beside it and the priors fetched (it failed unseen while the gate was a typed gap)", () => {
  const z = ciFor(load().manifest.repos.find((r) => r.name === "Zenodotus"));
  assert.match(z, /node --test .*native\/tests\/reading-baseline\.test\.mjs/); assert.match(z, /link-writer-gap\.test\.mjs/);
  assert.match(z, /\.\.\/pharos"/); assert.match(z, /node scripts\/fetch-priors\.mjs/); assert.doesNotMatch(z, /gate is a typed gap/);
});

test("a gate that is handed folders says so in its step, and only a repo that still clones siblings may be handed any", () => {
  const l = load(), z = ciFor(l.manifest.repos.find((r) => r.name === "Zenodotus"));
  assert.match(z, /- name: gate \(.*\)\n        env:\n          PHAROS_HOME: \$\{\{ github\.workspace \}\}\/\.\.\/pharos\n/);
  assert.doesNotMatch(ciFor(l.manifest.repos.find((r) => r.name === "khora")), /env:/);
  const f = full(), m = clone(f.manifest); m.repos.find((r) => r.name === "khora").ci.env = { PHAROS_HOME: "x" };
  assert.ok(checkNexus({ ...f, manifest: m }).some((p) => /khora: ci.env hands the gate folders of other repos/.test(p)));
});
