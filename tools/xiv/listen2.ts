/**
 * XIV P5a' (X19): the second listening page, Nottebohm's own combinations (docs/xiv/literature/nottebohm.md §2,
 * read at first hand), as he prints them (Rechtsteiner's re-edition of the 1881 article, pp. 2-3 and 8):
 *
 *   N1  Example 1: Bach's 233-239 with the free soprano dropped, S2 (Bach's alto) an octave higher in the soprano, the
 *       main theme in Contrapunctus 1's form, unchanged, in the alto from 233:1 (before S2), S3 and S1 as Bach's.
 *   N2  The arrangement he thinks Bach would most likely have used first (p. 3, footnote): Bach's alto, tenor and bass
 *       as written, the theme unchanged in the soprano (D5) from 233:1 in place of the free soprano.
 *   N3  The same with his bar-3 change for this arrangement (p. 3): the theme's C sharp held an eighth longer, D a
 *       quarter, E an eighth; the F back on the beat.
 *   N4  The same with the 14-note theme (Contrapunctus 5's form): Rechtsteiner's endnote e, the editor's, not Nottebohm's.
 *   N5  The theme in augmentation (p. 8, "Hier verbindet sich das 2. und 3. Thema mit dem vergrösserten vierten"):
 *       S2 (Bach's alto an octave higher) from 233:2, the theme in whole notes on D4 from 234:1, S3 (Bach's tenor an
 *       octave higher) from 238:3. Three voices, as he prints it.
 *
 * Subjects only, as in P5a: Bach's free notes are not played after a clip begins. "In context" plays the fragment from
 * 228:1 up to the clip's first note (notes held past it are cut there), then the clip. Where the theme enters at 233:1
 * (N1-N4) the fragment stops before Bach's half-cadence chord at 233:1, which Nottebohm's examples replace.
 *
 * usage: node tools/xiv/listen2.ts [--no-audio]
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { forms } from "./subjects.ts";
import { judgeSet, q, where } from "./combine.ts";
import { fragmentNotes, render, wav, writeMidi, CONTEXT_FROM, TEMPO, SLOW, type LNote, type Voice, type Subj } from "./listen.ts";

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
export const OUT2 = root("data/xiv/listen2");

export interface Clip2 { n: number; label: string; group: string; line: string; order: string; source: string; from: number; to: number; hasTheme: boolean; judged: string; notes: LNote[]; context: LNote[] }

const bach = () => fragmentNotes(q(233, 1), Infinity);
/** `count` notes of Bach's voice `v` from onset `from`, moved by `semis`, tagged as subject `s` and placed in voice `to`. */
function bachLine(v: Voice, from: number, count: number, s: Subj, to: Voice, semis = 0, shift = 0): LNote[] {
  const ns = bach().filter((n) => n.voice === v && n.at >= from - 1e-9).sort((a, b) => a.at - b.at).slice(0, count);
  if (Math.abs(ns[0].at - from) > 1e-9) throw new Error(`no note at ${where(from)} in ${v}`);
  return ns.map((n) => ({ ...n, voice: to, subject: s, midi: n.midi + semis, at: n.at + shift }));
}
/** The main theme: a form from subjects.ts, `k` octaves up, from `at`; optional changes to its notes. */
function theme(form: string, k: number, at: number, to: Voice, change?: (ns: { midi: number; at: number; dur: number }[]) => { midi: number; at: number; dur: number }[]): LNote[] {
  const f = forms().find((x) => x.name === form)!;
  let ns = f.notes.map((n) => ({ midi: parsePitch(n.pitch).midi + 12 * k, at: n.at, dur: n.dur }));
  if (change) ns = change(ns);
  return ns.map((n) => ({ voice: to, subject: "M" as Subj, midi: n.midi, at: at + n.at, dur: n.dur }));
}
/** Nottebohm's bar-3 change (p. 3): C sharp 2½ quarters, D a quarter, E an eighth; the F on the beat. */
export const bar3 = (ns: { midi: number; at: number; dur: number }[]) => ns.map((n, i) => (i === 4 ? { ...n, dur: 2.5 } : i === 5 ? { ...n, at: n.at + 0.5 } : i === 6 ? { ...n, at: n.at + 0.5, dur: 0.5 } : n));
const augment = (ns: { midi: number; at: number; dur: number }[]) => ns.map((n) => ({ ...n, at: n.at * 2, dur: n.dur * 2 }));

