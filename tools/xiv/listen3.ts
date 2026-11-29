/**
 * XIV P5a'' (X19): the third listening page, other completers' endings, played from their own notes in the same plain
 * organ sound as P5a (tools/xiv/listen.ts): every voice as the completer wrote it (free voices included), the subjects
 * coloured where tools/xiv/entries.ts finds them. Sources are read from MusicXML (never committed; X2); only the note
 * lists the clips play and the MP3s are written.
 *
 *   Riemann (1895; IMSLP 1026913, retyped by Ryoichi Kazumi, CC BY 4.0): his whole ending (240-288), and each of his
 *   four quadruple combinations (255, 261, 269, 279) with the five bars before it as context.
 *
 *   Göncz and Tovey (--goncz, --tovey): read from their PDFs by tools/xiv/vecread.py; private pages, written to --out
 *   (never to the repository: CC BY-NC).
 *
 * usage: node tools/xiv/listen3.ts <riemann.mxl> [--no-audio]
 *        node tools/xiv/listen3.ts <tovey.json> --tovey --out <dir outside the repository> [--no-audio]
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readMusicXml } from "../touch/musicxml.ts";
import { findEntries, midiOfSpelled } from "./entries.ts";
import { forms, formLength } from "./subjects.ts";
import { q, where } from "./combine.ts";
import { render, wav, writeMidi, TEMPO, SLOW, type LNote, type Voice, type Subj } from "./listen.ts";

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
export const OUT3 = root("data/xiv/listen3");
const OUT3_DEFAULT = OUT3;
const TPQ = 1920;
const VOICES: Voice[] = ["S", "A", "T", "B"];

/** A completion's notes, its four lines named S A T B by mean pitch, subjects tagged by the finder's statements. */
export function readCompletion(path: string): { notes: LNote[]; statements: { voice: Voice; subject: number; bar: number; beat: number; head: boolean; on: number }[] } {
  const s = readMusicXml(path);
  const keyed = new Map<string, [number, number, number][]>();
  for (const part of s.parts) for (const [on, dur, pitch, staff, voice] of part.notes) {
    const k = `${part.name}|${staff}|${voice}`;
    (keyed.get(k) ?? keyed.set(k, []).get(k)!).push([on, dur, midiOfSpelled(pitch)]);
  }
  const lines = [...keyed.values()].map((l) => l.sort((a, b) => a[0] - b[0]));
  if (lines.length !== 4) throw new Error(`${lines.length} lines, not 4`);
  const mean = (l: [number, number, number][]) => l.reduce((x, n) => x + n[2] * n[1], 0) / l.reduce((x, n) => x + n[1], 0);
  const order = lines.map((l, i) => ({ i, m: mean(l) })).sort((a, b) => b.m - a.m).map((x) => x.i);
  const voiceOf = (line: number) => VOICES[order.indexOf(line)];
  const hits = findEntries(lines, s.bars, TPQ);
  // Times from the file's bar numbers (a pickup bar shifts the file's own clock): bar n starts at q(n, 1).
  const b100 = s.bars.find((b) => b.n === 100)!;
  const shift = q(100, 1) - b100.on / TPQ;
  for (const b of s.bars) if (Math.abs(b.on / TPQ + shift - q(b.n, 1)) > 1e-6 && b.n > 1) throw new Error(`bar ${b.n} irregular`);
  const len: Record<number, number> = { 1: formLength(forms().find((f) => f.name === "S1 on D")!.notes), 2: formLength(forms().find((f) => f.name === "S2 on F")!.notes), 3: formLength(forms().find((f) => f.name === "S3 on Bb")!.notes), 4: formLength(forms().find((f) => f.name === "M12 on D")!.notes) };
  const notes: LNote[] = [];
  lines.forEach((l, li) => {
    for (const [on, dur, midi] of l) {
      const at = on / TPQ + shift;
      // A tail-only hit of S2 (head rewritten) starts 3 quarters into the subject.
      const h = hits.find((x) => x.line === li && at >= x.on / TPQ + shift - (x.head ? 0 : 3) - 1e-9 && at < x.on / TPQ + shift - (x.head ? 0 : 3) + len[x.theme] - 1e-9);
      notes.push({ voice: voiceOf(li), subject: h ? ((h.theme === 4 ? "M" : `S${h.theme}`) as Subj) : "free", midi, at, dur: dur / TPQ });
    }
  });
  return { notes: notes.sort((a, b) => a.at - b.at || b.midi - a.midi), statements: hits.map((h) => ({ voice: voiceOf(h.line), subject: h.theme, bar: h.bar, beat: h.beat, head: h.head, on: h.on / TPQ + shift })) };
}

