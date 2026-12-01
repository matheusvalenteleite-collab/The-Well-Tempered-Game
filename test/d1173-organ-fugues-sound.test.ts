/** D1173: the organ fugues' sound as the owner chose it on the listening pages (D1156-D1169). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { presetById } from "../src/touch/sound.ts";
import { resolveTuning } from "../src/touch/instrument-tuning.ts";
import { MUSIC_ARTICULATION, musicLengths } from "../src/touch/music-articulation.ts";
import { homeFor } from "../src/touch/drum-library.ts";

const IDS = ["bwv537", "bwv542", "bwv543-2", "bwv544", "bwv578"];
const MORE = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")) as { id: string; voices: number[][][]; bandVoices?: { of: number; notes: number[][]; as?: { seat: number } }[] }[];

test("D1173: the full organ, the lines apart, the pedal lighter with a Posaune 16′ on its own seat", () => {
  const organ = presetById("chamberOrgan");
  for (const id of IDS) {
    const l = organ.pieces?.[id]?.[4];
    assert.ok(l, id);
    assert.deepEqual(l!.map((s) => s[0]), ["orgPleno", "orgPleno", "orgPleno", "orgPedalPleno", "orgPosaune16"]);
    const f = MORE.find((x) => x.id === id)!;
    const reed = f.bandVoices!.find((b) => b.as?.seat === 4)!;
    assert.equal(reed.of, 3);
    assert.deepEqual(reed.notes.map((n) => n[2]), f.voices[3].map((n) => n[2] - 12), `${id}: the pedal an octave down, every note`);
  }
});

test("D1173: Chorton (A = 465, Werckmeister III) for these pieces on PIPE ORGAN only", () => {
  for (const id of IDS) {
    assert.deepEqual(resolveTuning("instrument", "chamberOrgan", id), { id: "werckmeister", a: 465 });
    assert.equal(resolveTuning("instrument", "bachBrass", id).a, 415);
  }
  assert.equal(resolveTuning("instrument", "chamberOrgan", "bwv582").a, 415);
  assert.deepEqual(resolveTuning({ id: "equal", a: 440 }, "chamberOrgan", "bwv578"), { id: "equal", a: 440 }, "the player's own choice wins");
});

test("D1173: articulation SM on PIPE ORGAN and BACH BRASS for the five; shorter only, never longer; BACH BRASS without percussion", () => {
  for (const id of IDS) {
    assert.deepEqual(MUSIC_ARTICULATION[id], { subject: true, metre: true, sounds: ["chamberOrgan", "bachBrass"] });
    assert.equal(homeFor(id, "bachBrass"), "none");
  }
  const f = JSON.parse(readFileSync(new URL("../data/touch/more-bach.json", import.meta.url), "utf8")).find((x: { id: string }) => x.id === "bwv578");
  const lens = musicLengths(f, { subject: true, metre: true });
  assert.ok(lens.size > 1000);
  for (const [k, d] of lens) {
    const [v, on] = k.split(":").map(Number);
    const n = f.voices[v].find((x: number[]) => x[0] === on);
    assert.ok(d < n[1] && d >= n[1] / 2, k);
  }
});
