// by-place.test.mjs — the same reply on two logs is the same; one that points at another entry, or at an entry the log does not hold, is not.
import test from "node:test"; import assert from "node:assert/strict"; import { byPlace } from "./by-place.mjs";
const id = (c) => c.repeat(64), one = [{ id: id("a"), kind: "clause" }, { id: id("b"), kind: "clause" }, { id: id("c"), kind: "janus.void" }], two = [{ id: id("d"), kind: "clause" }, { id: id("e"), kind: "clause" }, { id: id("f"), kind: "janus.void" }], says = (x) => [{ said: [{ text: "x", own: { meant: { taken: x } }, n: 1, none: null }] }];
test("replies on two logs are compared by which entry they point at", () => {
  assert.deepEqual(byPlace(says(id("b")), one), byPlace(says(id("e")), two)); assert.notDeepEqual(byPlace(says(id("b")), one), byPlace(says(id("d")), two), "another clause");
  assert.notDeepEqual(byPlace(says(id("c")), one), byPlace(says(id("d")), two), "another kind"); assert.notDeepEqual(byPlace(says(id("9")), one), byPlace(says(id("8")), two), "an entry neither log holds");
});
