// earlier.test.mjs — a talk she has had before, by the log alone. On logs of their own (never hers), the same four talks three ways:
//   on, the talks one person's    the telling said again brings the first talk's own words back, once; a question the fourth talk leaves open is answered from the talk it is taken for, and shows that telling
//   on, nobody named              nothing is compared: no words come back, and the question stays unanswered
//   off                           the stage is never asked for: nothing of it is on the log, and the replies are those of nobody named, word for word
// Needs an instance that started whole with every part's saying step (run/instance.json says door: log); without one it is skipped, and says so.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { ROOT } from "./place.mjs"; import { byPlace } from "./by-place.mjs";
const at = path.join(ROOT, "run/instance.json"), skip = !(fs.existsSync(at) && JSON.parse(fs.readFileSync(at, "utf8")).door === "log") && "no instance has started whole here with the door by the log";
const TALKS = [["t1", "The farmer sold the corn at the market."], ["t2", "The baker has a red cart. The baker lives in Porto."], ["t3", "The farmer sold the corn at the market. The farmer owns three goats."], ["t4", "Did the farmer sell the corn?"]];
test("an earlier talk of the same person is known, shown by its own words, and answered from; nobody named, or the setting off, and nothing is", { skip }, async () => {
  const { openElinor } = await import("./ask.mjs"), env = JSON.parse(fs.readFileSync(path.join(ROOT, "run/env.json"), "utf8")), P = await import(env.PHAROS_LIB), hubAt = (n) => path.join(ROOT, "run/test-hub", `earlier-test-${n}`);
  const hold = async (n, earlierTalk, whose) => { fs.rmSync(hubAt(n), { recursive: true, force: true }); const E = await openElinor({ hub: hubAt(n), earlierTalk }), out = []; for (const [who, text] of TALKS) out.push(await E.hear(text, who, whose));
    const all = P.entries(P.open("khora", { dir: E.dir, writer: "look", members: false })), kinds = new Set(all.map((e) => e.kind)); E.close(); fs.rmSync(hubAt(n), { recursive: true, force: true }); return { out: byPlace(out, all), kinds }; }; // what a reply points at, by its place on the log (by-place.mjs)
  const known = await hold("known", true, "the one who talks"), nobody = await hold("nobody", true, null), off = await hold("off", false, "the one who talks");
  assert.deepEqual(known.out.map((r) => r.recall?.text ?? null), [null, null, "The farmer sold the corn at the market.", "The farmer sold the corn at the market."]);
  assert.equal(known.out[2].recall.source, "asker:t1"); assert.equal(known.out[2].recall.whose, "the one who talks"); assert.ok(known.out[3].said.some((s) => s.answer?.follows === true), "the fourth talk's question is answered from the talk it is taken for");
  assert.ok(known.kinds.has("penelope.same_talk")); assert.deepEqual(known.out.slice(0, 2).map((r) => r.said), nobody.out.slice(0, 2).map((r) => r.said), "where there is no earlier talk the replies are the same");
  assert.ok(nobody.out.every((r) => !r.recall)); assert.ok(!nobody.out[3].said.some((s) => s.answer), "nobody named: the question has nothing to rest on");
  assert.ok(!off.kinds.has("penelope.same_talk") && !off.kinds.has("hearing"), "off: nothing of it is on the log"); assert.deepEqual(off.out, nobody.out, "off: the replies of nobody named, word for word");
});
