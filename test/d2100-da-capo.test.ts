/**
 * D2100: two dances the print plays as one piece, the first again after the second (BWV 808's Gavottes I and II, then I da capo): one card, the bars numbered on, the
 * print's repeats in the first playing alone, each dance's signs read in its own key signature.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fugueById, loadExtras, meterAt, MORE_BACH, MORE_INDEX, signatureKeyAt, type TouchNote } from "../src/touch/fugue.ts";
import { contextSteps } from "../src/touch/ornament-play.ts";
import { sectionsOf } from "../src/bench/listen.ts";
import { build, FOLDED, SPECS } from "../tools/touch/more-bach.ts";

await loadExtras();
const f = MORE_BACH.find((x) => x.id === "bwv808-5")!;
const spec = (id: string) => build(SPECS.find((s) => s.id === id)!).f;
const [one, two] = [spec("bwv808-5"), spec("bwv808-6")];
const all = (g: { voices: unknown[][]; bandVoices?: { notes: unknown[] }[] }, at = 0) =>
  [...g.voices.flat(), ...(g.bandVoices ?? []).flatMap((b) => b.notes)].map((n) => n as TouchNote).map((n) => [n[0] + at, n[1], n[2]].join(":"));
const D = one.length;
const B = one.length + two.length;

test("the piece is Gavotte I, Gavotte II, Gavotte I again: every note of each, none added", () => {
  assert.deepEqual(all(f as never).sort(), [...all(one as never), ...all(two as never, D), ...all(one as never, B)].sort());
  assert.equal(f.length, 2 * one.length + two.length);
  assert.deepEqual(sectionsOf(f).map((s) => s.name), ["GAVOTTE I", "GAVOTTE II", "GAVOTTE I AGAIN"]);
});

test("Gavotte II is no piece of its own any more, and the Gigue keeps its id", () => {
  assert.deepEqual([...FOLDED], [["bwv806-9", "bwv806-8"], ["bwv807-6", "bwv807-5"], ["bwv808-6", "bwv808-5"], ["bwv809-6", "bwv809-5"], ["bwv810-6", "bwv810-5"], ["bwv811-7", "bwv811-6"], ["bwv812-5", "bwv812-4"], ["bwv825-6", "bwv825-5"], ["bwv831-4", "bwv831-3"], ["bwv831-6", "bwv831-5"], ["bwv831-9", "bwv831-8"], ["bwv814-6", "bwv814-5"]]);
  assert.ok(!MORE_BACH.some((x) => x.id === "bwv808-6"));
  assert.deepEqual(MORE_INDEX.map(([id]) => id).filter((id) => id.startsWith("bwv808-")), ["bwv808-1", "bwv808-2", "bwv808-3", "bwv808-4", "bwv808-5", "bwv808-7"]);
  assert.match(fugueById("bwv808-7").title, /Gigue/);
});

test("the bars run on: each a full one, the second dance's upbeat filling the bar the first left short", () => {
  assert.deepEqual(f.bars.map((b) => b.n), Array.from({ length: 85 }, (_, i) => i));
  for (let i = 2; i < f.bars.length; i++) assert.equal(f.bars[i].on - f.bars[i - 1].on, f.barTicks, `bar ${i}`);
  assert.equal(meterAt(f, D), f.meter);
});

test("four repeats, two in each dance; none in the return, as printed", () => {
  assert.deepEqual(f.repeats!.map((r) => [r.fromBar, r.toBar, r.from, r.to]), [[0, 8, 0, 61440], [9, 34, 61440, D], [34, 38, D, D + 30720], [39, 50, D + 30720, B]]);
  assert.ok(f.repeats![0].first && !f.repeats!.slice(1).some((r) => r.first));
  assert.equal(f.repeats![0].first!.voices.length, f.voices.length);
});

test("the lines: the drone a line of its own in Gavotte II, never the player's; each line in order, no two notes at once", () => {
  assert.deepEqual(f.voiceNames, ["Right hand", "Left hand", "Drone"]);
  assert.deepEqual(f.playable, [0, 1]);
  assert.deepEqual([...new Set(f.voices[2].map((n) => n[2]))].sort(), [55, 59]);
  assert.ok(f.voices[2].every((n) => n[0] >= D && n[0] < B));
  for (const v of f.voices) for (let i = 1; i < v.length; i++) assert.ok(v[i][0] >= v[i - 1][0] + v[i - 1][1], `${v[i][0]}`);
});

test("each dance's signature: E flat above D in Gavotte I and its return, F sharp above E in Gavotte II; the signs return with the notes", () => {
  assert.deepEqual([0, D - 1, D, B - 1, B, f.length].map((t) => signatureKeyAt(f, t)), ["g", "g", "G", "G", "g", "g"]);
  const e = f.voices[0].find((n) => n[0] >= D && n[0] < B && n[2] === 76)!;
  assert.equal(contextSteps({ ...f, voices: [[e]] }, e[0], 76, "T").stepAbove(76), 2);
  const eI = { ...f, voices: [[[0, 1920, 76, e[3]]]] } as never;
  assert.equal(contextSteps(eI, 0, 76, "T").stepAbove(76), 1);
  const signs = (from: number, to: number) => f.ornaments!.filter((o) => o[1] >= from && o[1] < to).map((o) => [o[0], o[1] - from, o[2]]);
  assert.ok(signs(0, D).length === 9);
  assert.deepEqual(signs(B, f.length), signs(0, D));
});
