/**
 * XIV completion 1, "Bach's own words" (FAMILY.md, X20): the plan's skeleton. Only the subject entries, placed as
 * docs/xiv/PLAN-1.md says, every one a form read from Bach's own statements (tools/xiv/subjects.ts) or such a form moved
 * to another key; the episodes and free voices are not written yet. Judged by C1's judge; rendered with the P5a tools
 * so that the owner hears the shape before any free note is composed.
 *
 * usage: node tools/xiv/plan1.ts [--no-audio]
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { forms, transposeSpelled, type Form } from "./subjects.ts";
import { judgeSet, q, where } from "./combine.ts";
import { fragmentNotes, render, wav, writeMidi, TEMPO, SLOW, type LNote, type Voice, type Subj } from "./listen.ts";

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const OUT = root("data/xiv/plan1");
const at = (s: string) => { const [b, beat] = s.split(":").map(Number); return q(b, beat); };

function form(name: string): Form {
  const f = forms().find((x) => x.name === name);
  if (f) return f;
  // Moved up a fourth from Bach's D minor statements (S2 from 114, S1 from bar 1, S3 from 193), so that G minor keeps the
  // minor. Bach's own statements on these notes (S2 on B flat at 180, S1 on G at 182) carry B naturals: there he is
  // heading for C minor, and in G minor they would be wrong notes.
  const up4 = (src: string) => { const b = forms().find((x) => x.name === src)!; return { ...b, name, notes: b.notes.map((n) => ({ ...n, pitch: transposeSpelled(n.pitch, 3, 5) })) }; };
  if (name === "S3 on Eb") return up4("S3 on Bb");
  if (name === "S2 on Bb (g)") return up4("S2 on F");
  if (name === "S1 on G (g)") return up4("S1 on D");
  throw new Error(name);
}

/** An entry: section, form, voice, octaves from the form as read, where it starts. */
export interface Entry { section: string; form: string; voice: Voice; k: number; from: string }
export const ENTRIES: Entry[] = [
  // §2 the triple in A minor, Bach's order (S2 / S3 / S1); S1 real, as Bach puts it against S2 at this level (157).
  { section: "2", form: "S2 on C", voice: "S", k: 0, from: "243:2" },
  { section: "2", form: "S1 real on A", voice: "B", k: -1, from: "244:3" },
  { section: "2", form: "S3 on F", voice: "A", k: 0, from: "245:3" },
  // §4 the triple in G minor, Bach's order.
  { section: "4", form: "S2 on Bb (g)", voice: "S", k: 1, from: "253:2" },
  { section: "4", form: "S1 on G (g)", voice: "B", k: -1, from: "254:3" },
  { section: "4", form: "S3 on Eb", voice: "T", k: -1, from: "255:3" },
  // §5 S3 in stretto half a bar apart, at Bach's own levels of 217-218 (soprano on B flat, bass on F).
  { section: "5", form: "S3 on Bb", voice: "S", k: 1, from: "260:1" },
  { section: "5", form: "S3 on F", voice: "B", k: -1, from: "260:3" },
  // §6 the last triple, D minor, Bach's order and level, spaced wider than at 233 (S2 on top).
  { section: "6", form: "S2 on F", voice: "S", k: 1, from: "265:2" },
  { section: "6", form: "S1 on D", voice: "B", k: 0, from: "266:3" },
  { section: "6", form: "S3 on Bb", voice: "T", k: 0, from: "267:3" },
  // §7 the close: S1 with itself one bar apart at the fifth, as Bach at 37-38 (soprano first, then alto).
  { section: "7", form: "S1 answer on A", voice: "S", k: 1, from: "271:3" },
  { section: "7", form: "S1 on D", voice: "A", k: 1, from: "272:3" },
];

const subjOf = (f: Form): Subj => (`S${f.subject}` as Subj);
export function skeleton(): LNote[] {
  const out: LNote[] = [];
  for (const e of ENTRIES) {
    const f = form(e.form);
    for (const n of f.notes) out.push({ voice: e.voice, subject: subjOf(f), midi: parsePitch(n.pitch).midi + 12 * e.k, at: at(e.from) + n.at, dur: n.dur });
  }
  return out.sort((a, b) => a.at - b.at || b.midi - a.midi);
}