const S2 = (to: Voice, semis: number, shift = 0) => bachLine("A", q(233, 2), 41, "S2", to, semis, shift);
const S1 = () => bachLine("B", q(234, 3), 7, "S1", "B");
const S3 = (to: Voice = "T", semis = 0, shift = 0) => bachLine("T", q(235, 3), 10, "S3", to, semis, shift);

interface Def { label: string; group: string; line: string; order: string; source: string; build: () => LNote[] }
export const DEFS2: Def[] = [
  { label: "0", group: "ref", line: "Bach's own bars 233-239 as the fragment leaves them (the soprano free)", order: "free / S2 / S3 / S1", source: "the fragment, 233:2 to its end", build: () => [] },
  { label: "N1", group: "n", line: "Nottebohm's main combination: the theme first, in the alto, before the second subject", order: "S2 / M12 / S3 / S1", source: "Nottebohm 1881, Example 1 (re-edition p. 2)", build: () => [...S2("S", 12), ...theme("M12 on D", 0, q(233, 1), "A"), ...S3(), ...S1()] },
  { label: "N2", group: "n", line: "Bach's own triple exactly as written, the theme on top in place of the free soprano", order: "M12 / S2 / S3 / S1", source: "Nottebohm p. 3, footnote: the arrangement Bach would most likely have used first", build: () => [...theme("M12 on D", 1, q(233, 1), "S"), ...S2("A", 0), ...S3(), ...S1()] },
  { label: "N3", group: "n", line: "The same, with Nottebohm's small change in the theme's third bar (to avoid fifths)", order: "M12 (bar 3 changed) / S2 / S3 / S1", source: "Nottebohm p. 3: the change for exchanging voices 1 and 2", build: () => [...theme("M12 on D", 1, q(233, 1), "S", bar3), ...S2("A", 0), ...S3(), ...S1()] },
  { label: "N4", group: "n", line: "The same, with the theme in its 14-note form (Contrapunctus 5)", order: "M14 / S2 / S3 / S1", source: "Rechtsteiner's endnote e to his re-edition (the editor's, not Nottebohm's)", build: () => [...theme("M14 on D", 2, q(233, 1), "S"), ...S2("A", 0), ...S3(), ...S1()] },
  { label: "N5", group: "aug", line: "The theme in long notes (augmentation) under the second subject, the third subject joining", order: "S2 / S3 / M12 augmented (three voices)", source: "Nottebohm p. 8: S2 and S3 with the augmented theme", build: () => [...S2("S", 12), ...S3("A", 12, q(238, 3) - q(235, 3)), ...theme("M12 on D", 0, q(234, 1), "T", augment)] },
];

/** Bach's text from 233:2, its three subjects tagged (as on the first page). */
function bachTagged(): LNote[] {
  const key = (x: LNote) => `${x.voice}${x.midi}@${x.at}`;
  const subj = new Map([...S2("A", 0), ...S1(), ...S3()].map((x) => [key(x), x.subject] as const));
  return fragmentNotes(q(233, 2), Infinity).map((x) => ({ ...x, subject: subj.get(key(x)) ?? "free" }));
}

export function buildClips2(): Clip2[] {
  return DEFS2.map((d, n) => {
    const notes = (d.group === "ref" ? bachTagged() : d.build()).sort((a, b) => a.at - b.at || b.midi - a.midi);
    const from = Math.min(...notes.map((x) => x.at));
    const to = Math.max(...notes.map((x) => x.at + x.dur));
    // The fragment up to the clip's first note, held notes cut there.
    const context = fragmentNotes(CONTEXT_FROM, from).map((x) => ({ ...x, dur: Math.min(x.dur, from - x.at) }));
    let judged = "Bach's text";
    if (d.group !== "ref") {
      const lines = (["S", "A", "T", "B"] as Voice[]).map((v) => notes.filter((x) => x.voice === v)).filter((l) => l.length);
      const names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
      const j = judgeSet(lines.map((l) => l.map((x) => ({ pitch: `${names[x.midi % 12]}${Math.floor(x.midi / 12) - 1}`, at: x.at, dur: x.dur }))));
      const tier = j.errors ? "fails" : j.licences ? "passes" : j.bassFourths.length ? "clean" : "clean, no 6/4";
      judged = `${tier} (C1's judge: errors ${j.errors}, licences ${j.licences}, fourths over the bass ${j.bassFourths.length}, strong beats without a full chord ${j.noChord.length} of ${j.strongBeats})`;
    }
    return { n, label: d.label, group: d.group, line: d.line, order: d.order, source: d.source, from, to, hasTheme: notes.some((x) => x.subject === "M"), judged, notes, context };
  });
}

