/**
 * D1083, THE TEMPO MAP (developer-only, off by default): a piece may change tempo by the print's bars. The map is one more stretch of the
 * game's clock; every timing window stays "N ms wherever the music is"; the click, drums and band follow; REPEAT works across a change;
 * with the flag off nothing is different. The map used is the made-up one in data/tempi/tempo-maps.json for WTC I no. 2 (bars 1-2 as
 * the piece, bars 3-4 at 0.6 of it, bar 5 easing back to 1 by bar 6): invented for these tests, not Bach.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
// D1094: loadExtras: the Mass's Confiteor and Qui sedes have maps (the MORE BACH notes load on demand: the validator needs them).
import { fugueById, countInStart, loadExtras } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import { MECH } from "../src/bench/mechanics.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { KEY_ROWS, protoById } from "../src/bench/protos.ts";
import { ritard } from "../src/touch/phrasing.ts";
import { buildTempoMap, sectionBpm, tickOfBar, validateTempoMaps, TEMPO_MAPS, tempoMapOf, type TempoMapSpec } from "../src/touch/tempo-map.ts";
import { applyTempoMap, tempoMapSpecOf, tempoMapStored } from "../src/bench/tempo-map-flag.ts";

await loadExtras();

// The game plays with ABSOLUTE windows (mechanics.ts CLASSIC: 250 ms either side); the Lab's RELATIVE ones are tried at the end.
MECH.timing = "absolute";

const F = fugueById("wtc1f02");
const SPEC = tempoMapOf("wtc1f02")!;
const HOME = KEY_ROWS.find((r) => r.codes.includes("KeyA"))!.codes;
const BPM = 120;
const T3 = tickOfBar(F, 3)!;
const T5 = tickOfBar(F, 5)!;
const T6 = tickOfBar(F, 6)!;
const near = (a: number, b: number, e = 1e-6) => Math.abs(a - b) <= e;

// ---- the data, its loader and validator ---------------------------------------------------------------------------------------

test("D1083: the maps in data/tempi/tempo-maps.json are valid, every entry names its source, and the test map is flagged as invented", () => {
  assert.deepEqual(validateTempoMaps(TEMPO_MAPS, (id) => fugueById(id)), []);
  for (const [id, m] of Object.entries(TEMPO_MAPS)) for (const e of m.entries) assert.ok(e.source, `${id} bar ${e.bar} has a source`);
  assert.deepEqual(SPEC.entries.map((e) => e.source), ["dev-test", "dev-test"]);
  assert.equal(T3, 15360);
});

test("D1083: the validator names what is wrong (no such bar, a source missing, out of order, a ramp backwards, a wild factor, no piece)", () => {
  const one = (entries: unknown[]) => validateTempoMaps({ wtc1f02: { entries } as TempoMapSpec }, (id) => fugueById(id));
  assert.match(one([{ bar: 999, factor: 0.5, source: "print" }])[0], /no bar 999/);
  assert.match(one([{ bar: 3, factor: 0.5 }])[0], /source/);
  assert.match(one([{ bar: 3, factor: 0.5, source: "guess" }])[0], /source/);
  assert.match(one([{ bar: 3, source: "print" }])[0], /neither a factor nor a ramp/);
  assert.match(one([{ bar: 3, factor: 9, source: "print" }])[0], /factor 9/);
  assert.ok(one([{ bar: 4, factor: 0.5, source: "print" }, { bar: 3, factor: 1, source: "print" }]).some((m) => /not after/.test(m)));
  assert.ok(one([{ bar: 4, ramp: { toBar: 3, to: 1 }, source: "edition" }]).some((m) => /ends before/.test(m)));
  assert.ok(one([{ bar: 3, ramp: { toBar: 6, to: 1 }, source: "edition" }, { bar: 4, factor: 2, source: "print" }]).some((m) => /inside the ramp/.test(m)));
  assert.match(validateTempoMaps({ nope: SPEC }, () => undefined)[0], /no such piece/);
  // A beat inside the bar is allowed; one past the bar is not.
  assert.deepEqual(one([{ bar: 3, beat: 3, factor: 0.5, source: "print" }]), []);
  assert.match(one([{ bar: 3, beat: 5, factor: 0.5, source: "print" }])[0], /beat 5/);
});

// ---- the map as a clock -------------------------------------------------------------------------------------------------------

/** Steady ticks by plain numeric integration of 1 / rate (independent of the map's own code). */
function integrate(rate: (t: number) => number, a: number, b: number, n = 4000) {
  let s = 0;
  const h = (b - a) / n;
  for (let i = 0; i < n; i++) s += h / rate(a + (i + 0.5) * h);
  return s;
}

