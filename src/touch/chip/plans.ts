/** Sound plans and openings. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import { BOSSA_KIT_SET, bowSetsOf, BRUSH_SET, holdOff, LATIN_SET, nearestSample, type Plan, planFor, type PlanSlim, ROCK_KIT_SET, SAMPLED, type SampledInstrument, setFor, setZones, TIMP_SET } from "../sampled.ts";
import { grooveNow, patchFor, preset, recordedVoicesNow, sampledNow, samplePitchesNow, seatPitchesOf } from "../sound.ts";
import type { SampledId } from "../sampled.ts";
import type { TouchFugue } from "../fugue.ts";
import { LATIN_GROOVE } from "./band-kits.ts";
import { drumFilesFor } from "./kit-mix.ts";
import { soundingPitch } from "./basics.ts";
import { MECH } from "../../bench/mechanics.ts";

/**
 * D540 (D190's, D503-D524's, taken out of Chip.prepare for the budget's test): the recordings the sound now needs for a piece,
 * as plans (each loaded with loadPlan): every instrument the ensemble plays, for every voice's pitches and the player's
 * own an octave either side, slimmed as the preset asks (Preset.slim: a plucked one's notes cut at `pluckedS`); every other
 * instrument's sets let go (a set another instrument now plays kept); the drums' sets the sound or the DRUMS `style` plays.
 */
export function soundPlans(pitches: number[], lead: number[], style: string | null, opening?: Opening): Plan[] {
  // D1319: the band a recording (recorded-band.ts): only the player's own instruments load (the band's are let go), at full rate.
  const rv = recordedVoicesNow();
  const mine = rv && opening ? new Set(rv.flatMap((v) => {
    const p = patchFor(v, opening.count);
    return p ? [p, ...(p.double ? [p.double.patch] : []), ...(p.sub ? [p.sub.patch] : []), ...(p.continuo ?? []).map((c) => c.patch)] : [];
  }).map((p) => p.sample).filter((s): s is SampledId => !!s)) : null;
  const now = sampledNow().filter((id) => !mine || mine.has(id));
  const sl = mine ? undefined : preset().slim;
  const slimOf = (inst: SampledInstrument): PlanSlim | undefined => (sl ? { rate: sl.rate, ...(inst.plucked && sl.pluckedS ? { maxS: sl.pluckedS } : {}) } : undefined);
  // D540: a slimmed preset's sparse zones and its one layer (sampled.ts setZones, holdOff); any other sound's sets whole.
  const layers = (inst: SampledInstrument) => [inst.soft?.set, inst.hard?.set, inst.short?.set, inst.blend?.set].filter((s): s is string => !!s && s !== inst.set);
  // FREE BREATH 2 (MECH.freeBreath2, trial): a held instrument's second recorded dynamic kept under the one-layer rule, the breath
  // crossing to it (sampled-note.ts reedL).
  const breathKeep = MECH.freeBreath && MECH.freeBreath2 ? now.map((id) => SAMPLED[id]).filter((i) => !i.plucked).map((i) => i.soft?.set) : [];
  const off = sl?.oneLayer ? new Set(now.flatMap((id) => layers(SAMPLED[id])).filter((set) => !sl.keep?.includes(set) && !breathKeep.includes(set))) : new Set<string>();
  for (const id of Object.keys(SAMPLED) as (keyof typeof SAMPLED)[]) {
    const inst = SAMPLED[id];
    for (const set of [inst.set, ...layers(inst), ...bowSetsOf(inst), inst.above?.set, inst.low, ...(inst.zones ?? []).map((z) => z.set)].filter((s): s is string => !!s)) setZones(set, sl?.stride && now.includes(id) ? (sl.strides?.[set] ?? sl.stride) : null);
  }
  holdOff(off);
  const used = now.map((id) => {
    const inst = SAMPLED[id];
    const s = slimOf(inst);
    // (A slimmed band plans no octave doubles of the player's line: ORGANO PLENO's, D181, is the organ's alone.)
    // D1088: in a line-up with doubling seats, the instrument's own seats' pitches alone (sound.ts samplePitchesNow).
    return planFor(inst, samplePitchesNow(id) ?? pitches, sl ? [] : lead)
      .filter((e) => !off.has(e.set))
      .map((e) => (s ? { ...e, slim: s } : e));
  });
  const wanted = new Set(used.flat().map((e) => e.set));
  // An instrument the ensemble no longer plays lets all its recordings go (but a set a playing instrument shares).
  const plans: Plan[] = [
    ...used,
    // (A layer held off is let go too: the original's soft grand, say, still held from the sound before.)
    ...[...off].filter((set) => !wanted.has(set)).map((set) => [{ set, notes: [] }]),
    // D1056: the bow's layers of an instrument that plays, let go when bowing is not wanted (or this instrument plays no notes there).
    ...[...new Set(now.flatMap((id) => bowSetsOf(SAMPLED[id])))].filter((set) => !wanted.has(set)).map((set) => [{ set, notes: [] }]),
    ...(Object.keys(SAMPLED) as (keyof typeof SAMPLED)[])
      .filter((id) => !now.includes(id))
      .map((id) => {
        const inst = SAMPLED[id];
        return [inst.set, inst.soft?.set, inst.hard?.set, inst.short?.set, inst.blend?.set, ...bowSetsOf(inst), inst.release, inst.low, inst.above?.set, ...(inst.zones ?? []).map((z) => z.set)].filter((s): s is string => !!s && !wanted.has(s)).map((set) => ({ set, notes: [] }));
      }),
  ];
  // D503: JAZZ QUARTET's brush kit (all of it: 19 short files), let go under any other sound.
  // D514: and, with DRUMS on, the chosen drummer's for the piece; the others let go.
  // D526: the drums that play: with DRUMS on the chosen style's (drum-library.ts; the sound's HOME by default), else
  // the sound's own band drummer's (D503 brushes, D520/D522 latin, D521 bossa, D523/D525 rock, D524 pet); the rest let go.
  const gl = grooveNow();
  const own = gl?.kit === "brushes" ? "brushes" : gl?.kit === "bossa" ? "bossa" : gl?.kit === "pet" ? "pet" : gl?.kit === "rock" ? "abbey" : gl?.kit === "latin" && LATIN_GROOVE[gl.groove] ? (LATIN_GROOVE[gl.groove] === "salsa" ? "salsa" : "choro") : null;
  const want = style ? drumFilesFor(style) : own ? drumFilesFor(own) : [];
  for (const set of [BRUSH_SET, "kitRock", "kitClub", "kitPeriod", TIMP_SET, LATIN_SET, ROCK_KIT_SET, BOSSA_KIT_SET]) plans.push([{ set, notes: [...new Set(want.filter((w) => w.set === set).flatMap((w) => w.notes))] }]);
  // D540: a slimmed band's drums at its rate too (their length their own: a cymbal rings).
  if (sl) for (const plan of plans.slice(used.length)) for (const e of plan) if (e.notes.length && !e.slim) e.slim = { rate: sl.rate };
  // D542: the opening's zones first: for each of the opening's notes the recording its voice's instrument plays it from (the
  // main set, the pitch guarded as it is played: no neighbours, no layers); the drums soon after (few and short), the rest last.
  if (opening?.notes.length) {
    const want = new Map<string, Set<number>>();
    for (const [v, midi] of opening.notes) {
      const pt = patchFor(v, opening.count);
      const inst = pt?.sample ? SAMPLED[pt.sample] : null;
      if (!inst) continue;
      const set = setFor(inst, midi);
      const near = nearestSample(set, soundingPitch(pt, midi));
      if (near === null) continue;
      if (!want.has(set)) want.set(set, new Set());
      want.get(set)!.add(near);
    }
    for (let i = 0; i < plans.length; i++)
      for (const e of plans[i]) {
        if (!e.notes.length) continue;
        if (i >= used.length) e.soon = true;
        else e.first = e.notes.filter((m) => want.get(e.set)?.has(m));
      }
  }
  return plans;
}
/** D542: the opening's notes (Chip.prepare `opening`): each voice's (voice, pitch) of its first `bars` bars of sound. */
import { pieceVowels } from "../sung.ts";

