// ask.test.mjs — a restart changes no reply: what a saying comes after, and what she last answered an asker, are read from the log, not kept in memory.
// The same talk is held twice on logs of its own (never on hers): once through one open door, once with the door opened afresh before every saying. The replies must be the same, word for word.
// Needs an instance that started whole; without one it is skipped, and says so.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { ROOT } from "./place.mjs";
const started = fs.existsSync(path.join(ROOT, "run/instance.json")), TALK = ["All men are mortal. Socrates is a man. Is Socrates mortal?", "Why", "Good morning.", "Huh?"];
test("a talk gets the same replies whether or not the door was opened afresh between its sayings", { skip: !started && "no instance has started whole here" }, async () => {
  const { openElinor, words } = await import("./ask.mjs"), at = (n) => path.join(ROOT, "run/test-hub", `ask-test-${n}`), held = {};
  for (const n of ["one", "afresh"]) { fs.rmSync(at(n), { recursive: true, force: true }); let E = await openElinor({ hub: at(n) }); held[n] = [];
    for (const t of TALK) { if (n === "afresh") E = await openElinor({ hub: at(n) }); const r = await E.hear(t, "asker"); held[n].push({ words: words(r), said: r.said }); } }
  for (const n of ["one", "afresh"]) fs.rmSync(at(n), { recursive: true, force: true });
  assert.deepEqual(held.afresh, held.one);
  // and the talk is one where both things matter: "Why" is given her last answer again, and "Huh?" is taken as about the saying before it
  assert.equal(held.afresh[1].said.find((s) => s.again)?.again.text, "Is Socrates mortal?");
  assert.equal(held.afresh[3].said.find((s) => s.intent?.about)?.intent.about, "Good morning.");
});