export const takesOf2 = (c: Clip2) => {
  const t: { file: string; mode: "alone" | "context" | "solo"; slow: boolean }[] = [];
  for (const slow of [false, true]) for (const mode of (c.hasTheme ? ["alone", "context", "solo"] : ["alone", "context"]) as ("alone" | "context" | "solo")[]) t.push({ file: `${c.label}-${mode}${slow ? "-slow" : ""}.mp3`, mode, slow });
  return t;
};

const PAGE = {
  tab: "Nottebohm's Combinations",
  title: "Contrapunctus 14: Nottebohm's combinations, by ear",
  intro: "Gustav Nottebohm (1881) argued that the main theme of the Art of Fugue was to be the fourth subject, and printed the combinations below. Each is played exactly as he gives it, at the place of Bach's own triple (bar 233); nothing is added. <b>Alone</b> plays the combination by itself; <b>In context</b> plays the fragment from bar 228 first. Where the theme enters on the downbeat of bar 233 (N1-N4) the fragment stops just before Bach's cadence chord there, which Nottebohm's combinations replace. Reply with the numbers you like.",
  groups: {
    ref: ["The reference", "Bach's own text."],
    n: ["Nottebohm's four-voice combinations", "The theme enters first, half a bar before the second subject; the others enter where Bach put them. Nottebohm himself warns that the plain theme rubs against the others, mostly in its third bar."],
    aug: ["The theme in augmentation", "Nottebohm thought Bach would probably have used the theme in long notes. Three voices, as he prints it; the fragment's bars 228-233 lead in."],
  },
};

async function main() {
  const clips = buildClips2();
  mkdirSync(`${OUT2}/midi`, { recursive: true });
  for (const c of clips) writeFileSync(`${OUT2}/midi/${c.label}.mid`, writeMidi(c.notes, c.from, TEMPO));
  writeFileSync(`${OUT2}/clips.json`, JSON.stringify({ note: "XIV P5a' (docs/xiv/LISTEN-2.md), written by tools/xiv/listen2.ts. Times in quarters from 1:1.", tempo: TEMPO, slow: SLOW, clips: clips.map((c) => ({ ...c, takes: takesOf2(c) })) }, null, 0).replace(/\{"voice"/g, '\n{"voice"'));
  if (!process.argv.includes("--no-audio")) {
    const tmp = `${OUT2}/.tmp`; mkdirSync(tmp, { recursive: true });
    for (const c of clips) for (const t of takesOf2(c)) {
      const ns = t.mode === "context" ? [...c.context, ...c.notes] : c.notes;
      const [L, R] = render(ns, t.mode === "context" ? CONTEXT_FROM : c.from, TEMPO * (t.slow ? SLOW : 1), t.mode === "solo");
      writeFileSync(`${tmp}/x.wav`, wav(L, R));
      execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${tmp}/x.wav`, "-codec:a", "libmp3lame", "-b:a", "64k", `${OUT2}/${t.file}`]);
      process.stdout.write(".");
    }
    rmSync(tmp, { recursive: true, force: true });
    console.log();
  }
  const page = readFileSync(root("tools/xiv/listen.html"), "utf8").replace("/*CLIPS*/null", JSON.stringify({ tempo: TEMPO, slow: SLOW, contextFrom: CONTEXT_FROM, page: PAGE, clips: clips.map((c) => ({ n: c.label, group: c.group, line: c.line, order: c.order, tier: c.judged, bars: [c.source], from: c.from, to: c.to, hasTheme: c.hasTheme, notes: c.notes.map((x) => [x.voice, x.subject, x.midi, x.at, x.dur]), takes: takesOf2(c) })) }));
  writeFileSync(`${OUT2}/index.html`, page);
  for (const c of clips) console.log(c.label, c.order, "|", where(c.from), "→", where(c.to), c.notes.length, "notes |", c.judged);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
