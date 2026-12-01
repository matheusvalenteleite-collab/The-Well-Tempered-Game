/**
 * D1270 (trial), CAPELLA's singers: what each note of a sung line sings (Play.sung), from the edition's words (lyrics.ts) read as
 * a singer sings them (vox.ts): the syllable under the note, whether the note begins or ends it, and the breath before a phrase
 * (a rest of an eighth or more before the note: the singer breathes there, the breath a sound, never a note).
 */
import type { TouchFugue } from "./fugue.ts";
import { lyricsOf } from "./lyrics.ts";
import { sungSyllable } from "./vox.ts";
import type { Play } from "./chip/play-types.ts";

type Sung = NonNullable<Play["sung"]>;
const memo = new WeakMap<TouchFugue, Map<number, Map<number, Sung> | null>>();

/** The voice's sung notes by onset tick (null: the voice has no words). */
function table(f: TouchFugue, voice: number): Map<number, Sung> | null {
  let byVoice = memo.get(f);
  if (!byVoice) memo.set(f, (byVoice = new Map()));
  if (byVoice.has(voice)) return byVoice.get(voice)!;
  const syls = lyricsOf(f, voice);
  const notes = f.voices[voice];
  if (!syls || !syls.length || !notes) {
    byVoice.set(voice, null);
    return null;
  }
  const out = new Map<number, Sung>();
  let k = 0;
  let prevEnd = -Infinity;
  const rest = f.tpq / 2;
  for (const [on, dur] of notes) {
    while (k + 1 < syls.length && syls[k + 1].on <= on) k++;
    const s = syls[k];
    if (s && on >= s.on && on < Math.max(s.end, s.on + 1)) {
      const next = s.joined ? syls[k + 1]?.text : undefined;
      const read = sungSyllable(s.text, next);
      const first = on === s.on;
      const nextSyl = syls[k + 1];
      const last = on + dur >= s.end || (nextSyl !== undefined && on + dur >= nextSyl.on);
      out.set(on, { ...read, first, last, ...(first && on - prevEnd >= rest ? { breath: true } : {}) });
    }
    prevEnd = Math.max(prevEnd, on + dur);
  }
  // D1271, D1273: the phrase's shape, subtle: from PHRASE.startDb at its first note up to PHRASE.peakDb at its highest (the first of its
  // highest notes), down to PHRASE.endDb at its last; a phrase runs from one breath to the next.
  const ons = [...out.keys()].sort((a, b) => a - b);
  const midiAt = new Map(notes.map(([on, , midi]) => [on, midi]));
  let a = 0;
  while (a < ons.length) {
    let b = a + 1;
    while (b < ons.length && !out.get(ons[b])!.breath) b++;
    const ph = ons.slice(a, b);
    let pk = 0;
    ph.forEach((on, i) => {
      if ((midiAt.get(on) ?? 0) > (midiAt.get(ph[pk]) ?? 0)) pk = i;
    });
    ph.forEach((on, i) => {
      const db = ph.length < 3 ? 0 : i === pk ? PHRASE.peakDb : i < pk ? PHRASE.startDb + ((PHRASE.peakDb - PHRASE.startDb) * i) / Math.max(1, pk) : PHRASE.peakDb + ((PHRASE.endDb - PHRASE.peakDb) * (i - pk)) / Math.max(1, ph.length - 1 - pk);
      out.set(on, { ...out.get(on)!, phraseDb: db });
    });
    a = b;
  }
  byVoice.set(voice, out);
  return out;
}

/** D1271 (the owner: "yes", the band's singers only, subtle): a phrase's level at its start, its highest note and its end (dB). */
export const PHRASE = { startDb: -1.5, peakDb: 1, endDb: -2 };

/** What the note at `on` of `voice` sings, if the voice sings words there. */
export const sungAt = (f: TouchFugue, voice: number, on: number): Sung | undefined => table(f, voice)?.get(on) ?? undefined;

/** D1273: the vowels a piece's words sing, in any voice (null: no words); a singer's sets for the others are not loaded. */
export function pieceVowels(f: TouchFugue): string[] | null {
  if (!f.lyrics) return null;
  const vs = new Set<string>();
  f.voices.forEach((_, v) => {
    const syls = lyricsOf(f, v);
    syls?.forEach((y, i) => {
      const r = sungSyllable(y.text, y.joined ? syls[i + 1]?.text : undefined);
      vs.add(r.vowel);
      if (r.glide) vs.add(r.glide);
    });
  });
  return vs.size ? [...vs] : null;
}
