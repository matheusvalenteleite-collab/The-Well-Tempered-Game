/**
 * D1141: the St Anne prelude's voice map (data/sources/clavier-uebung-3/pdmx/bwv552-1-voices.json, Spec.xmlVoiceMap in more-bach.ts).
 * PDMX's file (MuseScore 5081094, CC0) writes the prelude's chords over up to seven layers that come and go, so the lines cannot be read by layer,
 * and no second witness of the prelude exists to match them with (as the fugue's, tools/touch/st-anne-voices.ts). This tool rebuilds the five
 * lines from the notes themselves: the pedal is the pedal staff (one layer, one line throughout); the manual notes are divided into four steady
 * lines (0 Soprano, 1 Alto, 2 Tenor, 3 Bass) by a beam search over the onsets, each line one note at a time, chosen to:
 *   - keep every note in a line where it can (a note given to no line costs more than any step);
 *   - move each line by the smallest steps (a leap after a long rest counts less), staying in its PDMX layer where that is as near;
 *   - keep the lines in order, top to bottom (a crossing costs, a unison a little);
 *   - leave out of the lines, where a chord has more notes than the free lines can take, an inner note rather than the top or the bottom.
 * A note no line takes is a chord tone: it stays and sounds, as a band-only note of the line nearest it in pitch (10 + that line's index; D363,
 * TouchFugue.bandVoices). A note struck twice at one onset and pitch (two layers' noteheads, one key): -1, left out (as the fugue's map). The few
 * notes the Bach-Gesellschaft print does not have (PRINT_LACKS) are kept out of the search, so the lines are built as printed, and given to the
 * nearest line as band-only notes, which ST_ANNE_PRELUDE_FIXES then removes.
 * Run: node tools/touch/st-anne-prelude-voices.ts   (writes the map; prints the band-only notes and the leaps of an octave or more)
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { readMusicXml, type XmlPart } from "./musicxml.ts";
import { VOICE_MAP_ORDER } from "./more-bach.ts";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DIR = `${ROOT}data/sources/clavier-uebung-3/pdmx/`;
/** The prelude's measures in the file (counted from 1); the fugue follows from 206. */
export const LAST = 205;
const PEDAL = 4;
const BAND = 10;

type XNote = XmlPart["notes"][number];
/** D1141: PDMX's notes the print does not have (bar, sixteenths into it, pitch, layer): ST-ANNE-PRELUDE-FIXES.md. */
const PRINT_LACKS: [bar: number, sixteenths: number, pitch: string, layer: string][] = [
  [22, 0, "D4", "1:3"],
  [22, 11, "D4", "1:3"],
  [195, 0, "D4", "1:3"],
  [195, 11, "D4", "1:3"],
  [174, 5, "D4", "1:2"],
];
/** A line's state: its last note's pitch, end and layer (-1: not yet heard). */
type Line = { p: number; e: number; l: string };
type Node = { cost: number; lines: Line[]; prev: Node | null; put: [XNote, number][]; chain: Map<XNote, number> };

/** The register a line begins from before its first note. */
const HOME = [72, 65, 58, 50];
const W_BAND = 30;
const W_OUTER = 45;
const W_CROSS = 10;
const W_RECENT = 4;
const W_UNISON = 3;
const W_LAYER = 1.5;
const W_CHAIN = 9;
const BEAM = 300;