test("D1083: the clock: abrupt slowing costs 1 / 0.6 the time, the gradual return its integral; monotone; unwarp inverts warp; with the final slowing laid under it too", () => {
  const m = buildTempoMap(F, SPEC);
  const id = { warp: (t: number) => t, unwarp: (w: number) => w };
  const w = m.over(id, F.length);
  assert.ok(near(w.warp(T3) - w.warp(0), T3, 1e-6), "bars 1-2 at the reference: ticks are ticks");
  assert.ok(near(w.warp(T5) - w.warp(T3), (T5 - T3) / 0.6, 1e-6), "bars 3-4 at 0.6: one and two thirds as long");
  // The ramp 0.6 -> 1 over bar 5: the exact mean of 1 / rate, ln(r1/r0) / (r1 - r0).
  const exact = ((T6 - T5) * Math.log(1 / 0.6)) / (1 - 0.6);
  assert.ok(near(w.warp(T6) - w.warp(T5), exact, exact * 1e-6), `${w.warp(T6) - w.warp(T5)} vs ${exact}`);
  assert.ok(near(w.warp(T6) - w.warp(T5), integrate(m.rateAt, T5, T6), exact * 1e-5), "and by plain integration");
  assert.equal(m.rateAt(T3 - 1), 1);
  assert.equal(m.rateAt(T3), 0.6);
  assert.ok(near(m.rateAt((T5 + T6) / 2), 0.8, 1e-9), "halfway through the ramp");
  assert.equal(m.rateAt(T6), 1);
  for (const base of [id, ritard(F.length, F.barTicks)]) {
    const o = m.over(base, F.length);
    let last = -Infinity;
    for (let t = -4000; t < F.length + 3000; t += 331) {
      const x = o.warp(t);
      assert.ok(x > last, `rising at ${t}`);
      last = x;
      assert.ok(near(o.unwarp(x), t, 1e-3), `round trip at ${t}: ${o.unwarp(x)}`);
    }
  }
});

test("D1083: no map entry changes the notes or their relative durations: the score is untouched (the map is only a clock)", () => {
  const before = JSON.stringify(fugueById("wtc1f02").voices);
  buildTempoMap(F, SPEC).over({ warp: (t) => t, unwarp: (w) => w }, F.length);
  assert.equal(JSON.stringify(F.voices), before);
  const a = run({ map: false });
  const b = run({ map: true });
  assert.equal(JSON.stringify(a.g.others), JSON.stringify(b.g.others), "band notes, ticks and lengths the same");
  assert.equal(JSON.stringify(a.g.notes.map((n) => [n.on, n.dur, n.midi])), JSON.stringify(b.g.notes.map((n) => [n.on, n.dur, n.midi])), "the player's notes the same");
});

// ---- SLOW / DEFAULT / FAST and the floor -------------------------------------------------------------------------------------

