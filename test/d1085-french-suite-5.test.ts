/**
 * D1085: FRENCH SUITE NO. 5 IN G MAJOR, BWV 816, all seven dances, in the developer view's MORE tab (never in the main game): the notes of
 * MuseScore user verits99's CC0 file put together as the print plays them once through (the file writes every repeat out), the bars
 * numbered as the print numbers them, the ornament signs from Mutopia's public-domain LilyPond lined up on the file's plain notes (the
 * written-out ornaments stay notes and always sound), each half's repeat defined for the REPEAT button (D1081, D1082), the voices offered
 * by the two-thumb fit, and every dance played through in the engine.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { beatOf, fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import { MECH } from "../src/bench/mechanics.ts";
import { ProtoGame, type Contact, type Rows } from "../src/bench/proto-game.ts";
import { KEY_ROWS, protoById } from "../src/bench/protos.ts";
import { repeatSectionsOf } from "../src/bench/repeat.ts";
import { LITE_TABS, liteTabOf, liteTabs, MORE_SECTIONS } from "../src/bench/lite.ts";
import { MORE_TEMPO, tempoOf } from "../src/touch/tempi.ts";
import { PIECE_SOUND } from "../src/touch/piece-sound.ts";
import { startTick, voicesFrom } from "../src/touch/voice-mode.ts";
import { readMusicXml } from "../tools/touch/musicxml.ts";
import { applyMutopiaSigns, readXmlPiece, SPECS } from "../tools/touch/more-bach.ts";
import { VOICE_SCORES } from "../src/bench/voice-ease.ts";

await loadExtras();

const ROOT = new URL("../", import.meta.url);
const IDS = [1, 2, 3, 4, 5, 6, 7].map((n) => `bwv816-${n}`);
const MOVEMENTS = ["Allemande", "Courante", "Sarabande", "Gavotte", "Bourrée", "Loure", "Gigue"];
/** What the print has of each dance: bars in the first and the second half, the upbeat's ticks (0: none), the bar's ticks, the metre. */
const PRINT: Record<string, { a: number; b: number; P: number; bar: number; meter: string }> = {
  "bwv816-1": { a: 12, b: 12, P: 480, bar: 7680, meter: "4/4" },
  "bwv816-2": { a: 16, b: 16, P: 480, bar: 5760, meter: "3/4" },
  "bwv816-3": { a: 16, b: 24, P: 0, bar: 5760, meter: "3/4" },
  "bwv816-4": { a: 8, b: 16, P: 3840, bar: 7680, meter: "4/4" },
  "bwv816-5": { a: 10, b: 20, P: 1920, bar: 7680, meter: "4/4" },
  "bwv816-6": { a: 8, b: 8, P: 2880, bar: 11520, meter: "6/4" },
  "bwv816-7": { a: 24, b: 32, P: 480, bar: 5760, meter: "12/16" },
};
/** The file's first measure of each dance (global, from 1) and the measures the file writes for it (repeats written out). */
const START: Record<string, [first: number, measures: number]> = {
  "bwv816-1": [1, 49],
  "bwv816-2": [50, 65],
  "bwv816-3": [116, 80],
  "bwv816-4": [197, 49],
  "bwv816-5": [246, 61],
  "bwv816-6": [307, 33],
  "bwv816-7": [340, 113],
};

const piece = (id: string) => fugueById(id);
const total = (f: TouchFugue) => f.voices.flat().length + (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);

test("D1085: seven dances, the real names, in the MORE tab's own section and nowhere in the main game", () => {
  assert.deepEqual(MORE_BACH.filter((f) => f.collection === "suite" && f.id.startsWith("bwv816-")).map((f) => f.id), IDS);
  const sec = MORE_SECTIONS.find((s) => s.id === "suite")!;
  assert.equal(sec.title, "FRENCH SUITE 5");
  assert.deepEqual(sec.ids, IDS);
  IDS.forEach((id, i) => {
    const f = piece(id);
    assert.equal(f.title, `French Suite No. 5 in G major, ${MOVEMENTS[i]}`);
    assert.equal(f.bwv, "816");
    assert.equal(f.key, "G");
    assert.equal(f.number, i + 1);
    assert.equal(f.meter, PRINT[id].meter);
    assert.equal(liteTabOf(id), "MORE", `${id}: only under MORE`);
    assert.match(f.credit!, /VERITS99.*CC0.*MUTOPIA/);
    assert.equal(f.source, "https://musescore.com/user/13172/scores/764746");
  });
  // MORE is behind the unlock: without it the tab bar never lists it.
  const open = liteTabs().map(([t]) => t);
  assert.ok(!open.includes("MORE") && LITE_TABS.some(([t]) => t === "MORE"), `players see ${open.join(", ")}`);
});

