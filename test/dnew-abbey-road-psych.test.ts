/**
 * Dnew-abbey-road-psych-1/2: ABBEY ROAD's drummers redone in the 1966-69 manner (TOMORROW NEVER KNOWS, COME TOGETHER,
 * A DAY IN THE LIFE; "today" kept for the listening page's A), and the bass three ways (today, a touch of drive, presence).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { installFakeAudio } from "./fake-audio.ts";
import { Chip } from "../src/touch/chip.ts";
import { FUGUES, fugueById } from "../src/touch/fugue.ts";
import { formOf, rockBeat } from "../src/touch/rock-drums.ts";
import { ABBEY_DRUMS, ABBEY_DRUMS_VARIANTS, PSYCH_KIT, psychBeat } from "../src/touch/psych-drums.ts";
import { ABBEY_BASS, ABBEY_BASS_LANES, BAND_CHAINS, CHAIN_CAP, buildChain, chainCost, type ChainSpec } from "../src/touch/band-fx.ts";
import { ABBEY_TODAY_KIT, ROCK_DRUMS } from "../src/touch/chip/band-kits.ts";

installFakeAudio(0, true);
const beatOf = (id: string) => {
  const f = fugueById(id);
  return { f, beat: f.barTicks / Number(f.meter.split("/")[0]), per: Number(f.meter.split("/")[0]) };
};
const PSYCH = ABBEY_DRUMS_VARIANTS.filter((v) => v !== "today") as Exclude<(typeof ABBEY_DRUMS_VARIANTS)[number], "today">[];

test("Dnew-abbey-road-psych-1: the default stays today (owner rejected the three); rockBeat hands ABBEY ROAD to a psych drummer when chosen", () => {
  assert.equal(ABBEY_DRUMS.variant, "today");
  assert.equal(ROCK_DRUMS.styles.abbey, ABBEY_TODAY_KIT);
  const { f, beat, per } = beatOf("wtc1f16");
  const form = formOf(f, beat, "abbey");
  const t = form.intro + 4 * f.barTicks;
  const today = rockBeat("abbey", 1, per, false, t, beat, 0.8, form);
  assert.ok(today.length > 0);
  ABBEY_DRUMS.variant = "together";
  assert.deepEqual(rockBeat("abbey", 1, per, false, t, beat, 0.8, form), psychBeat("together", 1, per, false, t, beat, 0.8, form));
  assert.equal(ROCK_DRUMS.styles.abbey, PSYCH_KIT, "the damped kit with the psych drummer");
  ABBEY_DRUMS.variant = "today";
});

test("Dnew-abbey-road-psych-1: one level throughout (loudness never the score's); nothing after the final chord; strokes in the beat", () => {
  for (const v of PSYCH) {
    for (const g of FUGUES) {
      const { beat, per } = { beat: g.barTicks / Number(g.meter.split("/")[0]), per: Number(g.meter.split("/")[0]) };
      const compound = per % 3 === 0 && /\/(8|16)$/.test(g.meter);
      const form = formOf(g, beat, "abbey");
      for (const beatS of [0.4, 0.9]) {
        for (let t = 0; t < form.finalAt + 3 * beat; t += beat) {
          const b = Math.round(((t % g.barTicks) + g.barTicks) % g.barTicks / beat) % per;
          const a = psychBeat(v, b, per, compound, t, beat, beatS, form);
          for (const h of a) assert.ok(h.at >= 0 && h.at < 1 && h.vel > 0 && h.vel <= 1, `${v} ${g.id} ${t}`);
          if (t > form.finalAt + beat / 2) assert.deepEqual(a, [], `${v} ${g.id}: silent after the final chord`);
        }
      }
      assert.ok(psychBeat(v, 0, per, compound, form.finalAt, beat, 0.6, form).some((h) => h.piece === "crash"), `${v} ${g.id}: the final chord`);
    }
  }
});

test("Dnew-abbey-road-psych-1: COME TOGETHER's run down the toms every other bar; the three drummers differ", () => {
  const { f, beat, per } = beatOf("wtc1f16");
  const form = formOf(f, beat, "abbey");
  let runs = 0;
  const seen: Record<string, string> = {};
  for (let bar = 1; bar < 7; bar++) {
    const t = bar * f.barTicks + (per - 1) * beat;
    const hs = psychBeat("together", per - 1, per, false, t, beat, 0.6, form);
    if (hs.some((h) => h.piece === "tomHigh") && hs.some((h) => h.piece === "tomLow")) runs++;
  }
  assert.equal(runs, 3, "bars 1, 3, 5: every other bar");
  for (const v of PSYCH) {
    const hs: string[] = [];
    for (let t = 2 * f.barTicks; t < 6 * f.barTicks; t += beat) for (const h of psychBeat(v, Math.round((t % f.barTicks) / beat) % per, per, false, t, beat, 0.6, form)) hs.push(`${h.piece}@${h.at.toFixed(2)}`);
    seen[v] = hs.join(" ");
  }
  assert.notEqual(seen.tnk, seen.together);
  assert.notEqual(seen.together, seen.daylife);
  assert.notEqual(seen.tnk, seen.daylife);
});

test("Dnew-abbey-road-psych-2: the bass three ways, the pick presence; every lane builds within CHAIN_CAP", () => {
  assert.equal(ABBEY_BASS.variant, "presence");
  for (const v of ["today", "drive", "presence"] as const) {
    ABBEY_BASS.variant = v;
    assert.equal(BAND_CHAINS.abbeyRoad.lanes?.bass, ABBEY_BASS_LANES[v]);
    new Chip();
    const spec = BAND_CHAINS.abbeyRoad as ChainSpec;
    const cost = chainCost(spec);
    assert.ok(cost.nodes <= CHAIN_CAP.nodes, `${v}: ${JSON.stringify(cost)}`);
    const last = ABBEY_BASS_LANES[v].at(-1)!;
    assert.equal(last.kind, "gain");
  }
  ABBEY_BASS.variant = "presence";
  assert.ok(ABBEY_BASS_LANES.drive.some((s) => s.kind === "tape"), "the drive a touch of tape breakup");
  assert.ok(!ABBEY_BASS_LANES.presence.some((s) => s.kind === "tape" || s.kind === "fuzz"), "presence clean");
  void buildChain;
});
