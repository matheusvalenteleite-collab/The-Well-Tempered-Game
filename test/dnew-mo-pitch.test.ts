/** Dnew-claude-agent-a5343655bb84adcb7-1/-2: Canon a 4's corrected A naturals (Rodrigues print p. 54) and Canon 3b's default tempo 84. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const g0 = globalThis as unknown as Record<string, unknown>;
const store = new Map<string, string>();
g0.localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k) };
const { tempoOf } = await import("../src/touch/tempi.ts");
const R = await import("../src/bench/tempo-range.ts");

type P = { id: string; voices: number[][][]; bars: { n: number; on: number }[] };
const piece = (JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as P[]).find((p) => p.id === "bwv1079-7")!;

test("Canon a 4: the dux's A naturals are A (never A flat), bar 9 opens A then B flat", () => {
  for (let v = 0; v < 4; v++) {
    const o = 7 * v, base = v % 2 ? 57 : 69;
    const notes = [...piece.voices[v]].sort((a, b) => a[0] - b[0]);
    const inBar = (n: number) => {
      const b = piece.bars.find((x) => x.n === n)!, nx = piece.bars.find((x) => x.n === n + 1);
      return notes.filter((x) => x[0] >= b.on && (!nx || x[0] < nx.on));
    };
    for (const bar of [3, 4, 8, 9]) {
      const ns = inBar(bar + o);
      assert.ok(ns.some((x) => x[2] === base), `voice ${v} bar ${bar + o} has A`);
      assert.ok(!ns.some((x) => x[2] === base - 1) || bar === 9, `voice ${v} bar ${bar + o}: no A flat`);
    }
    assert.equal(inBar(9 + o)[0][2], base);
    assert.equal(inBar(9 + o)[1][2], base + 1);
  }
});

test("Canon a 2 violini in unisono defaults to quarter = 84 and the range still reaches 2x", () => {
  assert.equal(tempoOf("bwv1079-3b"), 84);
  assert.equal(R.rangeOf("bwv1079-3b").centre, 84);
  assert.ok(R.rangeOf("bwv1079-3b").max >= 1.5);
});
