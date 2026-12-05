/**
 * D1497: the TEMPO slider x the drums. A groove scales with the music: its strokes sit at the same places in the BEAT at
 * every slider setting (the drums keep time), and the kit a legacy character picks does not change with the slider.
 * Before: the drummer's subdivision flipped by factors of two as the played beat crossed a threshold (a poprock bar
 * had 15.5 strokes a beat at half speed, 7.75 at NORMAL, 3.9 at 1.5x: the old SPEED kept, the beat's feel lost).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { MECH, MECH_DEFAULTS } from "../src/bench/mechanics.ts";
import { tempoOf } from "../src/touch/tempi.ts";
import { setPlayedTempo } from "../src/touch/played-tempo.ts";
import { kitBeat, stylesFor, type KitContext } from "../src/touch/drum-presets.ts";
import { GRIDS, layoutOf } from "../src/touch/drum-grids.ts";
import { FUGUES, beatOf, fugueById } from "../src/touch/fugue.ts";
import { formOf } from "../src/touch/fugue-form.ts";

MECH.drumFeel = true;

/** The strokes of 16 beats from bar 9 at the slider's setting `k` (positions in beats from the first beat). */
function strokes(id: string, style: string, k: number): { at: number; piece: string }[] {
  const f = fugueById(id), b = beatOf(f), form = formOf(f), t0 = tempoOf(id);
  setPlayedTempo(id, t0 * k);
  const beatS = ((b.ticks / f.tpq) * 60) / (t0 * k);
  const compound = b.ticks !== f.tpq * (4 / Number(f.meter.split("/")[1]));
  const out: { at: number; piece: string }[] = [];
  for (let i = 0; i < 16; i++) {
    const cx = { b: i % b.perBar, per: b.perBar, compound, beatS, tick: (8 * b.perBar + i) * b.ticks, beat: b.ticks, form, piece: id } as KitContext;
    for (const h of kitBeat(style as never, cx)) out.push({ at: i + h.at, piece: h.piece });
  }
  setPlayedTempo(id, null);
  return out;
}

test("D1497: a grid groove keeps its feel at every slider setting (strokes a beat, and where they fall in the beat)", () => {
  for (const [id, styles] of [["wtc1f16", ["poprock", "house", "breakbeat", "jazz"]], ["wtc2f10", ["poprock", "house"]]] as const) {
    for (const st of styles) {
      const base = strokes(id, st, 1);
      assert.ok(base.length > 20, `${id} ${st} plays`);
      for (const k of [0.5, 0.75, 1.25, 1.5, 2]) {
        const s = strokes(id, st, k);
        const ratio = s.length / base.length;
        // The fast end thins (no two strokes closer than GRID_STEP_S); the slow end never doubles.
        assert.ok(ratio <= 1.05, `${id} ${st} x${k}: ${s.length} vs ${base.length} strokes (no doubling at slow)`);
        // The busy grids thin at the fast end (no two strokes closer than GRID_STEP_S = 85 ms); the plain ones do not.
        const floor = st === "breakbeat" ? (k <= 1.5 ? 0.7 : 0.5) : 0.95;
        assert.ok(ratio >= floor, `${id} ${st} x${k}: ${s.length} vs ${base.length} strokes (no halving)`);
        // Every stroke lies on the groove's places in the beat (time kept): the slow end plays the grid's finest steps, the
        // faster settings thin them (GRID_STEP_S) and play none of their own.
        // (The strokes' small human jitter is in seconds, so a little under a tenth of a beat here.)
        const places = strokes(id, st, 0.5);
        const off = s.filter((h) => !places.some((p) => p.piece === h.piece && Math.abs(p.at - h.at) < 0.1));
        assert.ok(off.length <= 0.1 * s.length, `${id} ${st} x${k}: ${off.length} strokes off the groove's places`);
      }
    }
  }
});

test("D1497: layoutOf keeps its pulse count from the piece's own beat, the pulse length from the played one", () => {
  const own = 1.03;
  for (const st of ["poprock", "house", "breakbeat"] as const) {
    const n = layoutOf(GRIDS[st], 4, false, own, own);
    for (const k of [0.5, 0.75, 1.5, 2]) {
      const L = layoutOf(GRIDS[st], 4, false, own / k, own);
      assert.equal(L.r, n.r, `${st} x${k}: the same pulses a beat`);
      assert.ok(Math.abs(L.pulseS - n.pulseS / k) < 1e-9, `${st} x${k}: the pulse follows the played beat`);
    }
  }
  assert.equal(layoutOf(GRIDS.poprock, 4, false, 0.5).r, layoutOf(GRIDS.poprock, 4, false, 0.5, 0.5).r, "no feel given: the played beat (as before)");
});

test("D1497: the legacy characters pick their kit from the piece's own tempo, not the slider", () => {
  for (const f of FUGUES) {
    const base = JSON.stringify(stylesFor(f.id));
    for (const k of [0.5, 0.75, 1.5, 2]) {
      setPlayedTempo(f.id, tempoOf(f.id) * k);
      assert.equal(JSON.stringify(stylesFor(f.id)), base, `${f.id} x${k}`);
    }
    setPlayedTempo(f.id, null);
  }
});

test("D1497: players (MECH.drumFeel off) keep the old pattern selection, the kit and the feel follow the played tempo", () => {
  assert.equal(MECH_DEFAULTS.drumFeel, false, "off in the defaults (the page switches it on for players, D1530)");
  const id = "wtc1f16";
  const own = JSON.stringify(stylesFor(id));
  setPlayedTempo(id, tempoOf(id) * 2);
  const old = (MECH.drumFeel = false, strokes(id, "poprock", 2).length);
  const on = (MECH.drumFeel = true, strokes(id, "poprock", 2).length);
  MECH.drumFeel = false;
  assert.notEqual(old, on, "the flag changes the pattern at x2");
  assert.equal(old, strokes(id, "poprock", 2).length, "off: stable");
  setPlayedTempo(id, null);
  assert.equal(JSON.stringify(stylesFor(id)), own);
});
