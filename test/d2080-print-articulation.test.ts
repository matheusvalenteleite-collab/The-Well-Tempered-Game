/**
 * D2080 (7 Dec): the PRINT READING TRIAL (src/touch/print-trial.ts, data/touch/print-trial.json). On for the
 * three movements the owner heard and approved, off for bwv1056-2, which was not on his listening page. Forced on (the listening page's renders), a reading is lengths only (no level
 * field), and every mark and slur lands on a written note of its voice (no note is added).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const DATA = JSON.parse(readFileSync(new URL("../data/touch/print-trial.json", import.meta.url), "utf8")) as { pieces: Record<string, { enabled: boolean; marks: { v: number; on: number; art: string }[]; slurs: { v: number; from: number; to: number; kind: string }[] }> };
const CONC = JSON.parse(readFileSync(new URL("../data/touch/concertos.json", import.meta.url), "utf8")) as { id: string; voices: number[][][] }[];

test("on for the three movements he heard; bwv1056-2 waits for his ear", async () => {
  const { printTrialReading, printTrialIds } = await import("../src/touch/print-trial.ts");
  const { wholeReadingOf } = await import("../src/touch/readings.ts");
  assert.deepEqual(printTrialIds().sort(), ["bwv1052-1", "bwv1056-1", "bwv1056-2", "bwv1056-3"]);
  for (const id of printTrialIds()) {
    const on = id !== "bwv1056-2";
    assert.equal(DATA.pieces[id].enabled, on, id);
    assert.equal(printTrialReading(id) !== null, on, id);
    assert.equal(wholeReadingOf(id, "harpsichordSampled")?.id === "print-trial", on, id);
  }
  assert.equal(printTrialReading("wtc1f01", true), null);
});

test("forced on: lengths only, marks only dots (staccato), every mark and slur on a written note", async () => {
  const { printTrialReading } = await import("../src/touch/print-trial.ts");
  for (const [id, p] of Object.entries(DATA.pieces)) {
    const r = printTrialReading(id, true)!;
    assert.equal(r.whole?.lengthsOnly, true, id);
    assert.deepEqual([r.whole!.dyn, r.whole!.hairpins, r.whole!.text, r.whole!.rules, r.whole!.breaths, r.whole!.ornaments, r.whole!.tempo], [[], [], [], [], [], [], []], id);
    const vs = CONC.find((c) => c.id === id)!.voices;
    for (const m of p.marks) {
      assert.ok(m.art === "staccato" || m.art === "wedge", id);
      assert.ok(vs[m.v].some((n) => n[0] === m.on), `${id}: mark on a written note ${m.v}@${m.on}`);
    }
    for (const s of p.slurs) {
      assert.equal(s.kind, "slur", id);
      assert.ok(vs[s.v].some((n) => n[0] === s.from) && vs[s.v].some((n) => n[0] === s.to), `${id}: slur ends on written notes ${s.v}@${s.from}-${s.to}`);
    }
  }
});