test("D1083, D1079(3): SLOW multiplies the map, with a floor: an Adagio is only a little slower, order of sections never changes", () => {
  assert.equal(sectionBpm(100, 1.4), 140, "FAST multiplies as it is");
  assert.equal(sectionBpm(100, 1), 100);
  assert.equal(sectionBpm(100, 0.75), 75, "an ordinary section: 0.75");
  assert.equal(sectionBpm(60, 0.75), 45);
  assert.equal(sectionBpm(45, 0.75), 40, "an Adagio at 45 is held to the floor (40): 11 per cent slower, not 25");
  assert.ok(near(sectionBpm(36, 0.75), 32.4), "one already under the floor is still a tenth slower");
  let last = 0;
  for (let t = 20; t <= 200; t += 1) {
    const e = sectionBpm(t, 0.75);
    assert.ok(e >= last - 1e-9, `rising at ${t}`);
    assert.ok(e < t, "always a little slower than DEFAULT");
    last = e;
  }
  // Through the map: Allegro (reference) 100, Adagio at 0.45 = 45; SLOW plays the reference at 75.
  const spec: TempoMapSpec = { entries: [{ bar: 3, factor: 0.45, source: "dev-test" }] };
  const slow = buildTempoMap(F, spec, { refBpm: 75, defaultBpm: 100 });
  const def = buildTempoMap(F, spec, { refBpm: 100, defaultBpm: 100 });
  const fast = buildTempoMap(F, spec, { refBpm: 140, defaultBpm: 100 });
  assert.ok(near(def.rateAt(T3), 0.45) && near(def.rateAt(0), 1));
  assert.ok(near(fast.rateAt(T3), 0.45) && near(fast.rateAt(0), 1), "FAST: the whole map scaled by the same share");
  assert.ok(near(slow.rateAt(0), 1), "SLOW: the reference section by 0.75 (the rate is against what is played)");
  assert.ok(near(slow.rateAt(T3), 40 / 75), "SLOW's Adagio is 40, not 33.75: against 75 played");
  // In seconds: SLOW's Adagio is 45 / 40 as long as DEFAULT's, SLOW's Allegro 100 / 75.
  const secs = (m: ReturnType<typeof buildTempoMap>, bpm: number, a: number, b: number) => (m.over({ warp: (t) => t, unwarp: (w) => w }, F.length).warp(b) - m.over({ warp: (t) => t, unwarp: (w) => w }, F.length).warp(a)) / ((F.tpq * bpm) / 60);
  assert.ok(near(secs(slow, 75, T3, T5) / secs(def, 100, T3, T5), 45 / 40, 1e-9));
  assert.ok(near(secs(slow, 75, 0, T3) / secs(def, 100, 0, T3), 100 / 75, 1e-9));
});

// ---- Bach's own printed words only ----------------------------------------------------------------------------------------------

test("D1083, D1079(1): a printed tempo word is offered only where the entry's source is Bach's own print; never an edition's, never a test's", () => {
  const spec: TempoMapSpec = {
    entries: [
      { bar: 2, factor: 0.5, word: "Adagio", source: "print" },
      { bar: 3, factor: 1, word: "Allegro", source: "edition" },
      { bar: 4, factor: 0.8, word: "Grave", source: "dev-test" },
      { bar: 5, factor: 1, source: "print" },
    ],
  };
  const m = buildTempoMap(F, spec);
  assert.equal(m.wordAt(0), null);
  assert.equal(m.wordAt(tickOfBar(F, 2)!), "Adagio");
  assert.equal(m.wordAt(tickOfBar(F, 3)!), "Adagio", "an edition's word is not offered (the print's stays in force)");
  assert.equal(m.wordAt(tickOfBar(F, 4)!), "Adagio");
  assert.equal(buildTempoMap(F, SPEC).wordAt(T3 + 10), null, "the test map's invented Adagio is never shown");
});

// ---- the flag: off by default, nothing changes ---------------------------------------------------------------------------------

interface Rec { midi: number; at: number; len: number }
interface Log { notes: Rec[]; clicks: { at: number; accent: boolean }[]; grooves: { at: number; tick: number; beatS: number; inBarBeat: number; bar: number }[] }
function fakeChip(clock: { t: number }, log: Log, drums = true) {
  const chip: Record<string, unknown> = {
    ctx: { get currentTime() { return clock.t; } },
    heard: () => clock.t,
    visual: 0,
    note: (midi: number, at: number, len: number) => {
      log.notes.push({ midi, at, len });
      return { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} };
    },
    swoosh() {},
    tick: (at: number, accent: boolean) => void log.clicks.push({ at, accent }),
  };
  if (drums)
    chip.groove = (at: number, beatS: number, inBarBeat: number, bar: number, _p: number, _c: boolean, ctx: { tick: number }) => (log.grooves.push({ at, beatS, inBarBeat, bar, tick: ctx.tick }), true);
  return chip as unknown as Chip;
}