test("D1085: the file's repeats are taken once, the bars numbered as the print numbers them (the upbeat is bar 0)", () => {
  for (const id of IDS) {
    const f = piece(id);
    const { a, b, P, bar } = PRINT[id];
    const nums = f.bars.map((x) => x.n);
    assert.deepEqual(nums, Array.from({ length: a + b + (P ? 1 : 0) }, (_, i) => (P ? i : i + 1)), id);
    assert.equal(f.bars.at(-1)!.n, a + b, `${id}: ${a} + ${b} bars`);
    assert.equal(f.bars[0].n, P ? 0 : 1);
    // Every bar a bar long (the upbeat bar its own length); the whole piece is the bars and the upbeat.
    for (let i = P ? 1 : 0; i + 1 < f.bars.length; i++) assert.equal(f.bars[i + 1].on - f.bars[i].on, bar, `${id}: bar ${f.bars[i].n}`);
    if (P) assert.equal(f.bars[1].on, P, `${id}: the upbeat`);
    assert.equal(f.length, P + (a + b) * bar, `${id}: length`);
    assert.equal(f.barTicks, bar);
  }
});

test("D1085: every source note is in the game (the notes of the file, counted per dance, bar by bar), none added", () => {
  const x = readMusicXml(new URL("data/sources/bach-816/pdmx/764746.mxl", ROOT).pathname);
  const notes = x.parts[0].notes;
  // The print's bars (each half's last bars from the file's second time, which carries the next half's upbeat), by the file's measures.
  const lost: Record<string, number> = { "bwv816-1": 1, "bwv816-7": 1 };
  for (const s of SPECS.filter((q) => q.id.startsWith("bwv816"))) {
    let source = 0;
    let bars = 0;
    for (const [fb, tb, skip] of s.xmlRanges!) {
      const a = x.measures[fb - 1].on + (skip ?? 0);
      const z = x.measures[tb]?.on ?? x.length;
      source += notes.filter((n) => n[0] >= a && n[0] < z).length;
      bars += tb - fb + 1;
    }
    const f = piece(s.id);
    assert.equal(bars, f.bars.length, `${s.id}: the ranges' measures are the piece's bars`);
    // The only notes not kept: the unison of two layers struck together (D363's rule: nothing sounds twice as loud).
    assert.equal(source - total(f), lost[s.id] ?? 0, `${s.id}: ${source} source notes, ${total(f)} in the game`);
    // And the measures counted are what the file writes for the dance less its repeats: the file's measures, the print's once through.
    const [, measures] = START[s.id];
    const { a, b, P } = PRINT[s.id];
    assert.equal(measures, (P ? 1 : 0) + 2 * a + 2 * b, `${s.id}: the file writes both halves twice`);
  }
});

test("D1085: where the file writes a half twice, the game plays it once: the notes of each half are the file's first time through (bar 12 of the Allemande from the second time, with the upbeat to the second half)", () => {
  const f = piece("bwv816-1");
  // The file's second time of the bar before the second half ends on F#5 (the upbeat to bar 13); its first time on B4 (the upbeat to bar 1).
  const bar12 = f.bars.find((x) => x.n === 12)!.on;
  const top = f.voices[0].filter((n) => n[0] >= bar12 + 7200 && n[0] < bar12 + 7680);
  assert.deepEqual(top.map((n) => n[2]), [78], "the F#5 that leads into the second half");
  // The last bar is the file's last (the half's second time, the final bar): its bass is G2.
  const last = f.bars.at(-1)!.on;
  assert.ok(f.voices[2].some((n) => n[0] === last + 3840 && n[2] === 43), "G2 held in the bass at the end");
  // The Allemande's bar 1 has the middle voice's first G3 (the file's second time, as Mutopia's print).
  assert.ok(f.voices[1].some((n) => n[0] === 480 && n[2] === 55), "G3 at the start of bar 1");
});