/** A completion read by tools/xiv/vecread.py (JSON: voices 0-3 = S A T B, times in quarters from 1:1). Notes the
 * reader could not fit into four voices (voice 4: chords added at cadences) are played, as free notes of the voice
 * nearest in pitch. `loose` (from bar `looseFrom` on) widens the subject finder for a completer's own inversions. */
export function readVecJson(path: string, loose: Partial<Record<number, number>> = {}, looseFrom = Infinity): LNote[] {
  const d = JSON.parse(readFileSync(path, "utf8")) as { bars: [number, number][]; notes: [number, number, number, number][] };
  const lines = [0, 1, 2, 3].map((v) => d.notes.filter((n) => n[0] === v).map((n) => [n[1] * TPQ, n[2] * TPQ, n[3]] as [number, number, number]).sort((a, b) => a[0] - b[0]));
  const bars = d.bars.map(([n, on]) => ({ n, on: on * TPQ }));
  const fromOn = (bars.find((b) => b.n === looseFrom)?.on ?? Infinity) - 1e-6;
  const hits = [...findEntries(lines, bars, TPQ).filter((h) => h.on < fromOn), ...(fromOn < Infinity ? findEntries(lines, bars, TPQ, loose).filter((h) => h.on >= fromOn) : [])];
  const len: Record<number, number> = { 1: formLength(forms().find((f) => f.name === "S1 on D")!.notes), 2: formLength(forms().find((f) => f.name === "S2 on F")!.notes), 3: formLength(forms().find((f) => f.name === "S3 on Bb")!.notes), 4: formLength(forms().find((f) => f.name === "M14 on D")!.notes) };
  const notes: LNote[] = [];
  lines.forEach((l, li) => {
    for (const [on, dur, midi] of l) {
      const at = on / TPQ;
      const h = hits.find((x) => x.line === li && at >= x.on / TPQ - (x.head ? 0 : 3) - 1e-9 && at < x.on / TPQ - (x.head ? 0 : 3) + len[x.theme] - 1e-9);
      notes.push({ voice: VOICES[li], subject: h ? ((h.theme === 4 ? "M" : `S${h.theme}`) as Subj) : "free", midi, at, dur: dur / TPQ });
    }
  });
  for (const [, on, dur, midi] of d.notes.filter((n) => n[0] >= 4)) {
    const sounding = notes.filter((n) => n.at <= on + 1e-9 && n.at + n.dur > on + 1e-9);
    const near = sounding.sort((a, b) => Math.abs(a.midi - midi) - Math.abs(b.midi - midi))[0];
    notes.push({ voice: near?.voice ?? "A", subject: "free", midi, at: on, dur });
  }
  return notes.sort((a, b) => a.at - b.at || b.midi - a.midi);
}

export interface Clip3 { label: string; group: string; line: string; order: string; source: string; from: number; to: number; ctxFrom: number; hasTheme: boolean; notes: LNote[]; context: LNote[] }

const cut = (ns: LNote[], from: number, to: number) => ns.filter((n) => n.at >= from - 1e-9 && n.at < to - 1e-9).map((n) => ({ ...n, dur: Math.min(n.dur, to - n.at) }));
const orderAt = (ns: LNote[], t: number) => VOICES.map((v) => { const n = ns.find((x) => x.voice === v && x.at <= t + 1e-9 && x.at + x.dur > t + 1e-9); return n && n.subject !== "free" ? (n.subject === "M" ? "M" : n.subject) : "free"; }).join(" / ");