interface Opts {
  /** The flag on and the map given (default off: no option, flag off). */
  map?: boolean;
  /** The option given though the flag is off. */
  optionOnly?: boolean;
  spec?: TempoMapSpec;
  bpm?: number;
  defaultBpm?: number;
  repeat?: { from: number; to: number };
  press?: boolean;
  /** The player's touch: seconds late (+) or early (-) of each note's time, or none. */
  by?: number;
  /** The player strikes each note the moment the clock reaches it (by the tick: the seam of a repeat moves timeAt). */
  atTick?: boolean;
  click?: boolean;
  until?: number;
  /** Stop at this repeat pass. */
  stopAt?: 2 | 3;
}
function run(o: Opts = {}) {
  const wasMap = MECH.tempoMap;
  const wasRep = MECH.repeat;
  MECH.tempoMap = !!o.map;
  MECH.repeat = !!o.repeat;
  try {
    const clock = { t: 0 };
    const log: Log = { notes: [], clicks: [], grooves: [] };
    const chip = fakeChip(clock, log, !o.click);
    const opts = {
      bpm: o.bpm ?? BPM, legato: false, easy: "leaps", fail: false, until: o.until ?? 52000,
      ...(o.map || o.optionOnly ? { tempoMap: { spec: o.spec ?? SPEC, defaultBpm: o.defaultBpm } } : {}),
      ...(o.repeat ? { repeat: o.repeat } : {}),
      ...(o.click ? { click: { gain: 0.12, full: 1e12, gone: 2e12 } } : {}),
    };
    const g = new ProtoGame(F, 1, 0, protoById("keys"), opts as never, chip);
    const events: { t: number; now: number; pass: number }[] = [];
    let id = 0;
    let pressed = false;
    const hits: { i: number; on: number; state: string }[] = [];
    const te = o.repeat ? g.timeAt(o.repeat.to) : 0;
    const dt = 1 / 240;
    for (let n = 0; n < 240 * 90; n++, clock.t += dt) {
      if (g.step()) break;
      if (o.stopAt && g.repeatPass >= o.stopAt) break;
      events.push({ t: clock.t, now: g.now, pass: g.repeatPass });
      if (o.press && !pressed && g.repeatView() === "offered") (g.pressRepeat(), (pressed = true));
      if (o.by !== undefined || o.atTick) {
        const i = g.next();
        if (i >= 0 && (o.atTick ? g.now >= g.notes[i].on : clock.t >= g.timeAt(g.notes[i].on) + o.by!)) {
          const code = g.moves[i].dir === 0 && !g.isFree(i) ? "Space" : HOME[g.lanes[i]];
          g.keyDown(++id, { velocity: 0.5, code }, performance.now());
          g.keyUp(id, performance.now());
        }
      }
    }
    for (const [i, n] of g.notes.entries()) hits.push({ i, on: n.on, state: n.state });
    return { g, log, events, hits, clock, te };
  } finally {
    MECH.tempoMap = wasMap;
    MECH.repeat = wasRep;
  }
}

test("D1083: off by default: no map is read; the option alone does nothing; the stored switch is off and an ordinary device never turns it on", () => {
  assert.equal(MECH.tempoMap, false);
  assert.equal(tempoMapSpecOf("wtc1f02"), undefined);
  assert.equal(tempoMapStored(), false);
  assert.equal(applyTempoMap(), false);
  assert.equal(MECH.tempoMap, false);
  const plain = run({});
  const asked = run({ optionOnly: true });
  assert.equal(asked.g.tmap, null);
  assert.deepEqual(asked.log.notes, plain.log.notes, "the same notes, the same moments, the same lengths");
  assert.deepEqual(asked.log.grooves, plain.log.grooves);
  assert.equal(asked.g.rate(T3), 1);
  assert.equal(asked.g.ticksOf(250, 1234), (250 / 1000) * asked.g.tps, "a window in milliseconds is the old arithmetic to the bit");
  assert.equal(asked.g.tempoWord(), null);
});

test("D1083: flag on but a piece with no map: the game as it was", () => {
  const was = MECH.tempoMap;
  MECH.tempoMap = true;
  try {
    assert.equal(tempoMapSpecOf("wtc1f01"), undefined);
    assert.ok(tempoMapSpecOf("wtc1f02"));
  } finally {
    MECH.tempoMap = was;
  }
});

// ---- band, click, drums follow ----------------------------------------------------------------------------------------------------