export function assign(notes: XNote[], barTicks: number, aside: Set<XNote> = new Set()): Map<XNote, number> {
  const out = new Map<XNote, number>();
  const midi = (n: XNote) => parsePitch(n[2]).midi;
  // One key, one note: a second notehead at the same onset and pitch is left out (the longer kept).
  const seen = new Map<string, XNote>();
  for (const n of [...notes].sort((p, q) => q[1] - p[1] || VOICE_MAP_ORDER(p, q))) {
    const k = `${n[0]}:${midi(n)}`;
    if (seen.has(k)) out.set(n, -1);
    else seen.set(k, n);
  }
  const live = notes.filter((n) => !out.has(n) && !aside.has(n));
  const onsets = [...new Set(live.map((n) => n[0]))].sort((a, b) => a - b);
  const at = new Map<number, XNote[]>();
  for (const n of live) (at.get(n[0]) ?? at.set(n[0], []).get(n[0])!).push(n);
  // A layer's one note followed at once by its next one note (a line PDMX writes in one layer): the two kept in one line where they can.
  const layer = (n: XNote) => `${n[3]}:${n[4]}`;
  const pred = new Map<XNote, XNote>();
  for (const n of live) {
    const before = live.filter((o) => layer(o) === layer(n) && o[0] + o[1] === n[0]);
    const with_ = live.filter((o) => layer(o) === layer(n) && o[0] === n[0]);
    if (before.length === 1 && with_.length === 1) pred.set(n, before[0]);
  }
  const preds = new Set(pred.values());
  let beam: Node[] = [{ cost: 0, lines: HOME.map(() => ({ p: -1, e: 0, l: "" })), prev: null, put: [], chain: new Map() }];
  for (const t of onsets) {
    const fresh = at.get(t)!.sort((p, q) => midi(q) - midi(p));
    // The manual notes sounding at t (struck now or held): the outer ones are the chord's top and bottom.
    const sounding = live.filter((n) => n[0] <= t && n[0] + n[1] > t).map(midi);
    const top = Math.max(...sounding);
    const bottom = Math.min(...sounding);
    const next = new Map<string, Node>();
    for (const s of beam) {
      const free = s.lines.map((ln, v) => (ln.e <= t ? v : -1)).filter((v) => v >= 0);
      const pick: number[] = new Array(fresh.length).fill(-1);
      const used = new Set<number>();
      const rec = (i: number) => {
        if (i < fresh.length) {
          pick[i] = -1;
          rec(i + 1);
          for (const v of free) {
            if (used.has(v)) continue;
            used.add(v);
            pick[i] = v;
            rec(i + 1);
            used.delete(v);
          }
          pick[i] = -1;
          return;
        }
        let cost = s.cost;
        const lines = s.lines.slice();
        const pitchAt: number[] = s.lines.map((ln) => (ln.e > t ? ln.p : -1));
        fresh.forEach((n, j) => {
          const m = midi(n);
          const v = pick[j];
          if (v < 0) {
            cost += W_BAND + (m === top || m === bottom ? W_OUTER : 0);
            return;
          }
          const ln = s.lines[v];
          const from = ln.p < 0 ? HOME[v] : ln.p;
          const leap = Math.abs(m - from);
          const rest = ln.p < 0 ? 0 : t - ln.e;
          cost += (leap + Math.max(0, leap - 7)) * (rest >= barTicks ? 0.3 : rest >= barTicks / 2 ? 0.6 : 1);
          if (ln.l && ln.l !== `${n[3]}:${n[4]}`) cost += W_LAYER;
          const pr = pred.get(n);
          if (pr && s.chain.get(pr) !== v) cost += W_CHAIN;
          lines[v] = { p: m, e: n[0] + n[1], l: `${n[3]}:${n[4]}` };
          pitchAt[v] = m;
        });
        for (let a = 0; a < 4; a++)
          for (let b = a + 1; b < 4; b++) {
            if (pitchAt[a] < 0 || pitchAt[b] < 0) continue;
            if (pitchAt[a] < pitchAt[b]) cost += W_CROSS;
            else if (pitchAt[a] === pitchAt[b]) cost += W_UNISON;
          }
        // A new note against a line that has just stopped (within half a bar): kept on its side of it, more softly.
        const recent = s.lines.map((ln) => (ln.p >= 0 && ln.e <= t && t - ln.e < barTicks / 2 ? ln.p : -1));
        fresh.forEach((n, j) => {
          const v = pick[j];
          if (v < 0) return;
          const m = midi(n);
          for (let w = 0; w < 4; w++) {
            if (w === v || recent[w] < 0 || pitchAt[w] >= 0) continue;
            if ((w < v && m > recent[w]) || (w > v && m < recent[w])) cost += W_RECENT;
          }
        });
        {
          }
        const key = lines.map((ln) => `${ln.p}.${ln.e}`).join(",");
        const old = next.get(key);
        if (!old || old.cost > cost) {
          const chain = new Map([...s.chain].filter(([n]) => n[0] + n[1] > t));
          fresh.forEach((n, j) => preds.has(n) && chain.set(n, pick[j]));
          next.set(key, { cost, lines, prev: s, put: fresh.map((n, j) => [n, pick[j]] as [XNote, number]), chain });
        }
      };
      rec(0);
    }
    beam = [...next.values()].sort((a, b) => a.cost - b.cost).slice(0, BEAM);
  }
  for (let s: Node | null = beam[0]; s; s = s.prev) for (const [n, v] of s.put) out.set(n, v);
  // A chord tone left out of the lines (and a note set aside): a band-only note of the line nearest it in pitch among those sounding with it.
  const lineNotes = live.filter((n) => out.get(n)! >= 0);
  for (const n of [...live.filter((n) => out.get(n)! < 0), ...aside]) {
    const m = midi(n);
    const near = lineNotes
      .filter((o) => o[0] < n[0] + n[1] && o[0] + o[1] > n[0])
      .sort((p, q) => Math.abs(midi(p) - m) - Math.abs(midi(q) - m) || Math.abs(p[0] - n[0]) - Math.abs(q[0] - n[0]) || midi(q) - midi(p))[0];
    out.set(n, BAND + (near ? out.get(near)! : 1));
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const x = readMusicXml(`${DIR}5081094.mxl`);
  const z = x.measures[LAST].on;
  const starts = x.measures.slice(0, LAST).map((m) => m.on);
  const barOf = (on: number) => starts.findLastIndex((s) => s <= on) + 1;
  const notes = x.parts[0].notes.filter((n) => n[0] < z);
  const barTicks = starts[1] - starts[0];
  // The notes the Bach-Gesellschaft print lacks (more-bach.ts ST_ANNE_PRELUDE_FIXES removes them): kept out of the lines, so the lines are built as printed.
  const at = (bar: number, sixteenths: number) => starts[bar - 1] + sixteenths * 480;
  const aside = new Set(notes.filter((n) => PRINT_LACKS.some(([b, s, p, l]) => n[0] === at(b, s) && n[2] === p && `${n[3]}:${n[4]}` === l)));
  if (aside.size !== PRINT_LACKS.length) throw new Error(`${aside.size} of ${PRINT_LACKS.length} notes set aside found`);
  const voice = assign(
    notes.filter((n) => n[3] !== 3),
    barTicks,
    aside,
  );
  for (const n of notes) if (n[3] === 3) voice.set(n, PEDAL);
  const where = (n: XNote) => `bar ${barOf(n[0])} +${(n[0] - starts[barOf(n[0]) - 1]) / 1920}q ${n[2]} [${n[3]}:${n[4]}]`;
  const report: string[] = [];
  for (const n of notes) {
    const v = voice.get(n)!;
    if (v >= BAND) report.push(`band of ${v - BAND}: ${where(n)}`);
    if (v < 0) report.push(`left out (doubled): ${where(n)}`);
  }
  for (let v = 0; v < 4; v++) {
    const line = notes.filter((n) => voice.get(n) === v);
    for (let i = 1; i < line.length; i++) {
      const d = Math.abs(parsePitch(line[i][2]).midi - parsePitch(line[i - 1][2]).midi);
      if (d >= 12 && line[i][0] - (line[i - 1][0] + line[i - 1][1]) < barTicks) report.push(`leap ${d} in voice ${v}: ${where(line[i - 1])} -> ${where(line[i])}`);
    }
  }
  const bars: Record<string, number[]> = {};
  for (let b = 1; b <= LAST; b++) bars[String(b)] = notes.filter((n) => barOf(n[0]) === b).sort(VOICE_MAP_ORDER).map((n) => voice.get(n)!);
  const out = {
    about:
      "D1141: the line of each note of 5081094.mxl's part P1 in the St Anne prelude (file measures 1-205), by bar: 0 Soprano, 1 Alto, 2 Tenor, 3 Bass (the manuals), 4 Pedal; 10 + a line: a chord tone sounding as that line's band-only note (D363); -1 left out, a second notehead of one key. In each bar the notes in more-bach.ts VOICE_MAP_ORDER (onset, staff, layer, pitch high to low, length long to short). Written by tools/touch/st-anne-prelude-voices.ts.",
    bars,
  };
  writeFileSync(`${DIR}bwv552-1-voices.json`, JSON.stringify(out).replace(/\],"/g, '],\n"') + "\n");
  console.log(report.join("\n"));
  const count = (f: (v: number) => boolean) => notes.filter((n) => f(voice.get(n)!)).length;
  console.log(`${notes.length} notes: lines ${[0, 1, 2, 3, 4].map((v) => count((x) => x === v)).join("/")}, band-only ${count((x) => x >= BAND)}, left out ${count((x) => x < 0)}; wrote bwv552-1-voices.json`);
}
