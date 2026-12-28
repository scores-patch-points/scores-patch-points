// clock.test.mjs — the time she gives is the time on the saying's entry, never the time of answering: the same saying heard at the same moment gets the same reply, word for
// word, whenever the test is run. Needs an instance that started whole; without one it is skipped, and says so.
import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import { ROOT } from "./place.mjs";
const started = fs.existsSync(path.join(ROOT, "run/instance.json"));
test("the time is the one recorded when the saying was heard", { skip: !started && "no instance has started whole here" }, async () => {
  const { openElinor, words } = await import("./ask.mjs"), at = (n) => path.join(ROOT, "run/test-hub", `clock-test-${n}`), now = () => new Date("2030-03-04T12:30:00Z"), held = [];
  for (const n of ["one", "two"]) { fs.rmSync(at(n), { recursive: true, force: true }); const E = await openElinor({ hub: at(n), now });
    const first = await E.hear("What year is it?", "asker"), again = await E.hear("What year is it?", "asker"), other = await E.hear("What day was the battle?", "asker");
    held.push([words(first), words(again), words(other)]); fs.rmSync(at(n), { recursive: true, force: true }); }
  assert.deepEqual(held[0], held[1]);
  assert.match(held[0][0], /^2030\./);
  assert.match(held[0][1], /^2030\./);
  assert.doesNotMatch(held[0][2], /2030/);
});

test("a saying in another language is read as that language, and no English is put round the time", { skip: !started && "no instance has started whole here" }, async () => {
  const { openElinor, words } = await import("./ask.mjs"), hub = path.join(ROOT, "run/test-hub", "clock-test-fra"), now = () => new Date("2030-03-04T12:30:00Z");
  fs.rmSync(hub, { recursive: true, force: true }); const E = await openElinor({ hub, now }), r = await E.hear("Quel jour sommes-nous ?", "asker"); fs.rmSync(hub, { recursive: true, force: true });
  assert.equal(r.language, "fra"); assert.equal(words(r), "lundi 4 mars 2030.");
});

test("a first saying too short to tell is read in the locale recorded on it: the device's, else this machine's", { skip: !started && "no instance has started whole here" }, async () => {
  const { openElinor, words } = await import("./ask.mjs"), at = (n) => path.join(ROOT, "run/test-hub", `clock-test-short-${n}`), used = new Map(), now = () => new Date("2030-03-04T12:30:00Z");
  const first = async (name, text, locale) => { used.set(name, (used.get(name) ?? 0) + 1); const n = `${name}-${used.get(name)}`; /* a log of its own each time */ fs.rmSync(at(n), { recursive: true, force: true }); const E = await openElinor({ hub: at(n), now }), r = await E.hear(text, "asker", null, locale); fs.rmSync(at(n), { recursive: true, force: true }); return { language: r.language, words: words(r) }; };
  for (const [n, text, locale, language] of [["huh", "Huh?", "en-US", "eng"], ["bread", "bread", "en-GB", "eng"], ["bonjour", "Bonjour", "fr-FR", "fra"]]) {
    const got = await first(n, text, locale); assert.equal(got.language, language, text); assert.doesNotMatch(got.words, /no_language/); assert.deepEqual(await first(n, text, locale), got, "the same again"); }
  for (const text of ["Huh?", "bread"]) assert.doesNotMatch((await first("host", text, null)).words, /no_language/); // this machine's locale
});
