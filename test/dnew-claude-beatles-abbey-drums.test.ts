// Dnew-claude-beatles-abbey-drums-1: BEATLES and ABBEY ROAD each with their own studio drummer (the owner: PSYCH's
// drums "sound specially good", these two "need an urgent improvement"). The drums are not tied to the score,
// carry on through the entries (a fill only after an episode), and stay under the voices.
import { test } from "node:test";
import assert from "node:assert/strict";
import { installFakeAudio } from "./fake-audio.ts";
import { ROCK_DRUMS } from "../src/touch/chip.ts";
import { PRESETS } from "../src/touch/sound.ts";
import { formOf, rockBeat } from "../src/touch/rock-drums.ts";
import { FUGUES, fugueById } from "../src/touch/fugue.ts";
import { SOUND_STYLES, STYLES } from "../src/touch/drum-library.ts";

installFakeAudio(0, true);
const beatOf = (id: string) => {
  const f = fugueById(id);
  return { f, beat: f.barTicks / Number(f.meter.split("/")[0]) };
};
const plain = (style: "abbey" | "beatles", id: string) => {
  const { f, beat } = beatOf(id);
  const form = formOf(f, beat, style);
  const near = (t: number) => form.episodes.some(([x, y]) => t >= x - beat && t < y + beat) || form.moments.some((m) => t >= m.from - beat && t <= m.at + beat);
  let t = form.intro + 2 * f.barTicks;
  while (near(t) && t < form.finalAt) t += beat;
  return { f, beat, form, t: Math.floor(t / f.barTicks) * f.barTicks };
};

test("Dnew-claude-beatles-abbey-drums-1: BEATLES has its own groove and drummer; ABBEY ROAD keeps abbey", () => {
  assert.equal(PRESETS.find((p) => p.id === "beatles")?.groove, "beatlesRock");
  assert.equal(PRESETS.find((p) => p.id === "abbeyRoad")?.groove, "abbeyRock");
  assert.ok(STYLES.some((s) => s.id === "beatles"));
  assert.equal(SOUND_STYLES.beatles[0], "beatles");
  assert.equal(SOUND_STYLES.abbeyRoad[0], "abbey");
  assert.ok(ROCK_DRUMS.styles.beatles.level > 0);
  // ABBEY ROAD's kit damped and darkened; the snare lifted under the damping.
  assert.ok((ROCK_DRUMS.styles.abbey.damp ?? 0) > 0 && (ROCK_DRUMS.styles.abbey.lp ?? 0) > 0);
});

test("Dnew-claude-beatles-abbey-drums-1: the drums are never tied to the score's loudness", () => {
  for (const style of ["abbey", "beatles"] as const) for (const id of ["wtc1f02", "wtc1f16", "wtc1f21"]) {
    const { form, beat, t } = plain(style, id);
    for (let b = 0; b < 4; b++) {
      const mf = rockBeat(style, b, 4, false, t + b * beat, beat, 0.5, form, 0);
      assert.deepEqual(rockBeat(style, b, 4, false, t + b * beat, beat, 0.5, form, -9), mf, `${style} ${id} p`);
      assert.deepEqual(rockBeat(style, b, 4, false, t + b * beat, beat, 0.5, form, 6), mf, `${style} ${id} f`);
    }
  }
});

test("Dnew-claude-beatles-abbey-drums-1: an entry is an accent, the groove carrying on; a fill only after an episode", () => {
  for (const g of FUGUES) for (const style of ["abbey", "beatles"] as const) {
    const bt = g.barTicks / Number(g.meter.split("/")[0]);
    const form = formOf(g, bt, style);
    for (const m of form.moments) if (m.kind === "fill") assert.ok(m.afterEpisode, `${g.id} ${style}`);
    for (const h of rockBeat(style, 0, 4, false, form.finalAt - 4 * bt, bt, 0.5, form)) assert.ok(h.at >= 0 && h.at < 1 && h.vel > 0 && h.vel <= 1, g.id);
  }
  const { f, beat } = beatOf("wtc1f02");
  const form = formOf(f, beat, "beatles");
  const acc = form.moments.find((m) => m.kind === "accent");
  assert.ok(acc, "an entry not after an episode");
  const at = rockBeat("beatles", 0, 4, false, acc!.at, beat, 0.5, form);
  assert.ok(!at.some((h) => h.piece === "crash"), "no crash on a plain entry");
  assert.ok(at.some((h) => h.piece === "hat"), "the hat carries on");
});

test("Dnew-claude-beatles-abbey-drums-1: BEATLES drives eighths with a backbeat; ABBEY ROAD rolls on its toms in the episodes", () => {
  const b = plain("beatles", "wtc1f21");
  const bar = [0, 1, 2, 3].flatMap((k) => rockBeat("beatles", k, 4, false, b.t + k * b.beat, b.beat, 0.5, b.form));
  assert.equal(bar.filter((h) => h.piece === "hat" || h.piece === "openhat").length, 8, "eighths");
  assert.equal(bar.filter((h) => h.piece === "snare").length, 2, "the backbeat");
  const { f, beat } = beatOf("wtc1f16");
  const form = formOf(f, beat, "abbey");
  const [x, y] = form.episodes[0];
  const hits = [];
  for (let t = Math.ceil(x / beat) * beat; t < y; t += beat) hits.push(...rockBeat("abbey", Math.round(t / beat) % 4, 4, false, t, beat, 0.5, form));
  assert.ok(hits.some((h) => h.piece.startsWith("tom")) && !hits.some((h) => h.piece === "hat"), "the toms keep the time in an episode");
});

test("Dnew-claude-beatles-abbey-drums-1: under a slow beat the drummer's crotchets double (two to the fugue's beat)", () => {
  const { form, beat, t } = plain("beatles", "wtc1f21");
  const slow = rockBeat("beatles", 0, 4, false, t, beat, 0.8, form);
  const fast = rockBeat("beatles", 0, 4, false, t, beat, 0.4, form);
  const n = (hs: { piece: string }[]) => hs.filter((h) => h.piece === "hat" || h.piece === "openhat").length;
  assert.equal(n(slow), 2 * n(fast));
});
