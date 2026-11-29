/**
 * XIV: the combination laboratory (X22, docs/xiv/LAB.md). Transformations of the subjects and searches over them.
 *
 * Transformations of a form (tools/xiv/subjects.ts):
 *   - invert: Bach's mirror of Contrapuncti 12-13, D <-> A about the D minor scale: each pitch mirrored chromatically
 *     about the axis D4/A4 (MIDI 62 + 69), except that F stays F (the scale's own centre); so C# <-> Bb, E <-> G, C <-> B.
 *     Checked: the main theme inverted gives Nottebohm's A D F A Bb A G F E F G A.
 *   - augment / diminish: every value doubled / halved.
 *   - transpose: semitones (a real transposition).
 *
 * (F# -> F: F# is chromatic in D minor, a lower neighbour of G; its mirror is the upper neighbour of E, F.)
 *
 * Experiment 1, strettos: a subject against itself, the second entry `d` quarters later (1 to the subject's length less
 * two bars) at an interval from the list below, both upright, both inverted, or one of each; judged with C1's pair judge
 * (tools/xiv/combine.ts judgePair). Kept: no error; ranked by licences, then by how close the stretto is.
 *
 * usage: node tools/xiv/lab.ts strettos [--json]
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { forms } from "./subjects.ts";
import { judgePair } from "./combine.ts";

export interface N { midi: number; at: number; dur: number }
const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
export const sp = (m: number) => `${NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
export const formN = (name: string): N[] => forms().find((f) => f.name === name)!.notes.map((n) => ({ midi: parsePitch(n.pitch).midi, at: n.at, dur: n.dur }));
export const invert = (ns: N[]): N[] => ns.map((n) => { let m = 131 - n.midi; const pc = ((n.midi % 12) + 12) % 12; if (pc === 5) m -= 1; /* F stays F (F# would be the chromatic mirror) */ else if (pc === 6) m -= 1; /* F# -> F, as Bach's leading-tone pairs (C# <-> Bb) */ return { ...n, midi: m }; });
export const augment = (ns: N[], f = 2): N[] => ns.map((n) => ({ ...n, at: n.at * f, dur: n.dur * f }));
export const transpose = (ns: N[], s: number, shift = 0): N[] => ns.map((n) => ({ ...n, midi: n.midi + s, at: n.at + shift }));
export const lengthOf = (ns: N[]) => Math.max(...ns.map((n) => n.at + n.dur));
const asPitches = (ns: N[]) => ns.map((n) => ({ pitch: sp(n.midi), at: n.at, dur: n.dur }));

/** The subjects the laboratory works with, in Bach's forms on D (S2 on F, S3 on B flat, as at 233). */
export const SUBJECTS: Record<string, string> = { S1: "S1 on D", S2: "S2 on F", S3: "S3 on Bb", M12: "M12 on D", M14: "M14 on D" };
/** Imitation intervals, second entry against the first (semitones): unison, octaves, fourths, fifths, and their compounds. */
const INTERVALS = [12, -12, 24, -24, 5, -5, 7, -7, 17, -17, 19, -19];