export function buildClips3(riemannPath: string): Clip3[] {
  const r = readCompletion(riemannPath).notes;
  const src = "Riemann, ed. 1895 (IMSLP 1026913, retyped by Ryoichi Kazumi, CC BY 4.0)";
  const clips: Clip3[] = [];
  const end = Math.max(...r.map((n) => n.at + n.dur));
  clips.push({ label: "R0", group: "riemann", line: "Riemann's whole ending, bars 240-288, after Bach's last bars", order: "all four voices as he wrote them", source: src, from: q(240, 1), to: end, ctxFrom: q(233, 1), hasTheme: true, notes: cut(r, q(240, 1), end + 1), context: cut(r, q(233, 1), q(240, 1)) });
  const combos: [string, number, number, string][] = [
    ["R1", q(255, 1), q(261, 1), "the theme on top, entering first (bar 255), S2 with its head rewritten"],
    ["R2", q(261, 2), q(269, 1), "the theme in the tenor (bar 261)"],
    ["R3", q(269, 1), q(279, 1), "the theme in the bass, in G minor (bar 269)"],
    ["R4", q(279, 1), end + 1, "the theme in the tenor, back in D minor, to his final cadence (bar 279)"],
  ];
  for (const [label, from, to, line] of combos) {
    const notes = cut(r, from, to);
    clips.push({ label, group: "riemann", line: `Riemann: ${line}`, order: orderAt(r, from + 10), source: `${src}, bars ${where(from)}-${where(to)}`, from, to: Math.max(...notes.map((n) => n.at + n.dur)), ctxFrom: from - 20, hasTheme: true, notes, context: cut(r, from - 20, from) });
  }
  // His 233-239 as his edition prints them (the context of R0): they differ from the fragment in a few notes
  // (written-out ornaments, ties, and his join in 238-239); the context plays his.
  return clips;
}

/** Göncz's completion (Kamioka's typesetting, read by vecread.py, transposed back and its octaves reconstructed): the
 * whole ending and his four quadruple combinations, the theme in each voice in turn (268, 275, 282, 289), and his last. */
export function buildGoncz(jsonPath: string): Clip3[] {
  const g = readVecJson(jsonPath);
  const src = "Göncz (1992), typeset by Hideo Kamioka for flute quartet (IMSLP 646382, CC BY-NC), read from the PDF; transposed back to D minor, registers reconstructed";
  const end = Math.max(...g.map((n) => n.at + n.dur));
  const clips: Clip3[] = [{ label: "G0", group: "goncz", line: "Göncz's whole ending, bars 240-329, after Bach's last bars", order: "all four voices as he wrote them", source: src, from: q(240, 1), to: end, ctxFrom: q(233, 1), hasTheme: true, notes: cut(g, q(240, 1), end + 1), context: cut(g, q(233, 1), q(240, 1)) }];
  const combos: [string, number, number, string][] = [
    ["G1", q(268, 1), q(275, 1), "the theme on top (bar 268)"],
    ["G2", q(275, 1), q(282, 1), "the theme in the bass (bar 275)"],
    ["G3", q(282, 1), q(289, 1), "the theme in the tenor (bar 282)"],
    ["G4", q(289, 1), q(296, 1), "the theme in the alto (bar 289)"],
    ["G5", q(312, 1), end + 1, "his last combination, the theme on top, to the end (bar 312)"],
  ];
  for (const [label, from, to, line] of combos) {
    const notes = cut(g, from, to);
    clips.push({ label, group: "goncz", line: `Göncz: ${line}`, order: orderAt(g, from + 12), source: `${src}; bars ${where(from)}-${where(to)}`, from, to: Math.max(...notes.map((n) => n.at + n.dur)), ctxFrom: from - 20, hasTheme: true, notes, context: cut(g, from - 20, from) });
  }
  return clips;
}

