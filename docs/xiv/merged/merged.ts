/**
 * The merged combinations page (one page for every finding so far). Gathers the clips of the earlier pages
 * (inventory, listen 1-4, lab 1), drops exact duplicates, and runs the project's existing judges on each:
 *  - C1, the combination judge (tools/xiv/combine.ts judgeSet: the two-voice judge both ways with Bach's licences,
 *    the four-voice relaxations, strong beats without a chord, fourths over the bass);
 *  - Fux, the strict engine (src/counterpoint: evaluateTrio / evaluateQuartet, first-species rules) on the
 *    half-note skeleton (the note sounding on each half-note beat), without the rules of whole exercises
 *    (opening, final chord, cadence);
 *  - the chorale judge (src/chorale/level5.ts findingsAt / findingsBetween: spacing, crossing, inner-voice
 *    fifths and octaves, augmented seconds, chorale ranges) on the same skeleton; the figure and doubling checks
 *    are left out (they need Kittel's figures).
 * Pitches are spelled from MIDI in D minor (B flat, C sharp, E flat, F sharp, G sharp; B natural kept for B-A-C-H).
 *
 * Usage: node tools/xiv/merged.ts <out.json>
 */
import { readFileSync, writeFileSync } from "node:fs";
import { judge, where, subjAt, VO, type N } from "./judges.ts";

const rd = (p: string) => JSON.parse(readFileSync(new URL(`../../data/xiv/${p}`, import.meta.url), "utf8"));
const asN = (n: any): N => (Array.isArray(n) ? n : [n.voice, n.subject, n.midi, n.at, n.dur]) as N;

interface Clip {
  id: string; section: string; line: string; order: string; source: string; tier: string; page: string;
  composed: string; notes: N[]; context: N[]; from: number; to: number; also: string[];
}
const clips: Clip[] = [];
const seen = new Map<string, Clip>();
const add = (c: Clip) => {
  const key = JSON.stringify([...c.notes].sort((a, b) => a[3] - b[3] || a[2] - b[2]));
  const prev = seen.get(key);
  if (prev) { prev.also.push(`${c.page} ${c.id}`); return; }
  seen.set(key, c);
  clips.push(c);
};

const inv = rd("inventory/clips.json");
for (const r of inv.rows) add({ id: r.id, section: r.group === "bach" ? "bach" : "nottebohm2", line: r.line, order: r.order ?? "", source: r.source, tier: r.group === "bach" ? "Bach's text" : "Nottebohm's text", page: "Inventory", composed: r.group === "bach" ? "" : "", notes: r.notes.map(asN), context: (r.context ?? []).map(asN), from: r.from, to: r.to, also: [] });
const L1 = rd("listen/clips.json");
const sec1: Record<string, string> = { ref: "triple", a: "quad", c: "triple", d: "quad", e: "quad" };
for (const c of L1.clips) add({ id: c.n === 0 ? "BACH" : `L1-${c.n}`, section: sec1[c.group], line: c.line, order: c.order, source: c.source ?? "C1 (tools/xiv/combine.ts)", tier: c.candidate ?? "", page: "Listening 1", composed: "", notes: c.notes.map(asN), context: (c.context ?? []).map(asN), from: c.from, to: c.to, also: [] });
const L2 = rd("listen2/clips.json");
for (const c of L2.clips) add({ id: c.label === "0" ? "BACH" : c.label, section: c.group === "aug" ? "aug" : c.group === "ref" ? "triple" : "quad", line: c.line, order: c.order, source: c.source ?? "", tier: c.judged ?? "", page: "Listening 2", composed: c.label === "N3" ? "Nottebohm's change to the theme's third bar" : "", notes: c.notes.map(asN), context: (c.context ?? []).map(asN), from: c.from, to: c.to, also: [] });
const L4 = rd("listen4/clips.json");
for (const c of L4.clips) add({ id: c.label === "0" ? "BACH" : c.label, section: c.group === "aug" ? "aug" : c.group === "ref" ? "triple" : "quad", line: c.line, order: c.order, source: "C2 (tools/xiv/combine2.ts)", tier: c.tier ?? "", page: "Listening 4 (C2)", composed: "", notes: c.notes.map(asN), context: (c.context ?? []).map(asN), from: c.from, to: c.to, also: [] });
const L3 = rd("listen3/clips.json");
for (const c of L3.clips) add({ id: c.label, section: "editor", line: c.line, order: c.order, source: c.source, tier: "Riemann's text", page: "Listening 3", composed: "Riemann (1895): every grey note is his", notes: c.notes.map(asN), context: (c.context ?? []).map(asN), from: c.from, to: c.to, also: [] });
const lab = readFileSync(new URL("../../data/xiv/lab1/index.html", import.meta.url), "utf8");
const LAB = JSON.parse(lab.match(/const DATA = (\{.*?\});\n/s)![1]);
for (const c of LAB.clips) add({ id: c.n, section: "stretto", line: c.line, order: "", source: "Lab 1 (tools/xiv/lab.ts)", tier: c.tier, page: "Lab 1", composed: "", notes: c.notes.map(asN), context: [], from: c.from, to: c.to, also: [] });

// ------------------------------------------------------------------ judging


const RANK = (f: Fault) => (f.judge === "C1" ? 0 : f.judge === "Fux" ? 1 : 2) + (f.grade === "error" ? 0 : f.grade === "licence" ? 3 : 6);
const res = clips.map((c) => {
  const faults = judge(c);
  const subjects: Record<string, number> = {};
  for (const n of c.notes) subjects[n[1]] = (subjects[n[1]] ?? 0) + 1;
  const worst = [...faults].sort((a, b) => RANK(a) - RANK(b))[0] ?? null;
  const tally = (j: string) => ({ errors: faults.filter((f) => f.judge === j && f.grade === "error").length, licences: faults.filter((f) => f.judge === j && f.grade === "licence").length, warnings: faults.filter((f) => f.judge === j && f.grade === "warning").length });
  return { ...c, subjects, voices: VO.filter((v) => c.notes.some((n) => n[0] === v)), faults: faults.map((f) => ({ ...f, at: where(f.t), subj: f.voices.map((v) => subjAt(c.notes, v, f.t)?.[1] ?? "") })), worst: worst ? { ...worst, at: where(worst.t) } : null, C1: tally("C1"), Fux: tally("Fux"), Chorale: tally("Chorale") };
});
writeFileSync(process.argv[2], JSON.stringify({ tempo: 90, clips: res }));
for (const r of res) console.log(r.id.padEnd(8), r.section.padEnd(10), String(r.notes.length).padStart(4), JSON.stringify(r.subjects), "C1", r.C1, "Fux", r.Fux, "Ch", r.Chorale, r.also.join(";"));
