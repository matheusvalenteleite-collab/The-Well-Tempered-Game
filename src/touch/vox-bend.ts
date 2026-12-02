/**
 * D1308 (trial, CAPELLA's player line): THE VOWEL BENT BY THE THUMB. The player's sung note sings the written syllable (sung.ts, as the
 * band's singers do); the thumb's PUSH (synth-hands.ts HandsTracker: the held thumb's average place against where it landed, the same
 * reading as Batch 3's push) bends its vowel toward its darker neighbour one way and its brighter neighbour the other, and eases back as
 * the thumb comes back. The neighbour's own recording at the same pitch, crossfaded linearly with the written vowel's (never
 * wholly: at most BEND.max of the way), so the word stays the word; the consonants, the syllable and the pitch never move.
 * Brightness order (the vowels' second formant, low to high): u, o, a, e, i.
 */
export type Vowel = "a" | "e" | "i" | "o" | "u";

const ORDER: readonly Vowel[] = ["u", "o", "a", "e", "i"];
/** The darker and brighter neighbours of a vowel (none past the ends: u has no darker, i no brighter). */
export function neighbours(v: Vowel): { dark?: Vowel; bright?: Vowel } {
  const k = ORDER.indexOf(v);
  return { ...(k > 0 ? { dark: ORDER[k - 1] } : {}), ...(k >= 0 && k < ORDER.length - 1 ? { bright: ORDER[k + 1] } : {}) };
}

/**
 * The numbers: `max` the share of the way to the neighbour at a full push (0.6: past halfway, the neighbour's colour, still heard as the written vowel);
 * `tau` the time constant (s) the crossfade follows the push with (quick enough to feel, slow enough never to click). The push's
 * sign: toward the strong side (+) brighter, toward the soft side (-) darker, as the push brightens a synthesizer's tone.
 */
export const BEND = { max: 0.6, tau: 0.06 } as const;

/**
 * The three gains for a push (-1 .. 1): the written vowel's, the darker's, the brighter's. Two recordings of one singer at one pitch
 * add nearly in phase, so an equal-power crossfade swelled the note (measured: +1.4 dB over a bent passage); a linear one (the gains
 * summing to 1) keeps the level within D508's "subtle" (measured in the commit).
 */
export function bendMix(push: number): { main: number; dark: number; bright: number } {
  const p = Number.isFinite(push) ? Math.max(-1, Math.min(1, push)) : 0;
  const side = Math.abs(p) * BEND.max;
  return { main: 1 - side, dark: p < 0 ? side : 0, bright: p > 0 ? side : 0 };
}