test("D1083: the band's notes, the click and the drums follow the map: each sounds where the stretched clock puts it; the piece's notes are the same ones", () => {
  const base = run({ until: 50000 });
  const m = run({ map: true, until: 50000 });
  assert.equal(m.log.notes.length, base.log.notes.length, "no band note added or lost");
  const w = buildTempoMap(F, SPEC).over({ warp: (t) => t, unwarp: (x) => x }, F.length);
  // The drums: every beat at the clock's time, its length the next beat's distance, its bar and beat as written.
  assert.equal(m.log.grooves.length, base.log.grooves.length);
  const t0 = m.g.timeAt(m.g.start);
  m.log.grooves.forEach((x, i) => {
    const want = t0 + (w.warp(x.tick) - w.warp(m.g.start)) / m.g.tps;
    assert.ok(near(x.at, want, 1e-6), `beat ${i} at ${x.at} vs ${want}`);
    assert.ok(near(x.beatS, (w.warp(x.tick + m.g.beat) - w.warp(x.tick)) / m.g.tps, 1e-6), `beat ${i}'s length`);
    assert.equal(x.inBarBeat, base.log.grooves[i].inBarBeat);
    assert.equal(x.bar, base.log.grooves[i].bar);
  });
  // A beat in bar 3 lasts a beat's length at 0.6 (1 / 0.6 as long), one in bar 1 the plain length.
  const beatS = (tick: number) => m.log.grooves.find((x) => x.tick === tick)!.beatS;
  const plain = 60 / BPM;
  assert.ok(near(beatS(T3), plain / 0.6, 1e-9), "a beat of the slow bars");
  assert.ok(near(beatS(tickOfBar(F, 2)!), plain, 1e-9), "a beat of the plain bars");
  assert.ok(beatS(T5) > plain / 0.8 - 0.05 && beatS(T5) < plain / 0.6, "a beat of the easing bar lies between");
  // The band: each note where the same clock puts its tick.
  const ticks = m.g.others.map((n) => n.on);
  for (const n of m.log.notes.slice(0, 200)) {
    const o = m.g.others.filter((q) => q.midi === n.midi).sort((a, b) => Math.abs(m.g.timeAt(a.on) - n.at) - Math.abs(m.g.timeAt(b.on) - n.at))[0];
    assert.ok(o && ticks.includes(o.on) && Math.abs(m.g.timeAt(o.on) - n.at) < 0.04);
  }
  // The click (a drill's): the same.
  const c = run({ map: true, click: true, until: 30000 });
  const gaps = c.log.clicks.slice(1).map((x, i) => x.at - c.log.clicks[i].at);
  assert.ok(gaps.some((x) => near(x, plain / 0.6, 1e-6)), "the click slows with the music");
  assert.ok(gaps.some((x) => near(x, plain, 1e-6)), "and is plain where the music is");
});

test("D1083: the count-in counts at the tempo where play begins", () => {
  // A map that starts slow: its count-in is by the slow beat (fewer beats fit in the aim), as countInStart is told.
  const spec: TempoMapSpec = { entries: [{ bar: 1, factor: 0.5, source: "dev-test" }] };
  const slow = run({ map: true, spec, until: 9000 });
  assert.equal(slow.g.start, countInStart(F, 0, slow.g.tps * 0.5));
  const plain = run({ until: 9000 });
  assert.equal(plain.g.start, countInStart(F, 0, plain.g.tps));
  const beatsOf = (g: ProtoGame) => Math.round((0 - g.start) / g.beat);
  assert.ok(beatsOf(slow.g) <= beatsOf(plain.g), "a slow beat needs no more beats to fill the same seconds");
  // And the seconds it lasts are about the same aim (2.5 s) in both: the count-in is by time, wherever the music is.
  const secs = (g: ProtoGame) => g.timeAt(0) - g.timeAt(g.start);
  assert.ok(Math.abs(secs(slow.g) - secs(plain.g)) < 1.6, `${secs(slow.g)} vs ${secs(plain.g)}`);
});

// ---- judging: the same real-time lateness, the same grade ---------------------------------------------------------------------

