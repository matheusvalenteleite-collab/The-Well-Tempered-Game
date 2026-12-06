/**
 * Dnew-abbey-road-psych-1/2: ABBEY ROAD's drummers redone as five Ringo drummers (RAIN, TOMORROW NEVER KNOWS, TICKET TO
 * RIDE, COME TOGETHER, A DAY IN THE LIFE; "today" kept), the owner's pick COME TOGETHER steadied ("steady", Dnew-abbey-road-psych-3,
 * the default), and the bass (presence).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { installFakeAudio } from "./fake-audio.ts";
import { Chip } from "../src/touch/chip.ts";
import { FUGUES, fugueById, loadExtras } from "../src/touch/fugue.ts";
import { formOf, rockBeat, type KitHit } from "../src/touch/rock-drums.ts";
import { ABBEY_DRUMS, ABBEY_DRUMS_VARIANTS, PSYCH_KITS, psychBeat, type PsychDrummer } from "../src/touch/psych-drums.ts";
import { ABBEY_BASS, ABBEY_BASS_LANES, BAND_CHAINS, CHAIN_CAP, chainCost, type ChainSpec } from "../src/touch/band-fx.ts";
import { ABBEY_TODAY_KIT, ROCK_DRUMS } from "../src/touch/chip/band-kits.ts";

installFakeAudio(0, true);
await loadExtras();
const shape = (id: string) => {
  const f = fugueById(id);
  const num = Number(f.meter.split("/")[0]);
  const compound = num % 3 === 0 && num > 3;
  const per = compound ? num / 3 : num;
  return { f, per, compound, beat: f.barTicks / per };
};
const PSYCH = ABBEY_DRUMS_VARIANTS.filter((v) => v !== "today") as PsychDrummer[];
/** A drummer through a whole piece: each beat's strokes (tick, the beat's hits). */
const play = (v: PsychDrummer, id: string, beatS: number) => {
  const { f, per, compound, beat } = shape(id);
  const form = formOf(f, beat, "abbey");
  const beats: { tick: number; hs: KitHit[] }[] = [];
  for (let t = 0; t <= form.finalAt + 2 * beat; t += beat) beats.push({ tick: t, hs: psychBeat(v, Math.round((t % f.barTicks) / beat) % per, per, compound, t, beat, beatS, form) });
  return { f, form, beat, beats };
};

test("Dnew-abbey-road-psych-1/3: five drummers and the steadied COME TOGETHER, the default; rockBeat hands ABBEY ROAD to the chosen one, with its kit", () => {
  assert.deepEqual(PSYCH, ["rain", "tnk", "ticket", "together", "daylife", "steady"]);
  assert.equal(ABBEY_DRUMS.variant, "steady");
  assert.equal(ROCK_DRUMS.styles.abbey, PSYCH_KITS.steady);
  ABBEY_DRUMS.variant = "today";
  assert.equal(ROCK_DRUMS.styles.abbey, ABBEY_TODAY_KIT);
  const { f, beat, per } = shape("wtc1f16");
  const form = formOf(f, beat, "abbey");
  const t = form.intro + 4 * f.barTicks;
  for (const v of PSYCH) {
    ABBEY_DRUMS.variant = v;
    assert.deepEqual(rockBeat("abbey", 1, per, false, t, beat, 0.8, form), psychBeat(v, 1, per, false, t, beat, 0.8, form));
    assert.equal(ROCK_DRUMS.styles.abbey, PSYCH_KITS[v]);
    assert.ok(PSYCH_KITS[v].bus && PSYCH_KITS[v].choke, `${v}: through the bus, the hat choked`);
  }
  ABBEY_DRUMS.variant = "steady";
});

