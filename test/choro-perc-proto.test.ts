/**
 * PROTOTYPE (MECH.choroPerc, off by default): CHORINHO's percussion with a real pandeiro, BOSSA NOVA's bass-drum figure as
 * the surdo, and the cuica at the subjects' heads (latin-drums.ts choroPulse). Off, nothing changes; on, the pandeiro's
 * pattern, its accents and its early third and fourth sixteenths, the cuica only over an entry's head (tuned to its key's
 * fifth), the surdo on 1, the "a" of 1, 2 and the "a" of 2; never the player's notes.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHORO_MODES, CHORO_TODAY, BOSSA_SURDO, choroPulse, keyPc, latinBeat, latinPlan } from "../src/touch/latin-drums.ts";
import { beatOf, fugueById } from "../src/touch/fugue.ts";
import { MECH, MECH_DEFAULTS } from "../src/bench/mechanics.ts";
import { CHORO_PROTO_PIECES, CUICA_HZ, LATIN_FILES } from "../src/touch/sampled.ts";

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
  assert.ok(!hits.some((h) => h.piece.startsWith("cuica") || h.piece === "bossaKick"));
});

test("the pattern: the thumb's bass muted on 1, ringing on 2; the third and fourth sixteenths a little early", () => {
  const opts = CHORO_MODES.pandeiro;
  const one = (k: number) => choroPulse(k, 0, 0, true, opts, null, [], [], k);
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
    const third = choroPulse(2, bar, 0, true, opts, null, [], [], 2)[0]!;
    const fourth = choroPulse(3, bar, 0, true, opts, null, [], [], 3)[0]!;
    assert.ok(third.at <= -0.07 + 0.03 + 1e-9 && third.at >= -0.07 - 0.03 - 1e-9, String(third.at));
    assert.ok(fourth.at <= -0.12 + 0.03 + 1e-9 && fourth.at >= -0.12 - 0.03 - 1e-9, String(fourth.at));
  }
  // and in the game's beat: the fourth sixteenth of II/1's first beat lands before its grid place (0.75 of the beat)
  const { beat, plan } = planOf("wtc2f01");
  const tip = latinBeat("chorinho", plan, 2 * beat, beat, 0, 0.7, opts).filter((h) => h.piece === "pdTip").map((h) => h.at);
  assert.ok(tip.some((a) => a < 0.75 && a > 0.7), JSON.stringify(tip));
});

test("the cuica: only over an entry's head, tuned to the fifth of the entry's key, never in a prelude", () => {
  const { plan, hits } = beatsOf("wtc2f01", "pandeiroCuica");
  const cu = hits.filter((h) => h.piece === "cuicaLo" || h.piece === "cuicaHi");
  assert.ok(cu.length > 0);
  for (const h of cu) {
    const head = plan.heads!.find(([a, z]) => h.tick + h.at * planOf("wtc2f01").beat >= a - 1 && h.tick < z);
    assert.ok(head, `a cuica stroke at ${h.tick} outside the heads`);
    assert.equal(h.pc, head![2]);
  }
  assert.equal(keyPc("C"), 0);
  assert.equal(keyPc("Bb"), 10);
  assert.equal(keyPc("f#"), 6);
  assert.equal(plan.heads![0]![2], 7, "II/1 in C: the cuica on G");
  assert.equal(beatsOf("wtc2p01", "all").hits.filter((h) => h.piece.startsWith("cuica")).length, 0);
});

test("the bossa's surdo: its figure under the entries from the middle acts, two beats otherwise; D522's surdo gone", () => {
  const { hits } = beatsOf("wtc2f01", "pandeiroSurdo");
  assert.ok(hits.some((h) => h.piece === "bossaKick"));
  assert.ok(!hits.some((h) => h.piece === "surdo"));
  assert.deepEqual(BOSSA_SURDO.map(([k]) => k), [0, 3, 4, 7]);
});

test("the files: the new pieces' recordings and the cuica's pitches", () => {
  for (const p of CHORO_PROTO_PIECES) assert.ok(LATIN_FILES[p].flat().length >= 2, p);
  for (const m of LATIN_FILES.cuicaLo.flat().concat(LATIN_FILES.cuicaHi.flat())) assert.ok(CUICA_HZ[m]! > 300);
});