test("D1085: the ornament signs of the print (Mutopia's list, public domain) sit on the file's plain notes; written-out ornaments stay notes, nothing is added", () => {
  const list = JSON.parse(readFileSync(new URL("data/sources/bach-suites-ornaments/french-suite-5.ornaments.json", ROOT), "utf8")).movements as Record<string, { signs: [number, string, string, string[], boolean, string, string][] }>;
  const names = ["allemande", "courante", "sarabande", "gavotte", "bourree", "loure", "gigue"];
  // [signs put on a plain note, signs on notes the file writes out, signs in the second time through only]: per dance.
  const WANT: Record<string, [number, number, number]> = {
    "bwv816-1": [1, 7, 8],
    "bwv816-2": [0, 0, 0],
    "bwv816-3": [0, 27, 27],
    "bwv816-4": [1, 0, 1],
    "bwv816-5": [2, 6, 8],
    "bwv816-6": [0, 4, 4],
    "bwv816-7": [1, 0, 1],
  };
  IDS.forEach((id, i) => {
    const s = SPECS.find((q) => q.id === id)!;
    const r = readXmlPiece(s);
    const res = applyMutopiaSigns(s, r);
    const signs = list[names[i]].signs.filter((row) => !row[4]);
    assert.deepEqual([res.put, res.written, res.outside], WANT[id], id);
    assert.equal(res.put + res.written + res.outside + res.unplayed.length, signs.length, `${id}: every sign of the list accounted for`);
    // In the game: each sign on a note of the voice it names, at its place; nothing else carries a sign but the file's own small notes.
    const f = piece(id);
    for (const [v, on, g] of f.ornaments ?? []) {
      assert.ok(f.voices[v].some((n) => n[0] === on), `${id}: an ornament on a note (voice ${v}, ${on})`);
      assert.ok(typeof g === "string");
    }
    const withSign = (f.ornaments ?? []).filter((o) => o[2]).length;
    assert.equal(withSign, res.put, `${id}: the signs in the piece are those put`);
  });
  // The signs the print has that play: the Allemande's trill on C#5 (bar 8), the Gavotte's short trill on F#5 (bar 23), the Bourrée's turn on D#5 (bar 17) and short trill on A4 (bar 29), the Gigue's short trill on C#5 (bar 6).
  const sign = (id: string, bar: number, midi: number) => {
    const f = piece(id);
    const on = f.bars.find((b) => b.n === bar)!.on;
    return (f.ornaments ?? []).filter((o) => o[1] >= on && o[1] < on + f.barTicks && f.voices[o[0]].some((n) => n[0] === o[1] && n[2] === midi)).map((o) => o[2]);
  };
  assert.deepEqual(sign("bwv816-1", 8, 73), ["T"]);
  assert.deepEqual(sign("bwv816-4", 23, 78), ["W"]);
  assert.deepEqual(sign("bwv816-5", 17, 75), ["S"]);
  assert.deepEqual(sign("bwv816-5", 29, 69), ["W"]);
  assert.deepEqual(sign("bwv816-7", 6, 73), ["W"]);
  // The Loure's seven small notes (appoggiaturas) come with the file, as the print's small notes.
  assert.equal((piece("bwv816-6").ornaments ?? []).filter((o) => o[4]?.length).length, 7);
  assert.equal((piece("bwv816-3").ornaments ?? []).filter((o) => o[4]?.length).length, 1);
});

test("D1085: each half's repeat is defined by the print's bars (REPEAT, D1081/D1082), the halves tiling the dance; both halves' buttons work", () => {
  for (const id of IDS) {
    const f = piece(id);
    const { a, b, P } = PRINT[id];
    assert.equal(f.repeats!.length, 2, id);
    const [r1, r2] = f.repeats!;
    assert.deepEqual([r1.fromBar, r1.toBar, r2.fromBar, r2.toBar], [P ? 0 : 1, a, a + 1, a + b], id);
    // Each half ends before the next half's upbeat (its last bar's tail), which is where the repeat goes back to.
    assert.equal(r1.from, 0, id);
    assert.equal(r1.to, f.bars.find((x) => x.n === a + 1)!.on - P, `${id}: first half ends before the upbeat`);
    assert.equal(r2.from, r1.to, `${id}: the second half begins with its upbeat`);
    // D2097: the last half turns back after a whole number of bars, so before the upbeat the last bar is short of; no note begins after the turn.
    assert.equal((r2.to - r2.from) % f.barTicks, 0, `${id}: the second half is whole bars`);
    assert.ok(f.length - r2.to >= 0 && f.length - r2.to <= P, id);
    assert.ok(r1.to > r1.from && r2.to > r2.from);
    // The upbeat itself is in the bar before (a note or notes struck there), unless there is none.
    if (P) assert.ok(f.voices.some((v) => v.some((n) => n[0] >= r1.to && n[0] < r1.to + P)), `${id}: the second half's upbeat sounds`);
    // The button: on with the flag, both halves (D2097: the last one too, which ends the dance only on its second pass).
    const was = MECH.repeat;
    try {
      MECH.repeat = false;
      assert.deepEqual(repeatSectionsOf(f), []);
      MECH.repeat = true;
      assert.deepEqual(repeatSectionsOf(f), [r1, r2].map(({ from, to }) => ({ from, to })), id);
    } finally {
      MECH.repeat = was;
    }
  }
});