export interface Opening {
  /** D578: the piece (its own line-up on the sound, Preset.pieces, set before its recordings are planned). */
  piece?: string;
  count: number;
  notes: readonly (readonly [voice: number, midi: number])[];
  /** D1088: each seat's pitches where the piece has doubling seats (sound.ts seatPitchesOf), for its line-up's plans. */
  seats?: readonly (readonly number[])[];
  /** D1273: the vowels the piece's words sing (sung.ts pieceVowels): a singer's other vowel sets are not loaded. Absent: every vowel. */
  vowels?: readonly string[];
}
export function openingOf(f: TouchFugue, bars = 2): Opening {
  const start = Math.min(...f.voices.flat().map((n) => n[0]));
  const b0 = [...f.bars].reverse().find((b) => b.on <= start) ?? f.bars[0];
  const until = f.bars.find((b) => b.n === (b0?.n ?? 1) + bars)?.on ?? f.length;
  const notes: [number, number][] = [];
  f.voices.forEach((vs, v) => {
    for (const n of vs) if (n[0] < until && !notes.some(([w, m]) => w === v && m === n[2])) notes.push([v, n[2]]);
  });
  const seats = seatPitchesOf(f);
  const vowels = pieceVowels(f);
  return { piece: f.id, count: f.voices.length, notes, ...(seats ? { seats } : {}), ...(vowels ? { vowels } : {}) };
}