test("Dnew-abbey-road-psych-3: the steady COME TOGETHER: its groove, its kit, the tom runs about a third as often", () => {
  assert.deepEqual(PSYCH_KITS.steady, PSYCH_KITS.together);
  for (const [id, bs] of [["bwv54-3", 0.71], ["wtc1f16", 1.03], ["wtc2f07", 0.48]] as const) {
    const tomBeats = (v: PsychDrummer) => play(v, id, bs).beats.filter((b) => b.hs.some((h) => h.piece === "tomHigh" || h.piece === "tomLow")).length;
    const r = tomBeats("steady") / tomBeats("together");
    assert.ok(r > 0.15 && r < 0.45, `${id}: steady's tom beats ${(100 * r).toFixed(0)}% of COME TOGETHER's`);
  }
});

test("Dnew-abbey-road-psych-1: one level throughout (loudness never the score's); nothing after the final chord; strokes in the beat", () => {
  for (const v of PSYCH) {
    for (const g of FUGUES) {
      const num = Number(g.meter.split("/")[0]);
      const compound = num % 3 === 0 && num > 3;
      const per = compound ? num / 3 : num;
      const beat = g.barTicks / per;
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

test("Dnew-abbey-road-psych-1: each drummer busy and shaded (ghosts against accents, toms, several pieces), and a fill into every cadence", () => {
  for (const id of ["bwv54-3", "wtc1f16", "wtc2f07"]) {
    for (const v of PSYCH) {
      const { form, beat, beats } = play(v, id, id === "wtc1f16" ? 1.03 : id === "bwv54-3" ? 0.71 : 0.48);
      const all = beats.flatMap((b) => b.hs);
      const bars = form.finalAt / shape(id).f.barTicks;
      assert.ok(all.length / bars >= 6, `${v} ${id}: ${(all.length / bars).toFixed(1)} strokes a bar`);
      assert.ok(all.some((h) => h.vel < 0.3) && all.some((h) => h.vel > 0.8), `${v} ${id}: ghosts and accents`);
      assert.ok(new Set(all.map((h) => h.piece + (h.pitch ?? ""))).size >= 7, `${v} ${id}: the kit, three toms`);
      for (const c of form.cadences ?? []) {
        if (v === "steady") continue; // fills only now and then (Dnew-abbey-road-psych-3)
        const before = beats.filter((b) => b.tick < c && b.tick >= c - beat);
        assert.ok(before.some((b) => b.hs.some((h) => h.piece === "tomHigh" || h.piece === "tomLow" || h.piece === "snare")), `${v} ${id}: a fill into ${c}`);
      }
    }
  }
});

test("Dnew-abbey-road-psych-1: the drummers differ from one another", () => {
  const seen = new Map<string, PsychDrummer>();
  for (const v of PSYCH) {
    const { beats } = play(v, "wtc1f16", 1.03);
    const s = beats.slice(8, 24).flatMap((b) => b.hs.map((h) => `${h.piece}${h.pitch ?? ""}@${h.at.toFixed(2)}`)).join(" ");
    assert.ok(!seen.has(s), `${v} plays as ${seen.get(s)}`);
    seen.set(s, v);
  }
});

test("Dnew-abbey-road-psych-2: the bass three ways, the pick presence; every lane builds within CHAIN_CAP", () => {
  assert.equal(ABBEY_BASS.variant, "presence");
  for (const v of ["today", "drive", "presence"] as const) {
    ABBEY_BASS.variant = v;
    assert.equal(BAND_CHAINS.abbeyRoad.lanes?.bass, ABBEY_BASS_LANES[v]);
    new Chip();
    const cost = chainCost(BAND_CHAINS.abbeyRoad as ChainSpec);
    assert.ok(cost.nodes <= CHAIN_CAP.nodes, `${v}: ${JSON.stringify(cost)}`);
    assert.equal(ABBEY_BASS_LANES[v].at(-1)!.kind, "gain");
  }
  ABBEY_BASS.variant = "presence";
  assert.ok(ABBEY_BASS_LANES.drive.some((s) => s.kind === "tape"), "the drive a touch of tape breakup");
  assert.ok(!ABBEY_BASS_LANES.presence.some((s) => s.kind === "tape" || s.kind === "fuzz"), "presence clean");
});
