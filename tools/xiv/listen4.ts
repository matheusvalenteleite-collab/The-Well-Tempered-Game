/**
 * XIV P5a''' (docs/xiv/LISTEN-4.md): the fourth listening page, C2's best voicings (tools/xiv/combine2.ts,
 * data/xiv/combinations2.json `picks`): the theme first on the bar line, S2 a beat later, S1 and S3 at Bach's
 * distances. Ten voicings chosen for variety (`diverse` in combine2.ts: one per level, S1 level, theme form and bass
 * subject, each voice order once; an augmented theme added though it ranks low). Subjects only, no note added or
 * changed; the theme enters at 233:1 in every clip (S2 at 233:2, S1 234:3, S3 235:3, as Bach's own entries).
 *
 * Same sound, tempi and page template as P5a (tools/xiv/listen.ts, listen.html). Clip 0 is Bach's own 233-239. "In
 * context" plays the fragment from 228:1 up to 233:1 (notes held past it cut there: the theme replaces Bach's
 * half-cadence chord, as in Nottebohm's clips on P5a').
 *
 * usage: node tools/xiv/listen4.ts [--no-audio]
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { where } from "./combine.ts";
import { run, diverse, linesOf, partNotes, themeKind, orderOf, ZERO, VN, type Ranked, type Subj as S } from "./combine2.ts";
import { fragmentNotes, render, wav, writeMidi, CONTEXT_FROM, TEMPO, SLOW, type LNote, type Voice } from "./listen.ts";
import { buildClips2 } from "./listen2.ts";

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
export const OUT4 = root("data/xiv/listen4");
export const PICKS = 10;

export interface Clip4 { n: number; label: string; group: string; line: string; order: string; rank: number | null; score: number | null; tier: string; bars: string[]; from: number; to: number; hasTheme: boolean; notes: LNote[]; context: LNote[] }

const VOICE_NAME: Record<string, string> = { S: "on top", A: "in the alto", T: "in the tenor", B: "in the bass" };
const LEVEL: Record<string, string> = { d: "D minor, Bach's own level at 233", a: "on the dominant (A), as Riemann's 261", g: "in G minor, as Riemann's 269" };
const THEME: Record<string, string> = { M12: "12-note theme (Contrapunctus 1)", M14: "14-note theme (Contrapunctus 5)", M12aug: "12-note theme in long notes (augmented)", M14aug: "14-note theme in long notes (augmented)" };
/** The plain-English line of a voicing. */
export function lineOf(r: Ranked): string {
  const ls = linesOf(r.cand);
  const at = (s: S) => VOICE_NAME[VN[ls.find((p) => p.subj === s)!.voice]];
  const s1 = r.cand.s1at === "twelfth" ? "S1 a fifth higher than Bach's (at the twelfth)" : "S1 at Bach's level";
  return `the ${THEME[themeKind(r.cand)]} ${at("M")}, S2 a beat later ${at("S2")}, ${s1} ${at("S1")}, S3 ${at("S3")}; ${LEVEL[r.cand.key]}`;
}
const groupOf = (r: Ranked) => (themeKind(r.cand).includes("aug") ? "aug" : linesOf(r.cand)[3].subj === "M" ? "bass" : linesOf(r.cand)[0].subj === "M" ? "top" : "inside");
const GROUP_ORDER = ["ref", "bass", "top", "inside", "aug"];

export function picks(): { field: number; picked: Ranked[] } {
  const { ranked } = run();
  return { field: ranked.length, picked: diverse(ranked, PICKS) };
}

export function buildClips4(): Clip4[] {
  const { field, picked } = picks();
  const ref = buildClips2()[0];
  const sorted = [...picked].sort((a, b) => GROUP_ORDER.indexOf(groupOf(a)) - GROUP_ORDER.indexOf(groupOf(b)) || a.rank - b.rank);
  const clips: Clip4[] = [{ n: 0, label: "0", group: "ref", line: "Bach's own bars 233-239 as the fragment leaves them (the soprano free)", order: "free / S2 / S3 / S1", rank: null, score: null, tier: "Bach's text", bars: ["the fragment, 233:2 to its end"], from: ref.from, to: ref.to, hasTheme: false, notes: ref.notes, context: ref.context }];
  sorted.forEach((r, i) => {
    const notes: LNote[] = [];
    for (const p of linesOf(r.cand)) for (const x of partNotes(p)) notes.push({ voice: VN[p.voice] as Voice, subject: p.subj, midi: parsePitch(x.pitch).midi, at: ZERO + x.at, dur: x.dur });
    notes.sort((a, b) => a.at - b.at || b.midi - a.midi);
    const from = Math.min(...notes.map((x) => x.at));
    const to = Math.max(...notes.map((x) => x.at + x.dur));
    const context = fragmentNotes(CONTEXT_FROM, from).map((x) => ({ ...x, dur: Math.min(x.dur, from - x.at) }));
    const v = r.verdict;
    const tier = `score ${v.score.toFixed(1)}, rank ${r.rank} of ${field}; C1's tier: ${v.tier}${v.faults.length ? ` (${v.faults.join("; ")})` : ""}`;
    const bars = linesOf(r.cand).map((p) => `${VN[p.voice]} ${p.subj} ${p.form.name}${p.k ? ` (${p.k > 0 ? "+" : ""}${p.k} oct)` : ""} from ${where(ZERO + p.on)}`);
    clips.push({ n: i + 1, label: `C2-${i + 1}`, group: groupOf(r), line: lineOf(r), order: orderOf(r.cand).split("/").join(" / "), rank: r.rank, score: v.score, tier, bars, from, to, hasTheme: true, notes, context });
  });
  return clips;
}