/** C1's judge on each section's subjects (the free voices are not written yet). */
export function judgeSections() {
  const sk = skeleton();
  const names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
  const res: Record<string, string> = {};
  for (const sec of ["2", "4", "5", "6", "7"]) {
    const es = ENTRIES.filter((e) => e.section === sec);
    const lines = es.map((e) => { const f = form(e.form); return f.notes.map((n) => ({ pitch: (() => { const m = parsePitch(n.pitch).midi + 12 * e.k; return `${names[m % 12]}${Math.floor(m / 12) - 1}`; })(), at: at(e.from) + n.at, dur: n.dur })); });
    const j = judgeSet(lines);
    res[sec] = `errors ${j.errors}, licences ${j.licences}, fourths over the bass ${j.bassFourths.length}${j.faults.length ? `: ${j.faults.filter((f) => f.kind !== "forgiven").map((f) => `${f.kind} ${f.rule} ${f.interval} ${where(f.at)}`).join("; ")}` : ""}`;
  }
  void sk;
  return res;
}

const PAGE = {
  tab: "Completion 1 Skeleton",
  title: "Completion 1, Bach's own words: the skeleton",
  intro: "The plan of the first completion (docs/xiv/PLAN-1.md), heard as a skeleton: <b>only the subject entries</b>, where the plan puts them; the episodes and the free voices are not written yet, so there are gaps and bare stretches. Listen for the shape: the order of events, the keys, the spacing, how long it is. <b>In context</b> starts at bar 228 of Bach's fragment.",
  groups: { sk: ["The skeleton", "Bar 240 to about 278: the triple in A minor, in G minor, the third subject in close imitation, the last triple in D minor, the first subject in close imitation for the close."] },
};

async function main() {
  mkdirSync(`${OUT}/midi`, { recursive: true });
  const notes = skeleton();
  const from = q(240, 1), to = Math.max(...notes.map((n) => n.at + n.dur));
  const context = fragmentNotes(q(228, 1), q(240, 1));
  const takes: { file: string; mode: "alone" | "context"; slow: boolean }[] = [];
  for (const slow of [false, true]) for (const mode of ["alone", "context"] as const) takes.push({ file: `skeleton-${mode}${slow ? "-slow" : ""}.mp3`, mode, slow });
  if (!process.argv.includes("--no-audio")) {
    const tmp = `${OUT}/.tmp`; mkdirSync(tmp, { recursive: true });
    for (const t of takes) {
      const ns = t.mode === "context" ? [...context, ...notes] : notes;
      const [L, R] = render(ns, t.mode === "context" ? q(228, 1) : from, TEMPO * (t.slow ? SLOW : 1), false);
      writeFileSync(`${tmp}/x.wav`, wav(L, R));
      execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${tmp}/x.wav`, "-codec:a", "libmp3lame", "-b:a", "64k", `${OUT}/${t.file}`]);
    }
    rmSync(tmp, { recursive: true, force: true });
  }
  writeFileSync(`${OUT}/midi/skeleton.mid`, writeMidi(notes, from, TEMPO));
  const judged = judgeSections();
  writeFileSync(`${OUT}/skeleton.json`, JSON.stringify({ note: "XIV completion 1's skeleton (PLAN-1.md), written by tools/xiv/plan1.ts", entries: ENTRIES, judged, notes: notes.map((n) => [n.voice, n.subject, n.midi, n.at, n.dur]) }, null, 0));
  const page = readFileSync(root("tools/xiv/listen.html"), "utf8").replace("/*CLIPS*/null", JSON.stringify({ tempo: TEMPO, slow: SLOW, page: PAGE, clips: [{ n: "1", group: "sk", line: "Completion 1's skeleton: the subject entries only, bars 240-278", order: "", tier: "plan, not music yet", bars: [], from, to, ctxFrom: q(228, 1), hasTheme: false, notes: notes.map((n) => [n.voice, n.subject, n.midi, n.at, n.dur]), takes }] }));
  writeFileSync(`${OUT}/index.html`, page);
  console.log(where(from), "→", where(to)); console.log(judged);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
