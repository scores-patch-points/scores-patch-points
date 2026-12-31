// by-place.mjs — TWO TALKS HELD ON TWO LOGS, MADE COMPARABLE. A reply names the entries it means (`meant`), and an entry's id is the hash of all of it, the time it was written included, so the same reply on another
// log has another id. What must be the same is WHICH entry is pointed at: each id is put as its place among the log's entries told in order, its kind and what it says it is of. A reply that points at another entry differs still.
const ID = /^[0-9a-f]{64}$/; // regex-ok: an entry's id
/** byPlace(value, entries) → the value with every id of the log written as `<kind> <how many of that kind came before it>`. An id the log does not hold is left as it is, and so never matches */
export function byPlace(value, entries) {
  const seen = new Map(), at = new Map(); for (const e of entries) { const n = seen.get(e.kind) ?? 0; seen.set(e.kind, n + 1); at.set(e.id, `${e.kind} ${n}`); }
  const put = (x) => typeof x === "string" ? (ID.test(x) ? at.get(x) ?? x : x) : Array.isArray(x) ? x.map(put) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, put(v)])) : x;
  return put(value);
}
