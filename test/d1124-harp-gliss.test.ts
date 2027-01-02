/**
 * D1124, THE HARP'S SLIDE AS A HARPIST'S GLISSANDO (MECH.harpGliss, off by default until the owner has listened): the strings
 * strictly between the two notes, one per letter as the pedals stand, in the direction of travel; nothing to sweep under a
 * fourth (a fresh pluck); never a glide on the harp; the string slid from left ringing. And the lute's dormant glide gone.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { MECH, MECH_DEFAULTS, MECH_SPEC } from "../src/bench/mechanics.ts";
import { HARP_GLISS, harpDue, harpGliss, harpNow, harpPassed, harpSpread, isHarp } from "../src/bench/harp-gliss.ts";
import * as glenn from "../src/bench/glenn.ts";
import { replay } from "../src/workshop/lab/replay.ts";
import type { LabPassage } from "../src/bench/run-log/log.ts";
import type { Chip, Play } from "../src/touch/chip.ts";
import { PATCHES, setPreset } from "../src/touch/sound.ts";
import { synthEvents, type SynthEvent, type SynthNote } from "../tools/lab/lab-synth.ts";

const C_MAJOR = () => 0;
// Steps as protos.ts numbers them (C4 = 28: naturalOf(28) = 60).
const n = (step: number, midi: number) => ({ step, midi });

test("D1124, D1141: the switch on by default (the owner listened: \"Love the harp glissando\"), offered in the Lab", () => {
  assert.equal(MECH_DEFAULTS.harpGliss, true);
  assert.ok(MECH_SPEC.some((r) => r.key === "harpGliss"));
  assert.ok(isHarp(PATCHES.seaHarp));
  for (const id of ["seaFlute", "seaViola", "seaCello", "harpsiSampled"]) assert.equal(isHarp((PATCHES as Record<string, { sample?: string }>)[id]), false, id);
  const was = MECH.harpGliss;
  try {
    MECH.harpGliss = false;
    assert.equal(harpNow(PATCHES.seaHarp), false);
    MECH.harpGliss = true;
    assert.equal(harpNow(PATCHES.seaHarp), true);
    assert.equal(harpNow(PATCHES.seaFlute), false);
  } finally {
    MECH.harpGliss = was;
  }
});

test("D1124: the strings strictly between, one per letter as the pedals stand, in the direction of travel", () => {
  // C4 up to G4 (a fifth): D E F.
  assert.deepEqual(harpGliss(n(28, 60), n(32, 67), C_MAJOR), [62, 64, 65]);
  // G4 down to C4: F E D (the hand's way).
  assert.deepEqual(harpGliss(n(32, 67), n(28, 60), C_MAJOR), [65, 64, 62]);
  // An octave, C4 to C5: the six strings between.
  assert.deepEqual(harpGliss(n(28, 60), n(35, 72), C_MAJOR), [62, 64, 65, 67, 69, 71]);
  // The pedals: F sharp in force (G major), B flat (F major).
  assert.deepEqual(harpGliss(n(28, 60), n(32, 67), (l) => (l === 3 ? 1 : 0)), [62, 64, 66]);
  assert.deepEqual(harpGliss(n(32, 67), n(35, 72), (l) => (l === 6 ? -1 : 0)), [69, 70]);
  // Never a string outside the two notes, never one twice.
  for (const [a, b] of [[60, 67], [67, 60], [55, 72]] as const) {
    const g = harpGliss(n(28 + Math.round(((a - 60) * 7) / 12), a), n(28 + Math.round(((b - 60) * 7) / 12), b), C_MAJOR);
    assert.ok(g.every((m) => m > Math.min(a, b) && m < Math.max(a, b)));
    assert.equal(new Set(g).size, g.length);
  }
});

test("D1124: a second or a third has nothing to sweep (a fresh pluck); a fourth is the first glissando", () => {
  assert.deepEqual(harpGliss(n(28, 60), n(29, 62), C_MAJOR), []);
  assert.deepEqual(harpGliss(n(28, 60), n(30, 64), C_MAJOR), [], "a major third");
  assert.deepEqual(harpGliss(n(30, 64), n(28, 60), C_MAJOR), [], "a third down");
  assert.deepEqual(harpGliss(n(28, 60), n(31, 65), C_MAJOR), [62, 64], "a fourth");
  assert.equal(HARP_GLISS.fromSemis, 5);
  assert.ok(HARP_GLISS.db <= -9 && HARP_GLISS.db >= -12, "noticeably quieter than a pluck");
});

test("D1124: the strings sound as the hand passes them, spread over the time between moves", () => {
  assert.equal(harpPassed(3, 0), 0);
  assert.equal(harpPassed(3, -0.2), 0, "the other way: none");
  assert.equal(harpPassed(3, (HARP_GLISS.by / 3) * 0.99), 0);
  assert.equal(harpPassed(3, HARP_GLISS.by / 3), 1);
  assert.equal(harpPassed(3, (2 * HARP_GLISS.by) / 3), 2);
  assert.equal(harpPassed(3, HARP_GLISS.by), 3, "every string before the arrival's part of the way");
  assert.equal(harpPassed(3, 1), 3);
  assert.equal(harpPassed(0, 1), 0);
  // Fitted before the note: by its deadline every string is due, however slow the thumb.
  assert.equal(harpDue(4, 1, 1.3, 0.9), 0);
  assert.equal(harpDue(4, 1, 1.3, 1), 1, "the first at once");
  assert.equal(harpDue(4, 1, 1.3, 1.1), 2);
  assert.equal(harpDue(4, 1, 1.3, 1.2), 3);
  assert.equal(harpDue(4, 1, 1.3, 1.3), 4, "the last at the deadline");
  assert.equal(harpDue(4, 1, 1, 1), 4, "no time left: all at once (spread by harpSpread)");
  assert.ok(HARP_GLISS.leadS > 0 && HARP_GLISS.leadS <= 0.05);
  assert.deepEqual(harpSpread(0, 0.02), []);
  const s = harpSpread(3, 0.03);
  assert.equal(s.length, 3);
  assert.equal(s[0], 0);
  assert.ok(s.every((t, k) => k === 0 || t - s[k - 1] >= HARP_GLISS.minGapS - 1e-12), "each at least the least gap after the one before");
  assert.ok(harpSpread(2, 5).at(-1)! <= HARP_GLISS.spreadMaxS, "a slow move: within the longest spread");
});

test("D1124 (D1108): the lute's dormant long-leap glissando is gone", () => {
  assert.equal((glenn as Record<string, unknown>).luteSlur, undefined);
  assert.equal((glenn as Record<string, unknown>).LUTE_SLUR, undefined);
  assert.equal(glenn.keyboardSlide("lute"), null);
});

// ---- The engine (II/18 on FLUTE & HARP, the player on the harp's middle voice), driven by a synthetic thumb. ----

const II18_HARP: LabPassage = { piece: "wtc2f18", voice: 1, fromBar: 1, toBar: 12, bpm: 83, tempoPct: 100, proto: "ladder", wait: false, bt: false, reading: null };
interface Heard {
  midi: number;
  at: number;
  p: Play;
  stop?: number;
  glides: number[];
}
type M = SynthNote & { midi: number };
function run(harpGlissOn: boolean, pick: (a: M, b: M) => boolean, dur = 0.25) {
  setPreset("fluteHarp");
  let pair = -1;
  const log = synthEvents(II18_HARP, 3, (all, t, _r, rows) => {
    const notes = all as M[];
    for (let i = 0; i + 1 < notes.length; i++) if (pick(notes[i], notes[i + 1]) && notes[i + 1].on - notes[i].on <= notes[i].dur && t(notes[i + 1].on) - t(notes[i].on) > dur + 0.05) { pair = i; break; }
    if (pair < 0) throw new Error("no pair");
    const y0 = rows.yOf(notes[pair].step);
    const y1 = rows.yOf(notes[pair + 1].step);
    const arrive = t(notes[pair + 1].on);
    const ev: SynthEvent[] = [{ t: t(notes[pair].on), k: 1, kind: "d", id: 1, side: "left", x: 40, y: y0 }];
    for (let k = 1; k <= 10; k++) ev.push({ t: arrive - dur + (dur * k) / 10, k: 2, kind: "m", id: 1, x: 40, y: y0 + ((y1 - y0) * k) / 10 });
    ev.push({ t: arrive + 0.4, k: 0, kind: "u", id: 1 });
    return ev;
  });
  const heard: Heard[] = [];
  let pitches: number[] = [];
  replay(log, { glenn: true, harpGliss: harpGlissOn }, (g, chip: Chip) => {
    const now = () => chip.ctx.currentTime;
    pitches = g.tracks[0].notes.map((x) => x.midi);
    (chip as { note: unknown }).note = (midi: number, at: number, _dur: number, _v: unknown, p: Play = {}) => {
      const h: Heard = { midi, at, p, glides: [] };
      if (p.lead && at <= now() + 0.1) heard.push(h);
      return { stop: (when?: number) => void (h.stop ??= when ?? now()), bend() {}, glide: (to: number) => void h.glides.push(to), muffle() {}, dyn() {} };
    };
  });
  setPreset("chip");
  return { heard, pitches };
}
const leap = (a: M, b: M) => Math.abs(a.midi - b.midi) >= 7 && Math.abs(a.step - b.step) >= 4;
const third = (a: M, b: M) => Math.abs(a.step - b.step) === 2 && Math.abs(a.midi - b.midi) <= 4;

test("D1124: on the harp a slide over a leap sweeps the strings between (lighter), then plucks the note; no glide", () => {
  const on = run(true, leap);
  const glides = on.heard.flatMap((h) => h.glides);
  assert.deepEqual(glides, [], "never a pitch slide on the harp");
  // The departure, the strings between (each lighter), the arrival.
  const [a, ...rest] = on.heard;
  const b = rest.at(-1)!;
  const sweep = rest.slice(0, -1);
  assert.ok(sweep.length >= 2, `strings swept: ${sweep.map((h) => h.midi)}`);
  // Every string between, one per letter (a harp's): as many as the staff steps between.
  assert.ok(sweep.length >= Math.abs(b.midi - a.midi) / 2 - 1, `every string: ${sweep.map((h) => h.midi)}`);
  const dir = Math.sign(b.midi - a.midi);
  assert.ok(sweep.every((h) => dir * (h.midi - a.midi) > 0 && dir * (b.midi - h.midi) > 0), "strictly between");
  assert.ok(sweep.every((h, k) => k === 0 || dir * (h.midi - sweep[k - 1].midi) > 0), "in the direction of travel");
  assert.ok(sweep.every((h, k) => k === 0 || h.at >= sweep[k - 1].at), "in time order");
  assert.ok(sweep.every((h) => h.at <= b.at + 1e-6), "before the arrival");
  const lvl = (h: Heard) => h.p.level ?? 1;
  assert.ok(sweep.every((h) => Math.abs(20 * Math.log10(lvl(h) / lvl(a)) - HARP_GLISS.db) < 0.5), "each string the glissando's level under the struck note");
  assert.ok(a.stop !== undefined && a.stop >= b.at + HARP_GLISS.ringS - 0.02, "the string slid from left ringing");
});

test("D1124: the switch off, the harp's slide as today (no strings swept)", () => {
  const off = run(false, leap);
  const on = run(true, leap);
  assert.ok(off.heard.length < on.heard.length, `${off.heard.length} sounds off, ${on.heard.length} on`);
  assert.equal(off.heard.filter((h) => (h.p.level ?? 1) < 0.5 * (off.heard[0].p.level ?? 1)).length, 0);
});

test("D1124: a slide over a third on the harp: a fresh pluck, nothing swept, no grace, no glide", () => {
  const r = run(true, third);
  assert.equal(r.heard.length, 2, `${r.heard.map((h) => h.midi)}`);
  assert.deepEqual(r.heard.flatMap((h) => h.glides), []);
  assert.ok(r.heard[0].stop! >= r.heard[1].at + HARP_GLISS.ringS - 0.02, "the string before left ringing");
});
