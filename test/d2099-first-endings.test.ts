/**
 * D2099, FIRST ENDINGS (first-endings.ts): a repeated section whose end is written twice sounds, and is drawn, with its first ending the
 * first time and its second the second; not repeated, or the button pressed and pressed again, it is the piece as it always was.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, type TouchFugue } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import { MECH } from "../src/bench/mechanics.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { KEY_ROWS, protoById } from "../src/bench/protos.ts";
import { repeatSectionsOf } from "../src/bench/repeat.ts";
import { withFirstEnding } from "../src/bench/game/first-endings.ts";
import { RepeatDraw } from "../src/bench/repeat-view.ts";

await loadExtras();
const HOME = KEY_ROWS.find((r) => r.codes.includes("KeyA"))!.codes;
const f = fugueById("bwv808-5");
const rp = f.repeats![0];
const at = rp.first!.from;

/** The piece played; `at(g)` is asked at each step and may press the button. */
function play(p: TouchFugue, o: { voice?: number; repeat?: boolean; presses?: number; strike?: (on: number, pass: number) => boolean; each?: (g: ProtoGame) => void }) {
  const was = MECH.repeat;
  MECH.repeat = true;
  try {
    const clock = { t: 0 };
    const notes: { midi: number; at: number }[] = [];
    const chip = {
      ctx: { get currentTime() { return clock.t; } },
      heard: () => clock.t,
      visual: 0,
      note: (midi: number, when: number) => (notes.push({ midi, at: when }), { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} }),
      swoosh() {},
      tick() {},
      groove: () => true,
    } as unknown as Chip;
    const g = new ProtoGame(p, o.voice ?? p.playable?.[0] ?? 0, 0, protoById("keys"), { bpm: 160, legato: false, easy: "leaps", fail: false, ...(o.repeat === false ? {} : { repeat: repeatSectionsOf(p).slice(0, 1) }) } as never, chip);
    g.wall = () => 0;
    let left = o.presses ?? 0;
    let id = 0;
    let over = false;
    for (let n = 0; n < 240 * 600 && !over; n++, clock.t += 1 / 240) {
      over = g.step();
      if (left && ["offered", "latched"].includes(g.repeatView())) (left--, assert.equal(g.pressRepeat(), true));
      o.each?.(g);
      const i = o.strike ? g.next() : -1;
      if (i >= 0 && g.now >= g.notes[i].on && o.strike!(g.notes[i].on, g.repeatPass === 2 ? 2 : 1)) {
        g.keyDown(++id, { velocity: 0.5, code: g.moves[i].dir === 0 && !g.isFree(i) ? "Space" : HOME[g.lanes[i]] }, 0);
        g.keyUp(id, 0);
      }
    }
    assert.ok(over, "it ends");
    return { g, notes };
  } finally {
    MECH.repeat = was;
  }
}
const midis = (ns: { midi: number; at: number }[], from: number, to: number) => ns.filter((n) => n.at >= from - 0.03 && n.at < to - 0.03).sort((a, b) => a.at - b.at || a.midi - b.midi).map((n) => n.midi);
const grade = (g: ProtoGame) => g.tracks.map((t) => t.notes.map((n) => `${n.on} ${n.midi} ${n.state}`));

test("D2099: Gavotte I of the G minor English Suite: C B flat A back to the start, F G A on to the second half", () => {
  const left = (vs: number[][][]) => vs.flat().filter(([on]) => on >= at && on < rp.to).map(([, , midi]) => midi);
  assert.deepEqual(left(rp.first!.voices), [48, 46, 45]);
  const { g, notes } = play(f, { presses: 1 });
  const span = (rp.to - rp.from) / g.tps;
  const [a, z] = [g.timeAt(at), g.timeAt(rp.to)];
  // g's clock at the end has gone round once: the second pass's times.
  const second = midis(notes, a, z);
  const first = midis(notes, a - span, z - span);
  const low = (xs: number[]) => xs.filter((m) => m <= 57);
  const own = play(f, { repeat: false });
  assert.deepEqual(second, midis(own.notes, own.g.timeAt(at), own.g.timeAt(rp.to)), "the second as the piece has it");
  assert.notDeepEqual(first, second);
  for (const m of [48, 46, 45]) assert.ok(low(first).includes(m), `${m} the first time`);
});