/** Tovey's completion (Frykman's keyboard typesetting, IMSLP 509563, read by vecread.py): the whole ending, and his
 * five quadruple combinations, each labelled in the print by its kind of invertible counterpoint (263 "Orig.
 * Inversus", 271 "12th Rectus", 280 "12th Inversus", 290 and 306 "Orig. Rectus"). */
export function buildTovey(jsonPath: string): Clip3[] {
  const t = readVecJson(jsonPath, { 4: 3 }, 240);
  const src = "Tovey (1931), typeset by Gervais Frykman (IMSLP 509563, CC BY-NC), read from the PDF";
  const end = Math.max(...t.map((n) => n.at + n.dur));
  const clips: Clip3[] = [{ label: "T0", group: "tovey", line: "Tovey's whole ending, bars 240-317, after Bach's last bars", order: "all voices as he wrote them", source: src, from: q(240, 1), to: end, ctxFrom: q(233, 1), hasTheme: true, notes: cut(t, q(240, 1), end + 1), context: cut(t, q(233, 1), q(240, 1)) }];
  const combos: [string, number, number, string][] = [
    ["T1", q(263, 1), q(271, 1), "all four inverted, the theme in the alto (bar 263, his 'Orig. Inversus')"],
    ["T2", q(271, 1), q(280, 1), "the theme in the bass, the others at the twelfth (bar 271, '12th Rectus')"],
    ["T3", q(280, 1), q(290, 1), "all four inverted, the theme in the tenor, at the twelfth (bar 280, '12th Inversus')"],
    ["T4", q(290, 1), q(298, 1), "the theme in the tenor, the original layout (bar 290, 'Orig. Rectus')"],
    ["T5", q(306, 1), end + 1, "his last: the theme on top, to the end (bar 306, 'Orig. Rectus')"],
  ];
  for (const [label, from, to, line] of combos) {
    const notes = cut(t, from, to);
    clips.push({ label, group: "tovey", line: `Tovey: ${line}`, order: orderAt(t, from + 12), source: `${src}; bars ${where(from)}-${where(to)}`, from, to: Math.max(...notes.map((n) => n.at + n.dur)), ctxFrom: from - 20, hasTheme: true, notes, context: cut(t, from - 20, from) });
  }
  return clips;
}

export const takesOf3 = (c: Clip3) => {
  const t: { file: string; mode: "alone" | "context" | "solo"; slow: boolean }[] = [];
  for (const slow of [false, true]) for (const mode of ["alone", "context", "solo"] as const) t.push({ file: `${c.label}-${mode}${slow ? "-slow" : ""}.mp3`, mode, slow });
  return t;
};

const PAGE = {
  tab: "Other Completions",
  title: "Contrapunctus 14: other completers' endings, by ear",
  intro: "Endings by other completers, played from their own notes in the same plain organ sound as the other pages: every voice as they wrote it, free voices included. The subjects are coloured where the subject finder recognises them. <b>Alone</b> plays the passage; <b>In context</b> plays the bars before it first. Reply with the labels you like.",
  groups: {
    riemann: ["Hugo Riemann (1895)", "49 added bars. The theme always enters first, alone at the bar line, in Contrapunctus 1's rhythm; the second subject follows at once with its opening rewritten as a stepwise descent; the first subject a bar and a half later, the third a bar after that. Four quadruple combinations (255, 261, 269, 279), no inversions, a major last chord."],
  },
};

const PAGE_GONCZ = {
  tab: "Göncz's Completion",
  title: "Contrapunctus 14: Göncz's ending, by ear",
  intro: "Zoltán Göncz's completion (1992), played from Hideo Kamioka's typeset score in the same plain organ sound as the other pages. Kamioka arranged it for flute quartet, a fifth higher and with some lines moved by an octave; it is transposed back to D minor here and the octaves are reconstructed by rule (checked on Bach's bars: 96% of notes in the right octave, so an occasional note may sit an octave off). For private listening only (in copyright). Reply with the labels you like.",
  groups: { goncz: ["Zoltán Göncz (1992)", "90 added bars. From bar 268 a 'permutational matrix': four quadruple combinations seven bars apart, the main theme in a different voice each time (soprano, bass, tenor, alto), each entering on the bar line with the second subject a beat later; a last combination at 312."] },
};

