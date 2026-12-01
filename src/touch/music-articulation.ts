/**
 * D1171, THE BAND'S ARTICULATION BY THE MUSIC (the owner's picks on the organ fugues' listening pages: E, D1164, "much greater than what
 * we initially had"; then SM, D1169, on the organ and on BACH BRASS). How long each of the band's notes is held before the next in its
 * line, as organists articulate a fugue (what the prototype did, data/sources/organ-fugues/listening/render.cjs, now in the game):
 *   E: a repeated note let go a quarter of its length early (at most an eighth), a leap 15% (at most a sixteenth), a step 5% (at most a
 *      thirty-second); a note before a rest as written.
 *   S: the subject's articulation planned once from its first statement (a note of a quarter or more 25%, at most an eighth; a quicker
 *      note 5%, but 20% where it closes its beat; a repeated note 25%) and given to every entry at the same places (by the time from the
 *      entry's start); the rest by E.
 *   M: a note on a strong beat (the bar's first or its middle) let go half as much, one off the beat 1.3 times as much.
 * Lengths only: never the loudness (the standing rule). The notes are shortened before the band's phrasing reads them, as in the prototype.
 */
import type { TouchFugue } from "./fugue.ts";

/** D1171: the pieces and the sounds the articulation is the owner's pick for (SM on PIPE ORGAN and BACH BRASS: the organ fugues). */
export const MUSIC_ARTICULATION: Readonly<Record<string, { subject: boolean; metre: boolean; sounds: readonly string[] }>> = Object.fromEntries(
  ["bwv537", "bwv542", "bwv543-2", "bwv544", "bwv578"].map((id) => [id, { subject: true, metre: true, sounds: ["chamberOrgan", "bachBrass"] }]),
);

/** Each line's note (voice:onset) and its articulated length (ticks), where it changes. */
export function musicLengths(f: TouchFugue, o: { subject: boolean; metre: boolean }): Map<string, number> {
  const T = f.tpq;
  const bar = f.barTicks ?? 4 * T;
  const barOn = (t: number) => {
    let on = 0;
    for (const b of f.bars) if (b.on <= t) on = b.on;
    return on;
  };
  const metre = (on: number) => {
    const x = on - barOn(on);
    return x % (bar / 2) === 0 ? 0.5 : x % T === 0 ? 1 : 1.3;
  };
  const rel = (dur: number, k: number, cap: number, m: number) => Math.max(Math.round(dur * 0.5), dur - Math.min(Math.round(dur * k * m), Math.round(T * cap * m)));
  const plan = new Map<number, [number, number]>();
  const e0 = f.entries[0];
  if (o.subject && e0) {
    e0.notes.forEach(([on, dur, m], i) => {
      const nx = e0.notes[i + 1];
      if (!nx) return;
      const closesBeat = (on + dur - e0.on) % T === 0;
      plan.set(on - e0.on, nx[2] === m || dur >= T ? [0.25, 0.5] : closesBeat ? [0.2, 0.125] : [0.05, 0.125]);
    });
  }
  const inEntry = new Map<string, [number, number]>();
  for (const e of plan.size ? f.entries : []) for (const n of e.notes) {
    const k = plan.get(n[0] - e.on);
    if (k) inEntry.set(`${e.voice}:${n[0]}`, k);
  }
  const out = new Map<string, number>();
  f.voices.forEach((v, vi) =>
    v.forEach(([on, dur, m], i) => {
      const nx = v[i + 1];
      if (!nx || nx[0] > on + dur) return;
      const iv = Math.abs(nx[2] - m);
      const k = inEntry.get(`${vi}:${on}`) ?? (iv === 0 ? [0.25, 0.5] : iv > 2 ? [0.15, 0.25] : [0.05, 0.125]);
      const d = rel(dur, k[0], k[1], o.metre ? metre(on) : 1);
      if (d !== dur) out.set(`${vi}:${on}`, d);
    }),
  );
  return out;
}