/** The notes the player may strike alone: none of the others (struck onsets) within this many seconds, by the clock. */
const ALONE_S = 0.7;
function alone(g: ProtoGame) {
  const ons = [...new Set(g.notes.filter((n) => !n.ride).map((n) => n.on))].sort((a, b) => a - b);
  return g.notes.flatMap((n, i) => {
    if (n.ride) return [];
    const k = ons.indexOf(n.on);
    const gapB = k > 0 ? g.timeAt(n.on) - g.timeAt(ons[k - 1]) : Infinity;
    const gapA = k + 1 < ons.length ? g.timeAt(ons[k + 1]) - g.timeAt(n.on) : Infinity;
    return Math.min(gapA, gapB) > ALONE_S && !g.notes.some((q, j) => j !== i && q.on === n.on && q.ride) ? [i] : [];
  });
}
/** Strike only the lone notes, each `by` seconds late (+) or early (-) by the clock: which were taken. */
function lone(map: boolean, by: number) {
  const wasMap = MECH.tempoMap;
  MECH.tempoMap = map;
  try {
    const clock = { t: 0 };
    const log: Log = { notes: [], clicks: [], grooves: [] };
    const g = new ProtoGame(F, 1, 0, protoById("keys"), { bpm: 40, legato: false, easy: "leaps", fail: false, until: 52000, ...(map ? { tempoMap: { spec: SPEC } } : {}) } as never, fakeChip(clock, log));
    const mine = alone(g);
    let p = 0;
    let id = 0;
    for (let n = 0; n < 240 * 400 && p < mine.length; n++, clock.t += 1 / 240) {
      if (g.step()) break;
      const i = mine[p];
      if (clock.t >= g.timeAt(g.notes[i].on) + by) {
        const code = g.moves[i].dir === 0 && !g.isFree(i) ? "Space" : HOME[g.lanes[i]];
        g.keyDown(++id, { velocity: 0.5, code }, performance.now());
        g.keyUp(id, performance.now());
        p++;
      }
    }
    return { g, mine, taken: mine.filter((i) => g.notes[i].state === "hit") };
  } finally {
    MECH.tempoMap = wasMap;
  }
}
const inSection = (g: ProtoGame, ids: number[], a: number, b: number) => ids.filter((i) => g.notes[i].on >= a && g.notes[i].on < b);

for (const by of [0.2, -0.2]) {
  test(`D1083: a touch ${Math.abs(by) * 1000} ms ${by > 0 ? "late" : "early"} takes every lone note: in the plain bars, the slow bars and the easing bar alike`, () => {
    const m = lone(true, by);
    for (const [a, b] of [[0, T3], [T3, T5], [T5, T6]] as const) {
      const here = inSection(m.g, m.mine, a, b);
      assert.ok(here.length >= 1, `lone notes in ${a}-${b}`);
      assert.deepEqual(inSection(m.g, m.taken, a, b), here, `every lone note of ${a}-${b} taken`);
    }
    // The same notes in the same plain bars as the game with one tempo takes.
    const plain = lone(false, by);
    assert.deepEqual(inSection(plain.g, plain.taken, 0, T3), inSection(plain.g, plain.mine, 0, T3));
  });
}
for (const by of [0.31, -0.31]) {
  test(`D1083: a touch ${Math.abs(by) * 1000} ms ${by > 0 ? "late" : "early"} (outside the window) takes no lone note anywhere: the slow bars give no more milliseconds`, () => {
    const m = lone(true, by);
    for (const [a, b] of [[0, T3], [T3, T5], [T5, T6]] as const) {
      assert.ok(inSection(m.g, m.mine, a, b).length >= 1);
      assert.deepEqual(inSection(m.g, m.taken, a, b), [], `none taken in ${a}-${b}`);
    }
  });
}

test("D1083: the window predicate itself, every note of the piece: N ms from its time is in the window at any tempo, N + 10 ms is out", () => {
  const was = MECH.tempoMap;
  MECH.tempoMap = true;
  try {
    const clock = { t: 0 };
    const g = new ProtoGame(F, 1, 0, protoById("keys"), { bpm: BPM, legato: false, easy: "leaps", fail: false, until: 52000, tempoMap: { spec: SPEC } } as never, fakeChip(clock, { notes: [], clicks: [], grooves: [] }));
    let slow = 0;
    for (const n of g.notes) {
      if (n.ride) continue;
      const at = (ms: number) => g.tickAtTime(g.timeAt(n.on) + ms / 1000);
      assert.ok(at(240) <= n.on + g.lateAt(n.on) && at(-240) >= n.on - g.earlyAt(n.on), `240 ms in at ${n.on}`);
      assert.ok(at(260) > n.on + g.lateAt(n.on) && at(-260) < n.on - g.earlyAt(n.on), `260 ms out at ${n.on}`);
      if (n.on >= T3 && n.on < T5) slow++;
    }
    assert.ok(slow > 8, "notes in the slow bars were checked");
  } finally {
    MECH.tempoMap = was;
  }
});

