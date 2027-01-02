/**
 * D2028 (owner, 6 Dec: "just make their default time as fast as canonical recordings"): the dances' defaults are the recording
 * tempi and the playability cap (5.5 notes a second, 75% floor) no longer lowers them; the nine already at recording pace are unchanged.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const J = JSON.parse(readFileSync(new URL("../data/tempi/more-bach.json", import.meta.url), "utf8")) as Record<string, { normal: number; median: number; busiest: number }>;
const src = readFileSync(new URL("../tools/tempi/more-bach.ts", import.meta.url), "utf8");
const PINS: Record<string, number> = {
  "bwv816-2": 100, // courante (3/4; D2140, from recordings)
  "bwv825-3": 121, "bwv830-3": 72 /* D2161 */, "bwv829-3": 107, // correntes (3/4, busy 3/8, 3/8; the last two D2158 and D2161, from recordings)
  "bwv816-4": 158, "bwv1006-3": 132, // gavottes (the first D2140, from recordings; the last a busy one)
  "bwv816-5": 169, "bwv1010-5": 132, // bourrées (the first D2140, from recordings)
  "bwv831-5": 100, // passepieds (D2122: 810-5 is 94 now, from recordings)
};
test("dance defaults are the recording tempi, not lowered by the cap", () => {
  for (const [id, t] of Object.entries(PINS)) {
    assert.equal(J[id].normal, t, id);
    assert.equal(J[id].median, t, id);
  }
  assert.ok(J["bwv830-3"].busiest > 5.5 /* the old cap; D2161: no dance passes 10 any more, 830-3 came down from 96 to 72 */, "a busy one may pass the old cap of 5.5 notes a second at the default");
});
test("the nine already at recording pace are unchanged, and the cap code exempts the dances", () => {
  for (const [id, t] of Object.entries({ "bwv1009-3": 120, "bwv831-2": 108, "bwv1002-3": 120, "bwv1011-5": 120, "bwv831-3": 120, "bwv831-4": 120, "bwv831-8": 144, "bwv831-9": 144 })) assert.equal(J[id].normal, t, id);
  assert.match(src, /NEVER_SLOWED\.has\(f\.id\) \|\| f\.id in DANCE_DEFAULT \? ref/);
});
