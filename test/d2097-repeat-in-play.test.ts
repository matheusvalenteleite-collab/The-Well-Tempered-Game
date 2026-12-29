/**
 * D2097: REPEAT for every player, in every piece whose print marks repeats, the last section included. Here: the last section on the real
 * dances (its first pass, pressed, goes round in time and only the second slows and ends), what the box draws as the music goes round
 * (repeat-view.ts), the camera (box-zoom.ts), and the data: every section a whole number of bars. The jump itself: d1081-repeat.test.ts.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, MORE_BACH, type TouchFugue } from "../src/touch/fugue.ts";
import type { Chip } from "../src/touch/chip.ts";
import type { LaneNote } from "../src/touch/lanes.ts";
import type { RepeatRun } from "../src/bench/game/types.ts";
import { MECH } from "../src/bench/mechanics.ts";
import { ProtoGame } from "../src/bench/proto-game.ts";
import { KEY_ROWS, protoById } from "../src/bench/protos.ts";
import { entriesRound, goneRound, RepeatDraw, type Drawn } from "../src/bench/repeat-view.ts";
import { splitDivisi, type SubNote } from "../tools/touch/divisi.ts";

await loadExtras();
const HOME = KEY_ROWS.find((r) => r.codes.includes("KeyA"))!.codes;
const near = (a: number, b: number, e = 1e-5) => Math.abs(a - b) <= e;

interface Beat { at: number; tick: number; inBarBeat: number; end: number }
interface Run { g: ProtoGame; notes: { midi: number; at: number; len: number }[]; beats: Beat[]; seen: { now: number; pass: number; view: string; sec: number }[]; over: boolean }

/** The piece played to its end; `press`: which sections' buttons are pressed (by their number), `strike`: the notes played, by pass. */
function play(f: TouchFugue, o: { repeat?: boolean; press?: number[]; strike?: (i: number, pass: number) => boolean; bpm?: number } = {}): Run {
  const was = MECH.repeat;
  MECH.repeat = true;
  try {
    const clock = { t: 0 };
    const notes: Run["notes"] = [];
    const beats: Beat[] = [];
    const chip = {
      ctx: { get currentTime() { return clock.t; } },
      heard: () => clock.t,
      visual: 0,
      note: (midi: number, at: number, len: number) => (notes.push({ midi, at, len }), { stop() {}, bend() {}, glide() {}, muffle() {}, dyn() {} }),
      swoosh() {},
      tick() {},
      groove: (at: number, _s: number, inBarBeat: number, _bar: number, _per: number, _c: boolean, x: { tick: number; end: number }) => (beats.push({ at, inBarBeat, tick: x.tick, end: x.end }), true),
    } as unknown as Chip;
    const g = new ProtoGame(f, f.playable?.[0] ?? 0, 0, protoById("keys"), { bpm: o.bpm ?? 160, legato: false, easy: "leaps", fail: false, ...(o.repeat === false ? {} : { repeat: f.repeats!.map((r) => ({ from: r.from, to: r.to })) }) } as never, chip);
    g.wall = () => 0;
    const seen: Run["seen"] = [];
    const pressed = new Set<number>();
    let id = 0;
    let over = false;
    for (let n = 0; n < 240 * 900 && !over; n++, clock.t += 1 / 240) {
      over = g.step();
      const sec = g.rep ? f.repeats!.findIndex((r) => r.from === g.rep!.from) : -1;
      const view = g.repeatView();
      seen.push({ now: g.now, pass: g.repeatPass, view, sec });
      if (view === "offered" && o.press?.includes(sec) && !pressed.has(sec)) (pressed.add(sec), assert.equal(g.pressRepeat(), true));
      if (o.strike) {
        const i = g.next();
        if (i >= 0 && g.now >= g.notes[i].on && o.strike(i, g.repeatPass === 2 ? 2 : 1)) {
          g.keyDown(++id, { velocity: 0.5, code: g.moves[i].dir === 0 && !g.isFree(i) ? "Space" : HOME[g.lanes[i]] }, 0);
          g.keyUp(id, 0);
        }
      }
    }
    return { g, notes, beats, seen, over };
  } finally {
    MECH.repeat = was;
  }
}
const heard = (r: Run) => r.notes.map((n) => [n.midi, +n.at.toFixed(6), +n.len.toFixed(6)]);