for (const [presses, what] of [[0, "not pressed"], [2, "pressed and pressed again"]] as const)
  test(`D2099: the button ${what}: every note where the piece without repeats has it`, () => {
    const r = play(f, { presses });
    const own = play(f, { repeat: false });
    assert.deepEqual(r.notes, own.notes);
    assert.deepEqual(grade(r.g), grade(own.g));
  });

test("D2099: the first ending comes in as the button is pressed, a beat before the thumbs reach it, and goes at the sign", () => {
  let pressed = -1;
  let out = -1;
  play(f, {
    presses: 1,
    each: (g) => {
      const e = g.endings[0];
      if (e.in && pressed < 0) pressed = g.now;
      if (pressed >= 0 && out < 0 && !e.in) (out = g.now, assert.equal(g.repeatPass, 2));
    },
  });
  assert.ok(pressed >= rp.from && pressed <= at - 1920, `pressed at ${pressed}`);
  assert.ok(out >= rp.from && out < rp.from + 1920, "back at the section's start");
});

for (const voice of f.playable ?? [0]) {
  test(`D2099: line ${voice}: the grade is the first pass's, its own ending's notes among them; the second pass counts for nothing`, () => {
    const all = play(f, { voice, presses: 1, strike: (_, pass) => pass === 1 }).g;
    const both = play(f, { voice, presses: 1, strike: () => true }).g;
    const none = play(f, { voice, presses: 1, strike: (on, pass) => pass === 2 || on >= rp.to }).g;
    // The score sheet reads the first ending.
    const as = withFirstEnding(f, rp.first!, rp.to);
    const want = new ProtoGame(as, voice, 0, protoById("keys"), { bpm: 160, legato: false, easy: "leaps", fail: false } as never, { ctx: { currentTime: 0 }, heard: () => 0, visual: 0 } as unknown as Chip);
    assert.deepEqual(both.notes.map((n) => [n.on, n.midi]), want.notes.map((n) => [n.on, n.midi]));
    assert.equal(both.moves.length, both.notes.length);
    const inIt = (g: ProtoGame) => g.notes.filter((n) => n.on >= rp.from && n.on < rp.to).map((n) => n.state);
    assert.deepEqual(inIt(both), inIt(all));
    assert.ok(inIt(both).every((s) => s === "hit"), [...new Set(inIt(both))].join());
    assert.ok(inIt(none).every((s) => s !== "hit"));
  });
}

test("D2099: the box: the first ending on the way to the sign, the second after it, the first behind the thumbs as the music goes round", () => {
  const low = (d: { others: { on: number; midi: number }[]; notes: { on: number; midi: number }[] }, from: number, to: number) => [...d.others, ...d.notes].filter((n) => n.on >= from && n.on < to && n.midi <= 57).map((n) => n.midi);
  let draw: RepeatDraw<never> | undefined;
  const span = rp.to - rp.from;
  const seen = { before: "", after: "", behind: "" };
  play(f, {
    presses: 1,
    each: (g) => {
      draw ??= new RepeatDraw({ notes: g.notes, others: g.others, ornaments: new Map() } as never, () => ({ notes: g.notes, others: g.others }) as never);
      const d = draw.view(g.rep) as never;
      if (g.repeatPass === 1 && g.repeatView() === "latched") seen.before = low(d, at, rp.to).join();
      if (g.repeatPass === 2) (seen.after = low(d, at, rp.to).join(), seen.behind ||= low(d, at - span, rp.from).join());
    },
  });
  assert.equal(seen.before, "48,46,45");
  assert.equal(seen.behind, "48,46,45");
  assert.equal(seen.after, "53,55,57");
});