test("D1085: tempo: one pace a dance, no tempo map; the real names; the default sound", () => {
  const maps = JSON.parse(readFileSync(new URL("data/tempi/tempo-maps.json", ROOT), "utf8")) as Record<string, unknown>;
  for (const id of IDS) {
    assert.ok(!(id in maps), `${id}: no tempo map`);
    const t = MORE_TEMPO[id];
    assert.ok(t && t.flag === "editorial" && t.normal >= 40 && t.normal <= 140 && tempoOf(id) === t.normal, id);
    assert.equal(PIECE_SOUND[id], "harpsichordSampled", `${id}: the existing sound, no new voicing`);
    assert.ok(VOICE_SCORES[id]?.length === piece(id).voices.length, `${id}: voice scores baked`);
  }
  assert.deepEqual(IDS.map((id) => MORE_TEMPO[id].median), [66, 104, 60, 120, 132, 56, 132]);
});

test("D1085: the voices offered are the two-thumb fit's: both hands where the fit is A, the top line where it is B; no lockstep inner filler (D1733: the Allemande and Sarabande middle voices are too sparse to offer, 0.8 and 0.9 notes a second)", () => {
  assert.deepEqual(IDS.map((id) => voicesFrom(piece(id), 0)), [[0, 2], [0, 1], [0, 2], [0], [0, 1], [0], [0, 1, 2]]);
  for (const id of IDS) {
    const f = piece(id);
    for (const v of voicesFrom(f, 0)) {
      const sec = (f.length / f.tpq) * (60 / tempoOf(id));
      assert.ok(f.voices[v].length / sec > 1, `${id} voice ${v}: not a dull line (${(f.voices[v].length / sec).toFixed(2)} notes a second)`);
    }
  }
});

// --- Every dance played through in the engine, each offered voice, every note right on time (as more-bach.test.ts's playThrough).
const [W, H] = [800, 400];
const ROWS: Rows = { yOf: (s) => 900 - s * 16, stepAt: (y) => Math.round((900 - y) / 16), rowH: 16, xOf: () => W / 2 };
function fakeChip(clock: { t: number }) {
  return {
    ctx: { get currentTime() { return clock.t; } },
    heard: () => clock.t,
    note: () => ({ stop: () => {}, bend: () => {}, glide: () => {}, muffle: () => {}, dyn: () => {} }),
    swoosh: () => {},
    tick: () => {},
  } as unknown as Chip;
}
function playThrough(id: string, voice: number) {
  const f = piece(id);
  const clock = { t: 0 };
  const g = new ProtoGame(f, [voice], startTick(f, 0), protoById("ladder"), { bpm: tempoOf(id), legato: false }, fakeChip(clock));
  g.rows = ROWS;
  const runTo = (t: number) => {
    while (clock.t < t - 0.05) (clock.t += 0.05), g.step();
    clock.t = Math.max(clock.t, t);
  };
  const tr = g.tracks[0];
  const heads = tr.notes.map((n, i) => (n.ride || (i > 0 && tr.notes[i - 1].on === n.on) ? -1 : i)).filter((i) => i >= 0);
  let k = 0;
  for (const i of heads) {
    const n = tr.notes[i];
    const t0 = g.timeAt(n.on);
    runTo(t0);
    g.step();
    const top = Math.max(...tr.notes.filter((x) => x.on === n.on).map((x) => x.step));
    const c: Contact = { side: "left", x: W * 0.1, y: ROWS.yOf(top), w: W, h: H };
    g.down(++k, c, performance.now());
    runTo(t0 + 0.02);
    g.up(k, performance.now());
  }
  runTo(g.timeAt(g.end + 1));
  g.step();
  return g.results();
}

