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
  byVoice.set(voice, out);
  return out;
}

/** What the note at `on` of `voice` sings, if the voice sings words there. */
export const sungAt = (f: TouchFugue, voice: number, on: number): Sung | undefined => table(f, voice)?.get(on) ?? undefined;