/** Dances whose last section ends a little before the last note's written end (808-2, 808-3, 808-7), at it (815-5), and a beat past it (1002-3). */
const LAST = ["bwv808-2", "bwv808-3", "bwv815-5", "bwv808-7", "bwv1002-3"];

for (const id of LAST) {
  const f = fugueById(id);
  const rp = f.repeats!.at(-1)!;
  const k = f.repeats!.length - 1;

  test(`D2097: ${id}, REPEAT not pressed: every note where the piece without repeats has it, and each section's button comes and goes`, () => {
    const r = play(f);
    assert.ok(r.over, "it ends");
    assert.deepEqual(heard(r), heard(play(f, { repeat: false })));
    assert.deepEqual([...new Set(r.seen.filter((e) => e.view === "offered").map((e) => e.sec))], f.repeats!.map((_, i) => i));
    assert.ok(r.beats.every((b) => b.end === f.length), "the drums know the end from the start");
  });

  test(`D2097: ${id}, the last section's REPEAT pressed: the first pass keeps its time to the sign, the second slows and ends the piece`, () => {
    const base = play(f, { repeat: false });
    const r = play(f, { press: [k] });
    assert.ok(r.over, "it ends");
    const falls = r.seen.filter((e, i) => i > 0 && e.now < r.seen[i - 1].now - 100);
    assert.equal(falls.length, 1, "the clock goes back once");
    const tps = r.g.tps;
    // Up to the sign the beats are even; the section again begins just as far on as its length.
    const inIt = r.beats.filter((b) => b.tick >= rp.from && b.tick < rp.to);
    const turn = inIt.findIndex((b, i) => i > 0 && b.tick < inIt[i - 1].tick);
    assert.ok(turn > 0, "the section's beats come twice");
    const [first, second] = [inIt.slice(0, turn), inIt.slice(turn)];
    assert.deepEqual(second.map((b) => [b.tick, b.inBarBeat]), first.map((b) => [b.tick, b.inBarBeat]), "the same beats of the bar both times");
    first.forEach((b, i) => i && assert.ok(near(b.at - first[i - 1].at, (b.tick - first[i - 1].tick) / tps), `beat at ${b.tick} in time`));
    assert.ok(near(second[0].at - first[0].at, (rp.to - rp.from) / tps), "no gap and no hurry at the sign");
    assert.ok(second.at(-1)!.at - second.at(-2)!.at > (1.05 * (second.at(-1)!.tick - second.at(-2)!.tick)) / tps, "the second pass slows at the end");
    // The drums are told of no ending on the pass that goes round (once pressed), and of the piece's own on the last.
    assert.equal(first.at(-1)!.end, Infinity);
    assert.ok(second.every((b) => b.end === f.length));
    // The band: the section's notes once more, no note twice at one moment, none lost.
    const again = r.g.others.filter((n) => n.on >= rp.from && n.on < rp.to).length;
    // (A solo violin's one line is the player's: there is no band to count.)
    assert.equal(again > 0, f.voices.length > 1);
    const span = second[0].at - first[0].at;
    const late = base.notes.filter((n) => n.at >= base.g.timeAt(rp.from) - 0.03 && n.at < base.g.timeAt(rp.to) - 0.03).length;
    assert.equal(late > 0, again > 0);
    assert.equal(r.notes.length, base.notes.length + late, "the section's notes sound once more");
    // The second pass is the unrepeated piece's own ending, later by the section's length.
    const key = (n: number[]) => n[1] * 1000 + n[0] / 1000;
    const tail = (ns: Run["notes"], by: number, from: number) => ns.filter((n) => n.at - by >= from + 0.05).map((n) => [n.midi, n.at - by]).sort((a, b) => key(a) - key(b));
    const from = base.g.timeAt(rp.from);
    const want = tail(base.notes, 0, from);
    const got = tail(r.notes, span, from);
    assert.equal(got.length, want.length);
    got.forEach((n, i) => (assert.equal(n[0], want[i][0]), assert.ok(near(n[1], want[i][1], 1e-4), `note ${i}: ${n[1]} vs ${want[i][1]}`)));
  });

  test(`D2097: ${id}: the last section's button opens and closes before the piece's final slowing, with time to press it`, () => {
    const r = play(f);
    const open = r.seen.filter((e) => e.view === "offered" && e.sec === k).map((e) => e.now);
    const base = play(f, { repeat: false });
    const steady = (t: number) => near(base.g.timeAt(t) - base.g.timeAt(t - 100), 100 / base.g.tps, 1e-6);
    assert.ok(open.every(steady), "never while the piece slows");
    assert.ok(open.length / 240 > 0.75 * (f.barTicks / base.g.tps), "open for most of a bar at least");
    assert.ok(open[0] >= rp.from);
  });
}

