/**
 * D1129: the St Anne fugue's voice map (data/sources/clavier-uebung-3/pdmx/bwv552-2-voices.json, Spec.xmlVoiceMap in more-bach.ts).
 * PDMX's file (MuseScore 5081094, CC0) writes the fugue's five lines in whichever layer and staff is handy, so the lines cannot be read by
 * layer. This tool gives each of its notes (part P1, file measures 206-322 = fugue bars 1-117) one of the five voices (0 Soprano, 1 Alto,
 * 2 Tenor, 3 Bass, 4 Pedal) by matching it, by onset and pitch (the pedal read an octave up), with a second witness: the Humdrum kern
 * encoding of the fugue from the Novello edition (bwv0552.krn, five spines). That file has no licence: it is NOT kept in the repository,
 * and only the voice indices are written (no note of it). Where a PDMX note has no partner:
 *   - the same onset and pitch as a note another layer already gives a voice: -1 (a doubled notehead; left out);
 *   - a kern note at the same onset left without a partner (a pitch the two editions read differently): that note's voice, the nearest in pitch;
 *   - a kern voice holding the same pitch through the onset (PDMX strikes again where the other ties): that voice;
 *   - else the kern voice sounding at that onset nearest in pitch, a manual voice for a note on the manual staves (a note PDMX adds).
 * The differences themselves are settled from the Bach-Gesellschaft print in more-bach.ts (ST_ANNE_FIXES; data/sources/clavier-uebung-3/ST-ANNE-FIXES.md).
 * Run: node tools/touch/st-anne-voices.ts /path/to/bwv0552.krn   (prints what it could not match one to one)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { parseKern } from "../../src/wtc/kern.ts";
import { readMusicXml, type XmlPart } from "./musicxml.ts";
import { VOICE_MAP_ORDER } from "./more-bach.ts";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DIR = `${ROOT}data/sources/clavier-uebung-3/pdmx/`;
/** The fugue's first and last measures in the file (counted from 1): the prelude is measures 1-205. */
export const FIRST = 206;
export const LAST = 322;

type XNote = XmlPart["notes"][number];

if (import.meta.url === `file://${process.argv[1]}`) {
  const krnPath = process.argv[2];
  if (!krnPath) throw new Error("usage: node tools/touch/st-anne-voices.ts bwv0552.krn");
  const x = readMusicXml(`${DIR}5081094.mxl`);
  const a = x.measures[FIRST - 1].on;
  const starts = x.measures.slice(FIRST - 1, LAST).map((m) => m.on - a);
  const barOf = (on: number) => starts.findLastIndex((s) => s <= on) + 1;
  const notes = x.parts[0].notes.filter((n) => n[0] >= a);
  const midi = (n: XNote) => parsePitch(n[2]).midi + (n[3] === 3 ? 12 : 0);
  const k = parseKern(readFileSync(krnPath, "utf8"));
  if (k.voices.length !== 5) throw new Error(`the kern file has ${k.voices.length} voices, not 5`);
  const kn = k.voices.flatMap((v, vi) => v.map((n) => ({ on: n.on, dur: n.dur, midi: parsePitch(n.pitch).midi, vi })));
  const key = (on: number, m: number) => `${on}:${m}`;
  const byKey = new Map<string, typeof kn>();
  for (const n of kn) (byKey.get(key(n.on, n.midi)) ?? byKey.set(key(n.on, n.midi), []).get(key(n.on, n.midi))!).push(n);
  const used = new Set<(typeof kn)[number]>();
  const voice = new Map<XNote, number>();
  // A pedal-staff note to the pedal voice, a manual note to a manual voice, first (the pedal's unisons with the bass).
  const side = (m: (typeof kn)[number], n: XNote) => ((m.vi === 4) === (n[3] === 3) ? 0 : 1);
  // One to one: the same onset and pitch, those of the same length first, then the nearest length.
  for (const exact of [true, false])
    for (const n of notes) {
      if (voice.has(n)) continue;
      const c = (byKey.get(key(n[0] - a, midi(n))) ?? []).filter((m) => !used.has(m) && (!exact || m.dur === n[1])).sort((p, q) => side(p, n) - side(q, n) || Math.abs(p.dur - n[1]) - Math.abs(q.dur - n[1]) || q.vi - p.vi);
      if (!c.length) continue;
      used.add(c[0]);
      voice.set(n, c[0].vi);
    }
  const report: string[] = [];
  const name = (n: XNote) => `bar ${barOf(n[0] - a)} +${(n[0] - a - starts[barOf(n[0] - a) - 1]) / 1920}q ${n[2]}${n[3] === 3 ? " (pedal)" : ""} [${n[3]}:${n[4]}]`;
  for (const n of notes) {
    if (voice.has(n)) continue;
    const on = n[0] - a;
    const m = midi(n);
    let vi = -1;
    let why = "";
    if (notes.some((o) => o !== n && voice.has(o) && o[0] === n[0] && midi(o) === m)) why = "doubled: left out";
    else {
      const lone = kn.filter((o) => !used.has(o) && o.on === on).sort((p, q) => Math.abs(p.midi - m) - Math.abs(q.midi - m));
      const held = kn.find((o) => o.on < on && o.on + o.dur > on && o.midi === m);
      const sounding = kn.filter((o) => o.on <= on && o.on + o.dur > on && (o.vi === 4) === (n[3] === 3)).sort((p, q) => Math.abs(p.midi - m) - Math.abs(q.midi - m));
      if (lone.length) {
        used.add(lone[0]);
        vi = lone[0].vi;
        why = `read otherwise there (${lone[0].midi})`;
      } else if (held) {
        vi = held.vi;
        why = "held there in the other";
      } else if (sounding.length) {
        vi = sounding[0].vi;
        why = "not in the other";
      } else throw new Error(`no voice for ${name(n)}`);
    }
    voice.set(n, vi);
    report.push(`${name(n)} -> ${vi} (${why})`);
  }
  for (const o of kn.filter((o) => !used.has(o))) {
    const b = barOf(o.on);
    report.push(`kern only: bar ${b} +${(o.on - starts[b - 1]) / 1920}q midi ${o.midi} voice ${o.vi}`);
  }
  const bars: Record<string, number[]> = {};
  for (let b = 1; b <= LAST - FIRST + 1; b++) {
    const ns = notes.filter((n) => barOf(n[0] - a) === b).sort(VOICE_MAP_ORDER);
    bars[String(b)] = ns.map((n) => voice.get(n)!);
  }
  const out = {
    about:
      "D1129: the voice (0 Soprano, 1 Alto, 2 Tenor, 3 Bass, 4 Pedal; -1 left out) of each note of 5081094.mxl's part P1 in the St Anne fugue, by fugue bar (file measures 206-322); in each bar the notes in more-bach.ts VOICE_MAP_ORDER (onset, staff, layer, pitch high to low, length long to short). Written by tools/touch/st-anne-voices.ts.",
    bars,
  };
  writeFileSync(`${DIR}bwv552-2-voices.json`, JSON.stringify(out).replace(/\],"/g, '],\n"') + "\n");
  console.log(report.join("\n"));
  console.log(`${notes.length} notes, ${notes.length - report.filter((r) => !r.startsWith("kern")).length} matched one to one; wrote bwv552-2-voices.json`);
}
