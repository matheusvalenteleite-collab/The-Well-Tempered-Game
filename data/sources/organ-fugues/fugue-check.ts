/**
 * Research check (docs/research/ORGAN-FUGUES.md), not game code: reads an organ fugue from its free source
 * (Mutopia LilyPond via tools/touch/lily_json.py, or PDMX MusicXML via tools/touch/musicxml.ts), groups the written
 * layers into the fugue's voices, and runs the game's own fugue analysis (src/wtc/fugue.ts) on it.
 *   node data/sources/organ-fugues/fugue-check.ts dump  <file> [score]          the layers, bars, time signatures, words
 *   node data/sources/organ-fugues/fugue-check.ts check <spec.json> [id ...]    subject, answer, entries
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { TPQ } from "../../../src/wtc/kern.ts";
import type { WtcNote, WtcPiece } from "../../../src/wtc/corpus.ts";
import { findEntriesByHead, findTransformed, line, subjectAndAnswer } from "../../../src/wtc/fugue.ts";
import { readMusicXml } from "../../../tools/touch/musicxml.ts";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const ticks = (f: string) => {
  const [n, d] = f.split("/").map(Number);
  return Math.round((n / d) * 4 * TPQ);
};
interface Raw { on: number; dur: number; pitch: string; midi: number; layer: string; orn?: string[] }
interface Src { notes: Raw[]; bars: { n: number; on: number }[]; times: { on: number; text: string }[]; words: { on: number; text: string }[]; length: number }

const MIDI = (p: string) => {
  const m = /^([A-G])(#*|b*)(-?\d+)$/.exec(p)!;
  return 12 * (Number(m[3]) + 1) + [0, 2, 4, 5, 7, 9, 11]["CDEFGAB".indexOf(m[1])] + (m[2].startsWith("#") ? m[2].length : -m[2].length);
};

// A layer written an octave off (the pedal at 16' pitch): {"layer": semitones}, applied as the file is read.
let SHIFT: Record<string, number> = {};
function read(file: string, score = 0): Src {
  const s = read0(file, score);
  for (const n of s.notes) if (SHIFT[n.layer]) {
    n.midi += SHIFT[n.layer];
    n.pitch = n.pitch.replace(/-?\d+$/, (o) => String(Number(o) + SHIFT[n.layer] / 12));
  }
  return s;
}
function read0(file: string, score = 0): Src {
  if (file.endsWith(".ly")) {
    const d = JSON.parse(execFileSync("python3", ["-I", `${ROOT}tools/touch/lily_json.py`, file, String(score), "--as-written"], { encoding: "utf8", maxBuffer: 256 << 20 }));
    return {
      notes: d.notes.filter((n: any) => !n.grace).map((n: any) => ({ on: ticks(n.on), dur: ticks(n.dur), pitch: n.pitch, midi: n.midi, layer: n.voice, orn: n.orn })),
      bars: d.measures.map((m: any) => ({ n: m.n, on: ticks(m.on) })),
      times: (d.times ?? []).map((t: any) => ({ on: ticks(t.on), text: t.text })),
      words: [],
      length: ticks(d.length),
    };
  }
  const x = readMusicXml(file);
  const notes: Raw[] = [];
  x.parts.forEach((p, pi) => {
    const orn = new Map(p.ornaments.map((o) => [`${o.on}:${o.pitch}:${o.staff}`, o.signs]));
    for (const [on, dur, pitch, staff, voice] of p.notes) notes.push({ on, dur, pitch, midi: MIDI(pitch), layer: `${pi}:${voice}`, orn: orn.get(`${on}:${pitch}:${staff}`) });
  });
  return {
    notes,
    bars: x.bars,
    times: x.measures.filter((m) => m.time).map((m) => ({ on: m.on, text: m.time! })),
    words: x.measures.filter((m) => m.words?.length).map((m) => ({ on: m.on, text: m.words!.join(" / ") })),
    length: x.length,
  };
}

const barOf = (s: Src, t: number) => s.bars.filter((b) => b.on <= t).length;

if (process.argv[2] === "dump") {
  const s = read(process.argv[3], Number(process.argv[4] ?? 0));
  console.log("bars", s.bars.length, "length (quarters)", s.length / TPQ);
  console.log("times", s.times.map((t) => `b${barOf(s, t.on)} ${t.text}`).join(", "));
  console.log("bar numbers starting again (position: number)", s.bars.map((b, i) => [i + 1, b.n]).filter(([i, n], k, a) => k > 0 && n <= s.bars[k - 1].n).map(([i, n]) => `${i}:${n}`).join(" "));
  console.log("words", s.words.map((t) => `b${barOf(s, t.on)} ${t.text}`).join(" | ").slice(0, 1500));
  const g = new Map<string, Raw[]>();
  for (const n of s.notes) g.set(n.layer, [...(g.get(n.layer) ?? []), n]);
  for (const [k, v] of [...g].sort((a, b) => b[1].length - a[1].length)) {
    const mean = v.reduce((t, n) => t + n.midi, 0) / v.length;
    console.log(k.padEnd(16), String(v.length).padStart(5), "mean", mean.toFixed(1), "range", Math.min(...v.map((n) => n.midi)), Math.max(...v.map((n) => n.midi)), "bars", barOf(s, Math.min(...v.map((n) => n.on))), "-", barOf(s, Math.max(...v.map((n) => n.on))));
  }
} else if (process.argv[2] === "seq") {
  // The fugue's notes as one pitch sequence (onset order, high to low; repeated onset+pitch once), for a
  // difflib comparison against a MIDI file (pitch order): node fugue-check.ts seq <spec.json> <id>
  const sp = JSON.parse(readFileSync(process.argv[3], "utf8")).find((x: any) => x.id === process.argv[4]);
  SHIFT = sp.shift ?? {};
  const s = read(sp.file.startsWith("/") ? sp.file : `${ROOT}${sp.file}`, sp.score ?? 0);
  const b0 = sp.fromBar ? s.bars[sp.fromBar - 1].on : 0;
  const b1 = sp.toBar ? (s.bars[sp.toBar]?.on ?? s.length) : s.length;
  const seen = new Set<string>();
  const ns = s.notes.filter((n) => n.on >= b0 && n.on < b1).sort((a, b) => a.on - b.on || b.midi - a.midi).filter((n) => !seen.has(`${n.on}:${n.midi}`) && seen.add(`${n.on}:${n.midi}`));
  console.log(JSON.stringify(ns.map((n) => [(n.on - b0) / TPQ, n.midi])));
} else if (process.argv[2] === "midiseq") {
  const { readMidi } = await import("../../../tools/touch/midi.ts");
  const m = readMidi(new Uint8Array(readFileSync(process.argv[3])));
  const all = m.tracks.flatMap((t) => t.notes).sort((a, b) => a[0] - b[0] || b[2] - a[2]);
  const seen = new Set<string>();
  console.log(JSON.stringify(all.filter((n) => !seen.has(`${n[0]}:${n[2]}`) && seen.add(`${n[0]}:${n[2]}`)).map((n) => [n[0] / m.division, n[2]])));
} else if (process.argv[2] === "check") {
  const specs = JSON.parse(readFileSync(process.argv[3], "utf8"));
  const only = process.argv.slice(4);
  for (const sp of specs) {
    if (only.length && !only.includes(sp.id)) continue;
    SHIFT = sp.shift ?? {};
    const s = read(sp.file.startsWith("/") ? sp.file : `${ROOT}${sp.file}`, sp.score ?? 0);
    const b0 = sp.fromBar ? s.bars[sp.fromBar - 1].on : 0;
    const b1 = sp.toBar ? (s.bars[sp.toBar]?.on ?? s.length) : s.length;
    const inRange = (n: Raw) => n.on >= b0 && n.on < b1;
    // Each fugue voice: the layers listed for it ("layer" or "layer@fromBar-toBar"), top voice first.
    const voices: WtcNote[][] = sp.voices.map((layers: string[]) => {
      const v: WtcNote[] = [];
      for (const l of layers) {
        const [name, range] = l.split("@");
        const [f, t] = range ? range.split("-").map(Number) : [0, 1e9];
        for (const n of s.notes) if (n.layer === name && inRange(n) && barOf(s, n.on) >= f && barOf(s, n.on) <= t) v.push([n.on - b0, n.dur, n.pitch, 0]);
      }
      v.sort((a, b) => a[0] - b[0] || MIDI(b[2]) - MIDI(a[2]));
      // a chord within one voice: the top note is the line, the others its sub-line (fugue.ts reads sub 0 only)
      for (let i = 1; i < v.length; i++) if (v[i][0] === v[i - 1][0]) v[i][3] = 1;
      return v;
    });
    const bars = s.bars.filter((b) => b.on >= b0 && b.on < b1).map((b, i) => ({ n: i + 1, on: b.on - b0 }));
    const wp: WtcPiece = { id: sp.id, book: 0, number: 0, kind: "fugue", key: sp.key, mode: sp.mode, bwv: sp.id, meter: sp.meter ?? "", voices, bars, length: b1 - b0 };
    const bar = (t: number) => {
      const b = bars.filter((x) => x.on <= t).at(-1)!;
      return `${b.n}${t > b.on ? "+" + ((t - b.on) / TPQ) : ""}`;
    };
    const nper = voices.map((v) => line(v).length);
    const all = s.notes.filter(inRange);
    const used = voices.reduce((t, v) => t + v.length, 0);
    console.log(`\n=== ${sp.id}: ${bars.length} bars, ${(b1 - b0) / TPQ} quarters; voices ${voices.length}; notes per voice ${nper.join("/")}; notes placed ${used} of ${all.length}`);
    voices.forEach((v, i) => {
      const m = v.map((n) => MIDI(n[2]));
      const span = v.length ? (v.at(-1)![0] - v[0][0]) / TPQ : 0;
      const l = line(v);
      const overlap = l.filter((n, k) => k + 1 < l.length && l[k + 1].on < n.on + n.dur).length;
      const chords = v.filter((n) => n[3] === 1).length;
      console.log(`  voice ${i + 1}: ${chords} chord notes, ${overlap} overlapping, range ${Math.min(...m)}-${Math.max(...m)}, enters b${bar(v[0][0])}, ${(line(v).length / Math.max(1, span)).toFixed(2)} notes/quarter while present`);
    });
    const orn = new Map<string, number>();
    for (const n of all) for (const o of n.orn ?? []) orn.set(o, (orn.get(o) ?? 0) + 1);
    console.log("  ornament signs:", JSON.stringify(Object.fromEntries(orn)));
    try {
      const sa = subjectAndAnswer(wp);
      console.log(`  subject (voice ${sa.first + 1}, ${sa.subject.length} notes, ${((sa.subject.at(-1)!.on + sa.subject.at(-1)!.dur - sa.subject[0].on) / TPQ)} quarters): ${sa.subject.map((n) => n.pitch).join(" ")}`);
      console.log(`  answer  (voice ${sa.second + 1}): ${sa.answer.map((n) => n.pitch).join(" ")}`);
      // A model given by hand where the automatic subject fails: voice, first note, number of notes (1-based voice).
      const model = sp.model ? line(voices[sp.model[0] - 1]).slice(sp.model[1], sp.model[1] + sp.model[2]) : sp.subject ? sa.subject.slice(0, sp.subject) : sa.subject;
      if (sp.model) console.log(`  model by hand (voice ${sp.model[0]}, notes ${sp.model[1]}+${sp.model[2]}): ${model.map((n) => n.pitch).join(" ")}`);
      const { entries, head } = findEntriesByHead(wp, model);
      const tr = findTransformed(wp, model);
      console.log(`  entries found: ${entries.length} (head ${head} notes); by voice ${voices.map((_, i) => entries.filter((e) => e.voice === i).length).join("/")}; inverted ${entries.filter((e) => e.form === "inversion").length}; aug/dim ${tr.length}`);
      console.log("   ", entries.map((e) => `v${e.voice + 1}@${bar(e.on)}${e.form === "inversion" ? "inv" : ""}:${e.pitch.replace(/\d/, "")}`).join("  "));
    } catch (e) {
      console.log("  analysis failed:", (e as Error).message);
    }
  }
}
