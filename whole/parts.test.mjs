// parts.test.mjs — a saying by the log alone. On a log of its own (never hers): every saying is on the log once, with exactly one reply of Penelope's, and what `hear`
// gives back is that entry; no part's process was handed anything that names another part; a part that has stopped is named, and the saying is not answered another way.
// Needs an instance that started whole with every part's saying step (run/instance.json says door: log); without one it is skipped, and says so.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { ROOT } from "./place.mjs";
const pass = path.join(ROOT, "run/instance.json"), byLog = fs.existsSync(pass) && JSON.parse(fs.readFileSync(pass, "utf8")).door === "log", skip = !byLog && "no instance here has started whole with every part's saying step";
const at = (n) => path.join(ROOT, "run/test-hub", `parts-test-${n}`), entries = async (hub) => { const P = await import(JSON.parse(fs.readFileSync(path.join(ROOT, "run/env.json"), "utf8")).PHAROS_LIB); return P.entries(P.open("khora", { dir: path.join(hub, "talk"), writer: "look", members: false })); };
// what no part may be handed: another part's checkout, another part's module, or a kit of another part's code
const NEVER = { khora: ["PANINI_HOME", "KHORA_JANUS_HOME", "JANUS_ALIASES", "PENELOPE_KIT", "WIKTIONARY_READER", "HL_DOOR"], janus: ["PANINI_HOME", "KHORA_JANUS_HOME", "PENELOPE_KIT", "FOLD_SUPPORT_AUX", "FOLD_MOOD_MARKING", "FOLD_HELPER_MOOD", "HL_DOOR"], penelope: ["PENELOPE_KIT", "PANINI_HOME", "KHORA_JANUS_HOME", "JANUS_ALIASES", "WIKTIONARY_READER", "HL_DOOR"], reader: ["KHORA_JANUS_HOME", "JANUS_ALIASES", "PENELOPE_KIT", "PENELOPE_ORGANS"] };

test("every saying is on the log once with one reply of Penelope's; hear gives that entry back; no part is handed another part", { skip }, async () => {
  const { openElinor } = await import("./ask.mjs"), hub = at("one"); fs.rmSync(hub, { recursive: true, force: true }); const E = await openElinor({ hub, can: "what this door can do" });
  const said = []; for (const t of ["The river is cold.", "Who are you?", "All men are mortal. Socrates is a man. Is Socrates mortal?"]) said.push(await E.hear(t, "asker"));
  const all = await entries(hub), sayings = all.filter((e) => e.kind === "instance.saying"); assert.equal(sayings.length, 3);
  sayings.forEach((s, i) => { const replies = all.filter((e) => e.kind === "penelope.said" && e.body.saying === s.id); assert.equal(replies.length, 1, "one reply for each saying"); assert.deepEqual(JSON.parse(JSON.stringify(said[i])), { said: replies[0].body.said, read: replies[0].body.read, gaps: replies[0].body.gaps }); assert.equal(replies[0].by, "penelope"); });
  assert.ok(all.filter((e) => e.kind === "penelope.to_say").length > 0 && all.filter((e) => e.kind === "penelope.to_say").every((a) => all.some((e) => e.kind === "panini.words" && e.body.ask === a.id && e.by === "panini")), "her sentences were asked of the reader on the log, and answered there");
  const handed = JSON.parse(fs.readFileSync(path.join(ROOT, "run/parts-env.json"), "utf8")); for (const [part, names] of Object.entries(NEVER)) assert.deepEqual(names.filter((n) => handed[part].includes(n)), [], `${part} is handed nothing that names another part`);
  assert.deepEqual(handed.khora.filter((n) => !["HOME", "PATH", "TMPDIR", "TRACE_OUT", "TRACE_BASE", "STEP_JITTER_MS", "STEP_JITTER_SEED"].includes(n)), ["PHAROS_LIB"], "khôra is handed the log library and nothing else");
  E.close(); fs.rmSync(hub, { recursive: true, force: true });
});

test("a part that has stopped is named, and the saying is not answered another way; opened again, the talk goes on", { skip }, async () => {
  const { openElinor } = await import("./ask.mjs"), hub = at("stopped"); fs.rmSync(hub, { recursive: true, force: true }); let E = await openElinor({ hub });
  await E.hear("The river is cold.", "asker"); process.kill(E.parts().khora); await new Promise((r) => setTimeout(r, 300));
  await assert.rejects(E.hear("The shop opens at nine.", "asker"), /khora has stopped/); await assert.rejects(E.hear("Water does not burn.", "asker"), /khora has stopped/);
  const before = (await entries(hub)).filter((e) => e.kind === "penelope.said").length; assert.equal(before, 1, "no reply was made for a saying a part could not fold");
  E.close(); E = await openElinor({ hub }); const r = await E.hear("Is the river cold?", "asker"); assert.equal(r.said.length, 1); assert.equal(r.said[0].act, "question");
  E.close(); fs.rmSync(hub, { recursive: true, force: true });
});
