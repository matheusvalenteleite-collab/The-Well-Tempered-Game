/**
 * D2176: a MusicXML copy's notes as plain JSON, for compare_copies.py (its second copy when that is not LilyPond).
 *
 *   node tools/addpiece/xml-notes.ts FILE.mxl OUT.json [PART=SEMITONES ...]
 *
 * PART is the part's place (0 first), or PART.STAFF for one staff; its pitches are raised by SEMITONES (a pedal written at 16-foot pitch: 2=12), or left
 * out with PART=x (a part that only doubles another).
 */
import { writeFileSync } from "node:fs";
import { readMusicXml } from "../touch/musicxml.ts";

const [, , file, out, ...opts] = process.argv;
const shift = new Map(opts.map((o) => o.split("=") as [string, string]));
const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (p: string): number => {
  const m = /^([A-G])(#+|b+|x)?(-?\d+)$/.exec(p);
  if (!m) throw new Error(`a pitch I can't read: ${p}`);
  const alter = !m[2] ? 0 : m[2][0] === "#" ? m[2].length : m[2] === "x" ? 2 : -m[2].length;
  return STEP[m[1]!]! + alter + 12 * (Number(m[3]) + 1);
};
const score = readMusicXml(file!);
const notes: unknown[] = [];
score.parts.forEach((part, i) => {
  const by = (staff: number): number | undefined => {
    const s = shift.get(`${i}.${staff}`) ?? shift.get(`${i}`);
    return s === "x" ? undefined : Number(s ?? 0);
  };
  for (const [on, dur, pitch, staff] of part.notes) {
    const s = by(staff);
    if (s !== undefined) notes.push({ on, dur, midi: midi(pitch) + s });
  }
  for (const o of part.ornaments) {
    const s = by(o.staff);
    if (s !== undefined) notes.push({ on: o.on, dur: 0, midi: midi(o.pitch) + s, orn: o.signs.join("+") });
  }
  for (const g of part.graces) {
    const s = by(g.staff);
    if (s !== undefined) notes.push({ on: g.on, dur: 0, midi: midi(g.pitch) + s, grace: true });
  }
  console.log(`part ${i} ${part.name}: ${part.notes.length} notes, staves ${[...new Set(part.notes.map((n) => n[3]))].join(",")}`);
});
writeFileSync(out!, JSON.stringify({ length: score.length, bars: score.bars.length, notes }));