test("D1083: the windows are the milliseconds' ticks through the map: 0.6 as many ticks in the slow bars, and 250 ms of real time even across a change", () => {
  const m = run({ map: true, until: 1000 });
  const late = m.g.opt.late;
  assert.ok(near(m.g.lateAt(0), late));
  assert.ok(near(m.g.lateAt(T3), late * 0.6));
  assert.ok(near(m.g.earlyAt(T3 + 5000), m.g.opt.early * 0.6));
  // 250 ms is 250 ms by the clock wherever the window lies, before, inside, across, or after a change, forward or back.
  for (const t of [100, T3 - 300, T3 - 1, T3 + 100, T3 + 9000, T5 - 200, (T5 + T6) / 2, T6 - 100, T6 + 200, 40000]) {
    assert.ok(near(m.g.timeAt(t + m.g.lateAt(t)) - m.g.timeAt(t), 0.25, 1e-6), `forward from ${t}`);
    assert.ok(near(m.g.timeAt(t) - m.g.timeAt(t - m.g.earlyAt(t)), 0.25, 1e-6), `back from ${t}`);
  }
  assert.ok(near(m.g.ticksOf(100, T3), 0.1 * m.g.tps * 0.6));
  assert.ok(near(m.g.bpmAt(T3), BPM * 0.6), "ornaments are timed by the tempo there");
});

// ---- REPEAT across a change ----------------------------------------------------------------------------------------------------------

test("D1083, D1081: REPEAT inside a section with a tempo change (bars 2-5: the slowing at bar 3 and the easing at bar 5): the clock goes back once, the second pass is the first's timing exactly, the rest follows", () => {
  const sec = { from: tickOfBar(F, 2)!, to: tickOfBar(F, 6)! };
  const base = run({ map: true, until: 52000 });
  const r = run({ map: true, repeat: sec, press: true, until: 52000 });
  assert.deepEqual(r.events.map((e) => e.pass).filter((p, i, a) => p !== a[i - 1]), [1, 2, 3]);
  const falls = r.events.filter((e, i) => i > 0 && e.now < r.events[i - 1].now - 100);
  assert.equal(falls.length, 1, "one jump back");
  const te = r.te;
  // The first pass (and everything before the end) is the unrepeated game's: the same notes at the same moments.
  const span = base.g.timeAt(sec.to) - base.g.timeAt(sec.from);
  assert.ok(span > 4 * F.barTicks / r.g.tps, "the section lasts longer than four plain bars (it holds the slow ones)");
  // The band's notes: before the end as the base; the section again from the end; the rest shifted by the section's real length.
  const tickOf = (x: Rec) => {
    const o = base.g.others.filter((q) => q.midi === x.midi).sort((a, b) => Math.abs(base.g.timeAt(a.on) - x.at) - Math.abs(base.g.timeAt(b.on) - x.at))[0];
    return o && Math.abs(base.g.timeAt(o.on) - x.at) < 0.04 ? o.on : Math.round(base.g.tickAtTime(x.at));
  };
  const want: Rec[] = [];
  for (const n of base.log.notes) {
    const t = tickOf(n);
    if (t < sec.to) want.push(n);
    if (t >= sec.from && t < sec.to) want.push({ ...n, at: te + (n.at - base.g.timeAt(sec.from)) });
    if (t >= sec.to) want.push({ ...n, at: n.at + span });
  }
  assert.equal(r.log.notes.length, want.length, "no note doubled or lost");
  const key = (n: Rec) => n.at * 1000 + n.midi / 1000;
  const ws = [...want].sort((a, b) => key(a) - key(b));
  [...r.log.notes].sort((a, b) => key(a) - key(b)).forEach((x, i) => (assert.equal(x.midi, ws[i].midi), assert.ok(near(x.at, ws[i].at, 1e-5), `note ${i}: ${x.at} vs ${ws[i].at}`)));
  // The drums: the same bars and beats twice, the beats of the slow bars as long as before; the section's first beat sounds twice.
  const twice = r.log.grooves.filter((x) => x.tick === sec.from);
  assert.equal(twice.length, 2);
  assert.ok(near(r.log.grooves.find((x) => x.tick === T3 && x.at > te)!.beatS, 60 / BPM / 0.6, 1e-9), "the second pass's slow beat is as long as the first's");
  assert.equal(r.log.grooves.filter((x) => x.tick === T3).length, 2);
  // The second pass never counts: the grade is the first pass's alone (a perfect player over both passes has the unrepeated game's counts).
  const player = run({ map: true, repeat: sec, press: true, atTick: true, until: 52000 });
  const plain = run({ map: true, atTick: true, until: 52000 });
  const a = player.g.results();
  const b = plain.g.results();
  assert.equal(player.g.repeatPass, 3);
  assert.deepEqual([a.right, a.wrong, a.missed, a.of], [b.right, b.wrong, b.missed, b.of], "same right, wrong, missed, of");
});