export interface Stretto { subject: string; kind: string; distance: number; interval: number; licences: number; faults: string[] }
export function strettos(): Stretto[] {
  const out: Stretto[] = [];
  for (const [name, form] of Object.entries(SUBJECTS)) {
    const up = formN(form), inv = invert(up);
    const L = lengthOf(up);
    for (const [kind, a, b] of [["both upright", up, up], ["both inverted", inv, inv], ["upright, then inverted", up, inv], ["inverted, then upright", inv, up]] as [string, N[], N[]][]) {
      for (let d = 1; d <= L - 8; d++) for (const iv of INTERVALS) {
        const second = transpose(b, iv, d);
        // The higher line first for the judge (it reads upper, lower); both orders matter only through the intervals.
        const meanA = a.reduce((s, n) => s + n.midi, 0) / a.length, meanB = second.reduce((s, n) => s + n.midi, 0) / second.length;
        const [hi, lo] = meanA >= meanB ? [a, second] : [second, a];
        const fl = judgePair(asPitches(hi), asPitches(lo));
        const errors = fl.filter((f) => f.kind === "error");
        if (errors.length) continue;
        const lic = fl.filter((f) => f.kind === "licence");
        out.push({ subject: name, kind, distance: d, interval: iv, licences: lic.length, faults: lic.map((f) => `${f.rule} ${f.interval}`) });
      }
    }
  }
  return out.sort((x, y) => x.subject.localeCompare(y.subject) || x.licences - y.licences || x.distance - y.distance);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv[2] === "strettos") {
    const rs = strettos();
    const by = new Map<string, Stretto[]>();
    for (const r of rs) { const k = `${r.subject} ${r.kind}`; (by.get(k) ?? by.set(k, []).get(k)!).push(r); }
    for (const [k, v] of by) console.log(k.padEnd(32), `${v.length} clean-or-licensed; closest without licence:`, v.filter((x) => !x.licences).slice(0, 4).map((x) => `${x.distance}q at ${x.interval}`).join(", ") || "none");
    if (process.argv.includes("--json")) writeFileSync(fileURLToPath(new URL("../../data/xiv/lab-strettos.json", import.meta.url)), JSON.stringify(rs, null, 0));
  }
}

// ---------------------------------------------------------------- the strettos page

import { readFileSync as readF, mkdirSync as mk, rmSync as rmF } from "node:fs";
import { execFileSync as exec } from "node:child_process";
import { render, wav, TEMPO, SLOW, type LNote, type Voice } from "./listen.ts";

const IVNAME: Record<number, string> = { 12: "an octave above", [-12]: "an octave below", 24: "two octaves above", [-24]: "two octaves below", 5: "a fourth above", [-5]: "a fourth below", 7: "a fifth above", [-7]: "a fifth below", 17: "an eleventh above", [-17]: "an eleventh below", 19: "a twelfth above", [-19]: "a twelfth below" };
/** Per subject and arrangement: the closest clean stretto at the fourth/fifth family, and at the octave family. */
export function strettoPicks(rs: Stretto[]) {
  const picks: Stretto[] = [];
  for (const subj of ["S1", "S2", "S3", "M12"]) for (const kind of ["both upright", "both inverted", "upright, then inverted"]) {
    const pool = rs.filter((r) => r.subject === subj && (r.kind === kind || (kind === "upright, then inverted" && r.kind === "inverted, then upright")) && r.licences === 0);
    const fifth = pool.filter((r) => [5, -5, 7, -7, 17, -17, 19, -19].includes(r.interval)).sort((a, b) => a.distance - b.distance)[0];
    const oct = pool.filter((r) => [12, -12, 24, -24].includes(r.interval)).sort((a, b) => a.distance - b.distance)[0];
    for (const p of [fifth, oct]) if (p && !picks.some((x) => x.subject === p.subject && x.kind === p.kind && x.distance === p.distance && x.interval === p.interval)) picks.push(p);
  }
  return picks;
}
const SUBJ_TAG: Record<string, string> = { S1: "S1", S2: "S2", S3: "S3", M12: "M" };
function voices(p: Stretto): LNote[] {
  const up = formN(SUBJECTS[p.subject]), inv = invert(up);
  const first = p.kind.startsWith("inverted") || p.kind === "both inverted" ? inv : up;
  const second = p.kind === "both upright" || p.kind === "inverted, then upright" ? up : inv;
  let a = first, b = transpose(second, p.interval, p.distance);
  // Into a middle register: the pair's lowest note at or above C3.
  const lo = Math.min(...a.map((n) => n.midi), ...b.map((n) => n.midi));
  const oct = lo < 48 ? 12 * Math.ceil((48 - lo) / 12) : lo > 62 ? -12 * Math.floor((lo - 50) / 12) : 0;
  a = transpose(a, oct); b = transpose(b, oct);
  const meanA = a.reduce((s, n) => s + n.midi, 0) / a.length, meanB = b.reduce((s, n) => s + n.midi, 0) / b.length;
  const tag = SUBJ_TAG[p.subject] as LNote["subject"];
  const [va, vb]: Voice[] = meanA >= meanB ? ["S", "B"] : ["B", "S"];
  return [...a.map((n) => ({ voice: va, subject: tag, midi: n.midi, at: n.at, dur: n.dur })), ...b.map((n) => ({ voice: vb, subject: tag, midi: n.midi, at: n.at, dur: n.dur }))].sort((x, y) => x.at - y.at);
}

