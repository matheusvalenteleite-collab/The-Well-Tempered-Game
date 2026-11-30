/** D1129: metre changes inside a piece (the St Anne fugue: 4/2, 6/4, 12/8): the beat and the count-in follow the metre in force. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { beatOf, countInStart, meterAt, type TouchFugue } from "../src/touch/fugue.ts";
import { tickOfBar } from "../src/touch/tempo-map.ts";

const tpq = 480;
// Three bars of 4/2 (8 quarters), two of 6/4, two of 12/8 (6 quarters each).
const lens = [8, 8, 8, 6, 6, 6, 6].map((q) => q * tpq);
const bars = lens.map((_, i) => ({ n: i + 1, on: lens.slice(0, i).reduce((a, b) => a + b, 0) }));
const f = { meter: "4/2", meters: [{ on: 0, meter: "4/2" }, { on: bars[3].on, meter: "6/4" }, { on: bars[5].on, meter: "12/8" }], tpq, bars, barTicks: 8 * tpq, length: lens.reduce((a, b) => a + b, 0) } as unknown as TouchFugue;

test("D1129: the metre in force at a tick; the piece's own without a tick or without changes", () => {
  assert.equal(meterAt(f), "4/2");
  assert.equal(meterAt(f, bars[3].on - 1), "4/2");
  assert.equal(meterAt(f, bars[3].on), "6/4");
  assert.equal(meterAt(f, bars[6].on), "12/8");
  assert.equal(meterAt({ meter: "3/4" }, 99999), "3/4");
});

test("D1129: the beat of each section: a half in 4/2, a dotted half in 6/4, a dotted quarter in 12/8", () => {
  assert.deepEqual(beatOf(f, 0), { ticks: 2 * tpq, perBar: 4 });
  assert.deepEqual(beatOf(f, bars[4].on), { ticks: 3 * tpq, perBar: 2 });
  assert.deepEqual(beatOf(f, bars[5].on), { ticks: 1.5 * tpq, perBar: 4 });
  assert.deepEqual(beatOf(f), { ticks: 2 * tpq, perBar: 4 });
});

test("D1129: a bar's beat counted in its own metre; the count-in into a later section on its own beat", () => {
  assert.equal(tickOfBar(f, 6, 2), bars[5].on + 1.5 * tpq);
  assert.equal(tickOfBar(f, 4, 2), bars[3].on + 3 * tpq);
  const start = countInStart(f, bars[5].on);
  assert.equal((bars[5].on - start) % (1.5 * tpq), 0);
  assert.ok(start < bars[5].on);
  // from the start: as before
  assert.equal(countInStart(f, 0), -4 * 2 * tpq);
});
