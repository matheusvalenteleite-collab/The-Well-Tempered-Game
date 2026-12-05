// The judges of the merged page (tools/xiv/merged.ts), shared with the Bach counts (tools/xiv/bachcount.ts).
import { judgeSet } from "./combine.ts";
import { evaluateTrio, TRIO_FIRST_SPECIES } from "../../src/counterpoint/three-voice.ts";
import { evaluateQuartet } from "../../src/counterpoint/four-voice.ts";
import { evaluate, presetRules } from "../../src/counterpoint/engine.ts";
import { findingsAt, findingsBetween, type Column, type Slot } from "../../src/chorale/level5.ts";
import type { WtcNote } from "../../src/wtc/fugues.ts";

export type N = [string, string, number, number, number];
const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
export const midiOf = (p: string) => NAMES.indexOf(p.replace(/-?\d+$/, "")) + 12 * (+p.match(/-?\d+$/)![0] + 1);
const spell = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
export const VO = ["S", "A", "T", "B"];
const EPS = 1e-6;
export const where = (t: number) => `${Math.floor(t / 4) + 1}:${+((t % 4) + 1).toFixed(2)}`;

export const linesOf = (ns: N[]) => {
  const vs = VO.filter((v) => ns.some((n) => n[0] === v));
  return { vs, lines: vs.map((v) => ns.filter((n) => n[0] === v).sort((a, b) => a[3] - b[3]).map((n) => ({ pitch: spell(n[2]), at: n[3], dur: n[4] }) as WtcNote)) };
};
export const subjAt = (ns: N[], v: string, t: number) => ns.find((n) => n[0] === v && n[3] <= t + EPS && t < n[3] + n[4] - EPS);

export interface Fault { judge: "C1" | "Fux" | "Chorale"; grade: "error" | "licence" | "warning"; rule: string; t: number; t2?: number; voices: string[]; what: string }

export function judge(c: { notes: N[] }): Fault[] {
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

// The kind of a fault, as step 2 counts it in Bach: judge, grade, rule, and the interval reduced within the octave
// (an eleventh is a fourth, a ninth a second) or the parallel's kind; pitches and spacings are not part of the kind.
export function kindOf(f: { judge: string; grade: string; rule: string; what: string }): string {
  const noDetail = ["range", "spacing", "crossing", "no-chord", "bass-fourth", "triad"].includes(f.rule);
  const iv = f.what.match(/\b([PMmAd])(\d+)\b/);
  const par = f.what.match(/\b(fifths|octaves)\b/);
  const detail = noDetail ? "" : iv ? `${iv[1]}${((+iv[2] - 1) % 7) + 1}` : par ? par[1] : "";
  return `${f.judge}|${f.grade}|${f.rule}${detail ? "|" + detail : ""}`;
}