test("D2097: all of a dance's repeats taken: each section twice, in time, and the dance ends", () => {
  const f = fugueById("bwv815-5");
  const r = play(f, { press: [0, 1] });
  assert.ok(r.over);
  assert.equal(r.seen.filter((e, i) => i > 0 && e.now < r.seen[i - 1].now - 100).length, 2, "two jumps back");
  const [a, b] = f.repeats!;
  const at = (t: number) => r.beats.filter((x) => x.tick === t).length;
  assert.equal(at(a.from), 2);
  assert.equal(at(b.from), 2);
});

test("D2097, D1079: the last section's second pass leaves the grade as the first pass made it", () => {
  const f = fugueById("bwv815-5");
  const last = f.repeats!.at(-1)!;
  const patchy = (i: number) => i % 3 !== 0;
  const score = (r: Run) => { const x = r.g.results(); return { right: x.right, wrong: x.wrong, missed: x.missed, of: x.of, score: x.score, grade: x.grade }; };
  const base = score(play(f, { strike: patchy }));
  assert.ok(base.right > 5 && base.missed > 5);
  for (const second of [() => true, () => false]) {
    const r = play(f, { press: [f.repeats!.indexOf(last)], strike: (i, p) => (p === 1 ? patchy(i) : second()) });
    assert.ok(r.over);
    assert.deepEqual(score(r), base);
  }
});

// ---- what the box draws -----------------------------------------------------------------------------------------------------------

const lane = (on: number, state: string, more = {}) => ({ on, dur: 5, midi: 60, voice: 0, state, ...more }) as unknown as LaneNote;
const drawn = (): Drawn => ({
  notes: [lane(0, "hit", { at: 1 }), lane(10, "hit", { at: 11, up: 14 }), lane(20, "pending"), lane(30, "pending")],
  others: [{ on: 0 }, { on: 10 }, { on: 25 }, { on: 30 }] as unknown as Drawn["others"],
  arrows: ["a", "b", "c", "d"] as unknown as Drawn["arrows"],
  subject: new Set(["1:0", "1:10", "1:30"]),
  entries: [{ voice: 1, on: 10, step: 0 }, { voice: 1, on: 30, step: 0 }],
  ornaments: new Map([["0:20", "tr"], ["0:30", "m"]]),
});

test("D2097: ahead of the sign the section is drawn again after its end, its notes still to play; what follows in the print is not", () => {
  const d = drawn();
  const v = goneRound(d, 10, 30, "ahead");
  assert.deepEqual(v.notes.map((n) => [n.on, n.state]), [[0, "hit"], [10, "hit"], [20, "pending"], [30, "pending"], [40, "pending"]]);
  assert.equal(v.notes[3].at, undefined, "as if never played");
  assert.equal(v.notes[1], d.notes[1], "the game's own notes stay themselves");
  assert.deepEqual(v.arrows, ["a", "b", "c", "b", "c"]);
  assert.deepEqual(v.others.map((n) => n.on), [0, 10, 25, 30, 45]);
  assert.deepEqual([...v.subject!], ["1:0", "1:10", "1:30"]);
  assert.deepEqual(v.entries!.map((e) => e.on), [10, 30]);
  assert.deepEqual([...v.ornaments!], [["0:20", "tr"], ["0:40", "tr"]]);
  assert.deepEqual(d.notes.map((n) => n.on), [0, 10, 20, 30], "the game's lists untouched");
});