const PAGE_TOVEY = {
  tab: "Tovey's Completion",
  title: "Contrapunctus 14: Tovey's ending, by ear",
  intro: "Donald Francis Tovey's completion (1931), played from Gervais Frykman's typeset keyboard score in the same plain organ sound as the other pages. The notes were read from the PDF by program (checked on Bach's bars: 98% of notes right, 95% in the right voice), so an odd note may be wrong, most likely in the dense last bars. For private listening only (the typesetting is CC BY-NC). Reply with the labels you like.",
  groups: { tovey: ["Donald Francis Tovey (1931)", "78 added bars. Tovey builds the ending on invertible counterpoint and labels each combination in the score: the three subjects at the twelfth (240, 'rectus'; 251, 'inversus'), then five quadruple combinations with the main theme: 263 all inverted, 271 the theme in the bass, 280 all inverted again, 290 and 306 the original layout, the last with the theme on top. In each the theme enters first, on the bar line, the second subject a beat later."] },
};

async function main() {
  const [path] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const goncz = process.argv.includes("--goncz");
  const tovey = process.argv.includes("--tovey");
  const OUT3 = goncz || tovey ? process.argv[process.argv.indexOf("--out") + 1] : OUT3_DEFAULT;
  const clips = goncz ? buildGoncz(path) : tovey ? buildTovey(path) : buildClips3(path);
  if (goncz) Object.assign(PAGE, PAGE_GONCZ);
  if (tovey) Object.assign(PAGE, PAGE_TOVEY);
  mkdirSync(`${OUT3}/midi`, { recursive: true });
  for (const c of clips) writeFileSync(`${OUT3}/midi/${c.label}.mid`, writeMidi(c.notes, c.from, TEMPO));
  writeFileSync(`${OUT3}/clips.json`, JSON.stringify({ note: "XIV P5a'' (docs/xiv/LISTEN-3.md), written by tools/xiv/listen3.ts from the completers' files (not committed). Times in quarters from 1:1.", tempo: TEMPO, slow: SLOW, clips: clips.map((c) => ({ ...c, takes: takesOf3(c) })) }, null, 0).replace(/\{"voice"/g, '\n{"voice"'));
  if (!process.argv.includes("--no-audio")) {
    const tmp = `${OUT3}/.tmp`; mkdirSync(tmp, { recursive: true });
    for (const c of clips) for (const t of takesOf3(c)) {
      const ns = t.mode === "context" ? [...c.context, ...c.notes] : c.notes;
      const [L, R] = render(ns, t.mode === "context" ? c.ctxFrom : c.from, TEMPO * (t.slow ? SLOW : 1), t.mode === "solo", 0.8); // completers' chords can exceed four notes: a little headroom
      writeFileSync(`${tmp}/x.wav`, wav(L, R));
      execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${tmp}/x.wav`, "-codec:a", "libmp3lame", "-b:a", "64k", `${OUT3}/${t.file}`]);
      process.stdout.write(".");
    }
    rmSync(tmp, { recursive: true, force: true });
    console.log();
  }
  const page = readFileSync(root("tools/xiv/listen.html"), "utf8").replace("/*CLIPS*/null", JSON.stringify({ tempo: TEMPO, slow: SLOW, page: PAGE, clips: clips.map((c) => ({ n: c.label, group: c.group, line: c.line, order: c.order, tier: "the completer's text", bars: [c.source], from: c.from, to: c.to, ctxFrom: c.ctxFrom, hasTheme: c.hasTheme, notes: c.notes.map((x) => [x.voice, x.subject, x.midi, x.at, x.dur]), takes: takesOf3(c) })) }));
  writeFileSync(`${OUT3}/index.html`, page);
  for (const c of clips) console.log(c.label, c.order, "|", where(c.from), "→", where(c.to), c.notes.length, "notes,", c.notes.filter((n) => n.subject !== "free").length, "in subjects");
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
