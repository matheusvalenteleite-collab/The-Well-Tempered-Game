/**
 * XIV P5a'' (X19): the third listening page, other completers' endings, played from their own notes in the same plain
 * organ sound as P5a (tools/xiv/listen.ts): every voice as the completer wrote it (free voices included), the subjects
 * coloured where tools/xiv/entries.ts finds them. Sources are read from MusicXML (never committed; X2); only the note
 * lists the clips play and the MP3s are written.
 *
 *   Riemann (1895; IMSLP 1026913, retyped by Ryoichi Kazumi, CC BY 4.0): his whole ending (240-288), and each of his
 *   four quadruple combinations (255, 261, 269, 279) with the five bars before it as context.
 *
 * usage: node tools/xiv/listen3.ts <riemann.mxl> [--no-audio]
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

async function main() {
  const [path] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const clips = buildClips3(path);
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
