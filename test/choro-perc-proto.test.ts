/**
 * PROTOTYPE (MECH.choroPerc, off by default): CHORINHO's percussion with a real pandeiro (latin-drums.ts choroPulse; D1168,
 * D1176: the bossa's surdo and the cuica withdrawn). Off, nothing changes; on, the pandeiro's pattern, its accents and its
 * early third and fourth sixteenths, on one recording or the other; never the player's notes.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHORO_MODES, CHORO_TODAY, choroPulse, latinBeat, latinPlan } from "../src/touch/latin-drums.ts";
import { beatOf, fugueById } from "../src/touch/fugue.ts";
import { MECH, MECH_DEFAULTS } from "../src/bench/mechanics.ts";
import { CHORO_PROTO_PIECES, LATIN_FILES, PD2_FILES } from "../src/touch/sampled.ts";
import { CHORO_ENSEMBLE, LATIN_LP, PD2_LEVELS } from "../src/touch/chip/band-kits.ts";

const planOf = (id: string) => {
  const f = fugueById(id);
  const { ticks, perBar } = beatOf(f);
  return { f, beat: ticks, plan: latinPlan(f, ticks, perBar) };
};
const beatsOf = (id: string, mode: keyof typeof CHORO_MODES) => {
  const { f, beat, plan } = planOf(id);
  const out = [];
  for (let t = 0; t < f.length; t += beat) out.push(...latinBeat("chorinho", plan, t, beat, 0, 0.7, CHORO_MODES[mode]).map((h) => ({ ...h, tick: t })));
  return { f, beat, plan, hits: out };
};

test("the switch is off by default, and off is today's percussion stroke for stroke", () => {
  assert.equal(MECH_DEFAULTS.choroPerc, "off");
  assert.equal(MECH.choroPerc, "off");
  const { f, beat, plan } = planOf("wtc2f01");
  for (let t = 0; t < f.length; t += beat) assert.deepEqual(latinBeat("chorinho", plan, t, beat, 0, 0.7, CHORO_TODAY), latinBeat("chorinho", plan, t, beat, 0, 0.7));
});

test("on: the real pandeiro's strokes replace D522's stand-ins, fills and landings too", () => {
  const { hits } = beatsOf("wtc2f01", "pandeiro");
  assert.ok(hits.some((h) => h.piece === "pdBass") && hits.some((h) => h.piece === "pdTip") && hits.some((h) => h.piece === "pdHeel") && hits.some((h) => h.piece === "pdSlap"));
  assert.ok(!hits.some((h) => h.piece.startsWith("pand")));
  // D522's surdo stays (the bossa's bass drum and the cuica withdrawn, D1176)
  assert.ok(hits.some((h) => h.piece === "surdo"));
  assert.deepEqual(Object.keys(CHORO_MODES).sort(), ["off", "pandeiro", "pandeiro2"]);
});

test("the pattern: the thumb's bass muted on 1, ringing on 2; the third and fourth sixteenths a little early", () => {
  const opts = CHORO_MODES.pandeiro;
  const one = (k: number) => choroPulse(k, 0, 0, true);
  assert.equal(one(0)[0]!.piece, "pdBass");
  assert.ok(one(0)[0]!.damp);
  assert.equal(one(4)[0]!.piece, "pdBass");
  assert.equal(one(4)[0]!.damp, undefined);
  assert.equal(one(2)[0]!.piece, "pdHeel");
  assert.equal(one(3)[0]!.piece, "pdTip");
  // the accents (0, 3, 6 of the tresillo; the open bass) over the ghosts (1, 5)
  assert.ok(one(3)[0]!.vel > one(1)[0]!.vel * 1.4);
  // early: each beat's third and fourth sixteenths (their `at` in pulses from their place on the grid; jitter ±0.03)
  for (let bar = 0; bar < 20; bar++) {
    const third = choroPulse(2, bar, 0, true)[0]!;
    const fourth = choroPulse(3, bar, 0, true)[0]!;
    assert.ok(third.at <= -0.07 + 0.03 + 1e-9 && third.at >= -0.07 - 0.03 - 1e-9, String(third.at));
    assert.ok(fourth.at <= -0.12 + 0.03 + 1e-9 && fourth.at >= -0.12 - 0.03 - 1e-9, String(fourth.at));
  }
  // and in the game's beat: the fourth sixteenth of II/1's first beat lands before its grid place (0.75 of the beat)
  const { beat, plan } = planOf("wtc2f01");
  const tip = latinBeat("chorinho", plan, 2 * beat, beat, 0, 0.7, opts).filter((h) => h.piece === "pdTip").map((h) => h.at);
  assert.ok(tip.some((a) => a < 0.75 && a > 0.7), JSON.stringify(tip));
});

test("the files: each piece's recordings on both pandeiros; the jingles not cut (D1176: a top at 10 kHz or over)", () => {
  for (const p of CHORO_PROTO_PIECES) {
    assert.ok(LATIN_FILES[p].flat().length >= 2, p);
    assert.ok((PD2_FILES[p]?.flat().length ?? 0) >= 2, p);
    assert.ok(PD2_LEVELS[p], p);
    assert.ok((LATIN_LP[p] ?? 20000) >= 10000, p);
  }
  // no file shared between the two recordings
  const a = new Set(CHORO_PROTO_PIECES.flatMap((p) => LATIN_FILES[p].flat()));
  assert.ok(CHORO_PROTO_PIECES.flatMap((p) => PD2_FILES[p]!.flat()).every((m) => !a.has(m)));
});

test("D1180: the \"pandeiro\" choice plays the regional's light percussion from the first bars; PANDEIRO 2 as before", () => {
  assert.equal(CHORO_MODES.pandeiro.ensemble, true);
  assert.ok(!CHORO_MODES.pandeiro2.ensemble && !CHORO_TODAY.ensemble);
  for (const id of ["wtc2p01", "wtc2f01"]) {
    const { plan, hits } = beatsOf(id, "pandeiro");
    // the tamborim, the agogô and the ganzá in the groove of the first 16 bars (before: the prelude never had the first
    // two, the fugue's exposition only in its fills and landings)
    const early = hits.filter((h) => h.tick < plan.bar1 + 16 * 8 * plan.pulse && !h.role);
    for (const p of ["tamborim", "agogo", "ganza"]) assert.ok(early.some((h) => h.piece.startsWith(p)), `${id}: ${p} in the groove from the start`);
    assert.ok(Math.max(...early.filter((h) => h.piece === "tamborim").map((h) => h.vel)) < 0.5, `${id}: the tamborim light`);
  }
  // PANDEIRO 2 keeps D604's arc: no tamborim groove in the fugue's exposition
  const { plan, hits } = beatsOf("wtc2f01", "pandeiro2");
  assert.ok(!hits.some((h) => h.piece === "tamborim" && !h.role && h.tick < plan.bar1 + 8 * 8 * plan.pulse));
});

test("D1180: the balance (\"pandeiro\" only): the pandeiro and the surdo under the band, the ganzá past the master's soften", () => {
  assert.ok((CHORO_ENSEMBLE.db.pdTip ?? 0) <= -3 && (CHORO_ENSEMBLE.db.pdBass ?? 0) <= -3 && (CHORO_ENSEMBLE.db.surdo ?? 0) <= -3);
  assert.ok((CHORO_ENSEMBLE.lp.ganza ?? 0) >= 8000);
  assert.equal(LATIN_LP.ganza, undefined, "off: the ganzá as it was");
});
