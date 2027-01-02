/**
 * The Atlas LISTEN mixer's instruments: who can join a voice (D2004). An instrument of the sound now may take a
 * voice only where its players can play the voice's every note (the owner's rule: classical instruments play only as their
 * players can, D1108); a synthesized sound is free. Ranges are the instruments' usual written compasses (MIDI), matched on the
 * human name (tools/atlas/human-names.ts), the most specific first. The sound's own instrument on a voice is always kept.
 */
import { humanName } from "../../../tools/atlas/human-names.ts";
import { guestsOf } from "../../touch/sound/guests.ts";
import { JOINED, PRESETS, presetById, type PatchId } from "../../touch/sound.ts";

/** [word in the human name, lowest, highest]: the first match wins. */
const RANGES: readonly [RegExp, number, number][] = [
  [/synthes|chip |game-style|analogue|minimoog|sub bass|triangle-wave|square-wave|fm synth|pwm|pad\b/i, 0, 127],
  [/organ pedal|pedal/i, 24, 67],
  [/organ/i, 36, 96],
  [/harpsichord|lautenwerk/i, 29, 89],
  [/piano|rhodes/i, 21, 108],
  [/celesta/i, 60, 108],
  [/vibraphone/i, 53, 89],
  [/marimba/i, 45, 96],
  [/bells/i, 60, 96],
  [/^bass \((bach brass)/i, 24, 65],
  [/höfner|^bass \((jazz|salsa|bossa|abbey)/i, 28, 67],
  [/double bass|violone|electric bass|bass guitar|upright/i, 28, 67],
  [/bass viol|gamba/i, 26, 74],
  [/cello/i, 36, 81],
  [/viola/i, 48, 88],
  [/violin/i, 55, 100],
  [/piccolo/i, 74, 108],
  [/flute|traverso/i, 59, 96],
  [/oboe d'amore/i, 57, 88],
  [/oboe/i, 58, 91],
  [/clarinet/i, 50, 94],
  [/bassoon/i, 34, 75],
  [/sax/i, 49, 81],
  [/clarino|trumpet/i, 54, 86],
  [/sackbut|trombone/i, 40, 72],
  [/tuba/i, 28, 65],
  [/horn/i, 34, 77],
  [/seven-string|7-string/i, 35, 84],
  [/cavaquinho|cavaco/i, 62, 93],
  [/bandolim|mandolin/i, 55, 93],
  [/theorbo/i, 31, 81],
  [/lute/i, 40, 81],
  [/harp/i, 24, 103],
  [/guitar/i, 40, 88],
  [/soprano/i, 60, 81],
  [/alto|contralto/i, 53, 74],
  [/tenor/i, 48, 69],
  [/bass voice|bass,|basso/i, 40, 64],
];

/** An instrument's compass, or null where none is known (a synthesized sound, or a name not in the table: free). */
export function compassOf(id: PatchId): [number, number] | null {
  const n = humanName(id);
  for (const [re, lo, hi] of RANGES) if (re.test(n)) return lo === 0 && hi === 127 ? null : [lo, hi];
  return null;
}

/** The short name shown on a voice: the human name without its set or its making ("Flute (choro band)" → "Flute"). */
export function shortName(id: PatchId): string {
  return humanName(id)
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/,\s*(recorded|synthesized)$/i, "");
}

/** The instruments of a voice as the mixer shows them: a joined one (BWV 887's flute with the guitar) as its two. */
export const partsOf = (id: PatchId): PatchId[] => [...((JOINED as Partial<Record<PatchId, readonly PatchId[]>>)[id] ?? [id])];

/** Every instrument the sound plays (its slots, its seats for every number of voices, its pieces' own line-ups), high to low as listed. */
export function rosterOf(soundId: string): PatchId[] {
  const pr = presetById(soundId);
  const out: PatchId[] = [];
  const add = (one: PatchId) => partsOf(one).forEach((id) => !out.includes(id) && out.push(id));
  for (const id of pr.slots ?? []) add(id);
  for (const k of Object.keys(pr.by ?? {}).sort((a, b) => Number(b) - Number(a))) for (const s of pr.by?.[Number(k)] ?? []) add(s[0]);
  for (const pc of Object.values(pr.pieces ?? {})) for (const l of Object.values(pc ?? {})) for (const s of l ?? []) add(s[0]);
  return out;
}

/** The instruments that may take a voice of these notes: the sound's own for it first, then every other the sound plays that can. */
export function fitFor(soundId: string, own: PatchId | null, pitches: readonly number[]): PatchId[] {
  const lo = Math.min(...pitches);
  const hi = Math.max(...pitches);
  const fits = (id: PatchId) => {
    const c = compassOf(id);
    return !c || (lo >= c[0] && hi <= c[1]);
  };
  const out = own ? partsOf(own) : [];
  for (const id of [...rosterOf(soundId), ...guestsOf(presetById(soundId).id)]) if (fits(id) && !out.includes(id)) out.push(id);
  return out;
}

export const _presetsForTest = PRESETS;