test("D2097: after the sign the first pass is drawn going away before the section's start, as it was played", () => {
  const d = drawn();
  const was = new Map([[d.notes[1], lane(10, "hit", { at: 12 })], [d.notes[2], lane(20, "missed")]]);
  const v = goneRound(d, 10, 30, "behind", was);
  assert.deepEqual(v.notes.map((n) => [n.on, n.state, n.at]), [[-10, "hit", -8], [0, "missed", undefined], [10, "hit", 11], [20, "pending", undefined], [30, "pending", undefined]]);
  assert.deepEqual(v.others.map((n) => n.on), [-10, 5, 10, 25, 30]);
});

test("D2097: the box's lists are the page's own but while the music goes round, and built once for each state", () => {
  const d = drawn();
  const draw = new RepeatDraw(d);
  const rep = { from: 10, to: 30, latched: false, pass: 1, notes: [] } as unknown as RepeatRun;
  assert.equal(draw.view(null), d);
  assert.equal(draw.view(rep), d, "offered, not pressed");
  rep.latched = true;
  const ahead = draw.view(rep);
  assert.notEqual(ahead, d);
  assert.equal(draw.view(rep), ahead);
  rep.pass = 2;
  const behind = draw.view(rep);
  assert.ok(behind.notes[0].on < 10);
  assert.equal(draw.view(rep), behind);
  rep.pass = 3;
  assert.equal(draw.view(rep), d, "over");
  const m = () => new Map([["1:10", "done"], ["1:30", "open"]]);
  assert.deepEqual([...entriesRound(m(), { ...rep, pass: 1 } as RepeatRun, "open")], [["1:10", "done"], ["1:30", "open"]]);
  assert.equal(entriesRound(m(), { ...rep, pass: 2 } as RepeatRun, "open").get("1:-10"), "done");
  assert.deepEqual([...entriesRound(m(), null, "open")], [...m()]);
});

// ---- the data ---------------------------------------------------------------------------------------------------------------------

test("D2097: every repeated section is a whole number of bars, so the beat goes on at the sign", () => {
  // BWV 828's Allemande: its file's second half is a semiquaver group off; read against the print when Partita 4 is taken through.
  const LATER = new Set(["bwv828-2"]);
  let n = 0;
  for (const f of MORE_BACH) for (const r of f.repeats ?? []) {
    n++;
    assert.ok(r.to > r.from && r.to <= f.length + f.barTicks, `${f.id} ${r.from}-${r.to}`);
    if (!LATER.has(f.id)) assert.equal((r.to - r.from) % f.barTicks, 0, `${f.id} ${r.from}-${r.to} in bars of ${f.barTicks}`);
    if (r.to > f.length) for (const v of f.voices) assert.ok(v.every((x) => x[0] < f.length), f.id);
  }
  assert.ok(n > 300, `${n} sections`);
});

test("D2097: a passage of divided notes ends at a repeat sign", () => {
  const n = (on: number, dur: number, midi: number) => ({ n: [on, dur, midi, 0] as SubNote["n"], sub: 0 });
  // A long note over two short ones up to the sign at 20, then a plain chord: joined to the passage it would lose a note to the band.
  const notes = [n(0, 20, 64), n(0, 10, 60), n(10, 10, 62), n(20, 10, 60), n(20, 10, 64)];
  const after = (s: { main: SubNote["n"][] }) => s.main.filter((x) => x[0] === 20).length;
  assert.equal(after(splitDivisi(notes, false)), 1);
  assert.equal(after(splitDivisi(notes, false, new Set(), 20)), 2);
});
