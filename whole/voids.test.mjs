// voids.test.mjs — what a doing usually has, and what is missing here, is on the log for every saying, by the log alone. On a log of its own (never hers): after a telling, the reading khôra set down
// has three entries resting on it: panini.owed and panini.missed (the reader's stage `owed`), and janus.empty (janus's stage `empty`), which rests on those two as well. Nothing in a reply reads them yet.
// Needs an instance that started whole with every part's saying step (run/instance.json says door: log); without one it is skipped, and says so.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { ROOT } from "./place.mjs";
const at = path.join(ROOT, "run/instance.json"), skip = !(fs.existsSync(at) && JSON.parse(fs.readFileSync(at, "utf8")).door === "log") && "no instance has started whole here with the door by the log";
test("every reading of a saying has what is owed, what the reader misses and what is empty resting on it", { skip }, async () => {
  const { openElinor } = await import("./ask.mjs"), env = JSON.parse(fs.readFileSync(path.join(ROOT, "run/env.json"), "utf8")), P = await import(env.PHAROS_LIB), hub = path.join(ROOT, "run/test-hub", "voids-test");
  fs.rmSync(hub, { recursive: true, force: true }); const E = await openElinor({ hub });
  try { await E.hear("The farmer sold the corn at the market.", "t1"); await E.hear("Did the farmer sell the corn?", "t1");
    assert.ok(!E.gaps.some((g) => g.startsWith("what a doing usually has")), "both parts here have the stage");
    const all = P.entries(P.open("khora", { dir: E.dir, writer: "look", members: false })), obs = all.filter((e) => e.kind === "observation" && e.by === "khora" && e.body.doc); assert.equal(obs.length, 2);
    for (const o of obs) { const on = (kind, by) => all.filter((e) => e.kind === kind && e.by === by && e.of?.includes(o.id)), owed = on("panini.owed", "panini"), missed = on("panini.missed", "panini"), empty = on("janus.empty", "janus");
      assert.equal(owed.length, 1); assert.equal(missed.length, 1); assert.equal(empty.length, 1, "said once, however many sayings came after"); assert.ok(!empty[0].body.gap); assert.ok(empty[0].of.includes(owed[0].id) && empty[0].of.includes(missed[0].id)); }
    // the same day: where a saying asks (janus.owed, one for each reading). The talk is NOT set down whole (panini.given_owed, janus.nobody_given): its log growth rises with the talk's length, so no door asks for it (ask.mjs)
    for (const o of obs) assert.equal(all.filter((e) => e.kind === "janus.owed" && e.by === "janus" && e.body.observation === o.id).length, 1); assert.ok(all.find((e) => e.kind === "janus.owed" && e.body.observation === obs[1].id).body.places.length >= 1, "the question asks somewhere");
    const given = all.filter((e) => e.kind === "panini.given_owed" && e.by === "panini"), nobody = all.filter((e) => e.kind === "janus.nobody_given" && e.by === "janus"); assert.equal(given.length, 0); assert.equal(nobody.length, 0);
    assert.ok(!E.gaps.some((g) => g.includes("is not written")), "every stage is here");
    const sold = all.find((e) => e.kind === "janus.empty" && e.of.includes(obs[0].id)).body; assert.equal(sold.count.doings, 1); assert.ok(sold.count.filled >= 1 && sold.count.empty >= 1);
    for (const s of Object.values(sold.doings[0].slots)) { assert.ok(s.surprise >= 0); assert.ok(Math.abs(s.missed + s.empty - 1) < 2e-4); }
  } finally { E.close(); fs.rmSync(hub, { recursive: true, force: true }); }
});
