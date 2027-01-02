/**
 * D2092 (the owner, 6 Dec: "missed notes stay silent; when a game-played instrument doubles the player's line, it is silent for that missed
 * note too"): a doubling instrument (BandVoice.as) of the played line waits for the player's note, sounds with it, and is silent for a note
 * missed, that note only. LISTEN and the doublings of the game's own lines are as written.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { protoById } from "../src/bench/protos.ts";
import { doublingFate, mergeDoublings } from "../src/bench/game/doublings.ts";
import type { OtherNote } from "../src/touch/voice-mode.ts";
import { setPreset } from "../src/touch/sound.ts";

await loadExtras();

/** One played line of four notes, doubled by seat 1 on an organ fugue's pedal (BWV 578, voice 3, the 16′ reed). */
function game(played: number, opts: Record<string, unknown> = {}) {
  setPreset("chamberOrgan");
  const clock = { t: 0 };
  const log: { midi: number; at: number; dur: number }[] = [];
  const chip = {
    ctx: { get currentTime() { return clock.t; } },
    heard: () => clock.t,
    note: (midi: number, at: number, dur: number) => (log.push({ midi, at, dur }), { stop: () => {}, bend: () => {}, glide: () => {}, muffle: () => {}, dyn: () => {} }),
    chime: () => {}, swoosh: () => {}, tick: () => {},
  } as unknown as Chip;
  const g = new ProtoGame(fugueById("bwv578"), played, 0, protoById("keys"), { bpm: 72, legato: false, easy: "leaps", ...opts }, chip);
  return { g, clock, log };
}

/** Runs to just past the played line's fourth note; each note struck (`strike(i)` seconds after its time) or left. Returns the doublings heard, by onset. */
function run(played: number, strike: (i: number) => number | null, opts = {}) {
  const { g, clock, log } = game(played, opts);
  const seats = g.others.filter((n) => n.as);
  assert.ok(seats.length > 4, "doubled");
  // Only the doublings are left for the game to play: what the chip hears is theirs, or the player's.
  const keep = g.others.map((n) => !!n.as);
  (g as { others: OtherNote[] }).others = g.others.filter((_, i) => keep[i]);
  (g as unknown as { shapes: unknown[] }).shapes = g.shapes.filter((_, i) => keep[i]);
  const ons = [...new Set(g.notes.filter((n) => !n.ride).map((n) => n.on))].slice(0, 5);
  const heard = new Map<number, { at: number; end: number }[]>();
  const step = () => {
    const before = log.length;
    g.step();
    for (const n of log.slice(before)) {
      const o = g.others.filter((x) => x.midi === n.midi).sort((a, b) => Math.abs(g.timeAt(a.on) - n.at) - Math.abs(g.timeAt(b.on) - n.at))[0];
      heard.set(o.on, [...(heard.get(o.on) ?? []), { at: n.at, end: n.at + n.dur }]);
    }
  };
  let id = 0;
  ons.forEach((on, i) => {
    const d = strike(i);
    const to = g.timeAt(on) + (d ?? 0);
    while (clock.t < to - 0.02) (clock.t += 0.02), step();
    if (d === null) return;
    clock.t = Math.max(clock.t, to);
    step();
    g.keyDown(++id, { velocity: 0.5, code: "Space" }, performance.now());
    const j = g.notes.findIndex((n) => n.on === on);
    // The key itself is not what is tested: the note counts as struck.
    for (const n of g.notes) if (n.on === on) Object.assign(n, { state: "hit", at: on, wrong: undefined });
    assert.ok(j >= 0);
    g.keyUp(id, performance.now());
  });
  const end = g.timeAt(ons[4]) + 0.6;
  while (clock.t < end) (clock.t += 0.02), step();
  return { g, ons, heard };
}

test("a note struck brings its doubling, with the strike; a note missed silences it, that note only", () => {
  const { g, ons, heard } = run(3, (i) => (i === 2 ? null : i === 1 ? 0.06 : 0));
  for (const i of [0, 1, 3]) assert.ok(heard.has(ons[i]), `note ${i} doubled`);
  assert.equal(heard.has(ons[2]), false, "the missed note's doubling silent");
  assert.equal(g.notes.find((n) => n.on === ons[2])!.state, "miss");
  const late = heard.get(ons[1])![0].at - g.timeAt(ons[1]);
  assert.ok(late > 0.03 && late < 0.12, `with the late strike: ${late}`);
});

test("nothing struck: no doubling of the played line at all", () => {
  assert.equal(run(3, () => null).heard.size, 0);
});

test("another voice's player, and LISTEN: the doubling as written", () => {
  for (const [played, opts] of [[0, {}], [3, { allBand: true }]] as const) {
    const { g, clock, log } = game(played, opts);
    (g as { others: OtherNote[] }).others = g.others.filter((n) => n.as);
    const first = g.timeAt(g.others[0].on);
    while (clock.t < first + 0.1) (clock.t += 0.02), g.step();
    assert.ok(log.some((n) => n.midi === g.others[0].midi && Math.abs(n.at - first) < 0.05), `${played}`);
  }
});

test("the rule: struck, waiting, missed, struck wrong, at rest, and a doubling shared with a line of the game's", () => {
  const n = (on: number, dur: number, state: string) => ({ on, dur, midi: 60, step: 0, long: false, state });
  const g = { tracks: [{ voice: 0, notes: [n(0, 10, "hit"), n(10, 10, "miss"), n(20, 10, "pending"), n(40, 10, "miss")] }] } as never;
  const o = (on: number, extra: object = {}): OtherNote => ({ on, dur: 5, midi: 72, step: 0, voice: 0, band: true, as: { seat: 4, gain: 1 }, ...extra });
  assert.deepEqual([0, 5, 10, 15, 20, 30, 40].map((t) => doublingFate(g, o(t))), ["go", "go", "silent", "silent", "wait", "go", "silent"]);
  assert.equal(doublingFate(g, o(10, { voice: 1 })), "go", "another line's");
  assert.equal(doublingFate(g, o(10, { with: [0, 1] })), "go", "shared with a line of the game's");
  assert.equal(doublingFate(g, o(10, { as: undefined })), "go", "not a doubling");
});

test("a merged doubling remembers every line it sounds with", () => {
  setPreset("chamberOrgan");
  const of = (voice: number): OtherNote => ({ on: 0, dur: 5, midi: 60, step: 0, voice, band: true, as: { seat: 4, gain: 1 } });
  const m = mergeDoublings([of(3), of(2), of(3)], 4);
  assert.equal(m.length, 1);
  assert.deepEqual([...m[0].with!].sort(), [2, 3]);
});