test("D1083, D1081: a repeat that ends inside the easing bar (bars 4-5) and one that starts on the abrupt change (bar 3-4) jump exactly once too", () => {
  for (const [from, to] of [[4, 6], [3, 5]] as const) {
    const sec = { from: tickOfBar(F, from)!, to: tickOfBar(F, to)! };
    const r = run({ map: true, repeat: sec, press: true, until: 52000 });
    assert.deepEqual(r.events.map((e) => e.pass).filter((p, i, a) => p !== a[i - 1]), [1, 2, 3], `bars ${from}-${to - 1}`);
    assert.equal(r.events.filter((e, i) => i > 0 && e.now < r.events[i - 1].now - 100).length, 1);
    const twice = r.log.grooves.filter((x) => x.tick === sec.from);
    assert.equal(twice.length, 2, "the section's first beat twice");
  }
});

test("D1083: RELATIVE windows (the Lab's) too: the window in milliseconds is the passage's own, and is that many milliseconds in every bar", () => {
  const was = [MECH.timing, MECH.tempoMap] as const;
  MECH.timing = "relative";
  MECH.tempoMap = true;
  try {
    const clock = { t: 0 };
    const g = new ProtoGame(F, 1, 0, protoById("keys"), { bpm: BPM, legato: false, easy: "leaps", fail: false, until: 52000, tempoMap: { spec: SPEC } } as never, fakeChip(clock, { notes: [], clicks: [], grooves: [] }));
    for (const t of [100, T3 + 100, T3 + 9000, (T5 + T6) / 2]) assert.ok(near(g.timeAt(t + g.lateAt(t)) - g.timeAt(t), g.opt.late / g.tps, 1e-3), `at ${t}`);
  } finally {
    MECH.timing = was[0];
    MECH.tempoMap = was[1];
  }
});

test("D1083, D1079(1): in the game a printed word shows for a few seconds from its change, only if it is Bach's own print; the test map shows none" , () => {
  const spec: TempoMapSpec = { entries: [{ bar: 3, factor: 0.6, word: "Adagio", source: "print" }, { bar: 5, factor: 1, word: "Allegro", source: "edition" }] };
  const seen = (s: TempoMapSpec) => {
    const was = MECH.tempoMap;
    MECH.tempoMap = true;
    try {
      const clock = { t: 0 };
      const g = new ProtoGame(F, 1, 0, protoById("keys"), { bpm: BPM, legato: false, easy: "leaps", fail: false, until: 52000, tempoMap: { spec: s } } as never, fakeChip(clock, { notes: [], clicks: [], grooves: [] }));
      const words = new Map<string, { a: number; b: number }>();
      for (let n = 0; n < 240 * 60 && !g.step(); n++, clock.t += 1 / 240) {
        const w = g.tempoWord();
        if (w) words.set(w, { a: words.get(w)?.a ?? g.now, b: g.now });
      }
      return words;
    } finally {
      MECH.tempoMap = was;
    }
  };
  const w = seen(spec);
  assert.deepEqual([...w.keys()], ["Adagio"], "the print's word only, never the edition's");
  assert.ok(w.get("Adagio")!.a >= T3 && w.get("Adagio")!.a < T3 + 500, "from its change");
  assert.ok(w.get("Adagio")!.b < T5 + 2000, "and not for ever");
  assert.equal(seen(SPEC).size, 0, "the test map (invented, not Bach) shows none");
});
