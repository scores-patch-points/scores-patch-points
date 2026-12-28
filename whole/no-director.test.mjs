// no-director.test.mjs — nothing tells a part when to run, so the order between parts is whatever it is: with a seeded pause before every run of every part, the same talk gets
// the same replies word for word; a saying nobody waits for any longer is not finished later; and a part that stops is named, on the log too.
// On logs of their own (never hers). Needs an instance that started whole; without one it is skipped, and says so.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { pathToFileURL } from "node:url"; import { ROOT } from "./place.mjs";
const started = fs.existsSync(path.join(ROOT, "run/instance.json")), skip = !started && "no instance has started whole here", at = (n) => path.join(ROOT, "run/test-hub", `no-director-test-${n}`), now = () => new Date("2030-03-04T12:30:00Z");
const TALK = ["All men are mortal. Socrates is a man. Is Socrates mortal?", "Why", "What is 7 times 8?", "Who are you?", "Huh?"];
const entries = async (hub, file) => { const P = await import(JSON.parse(fs.readFileSync(path.join(ROOT, "run/env.json"), "utf8")).PHAROS_LIB); return P.fileEntries(path.join(hub, "talk", file)).entries; };

test("the same replies, whatever order the parts happen to run in", { skip }, async () => {
  const { openElinor, words } = await import("./ask.mjs"), held = [];
  for (const [n, seed] of [["plain", null], ["a", "11"], ["b", "29"]]) { if (seed) Object.assign(process.env, { STEP_JITTER_MS: "150", STEP_JITTER_SEED: seed }); fs.rmSync(at(n), { recursive: true, force: true }); const E = await openElinor({ hub: at(n), now }), out = [];
    for (const t of TALK) out.push(words(await E.hear(t, "asker"))); E.close(); delete process.env.STEP_JITTER_MS; held.push(out); }
  assert.deepEqual(held[1], held[0]); assert.deepEqual(held[2], held[0]);
});

test("a saying whose asker ended before it did is not finished by whoever comes next", { skip }, async () => {
  const hub = at("gone"); fs.rmSync(hub, { recursive: true, force: true });
  // another process asks, from a script of its own, and is killed as soon as its saying is on the log
  const script = `${hub}-ask.mjs`, lib = JSON.parse(fs.readFileSync(path.join(ROOT, "run/env.json"), "utf8")).PHAROS_LIB, door = new URL("./ask.mjs", import.meta.url).href; fs.mkdirSync(path.dirname(script), { recursive: true });
  fs.writeFileSync(script, `const P = await import(${JSON.stringify(lib)}), { openElinor } = await import(${JSON.stringify(door)}), E = await openElinor({ hub: ${JSON.stringify(hub)} });
E.hear("The river is cold.", "asker").catch(() => {}); for (;;) { if (P.fileEntries(${JSON.stringify(path.join(hub, "talk/elinor.phb"))}).entries.some((e) => e.kind === "instance.saying")) process.kill(process.pid, "SIGKILL"); await new Promise((r) => setTimeout(r, 1)); }
`);
  assert.equal(spawnSync(process.execPath, [script], { cwd: ROOT, timeout: 600000, killSignal: "SIGTERM" }).signal, "SIGKILL"); fs.rmSync(script);
  const { openElinor } = await import("./ask.mjs"), E = await openElinor({ hub }); await E.hear("Water does not burn.", "asker"); E.close();
  const sayings = (await entries(hub, "elinor.phb")).filter((e) => e.kind === "instance.saying"), said = (await entries(hub, "penelope.phb")).filter((e) => e.kind === "penelope.said");
  assert.equal(sayings.length, 2); assert.deepEqual(said.map((e) => e.body.saying), [sayings[1].id]);
});

test("a part that has stopped is named, on the log too", { skip }, async () => {
  const { openElinor } = await import("./ask.mjs"), hub = at("dead"); fs.rmSync(hub, { recursive: true, force: true }); const E = await openElinor({ hub, now }); process.kill(E.parts().penelope, "SIGKILL"); await new Promise((r) => setTimeout(r, 200));
  await assert.rejects(E.hear("Good morning.", "asker"), /penelope has stopped/); assert.deepEqual((await entries(hub, "elinor.phb")).filter((e) => e.kind === "step.silent").map((e) => e.body.part), ["penelope"]); E.close();
});