export const takesOf4 = (c: Clip4) => {
  const t: { file: string; mode: "alone" | "context" | "solo"; slow: boolean }[] = [];
  for (const slow of [false, true]) for (const mode of (c.hasTheme ? ["alone", "context", "solo"] : ["alone", "context"]) as ("alone" | "context" | "solo")[]) t.push({ file: `${c.label}-${mode}${slow ? "-slow" : ""}.mp3`, mode, slow });
  return t;
};

const PAGE = {
  tab: "Second Combination Search",
  title: "Contrapunctus 14: the second combination search, by ear",
  intro: "The four subjects joined as Nottebohm, Riemann and Göncz join them: <b>the main theme enters first, on the bar line</b>; the second subject a beat later; the first and third subjects where Bach brings them in at bar 233. Every voicing of this plan was judged on counterpoint and on harmony (full chords on the strong beats, a bass that works as a bass, closeness to Bach's own bars 233-239); these ten are the best, chosen to differ from one another. Nothing is added or changed in any subject. <b>Alone</b> plays the combination by itself; <b>In context</b> plays the fragment from bar 228 first (it stops just before Bach's cadence chord at 233, which the theme replaces). Reply with the numbers you like.",
  groups: {
    ref: ["The reference", "Bach's own text."],
    bass: ["The theme in the bass", "The search's best voicings put the theme in the bass. The highest-ranked voicing of all is the first here."],
    top: ["The theme on top", "The theme in the soprano, as Riemann at 255."],
    inside: ["The theme inside", "The theme in the alto or the tenor, as Nottebohm (alto) and Riemann (tenor)."],
    aug: ["The theme in long notes", "Nottebohm expected Bach to augment the theme. In this plan it fares badly: no augmented voicing is free of faults, and the best ranks far below the others (its faults are listed under the clip). Included for the ear, not on its merits."],
  },
};

async function main() {
  const clips = buildClips4();
  mkdirSync(`${OUT4}/midi`, { recursive: true });
  for (const c of clips) writeFileSync(`${OUT4}/midi/${c.label}.mid`, writeMidi(c.notes, c.from, TEMPO));
  writeFileSync(`${OUT4}/clips.json`, JSON.stringify({ note: "XIV P5a''' (docs/xiv/LISTEN-4.md), written by tools/xiv/listen4.ts from tools/xiv/combine2.ts. Times in quarters from 1:1. context: the fragment's 228:1-233:1, played before the clip in the 'in context' takes.", tempo: TEMPO, slow: SLOW, clips: clips.map((c) => ({ ...c, takes: takesOf4(c) })) }, null, 0).replace(/\{"voice"/g, '\n{"voice"'));
  if (!process.argv.includes("--no-audio")) {
    const tmp = `${OUT4}/.tmp`; mkdirSync(tmp, { recursive: true });
    for (const c of clips) for (const t of takesOf4(c)) {
      const ns = t.mode === "context" ? [...c.context, ...c.notes] : c.notes;
      const [L, R] = render(ns, t.mode === "context" ? CONTEXT_FROM : c.from, TEMPO * (t.slow ? SLOW : 1), t.mode === "solo");
      writeFileSync(`${tmp}/x.wav`, wav(L, R));
      execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${tmp}/x.wav`, "-codec:a", "libmp3lame", "-b:a", "64k", `${OUT4}/${t.file}`]);
      process.stdout.write(".");
    }
    rmSync(tmp, { recursive: true, force: true });
    console.log();
  }
  const page = readFileSync(root("tools/xiv/listen.html"), "utf8").replace("/*CLIPS*/null", JSON.stringify({ tempo: TEMPO, slow: SLOW, contextFrom: CONTEXT_FROM, page: PAGE, clips: clips.map((c) => ({ n: c.label, group: c.group, line: c.line, order: c.order, tier: c.tier, bars: c.bars, from: c.from, to: c.to, hasTheme: c.hasTheme, notes: c.notes.map((x) => [x.voice, x.subject, x.midi, x.at, x.dur]), takes: takesOf4(c) })) }));
  writeFileSync(`${OUT4}/index.html`, page);
  for (const c of clips) console.log(c.label, c.group, c.order, "|", c.rank ?? "-", "|", where(c.from), "→", where(c.to), c.notes.length, "notes |", c.line);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
