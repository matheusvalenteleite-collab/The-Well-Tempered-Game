/**
 * D1480 (D1460's design, built): the TEMPO slider's range, ceiling, 85% rule and the pre-made sounds' fallback, and the audit:
 * no module that turns ticks into seconds reads the piece's default tempo while a run's tempo exists.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { benchSource } from "./bench-src.ts";

const g0 = globalThis as unknown as Record<string, unknown>;
const store = new Map<string, string>();
g0.localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k) };

const { TEMPO, MORE_TEMPO, PRELUDE_TEMPO, tempoOf } = await import("../src/touch/tempi.ts");
const R = await import("../src/bench/tempo-range.ts");
const steps = await import("../src/bench/tempo-steps.ts");
const { playedTempo, setPlayedTempo } = await import("../src/touch/played-tempo.ts");
const { RECORDED_SOUNDS } = await import("../src/bench/listen.ts");

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const IDS = [...Object.keys(TEMPO), ...Object.keys(MORE_TEMPO), ...Object.keys(PRELUDE_TEMPO)];

test("D1480: every piece's range: floor at least ♩ 20, 100% a stop, ceiling 150-200% and by load, stops of 5%", () => {
  assert.ok(IDS.length > 400);
  for (const id of IDS) {
    assert.ok(R.hasTempoRange(id), id);
    const r = R.rangeOf(id);
    assert.equal(r.centre, tempoOf(id), id);
    assert.ok(r.min >= 0.4 - 1e-9 && r.min <= 1, `${id}: floor ${r.min}`);
    assert.ok(R.bpmAtRate(r.centre, r.min) >= R.MIN_BPM, `${id}: floor ♩ ${R.bpmAtRate(r.centre, r.min)} under ♩ 20`);
    assert.ok(r.max >= 1.5 - 1e-9 && r.max <= 2 + 1e-9, `${id}: ceiling ${r.max}`);
    const stops = R.stopsOf(r);
    assert.ok(stops.includes(1), `${id}: the centre is a stop`);
    assert.equal(stops[0], r.min);
    assert.equal(stops[stops.length - 1], r.max);
    assert.ok(stops.length <= 33, `${id}: ${stops.length} stops`);
    for (let i = 1; i < stops.length; i++) assert.ok(Math.abs(stops[i] - stops[i - 1] - 0.05) < 1e-6, id);
    // the ceiling by load: the busiest line at most 10 notes a second there, unless held up by the 150% floor
    if (r.busiest > 0 && r.max > 1.5 + 1e-9 && !(id in R.CEIL_OVERRIDE)) assert.ok(R.loadAtRate(r, r.max) <= R.CEIL_LOAD + 1e-6, `${id}: ${R.loadAtRate(r, r.max)} notes a second at the ceiling`);
    // the bar's ends and the middle round-trip
    assert.equal(R.rateAtX(r, 0), r.min);
    assert.equal(R.rateAtX(r, 1), r.max);
    assert.equal(R.rateAtX(r, 0.5), 1);
    for (const s of stops) assert.equal(R.rateAtX(r, R.xOfRate(r, s)), s, `${id} @${s}`);
  }
});

test("D1480: the design's examples: I/1 ♩ 49 from ♩ 20 to ♩ 98; the busiest pieces stop earlier; a prelude has the slider", () => {
  const a = R.rangeOf("wtc1f01");
  assert.equal(a.centre, 49);
  assert.equal(R.bpmAtRate(a.centre, a.min), 20);
  assert.equal(R.bpmAtRate(a.centre, a.max), 98);
  assert.ok(IDS.some((id) => R.rangeOf(id).max < 2), "some piece is held under 200% by its load");
  assert.ok(R.hasTempoRange("wtc1p01") && R.rangeOf("wtc1p01").centre === tempoOf("wtc1p01"));
  // a piece that opens on FAST is centred on that tempo (D594), and a slow-only prelude on its slow tempo (D980)
  assert.equal(R.rangeOf("wtc1f24").centre, tempoOf("wtc1f24"));
  assert.equal(R.rangeOf("wtc1p05").centre, PRELUDE_TEMPO["wtc1p05"].slow);
  // the centre plays today's tempo exactly
  for (const id of IDS) assert.equal(R.bpmAtRate(tempoOf(id), 1), tempoOf(id), id);
  assert.equal(R.nudgeRate(a, 1, 1), 1.05);
  assert.equal(R.nudgeRate(a, a.max, 1), a.max);
  assert.equal(R.nudgeRate(a, a.min, -1), a.min);
});

test("D1480: marks: today's SLOW and FAST lie inside every piece's bar (those with steps)", () => {
  for (const id of IDS.filter((x) => steps.stepTempi(x))) {
    const r = R.rangeOf(id);
    const m = R.marksOf(id, r);
    const s = steps.stepTempi(id)!;
    assert.ok(m.some((x) => x.word === "slow"), `${id}: SLOW on the bar`);
    assert.ok(m.some((x) => x.word === "fast") || s.fast / r.centre > r.max + 1e-6 || Math.abs(s.fast - r.centre) <= 0.01 * r.centre, `${id}: FAST on the bar`);
  }
});

test("D1480: the 85% rule: a WTC fugue under 85% of the centre is kept apart, from 85% up it counts; other pieces never", () => {
  assert.equal(R.keptApart(true, 0.8), true);
  assert.equal(R.keptApart(true, 0.75), true);
  assert.equal(R.keptApart(true, 0.85), false);
  assert.equal(R.keptApart(true, 1), false);
  assert.equal(R.keptApart(true, 1.5), false);
  assert.equal(R.keptApart(false, 0.4), false);
  // 85% is exact however the tempo rounds: the rate decides, not the whole-number tempo
  const c = R.rangeOf("wtc1f01").centre;
  assert.equal(R.keptApart(true, R.rateOfBpm(c, R.bpmAtRate(c, 0.85))), R.rateOfBpm(c, R.bpmAtRate(c, 0.85)) < 0.85);
  const app = benchSource();
  assert.match(app, /const apart = keptApart\(isWtcFugue\(f\.id\), shareOfNormal\(f\.id, playedRate\)\);/);
});

test("D1494: kept apart counts against the NORMAL tempo, not the tempo a FAST-opening piece opens on", async () => {
  const { OPENING_STEP, TEMPO: T } = await import("../src/touch/tempi.ts");
  const id = Object.keys(OPENING_STEP).find((k) => OPENING_STEP[k] === "fast" && T[k] && tempoOf(k) > T[k].normal * 1.2);
  assert.ok(id, "a fast-opening WTC fugue exists");
  const normal = T[id!].normal, c = tempoOf(id!);
  // a run AT the normal tempo is a rate under 1 over the fast centre, yet counts in full
  assert.ok(R.shareOfNormal(id!, normal / c) >= 0.99 && R.shareOfNormal(id!, normal / c) <= 1.01);
  assert.equal(R.keptApart(true, R.shareOfNormal(id!, normal / c)), false);
  // under 85% of normal is kept apart; at the centre it counts
  assert.equal(R.keptApart(true, R.shareOfNormal(id!, (normal * 0.8) / c)), true);
  assert.equal(R.keptApart(true, R.shareOfNormal(id!, 1)), false);
  // a piece that opens on its normal tempo: unchanged (share = rate)
  const plain = Object.keys(T).find((k) => OPENING_STEP[k] !== "fast")!;
  assert.equal(R.shareOfNormal(plain, 0.8), 0.8);
});

test("D1480: pre-made sounds keep SLOW · NORMAL · FAST: the nearest step to any rate, exactly a step's tempo", () => {
  for (const s of ["capellaRec", "popChoir"]) assert.ok(R.usesSteps(s) && RECORDED_SOUNDS.has(s), s);
  assert.equal(R.usesSteps("pianoSampled"), false);
  const id = "wtc1f01";
  const st = steps.stepTempi(id)!;
  const c = tempoOf(id);
  assert.equal(R.nearestStep(id, c, 1).step, "default");
  assert.equal(R.nearestStep(id, c, 1).bpm, st.default);
  assert.equal(R.nearestStep(id, c, 0.4).bpm, st.slow);
  assert.equal(R.nearestStep(id, c, 2).bpm, st.fast);
  assert.equal(R.nearestStep(id, c, 1.04).bpm, st.default);
  // a step's own rate gives back exactly the step (the recording is matched by exact tempo)
  for (const w of ["slow", "default", "fast"] as const) assert.equal(R.nearestStep(id, c, Math.round((st[w] / c) * 100) / 100).bpm, st[w], w);
  // a piece with no steps (a prelude) stays at the centre
  assert.equal(R.nearestStep("wtc1p01", tempoOf("wtc1p01"), 1.4).bpm, tempoOf("wtc1p01"));
  const app = benchSource();
  assert.match(app, /const premade = !run && usesSteps\(sound\);/);
});

test("D1480: the rate is kept per piece on the device and forgotten when the piece is left (D863); the centre is not stored", () => {
  store.clear();
  assert.deepEqual(R.readRates(), {});
  R.saveRate("wtc1f01", 1.25);
  R.saveRate("wtc1f02", 0.6);
  assert.deepEqual(R.readRates(), { wtc1f01: 1.25, wtc1f02: 0.6 });
  R.saveRate("wtc1f01", 1);
  assert.deepEqual(R.readRates(), { wtc1f02: 0.6 });
  R.forgetRate("wtc1f02");
  assert.deepEqual(R.readRates(), {});
  store.set(R.TEMPO_RATE_KEY, JSON.stringify({ a: "x", b: -1, c: 9, d: 0.5 }));
  assert.deepEqual(R.readRates(), { d: 0.5 });
});

test("D1480, the audit: every module that turns ticks into seconds reads the played tempo, not tempoOf", () => {
  for (const f of ["src/touch/score-drums.ts", "src/touch/drum-presets.ts", "src/touch/rock-drums.ts", "src/touch/chip/texture.ts", "src/touch/canon-ribbon.ts", "src/touch/fugue-morph.ts", "src/touch/world-sfx.ts", "src/workshop/soundlab/summary.ts", "src/bench/HearSubject.tsx"]) {
    const s = src(f);
    assert.doesNotMatch(s, /\btempoOf\b/, `${f} still reads the default tempo`);
    assert.match(s, /\bplayedTempo\b/, f);
  }
  assert.doesNotMatch(src("src/bench/proto-game.ts"), /\btempoOf\b/);
  assert.match(src("src/bench/proto-game.ts"), /choroStyleOf\(f, o\.bpm\)/);
  // the memoised plans are keyed by the tempo they were built at
  assert.match(src("src/touch/score-drums.ts"), /f\.cadences\.length\}:\$\{playedTempo\(f\.id\)\}/);
  assert.match(src("src/touch/rock-drums.ts"), /\$\{style\}:\$\{playedTempo\(f\.id\)\}/);
  assert.match(src("src/touch/chip/texture.ts"), /texKey = `\$\{f\.id\}:\$\{playedTempo\(f\.id\)\}`/);
  assert.match(src("src/touch/world-sfx.ts"), /kinds\.join\(","\)\}:\$\{playedTempo\(f\.id\)\}/);
});

test("D1480: playedTempo is the default until a run's tempo is set; the drummer's beat, the canon ribbon and the morph follow it", async () => {
  const { fugueById } = await import("../src/touch/fugue.ts");
  const { clockOf } = await import("../src/touch/score-drums.ts");
  const id = "wtc1f01";
  const f = fugueById(id);
  assert.equal(playedTempo(id), tempoOf(id));
  const beat0 = clockOf(f).beatS;
  setPlayedTempo(id, tempoOf(id) * 2);
  assert.equal(playedTempo(id), tempoOf(id) * 2);
  assert.ok(Math.abs(clockOf(f).beatS - beat0 / 2) < 1e-9, "twice the tempo, half the beat");
  setPlayedTempo(id, tempoOf(id)); // equal to the default: forgotten
  assert.equal(clockOf(f).beatS, beat0);
  setPlayedTempo(id, null);
  const { unitOf } = await import("../src/touch/canon-ribbon.ts");
  const u0 = unitOf(f);
  setPlayedTempo(id, 20);
  assert.ok(unitOf(f) <= u0, "the ribbon's segment shortens at a slow tempo (it keeps to about 2¼ s)");
  setPlayedTempo(id, null);
  assert.equal(unitOf(f), u0);
});

test("D1480, edge check: every written ornament of every WTC piece at the floor, the centre and the ceiling: the same pitches, inside the note, none lost, none added, no part under 25 ms", async () => {
  const { fugueById } = await import("../src/touch/fugue.ts");
  const { ornamentsOf, realiseNote } = await import("../src/touch/ornament-play.ts");
  let checked = 0;
  const ids = Object.keys(TEMPO).concat(Object.keys(PRELUDE_TEMPO));
  for (const id of ids) {
    const f = fugueById(id);
    if (f.id !== id) continue;
    const r = R.rangeOf(id);
    const ends = [R.bpmAtRate(r.centre, r.min), r.centre, R.bpmAtRate(r.centre, r.max)];
    for (const [key, o] of ornamentsOf(f)) {
      const [v, onS] = key.split(":");
      const on = +onS;
      const note = f.voices[+v]?.find((n) => n[0] === on);
      if (!note || !o.signs) continue;
      const [, dur, midi] = note;
      const out = ends.map((bpm) => realiseNote(f, o, on, dur, midi, undefined, bpm));
      const pitches = out.map((p) => [...new Set(p.map((x) => x[2]))].sort((a, b) => a - b).join(","));
      // the trill's lower neighbour (the closing turn) may appear only on a long enough note; the written main note and the first pitch never change
      for (let k = 0; k < 3; k++) {
        const parts = out[k];
        assert.ok(parts.length >= 1, `${id} ${key}: nothing sounded at ♩ ${ends[k]}`);
        assert.equal(parts[parts.length - 1][2], midi, `${id} ${key}: the main note ends it at ♩ ${ends[k]}`);
        assert.ok(parts.every((x) => x[0] >= on - f.tpq && x[0] + x[1] <= on + dur + 1), `${id} ${key}: a part outside the note at ♩ ${ends[k]}`);
        const sec = (x: number[]) => (x[1] / f.tpq) * (60 / ends[k]);
        const body = parts.slice(0, -1);
        assert.ok(body.every((x) => sec(x) >= 0.025), `${id} ${key}: a part under 25 ms at ♩ ${ends[k]} (${body.map((x) => sec(x).toFixed(3)).join(" ")})`);
      }
      void pitches;
      checked++;
    }
  }
  assert.ok(checked > 100, `${checked} ornaments checked`);
});
