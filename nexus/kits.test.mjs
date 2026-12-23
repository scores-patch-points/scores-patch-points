import test from "node:test";
import assert from "node:assert/strict";
import { generateKits, door, reading, readKits, kitFor, needsKit, rules, MAP_URL, ARCHIVE_URL } from "./gen-kits.mjs";
import { load } from "./gen-map.mjs";
import { checkNexus } from "./check-nexus.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const clone = (x) => JSON.parse(JSON.stringify(x));

test("the committed kits are exactly what the manifest, cards, rules and survey generate", () => {
  assert.deepEqual(readKits(), generateKits());
});
test("every kit says what the repo is and is not, its doors, gate and siblings, the nexus rules, the map and the brief", () => {
  const kits = generateKits();
  assert.ok(Object.keys(kits).length >= 15, "the 15 repos that had no CLAUDE.md on 2026-11-18");
  for (const [n, t] of Object.entries(kits)) {
    assert.match(t, new RegExp(`^# ${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}: `), `${n}: title`);
    assert.match(t, /no wrong door/); assert.ok(t.includes(MAP_URL)); assert.ok(t.includes(ARCHIVE_URL));
    assert.match(t, /\*\*Does:\*\*/); assert.match(t, /\*\*Doesn't include:\*\*/);
    assert.match(t, /## Doors, gate, siblings/);
    for (const r of rules()) assert.ok(t.includes(r.rule), `${n}: rule missing: ${r.rule.slice(0, 30)}`);
    assert.ok(t.split("\n").length <= 60, `${n}: a kit nobody reads is no kit`);
  }
});
test("a gap is stated as a gap, never invented: hyphae has no declared gate or door", () => {
  const t = generateKits().hyphae;
  assert.match(t, /TYPED GAP: no door is declared/); assert.match(t, /Gate \(run it before you finish\): TYPED GAP \(not verified on 2026-11-18\)/);
});
test("a repo that already has a CLAUDE.md, a private repo and an archive get no kit", () => {
  const l = load(), kits = generateKits();
  assert.ok(!("khora" in kits) && !("penelope" in kits), "they have their own CLAUDE.md");
  assert.ok(!("khora-archive" in kits) && !("eo-teachings" in kits));
  assert.equal(needsKit({ name: "x", private: true, level: "L1" }, { repos: { x: { claudeMd: false } } }), false);
});
test("a change to a card or to a rule changes the kit (nothing is typed twice), and drift in nexus/kits/ is caught by the map's check", () => {
  const l = load(), a = generateKits(l);
  const c = { ...l, cards: { ...l.cards, pharos: l.cards.pharos + "\n- **Finds at:** a new place\n" } };
  assert.notEqual(generateKits(c).pharos, a.pharos);
  assert.notEqual(generateKits(l, [{ rule: "a different rule", source: "x" }]).pharos, a.pharos);
  const drifted = { ...a, pharos: a.pharos + "\nhand edit\n" };
  const problems = checkNexus({ ...l, readme: fs.readFileSync(path.join(ROOT, "README.md"), "utf8"), kits: drifted });
  assert.ok(problems.some((p) => /kit pharos: .*out of date/.test(p)));
});

test("a repo whose CLAUDE.md the nexus manages keeps its kit after the survey sees the file; the live check catches a missing or hand-edited installed kit", () => {
  const l = load(), a = generateKits(l);
  const afterInstall = { ...l.survey, repos: { ...l.survey.repos, pharos: { ...l.survey.repos.pharos, claudeMd: true } } };
  assert.ok("pharos" in generateKits({ ...l, survey: afterInstall }), "managed: still generated once CLAUDE.md exists");
  const unmanaged = clone(l.manifest); delete unmanaged.repos.find((r) => r.name === "pharos").kit;
  assert.ok(!("pharos" in generateKits({ ...l, manifest: unmanaged, survey: afterInstall })), "unmanaged and present: no kit");
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  const ok = checkNexus({ ...l, readme, remoteKits: { ...a } });
  assert.deepEqual(ok, []);
  assert.ok(checkNexus({ ...l, readme, remoteKits: { ...a, pharos: null } }).some((p) => /pharos: its managed CLAUDE.md is not installed/.test(p)));
  assert.ok(checkNexus({ ...l, readme, remoteKits: { ...a, pharos: a.pharos + "x" } }).some((p) => /pharos: its CLAUDE.md differs from the generated kit/.test(p)));
});

import { blockFor, withBlock, blockOf, BEGIN, END, generateBlocks, readBlocks, rules as nexusRules } from "./gen-kits.mjs";
test("blocks: committed blocks equal generated; inserting keeps the repo's own text byte-for-byte; re-inserting is idempotent; a hand edit inside is replaced", () => {
  const l = load(), want = generateBlocks(l);
  assert.deepEqual(Object.keys(want).sort(), ["khora", "penelope"]);
  assert.deepEqual(readBlocks(), want);
  const own = "# Own title\n\nOwn rules line 1.\n\n## Section\ntext\n";
  const once = withBlock(own, want.khora);
  assert.equal(withBlock(once, want.khora), once);
  assert.equal(blockOf(once), want.khora);
  assert.equal(once.replace(want.khora, "").replace(/\n{3,}/g, "\n\n").includes("Own rules line 1."), true);
  const stripped = once.slice(0, once.indexOf(BEGIN)) + once.slice(once.indexOf(END) + END.length + 1);
  assert.equal(stripped.replace(/\n+/g, "\n"), own.replace(/\n+/g, "\n"), "removing the block gives back the original text");
  const edited = once.replace("Siblings:", "Siblings (hand edit):");
  assert.equal(blockOf(withBlock(edited, want.khora)), want.khora);
});

test("every kit and block says where the one reading path is (nexus/reading.md)", () => {
  for (const [n, t] of Object.entries({ ...generateKits(), ...generateBlocks() })) assert.ok(t.includes(reading()), `${n}: the reading note is missing`);
});
test("no wrong door: the map, every kit and every block name the one reader and the one install, in the same words and before anything else", () => {
  assert.match(door(), /`readDocument` in `reader\/reading\.js`/); assert.match(door(), /scores-patch-points\/elinor/);
  const all = { ...generateKits(), ...generateBlocks(), README: fs.readFileSync(path.join(ROOT, "README.md"), "utf8") };
  for (const [n, t] of Object.entries(all)) { assert.equal(t.split(door()).length, 2, `${n}: carries the section once`); assert.equal(t.match(/^## .*/m)[0], "## No wrong door", `${n}: it comes first`); }
});
