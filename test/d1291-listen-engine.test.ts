// D1291-D1293: LISTEN's engine (phase 0): nobody plays (every voice the band's), the notes sounding at a jump carried in, the
// drums' bars kept across a jump, the output's gate for the jump's fades. docs/design/LISTEN-MODE.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { barStart, beatOf, fugueById, type TouchFugue } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { protoById } from "../src/bench/protos.ts";
import { accompaniment } from "../src/touch/voice-mode.ts";

function fake() {
  const clock = { t: 0 };
  const played: { midi: number; at: number }[] = [];
  const clicks: number[] = [];
  const bars: { tick: number; bar: number }[] = [];
  const chip = {
    ctx: { get currentTime() { return clock.t; } },
    heard: () => clock.t,
    note: (midi: number, at: number) => (played.push({ midi, at }), { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} }),
    voiceNote: (midi: number, at: number) => (played.push({ midi, at }), { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} }),
    swoosh() {}, chime() {},
    tick: (at: number) => void clicks.push(at),
    groove: (_at: number, _s: number, _ib: number, bar: number, _pb: number, _c: boolean, x: { tick: number }) => (bars.push({ tick: x.tick, bar }), false),
  } as unknown as Chip;
  return { chip, clock, played, clicks, bars };
}
const listen = (f: TouchFugue, from: number, chip: Chip, carry = false) => new ProtoGame(f, [0], from, protoById("ladder"), { bpm: 90, legato: false, fail: false, allBand: true, carry }, chip);
const run = (g: ProtoGame, clock: { t: number }, untilS: number) => {
  for (; clock.t < untilS; clock.t += 0.02) if (g.step()) break;
};
const held = (f: TouchFugue, at: number) => f.voices.flatMap((ns, v) => ns.filter(([on, d]) => on < at && on + d > at).map(([on, d, midi]) => ({ v, on, d, midi })));

test("D1291: LISTEN (allBand): every note of every voice is the band's, the played voice's too", () => {
  for (const id of ["wtc1f01", "wtc1f04", "wtc2f09"]) {
    const f = fugueById(id);
    const { chip } = fake();
    const g = listen(f, 0, chip);
    const band = new Set(g.others.map((n) => `${n.voice}:${n.on}:${n.midi}`));
    const all = f.voices.flatMap((ns, v) => ns.map(([on, , midi]) => `${v}:${on}:${midi}`));
    assert.equal(all.filter((k) => !band.has(k)).length, 0, `${id}: every written note in the band`);
    assert.ok(g.others.some((n) => n.voice === 0), `${id}: the played voice too`);
  }
});

test("D1291: LISTEN sounds the played voice by the band, marks its track played, clicks no count-in, and starts within a beat", () => {
  const f = fugueById("wtc1f01");
  const { chip, clock, played, clicks } = fake();
  const g = listen(f, 0, chip);
  const beat = beatOf(f).ticks ?? f.tpq;
  assert.ok(g.start >= -beat && g.start < 0, "a lead of at most a beat");
  run(g, clock, 12);
  const due = g.tracks[0].notes.filter((n) => n.on < g.now - f.tpq);
  assert.ok(due.length > 3, "some of the played voice's notes are due");
  assert.ok(due.every((n) => n.state === "hit"), "marked played, never missed");
  for (const n of due) assert.ok(played.some((p) => p.midi === n.midi && Math.abs(p.at - g.timeAt(n.on)) < 0.08), `the played voice's ${n.midi} at its time, by the band`);
  assert.equal(clicks.length, 0, "no click");
  assert.equal(g.failedAt, null);
});

test("D1292: carry: the notes sounding at the start tick sounded from it for what is left of them; without carry, none", () => {
  const f = fugueById("wtc1f04");
  const bar = [20, 40, 60, 80, 102].find((b) => held(f, barStart(f, b)).length >= 2)!;
  const at = barStart(f, bar);
  const h = held(f, at);
  const plain = accompaniment(f, at, -1);
  const kept = accompaniment(f, at, -1, true);
  assert.equal(plain.filter((n) => n.on < at || n.carried).length, 0, "no carry: nothing before the start");
  const carried = kept.filter((n) => n.carried);
  assert.equal(carried.length, h.length, `bar ${bar}: every held note carried`);
  for (const x of h) assert.ok(carried.some((n) => n.voice === x.v && n.midi === x.midi && n.on === at && n.on + n.dur === x.on + x.d), "from the start tick to its own end");
  assert.equal(kept.length - carried.length, plain.length, "the rest as before");
  // In the game: carried only when asked.
  const { chip } = fake();
  assert.equal(listen(f, at, chip).others.filter((n) => n.carried).length, 0);
  assert.equal(listen(f, at, chip, true).others.filter((n) => n.carried).length, h.length);
});

test("D1291: a run begun mid-piece gives the drums the same bar of the pattern as a whole run", () => {
  const f = fugueById("wtc1f04");
  const whole = fake();
  run(listen(f, 0, whole.chip), whole.clock, 40);
  const mid = fake();
  run(listen(f, barStart(f, 9), mid.chip), mid.clock, 14);
  const byTick = new Map(whole.bars.map((b) => [b.tick, b.bar]));
  const shared = mid.bars.filter((b) => byTick.has(b.tick));
  assert.ok(shared.length > 8, "beats in common");
  for (const b of shared) assert.equal(b.bar, byTick.get(b.tick), `tick ${b.tick}`);
});

test("D1293: the output's gate: the last stage before the speakers, at 1; jumpOut and jumpIn move only it", () => {
  const src = readFileSync(new URL("../src/touch/chip.ts", import.meta.url), "utf8");
  assert.match(src, /\.connect\(ceiling\)\.connect\(gate\)\.connect\(ctx\.destination\)/);
  assert.match(src, /gate\.gain\.value = 1;/);
  const uses = [...src.matchAll(/this\.gate\.gain/g)].length;
  assert.equal(uses, 2, "touched only by jumpOut and jumpIn");
});
