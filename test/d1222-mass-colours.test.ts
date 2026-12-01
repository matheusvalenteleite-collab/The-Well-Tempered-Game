/**
 * D1222: the Mass's line colours separated. Six to eight lines no longer share one ivory; every two lines that sit together
 * (within two staff steps, 3 % of the time or more) are at least ΔE00 14 apart in every movement (they were 0-5 in 19 of 27).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { audit, inksOf } from "../tools/touch/mass-colours/audit.ts";
import { inkOf, showFamilies } from "../src/touch/voice-inks.ts";

const d = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8"));
const mass = (Array.isArray(d) ? d : Object.values(d)).filter((p: { id: string }) => p.id.startsWith("bwv232"));

test("D1222: six to eight lines, every line its own colour, the lowest ivory", () => {
  showFamilies(undefined);
  for (const n of [6, 7, 8]) {
    const inks = Array.from({ length: n }, (_, v) => inkOf(v, n));
    assert.equal(new Set(inks).size, n, `${n} lines, ${n} colours`);
    assert.equal(inks[n - 1], "#ecead9");
  }
  assert.deepEqual([0, 1, 2, 3].map((v) => inkOf(v, 4)), ["#5cb2ff", "#ff8c4a", "#c78bff", "#5fe08a"], "four voices unchanged");
});

test("D1222: in every movement of the Mass, lines that sit together are at least ΔE00 14 apart", () => {
  for (const r of audit(mass)) assert.ok(r.minDe >= 14, `${r.title}: ${r.minDe.toFixed(1)}`);
  for (const p of mass) assert.equal(inksOf(p).length, p.voices.length);
});
