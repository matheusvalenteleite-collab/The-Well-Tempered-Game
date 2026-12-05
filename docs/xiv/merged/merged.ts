// Runs in a checkout of claude/xiv-completion (copy to tools/xiv/merged.ts): node tools/xiv/merged.ts out.json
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
import { judgeSet } from "./combine.ts";
import { evaluateTrio, TRIO_FIRST_SPECIES } from "../../src/counterpoint/three-voice.ts";
import { evaluateQuartet } from "../../src/counterpoint/four-voice.ts";
import { evaluate, presetRules } from "../../src/counterpoint/engine.ts";
import { findingsAt, findingsBetween, type Column, type Slot } from "../../src/chorale/level5.ts";
import type { WtcNote } from "../../src/wtc/fugues.ts";

type N = [string, string, number, number, number];
const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
const midiOf = (p: string) => NAMES.indexOf(p.replace(/-?\d+$/, "")) + 12 * (+p.match(/-?\d+$/)![0] + 1);
const spell = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
const VO = ["S", "A", "T", "B"];
const EPS = 1e-6;
const where = (t: number) => `${Math.floor(t / 4) + 1}:${+((t % 4) + 1).toFixed(2)}`;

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

const linesOf = (ns: N[]) => {
  const vs = VO.filter((v) => ns.some((n) => n[0] === v));
  return { vs, lines: vs.map((v) => ns.filter((n) => n[0] === v).sort((a, b) => a[3] - b[3]).map((n) => ({ pitch: spell(n[2]), at: n[3], dur: n[4] }) as WtcNote)) };
};
const subjAt = (ns: N[], v: string, t: number) => ns.find((n) => n[0] === v && n[3] <= t + EPS && t < n[3] + n[4] - EPS);

interface Fault { judge: "C1" | "Fux" | "Chorale"; grade: "error" | "licence" | "warning"; rule: string; t: number; t2?: number; voices: string[]; what: string }