test("D1085: every dance plays through in the engine, each voice offered, every note right on time", () => {
  for (const id of IDS)
    for (const v of voicesFrom(piece(id), 0)) {
      const r = playThrough(id, v);
      assert.ok(r.of > 40 && r.right === r.of, `${id} v${v}: ${r.right}/${r.of} (wrong ${r.wrong}, missed ${r.missed})`);
    }
});

// --- REPEAT on the real dances: the first half again, once; and two sections one after the other (the engine's new way, D1085).
const HOME = KEY_ROWS.find((r) => r.codes.includes("KeyA"))!.codes;
void HOME;
function repeatRun(id: string, sections: { from: number; to: number }[], press: boolean[], bpm = 140) {
  const was = MECH.repeat;
  MECH.repeat = true;
  try {
    const f = piece(id);
    const clock = { t: 0 };
    const heard: number[] = [];
    const chip = {
      ctx: { get currentTime() { return clock.t; } },
      heard: () => clock.t,
      visual: 0,
      note: (midi: number, at: number) => (heard.push(at), { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} }),
      swoosh() {},
      tick() {},
    } as unknown as Chip;
    const last = sections.at(-1)!.to + beatOf(f).ticks * 6;
    const g = new ProtoGame(f, 1, 0, protoById("keys"), { bpm, legato: false, easy: "leaps", fail: false, until: last, repeat: sections } as never, chip);
    const passes: number[] = [];
    const jumps: number[] = [];
    let prev = 0;
    let decided = -1;
    for (let n = 0; n < 240 * 200 && g.now <= last; n++, clock.t += 1 / 240) {
      if (g.step()) break;
      // The section in hand, and whether it is pressed (once, when its button first shows).
      const sec = g.repeatSection;
      const si = sec ? sections.findIndex((x) => x.from === sec.from) : -1;
      if (g.repeatView() === "offered" && si >= 0 && si !== decided) {
        decided = si;
        if (press[si]) g.pressRepeat();
      }
      // (the count-in's own clock starts below zero)
      if (prev > 0 && g.now < prev - 1) jumps.push(prev);
      prev = g.now;
      if (passes.at(-1) !== g.repeatPass) passes.push(g.repeatPass);
    }
    return { passes, jumps, sections, f, g };
  } finally {
    MECH.repeat = was;
  }
}

test("D1085: REPEAT on the real dances: pressed in the first half, the clock goes back to the start once and the dance goes on; unpressed, nothing jumps", () => {
  for (const id of ["bwv816-1", "bwv816-2", "bwv816-3", "bwv816-4", "bwv816-5", "bwv816-6", "bwv816-7"]) {
    const f = piece(id);
    const [r1] = f.repeats!;
    const pressed = repeatRun(id, [{ from: r1.from, to: r1.to }], [true]);
    assert.equal(pressed.jumps.length, 1, `${id}: one jump back`);
    assert.ok(Math.abs(pressed.jumps[0] - r1.to) < 400, `${id}: from the end of the first half (${pressed.jumps[0]} vs ${r1.to})`);
    assert.deepEqual(pressed.passes.slice(0, 3), [1, 2, 3], id);
    const not = repeatRun(id, [{ from: r1.from, to: r1.to }], [false]);
    assert.equal(not.jumps.length, 0, `${id}: not pressed, no jump`);
  }
});

test("D1085: two sections of one piece are offered one after the other: each pressed, two jumps; the second's button only after the first is over", () => {
  const f = piece("bwv816-1");
  const [r1] = f.repeats!;
  // The second half made shorter for the test (its real end is the piece's: D2097 tests that).
  const second = { from: r1.to, to: r1.to + 6 * f.barTicks };
  const both = repeatRun("bwv816-1", [{ from: r1.from, to: r1.to }, second], [true, true]);
  assert.equal(both.jumps.length, 2, "two jumps back");
  assert.ok(Math.abs(both.jumps[0] - r1.to) < 400 && Math.abs(both.jumps[1] - second.to) < 400, `${both.jumps}`);
  assert.deepEqual(both.passes.slice(0, 5), [1, 2, 1, 2, 3], "pass 1, 2 of the first, the second begins as the first is over, pass 1, 2, 3 of it");
  const onlySecond = repeatRun("bwv816-1", [{ from: r1.from, to: r1.to }, second], [false, true]);
  assert.equal(onlySecond.jumps.length, 1);
  assert.ok(Math.abs(onlySecond.jumps[0] - second.to) < 400);
  const none = repeatRun("bwv816-1", [{ from: r1.from, to: r1.to }, second], [false, false]);
  assert.equal(none.jumps.length, 0);
});
