/**
 * D1173, THE BAND'S ARTICULATION BY THE MUSIC (the owner's picks on the organ fugues' listening pages: E, D1164, "much greater than what
 * we initially had"; then SM, D1169, on the organ and on BACH BRASS). How long each of the band's notes is held before the next in its
 * line, as organists articulate a fugue (what the prototype did, data/sources/organ-fugues/listening/render.cjs, now in the game):
 *   E: a repeated note let go a quarter of its length early (at most an eighth), a leap 15% (at most a sixteenth), a step 5% (at most a
 *      thirty-second); a note before a rest as written.
 *   S: the subject's articulation planned once from its first statement (a note of a quarter or more 25%, at most an eighth; a quicker
 *      note 5%, but 20% where it closes its beat; a repeated note 25%) and given to every entry at the same places (by the time from the
 *      entry's start); the rest by E.
 *   M: a note on a strong beat (the bar's first or its middle) let go half as much, one off the beat 1.3 times as much.
 * Lengths only: never the loudness (the standing rule). The notes are shortened before the band's phrasing reads them, as in the prototype.
 *
 * D1189 (prototype, the Mass's Kyrie I; no piece asks for it in the game): W, THE WORDS, for a sung line with its underlay
 * (lyrics.ts): a melisma's notes are not shortened (the reading joins them: docs/wtc/readings/mass/bwv232-01-words.json); a
 * syllable's last note before a new syllable is a fresh start (released as a leap is, a quarter where the pitch repeats); a
 * stressed syllable's let go half as much (held a little longer, never louder: latinStress). W replaces S and E on such a line; M stays.
 */
import type { TouchFugue } from "./fugue.ts";
import { lyricsOf, type Syllable } from "./lyrics.ts";

/** D1173: the pieces and the sounds the articulation is the owner's pick for (SM on PIPE ORGAN and BACH BRASS: the organ fugues). */
export const MUSIC_ARTICULATION: Readonly<Record<string, { subject: boolean; metre: boolean; words?: boolean; sounds: readonly string[] }>> = Object.fromEntries(
  ["bwv537", "bwv542", "bwv543-2", "bwv544", "bwv578"].map((id) => [id, { subject: true, metre: true, sounds: ["chamberOrgan", "bachBrass"] }]),
);

/**
 * D1276 (listening prototype only; inert at 0): an instrument line's short notes (under a quarter) let go this share of their length more
 * (by the metre as M: half on a strong beat, 1.3 times off the beat; never past half the note). Set only by the orchestra session's
 * renders (tools/touch/listening-session/render.cjs TWEAK); the game never sets it.
 */
export const ARTIC_TRIAL = { short: 0 };

const DIPHTHONG = /ae|au|oe|ei|eu/i;
/**
 * D1189: the stressed syllable of each word of a sung line (indices into `syls`), by the Latin rule, roughly: two syllables, the
 * first; more, the penult where it is long by a diphthong or closed by a consonant before the next syllable's, else the antepenult.
 * Right for every word of Kyrie I ("KY-ri-e", "e-LE-i-son", "e-LEI-son"); not a dictionary.
 */
export function latinStress(syls: readonly Pick<Syllable, "text" | "joined">[]): Set<number> {
  const out = new Set<number>();
  const clean = (t: string) => t.toLowerCase().replace(/[^a-zæœ]/g, "");
  let w: number[] = [];
  const close = () => {
    const n = w.length;
    if (n === 0) return;
    if (n <= 2) out.add(w[0]);
    else {
      const pen = clean(syls[w[n - 2]].text);
      const next = clean(syls[w[n - 1]].text);
      const long = DIPHTHONG.test(pen) || (/[^aeiouy]$/.test(pen) && /^[^aeiouy]/.test(next));
      out.add(long ? w[n - 2] : w[n - 3]);
    }
    w = [];
  };
  syls.forEach((s, i) => {
    w.push(i);
    if (!s.joined) close();
  });
  close();
  return out;
}

/** Each line's note (voice:onset) and its articulated length (ticks), where it changes. */
export function musicLengths(f: TouchFugue, o: { subject: boolean; metre: boolean; words?: boolean }): Map<string, number> {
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
  f.voices.forEach((v, vi) => {
    const syls = o.words ? lyricsOf(f, vi) : null;
    const stressed = syls ? latinStress(syls) : null;
    let si = 0;
    v.forEach(([on, dur, m], i) => {
      const nx = v[i + 1];
      if (!nx || nx[0] > on + dur) return;
      const iv = Math.abs(nx[2] - m);
      if (syls && stressed) {
        // D1189, W: the words decide a sung line's lengths (a melisma's notes as written: the reading joins them).
        while (si + 1 < syls.length && syls[si + 1].on <= on) si++;
        const s = syls[si];
        if (!s || s.on > on || nx[0] < s.end) return;
        const w: [number, number] = iv === 0 ? [0.25, 0.5] : [0.15, 0.25];
        const st = stressed.has(si) ? 0.5 : 1;
        const d = rel(dur, w[0] * st, w[1] * st, o.metre ? metre(on) : 1);
        if (d !== dur) out.set(`${vi}:${on}`, d);
        return;
      }
      const k = inEntry.get(`${vi}:${on}`) ?? (iv === 0 ? [0.25, 0.5] : iv > 2 ? [0.15, 0.25] : [0.05, 0.125]);
      let d = rel(dur, k[0], k[1], o.metre ? metre(on) : 1);
      if (ARTIC_TRIAL.short && dur < T) d = Math.min(d, Math.max(Math.round(dur * 0.5), dur - Math.round(dur * ARTIC_TRIAL.short * (o.metre ? metre(on) : 1))));
      if (d !== dur) out.set(`${vi}:${on}`, d);
    });
  });
  return out;
}
