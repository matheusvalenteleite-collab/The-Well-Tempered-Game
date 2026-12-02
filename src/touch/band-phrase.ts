/**
 * TRIAL (CAPELLA's "performed better" A/B/C, Patch.phrase; inert unless a patch sets it): an instrument's line in the band shaped by
 * its phrases, as D1271 shapes the band's singers' (sung.ts phraseDb): a phrase runs from one rest (of `restBeats` beats or more) to the
 * next; its level an arch in time, from `startDb` at its first note up to `peakDb` at its middle and down to `endDb` by its last.
 * Never the player's own line (bench/game/step.ts: the band's notes only). Pure: the written notes in, a level per note out.
 */
import { beatOf, type TouchFugue } from "./fugue.ts";
import type { Patch } from "./sound/patch-types.ts";

const tables = new WeakMap<TouchFugue, Map<string, Map<number, number>>>();

/** The level (dB) of the note at `on` of `voice` in its phrase, by the patch's Patch.phrase (0 where it has none). */
export function bandPhraseDb(f: TouchFugue, voice: number, on: number, patch: Patch | undefined): number {
  const ph = patch?.phrase;
  if (!ph || patch?.vox) return 0;
  const notes = f.voices[voice];
  if (!notes?.length) return 0;
  let byF = tables.get(f);
  if (!byF) tables.set(f, (byF = new Map()));
  const key = `${voice}:${ph.peakDb}:${ph.startDb ?? 0}:${ph.endDb ?? 0}:${ph.restBeats ?? 1}`;
  let t = byF.get(key);
  if (!t) byF.set(key, (t = phraseTable(f, notes, ph)));
  return t.get(on) ?? 0;
}

function phraseTable(f: TouchFugue, notes: readonly (readonly number[])[], ph: NonNullable<Patch["phrase"]>): Map<number, number> {
  const out = new Map<number, number>();
  const sorted = [...notes].sort((a, b) => a[0] - b[0]);
  const rest = (ph.restBeats ?? 1) * beatOf(f).ticks;
  const s0 = ph.startDb ?? 0, e0 = ph.endDb ?? 0;
  let a = 0;
  while (a < sorted.length) {
    let b = a + 1;
    let end = sorted[a][0] + sorted[a][1];
    while (b < sorted.length && sorted[b][0] - end < rest) {
      end = Math.max(end, sorted[b][0] + sorted[b][1]);
      b++;
    }
    const ph0 = sorted.slice(a, b);
    const from = ph0[0][0], to = ph0[ph0.length - 1][0];
    for (const n of ph0) {
      const x = to > from ? (n[0] - from) / (to - from) : 0.5;
      const arch = Math.sin(Math.PI * x);
      out.set(n[0], ph0.length < 3 ? 0 : x <= 0.5 ? s0 + (ph.peakDb - s0) * arch : e0 + (ph.peakDb - e0) * arch);
    }
    a = b;
  }
  return out;
}