function judge(c: Clip): Fault[] {
  const out: Fault[] = [];
  const { vs, lines } = linesOf(c.notes);
  if (vs.length < 2) return out;
  const base = Math.floor(Math.min(...c.notes.map((n) => n[3])) / 4) * 4; // judge from a bar line
  const sh = lines.map((l) => l.map((n) => ({ ...n, at: n.at - base })));
  const j = judgeSet(sh);
  for (const f of j.faults) {
    if (f.kind === "forgiven") continue;
    out.push({ judge: "C1", grade: f.kind === "error" ? "error" : "licence", rule: f.rule, t: f.at + base, voices: [vs[f.pair[0]], vs[f.pair[1]]], what: `${f.rule}${f.interval ? " " + f.interval : ""}` });
  }
  for (const t of j.noChord) out.push({ judge: "C1", grade: "warning", rule: "no-chord", t: t + base, voices: [], what: "strong beat that is no triad or seventh chord" });
  for (const t of j.bassFourths) out.push({ judge: "C1", grade: "warning", rule: "bass-fourth", t: t + base, voices: [], what: "fourth over the bass, not a suspension (6/4)" });

  // The half-note skeleton over the window where every voice has begun and none has ended.
  const start = Math.ceil(Math.max(...lines.map((l) => l[0].at)) / 2 - EPS) * 2;
  const end = Math.min(...lines.map((l) => l[l.length - 1].at + l[l.length - 1].dur));
  const beats: number[] = [];
  for (let t = start; t < end - EPS; t += 2) beats.push(t);
  if (beats.length >= 2) {
    const col = (t: number) => lines.map((l) => { let n = l.find((x) => x.at <= t + EPS && t < x.at + x.dur - EPS); if (!n) n = [...l].reverse().find((x) => x.at <= t); return n?.pitch ?? null; });
    const cols = beats.map(col);
    if (cols.every((cc) => cc.every((p) => p))) {
      const voices = vs.map((_, k) => cols.map((cc) => cc[k]!));
      // Fux's fourth species (the ligature, 1725 pp. 61-73): a dissonance on the beat is allowed when one voice holds
      // its note over from before the beat and then falls by step. Such beats are not counted as first-species faults.
      const ligature = (t: number, ls: WtcNote[][] = lines) => ls.some((l) => { const k = l.findIndex((x) => x.at < t - EPS && t < x.at + x.dur - EPS); if (k < 0 || k + 1 >= l.length) return false; const d = midiOf(l[k].pitch) - midiOf(l[k + 1].pitch); return d > 0 && d <= 2; });
      const skip = new Set(["t1.opening", "t1.final-chord", "t1.cadence", "t1.unison"]);
      try {
        if (vs.length === 2) {
          const rules = presetRules().filter((r) => r.id.startsWith("fs.") && !["fs.opening-perfect", "fs.final-octave-or-unison", "fs.cadence"].includes(r.id));
          const e2 = evaluate({ species: "first", modalFinal: "D", cantusVoice: "lower", cantus: voices[1].map((p) => ({ pitch: p, duration: "1/1" })), counterpoint: voices[0].map((p) => ({ pitch: p, duration: "1/1" })) }, rules);
          for (const v of e2.violations) {
            const p = v.positions;
            const t = beats[p[0]];
            if (v.ruleId === "fs.vertical-consonance" && ligature(t)) continue;
            out.push({ judge: "Fux", grade: v.severity === "error" ? "error" : "warning", rule: v.ruleId.replace("fs.", ""), t, t2: p.length > 1 ? beats[p[p.length - 1]] : undefined, voices: [vs[0], vs[1]], what: `${v.ruleId.replace("fs.", "")}${v.detail?.interval ? " " + v.detail.interval : ""}` });
          }
          throw null;
        }
        const ev = vs.length === 4
          ? evaluateQuartet({ modalFinal: "D", cantusIndex: 3, kinds: ["whole", "whole", "whole", "cantus"], voices })
          : evaluateTrio({ modalFinal: "D", cantusIndex: vs.length - 1, voices }, TRIO_FIRST_SPECIES.filter((r) => !skip.has(r.id)));
        for (const v of ev.violations) {
          if (skip.has(v.ruleId)) continue;
          if ((v.ruleId === "t1.consonance-bass" || v.ruleId === "t1.upper-dissonance") && ligature(beats[v.positions[0]], v.voices.map((x) => lines[x]))) continue;
          const p = v.positions;
          out.push({ judge: "Fux", grade: v.severity === "error" ? "error" : "warning", rule: v.ruleId.replace("t1.", ""), t: beats[p[0]], t2: p.length > 1 ? beats[p[p.length - 1]] : undefined, voices: v.voices.map((x) => vs[x]), what: `${v.ruleId.replace("t1.", "")}${v.detail?.interval ? " " + v.detail.interval : ""}` });
        }
      } catch (e) { if (e !== null) out.push({ judge: "Fux", grade: "warning", rule: "not-run", t: start, voices: [], what: `engine refused: ${(e as Error).message}` }); }
      // Chorale judge: columns S A T B (null where the voice is absent).
      const full: Column[] = cols.map((cc) => VO.map((v) => (vs.includes(v) ? cc[vs.indexOf(v)] : null)) as Column);
      full.forEach((cc, i) => {
        const letters = [...new Set(cc.filter(Boolean).map((p) => p!.replace(/-?\d+$/, "")))];
        const slot = { at: 0, dur: 0, soprano: cc[0] ?? "", bass: cc[3] ?? "", root: "", kind: "other", bassRole: "", printed: "", above: letters.map((l) => [l, "other"]) } as unknown as Slot;
        const fs = [...(cc.every(Boolean) ? findingsAt(i, slot, cc) : []), ...(i ? findingsBetween(i, full[i - 1], cc) : [])];
        for (const f of fs) {
          if (f.key === "missing" || f.key === "foreign" || f.key === "noFifth" || f.key === "doubling") continue;
          const vv = Object.entries(f.vars).filter(([k]) => k === "a" || k === "b" || k === "voice").map(([, x]) => String(x)[0].toUpperCase());
          const pairV = f.key === "spacing" ? String(f.vars.pair).split("-").map((x) => x[0].toUpperCase()) : vv;
          out.push({ judge: "Chorale", grade: f.gravity === 3 ? "error" : "warning", rule: f.key, t: beats[f.slots[0]], t2: f.slots.length > 1 ? beats[f.slots[f.slots.length - 1]] : undefined, voices: pairV, what: `${f.key}${f.vars.kind ? " " + f.vars.kind : ""}${f.vars.gap ? " over " + f.vars.gap : ""}${f.vars.pitch ? " " + f.vars.pitch : ""}` });
        }
      });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}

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