export async function strettoPage(out: string) {
  mk(out, { recursive: true });
  const rs = strettos();
  const picks = strettoPicks(rs);
  const NAME: Record<string, string> = { S1: "the first subject", S2: "the second subject", S3: "the third subject (B-A-C-H)", M12: "the main theme" };
  const clips: unknown[] = [];
  for (const [i, p] of picks.entries()) {
    const ns = voices(p);
    const id = `${p.subject}-${i + 1}`;
    const takes: { file: string; mode: "alone"; slow: boolean }[] = [{ file: `${id}.mp3`, mode: "alone", slow: false }, { file: `${id}-slow.mp3`, mode: "alone", slow: true }];
    if (!process.argv.includes("--no-audio")) for (const t of takes) {
      const [L, R] = render(ns, 0, TEMPO * (t.slow ? SLOW : 1), false);
      writeFileSync(`${out}/x.wav`, wav(L, R));
      exec("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${out}/x.wav`, "-codec:a", "libmp3lame", "-b:a", "64k", `${out}/${t.file}`]);
    }
    const kind = p.kind === "both upright" ? "upright" : p.kind === "both inverted" ? "inverted" : p.kind;
    clips.push({ n: id, group: p.subject, line: `${NAME[p.subject]}: ${kind === "upright" || kind === "inverted" ? `${kind}, the second entry` : `${kind}:`} ${p.distance} beat${p.distance > 1 ? "s" : ""} later, ${IVNAME[p.interval]}`, order: "", tier: "no fault (C1's pair judge)", bars: [], from: 0, to: Math.max(...ns.map((n) => n.at + n.dur)), hasTheme: p.subject === "M12", notes: ns.map((n) => [n.voice, n.subject, n.midi, n.at, n.dur]), takes });
  }
  rmF(`${out}/x.wav`, { force: true });
  const PAGE = {
    tab: "Stretto Laboratory",
    title: "Lab 1: each subject in stretto with itself",
    intro: "Each subject imitated by itself before it has finished (a stretto), upright, inverted (Bach's mirror of Contrapuncti 12-13: D and A exchanged, C sharp and B flat), or one of each. For every subject and arrangement, the <b>closest</b> stretto the counterpoint judge finds free of faults: at the fourth or fifth, and at the octave. Two voices only, the subjects only; nothing composed. Tap the roll to play from any point. Tell me which ones you like: the best go into three- and four-voice strettos and combinations with the other subjects.",
    groups: { S1: ["The first subject", "Bach strettos it himself at the fifth, one bar apart (37-38), and inverted (71-72)."], S2: ["The second subject", "Bach never strettos it in the fragment."], S3: ["The third subject (B-A-C-H)", "Bach strettos it ever closer in section III, down to three beats (225-226)."], M12: ["The main theme (Contrapunctus 1's form)", "Bach strettos it in Contrapuncti 5-7 and 10."] },
  };
  const page = readF(fileURLToPath(new URL("./listen.html", import.meta.url)), "utf8").replace("/*CLIPS*/null", JSON.stringify({ tempo: TEMPO, slow: SLOW, page: PAGE, clips }));
  writeFileSync(`${out}/index.html`, page);
  writeFileSync(`${out}/picks.json`, JSON.stringify(picks, null, 1));
  for (const p of picks) console.log(p.subject, p.kind, p.distance, p.interval);
}
if (import.meta.url === `file://${process.argv[1]}` && process.argv[2] === "strettos-page") await strettoPage(fileURLToPath(new URL("../../data/xiv/lab1/", import.meta.url)));
