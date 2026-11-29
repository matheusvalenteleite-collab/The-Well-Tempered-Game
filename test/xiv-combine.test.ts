/**
 * XIV C1: the combination test (tools/xiv/combine.ts). Calibration first (COMBINE-DESIGN §4): the judge passes the
 * fragment's own combinations, as Bach wrote them and as the search's forms place them; a planted parallel fifth is
 * caught; the search finds Bach's triple at his own alignment in its best tier.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { BACH_TRIPLE, calibrate, judgePair, judgeSet, placeNotes, search, tierOf } from "../tools/xiv/combine.ts";

test("the fragment's combinations pass the judge, as written and as the search's forms place them", () => {
  for (const r of calibrate()) {
    assert.equal(r.subjectsOnly.errors, 0, r.name);
    assert.equal(r.subjectsOnly.licences, 0, r.name);
    assert.equal(r.canonical.judged.errors, 0, r.name);
  }
});

test("a planted parallel fifth is caught, and spoils Bach's triple", () => {
  const up = [{ pitch: "G4", at: 0, dur: 2 }, { pitch: "A4", at: 2, dur: 2 }];
  const down = [{ pitch: "C4", at: 0, dur: 2 }, { pitch: "D4", at: 2, dur: 2 }];
  assert.ok(judgePair(up, down).some((f) => f.rule === "parallel"));
  const triple = calibrate().find((r) => r.name.includes("triple"))!.canonical;
  assert.equal(triple.judged.errors + triple.judged.licences, 0);
  // A fourth line added: S2 itself a fifth lower, so it moves in parallel fifths with S2 throughout.
  const lines = triple.placements.map(placeNotes);
  const s2 = lines[triple.placements.findIndex((p) => p.form.subject === 2)];
  const fifths = s2.map((n) => ({ ...n, pitch: n.pitch.replace(/(-?\d+)$/, (o) => String(Number(o) - 1)) })).map((n) => ({ ...n, pitch: shiftFifthDown(n.pitch) }));
  const j = judgeSet([...lines, fifths]);
  assert.ok(j.faults.some((f) => f.rule === "parallel" && f.kind !== "forgiven"));
});

/** A pitch a fourth higher, spelled (after the octave drop above: a fifth below the original). */
function shiftFifthDown(p: string): string {
  const L = "CDEFGAB";
  const m = /^([A-G])(#|b)?(-?\d+)$/.exec(p)!;
  const i = L.indexOf(m[1]) + 3;
  const nat = [0, 2, 4, 5, 7, 9, 11];
  const want = (Number(m[3]) + 1) * 12 + nat[L.indexOf(m[1])] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + 5;
  const oct = Number(m[3]) + Math.floor(i / 7), l = i % 7;
  const a = want - ((oct + 1) * 12 + nat[l]);
  return `${L[l]}${a > 0 ? "#".repeat(a) : "b".repeat(-a)}${oct}`;
}

test("the search finds Bach's triple, at his alignment and in his voice order, in the best tier", () => {
  const rs = search([1, 2, 3], { ...BACH_TRIPLE, maxPairErrors: 99, maxErrors: 99 });
  const bach = rs.filter((r) => r.order === "S2-S3-S1" && r.placements.some((p) => p.form === "S1 on D" && p.k === 0));
  assert.ok(bach.length > 0);
  assert.ok(bach.every((r) => tierOf(r) === "clean, no 6/4"));
});
