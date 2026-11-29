/**
 * XIV completion 1, "Bach's own words" (PLAN-1.md): the written music, section by section. Each voice is a list of
 * "pitch/quarters" tokens from a starting place ("r" = rest); Bach's text up to 239 is the fragment itself. The new
 * notes are judged with C1's judge over the whole passage (Bach's last bars included, so the join is judged too) and
 * rendered with the P5a tools; on the page the new notes have their own colour.
 *
 * usage: node tools/xiv/c1.ts [--no-audio]
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { judgeSet, q, where } from "./combine.ts";
import { fragmentNotes, render, wav, writeMidi, TEMPO, SLOW, type LNote, type Voice, type Subj } from "./listen.ts";
import { skeleton } from "./plan1.ts";

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const OUT = root("data/xiv/c1");
const at = (s: string) => { const [b, beat] = s.split(":").map(Number); return q(b, beat); };

/** §1, 239:2-243:2: the episode. The tenor's run of 239 (S2's tail) carried on as a sequence falling a step a bar in
 * the soprano (240-242), the alto doubling it in thirds in 241; the bass C - A | F - B♭ | A - E | A: III - VI - (G minor
 * over B♭) - i - V7 - i in A minor, the B♭-A of the fragment's own Phrygian cadence at 233; the soprano's A over E a
 * 4-3 into the dominant. */
export const S1_EPISODE: Record<Voice, [string, string]> = {
  S: ["240:1", "G5/.5 F5/.5 E5/.5 D5/.5 C5/.5 B4/.5 C5/.5 E5/.5  F5/.5 E5/.5 D5/.5 C5/.5 Bb4/.5 A4/.5 Bb4/.5 D5/.5  E5/.5 D5/.5 C5/.5 B4/.5 A4/.5 G#4/.5 A4/.5 C5/.5"],
  A: ["240:3", "A4/2  D5/.5 C5/.5 Bb4/.5 A4/.5 G4/.5 F4/.5 G4/.5 Bb4/.5  C5/1 A4/1 D4/2  C4/1"],
  T: ["240:1", "E4/4  A3/2 D4/2  C4/2 B3/2  A3/1"],
  B: ["240:1", "C3/2 A2/2  F2/2 Bb2/2  A2/2 E2/2  A2/1"],
};

function parse(sec: Record<Voice, [string, string]>): LNote[] {
  const out: LNote[] = [];
  for (const v of ["S", "A", "T", "B"] as Voice[]) {
    let t = at(sec[v][0]);
    for (const tok of sec[v][1].trim().split(/\s+/)) {
      const [p, d] = tok.split("/");
      const dur = Number(d);
      if (p !== "r") out.push({ voice: v, subject: "new" as Subj, midi: parsePitch(p).midi, at: t, dur });
      t += dur;
    }
  }
  return out.sort((a, b) => a.at - b.at || b.midi - a.midi);
}

const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
const sp = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
/** C1's judge over Bach's last bars and the new notes, voice by voice. */
export function judge(notes: LNote[]) {
  const lines = (["S", "A", "T", "B"] as Voice[]).map((v) => notes.filter((n) => n.voice === v).map((n) => ({ pitch: sp(n.midi), at: n.at, dur: n.dur })));
  const j = judgeSet(lines.filter((l) => l.length));
  return { errors: j.errors, licences: j.licences, faults: j.faults.filter((f) => f.kind !== "forgiven").map((f) => `${f.kind} ${f.rule} ${f.interval} at ${where(f.at)} (${["S", "A", "T", "B"][f.pair[0]]}/${["S", "A", "T", "B"][f.pair[1]]})`), noChord: j.noChord.length, strongBeats: j.strongBeats };
}

const PAGE = {
  tab: "Completion 1",
  title: "Completion 1, Bach's own words: the music so far",
  intro: "The first completion, written section by section (docs/xiv/PLAN-1.md). <b>Bach's notes are grey; the new notes are purple</b>; the subjects in their colours. Tap the roll to play from any point. <b>Alone</b> starts at bar 237 (Bach's last bars), <b>In context</b> at bar 228.",
  groups: { c1: ["Section 1: the episode, bars 239-243", "Bach's tenor breaks off on the second subject's running tail; the episode carries that figure on as a falling sequence (soprano, the alto joining in thirds), over a bass that moves to A minor through B flat to A, the step of the fragment's own half cadence. It ends where the second subject enters in A minor (bar 243, section 2)."] },
};

async function main() {
  mkdirSync(`${OUT}/midi`, { recursive: true });
  const bach = fragmentNotes(q(237, 1), Infinity);
  const ep = parse(S1_EPISODE);
  // The next section's subject entries begin at 243:2: the first of them (S2) is heard arriving, a bar long.
  const nextSubjects = skeleton().filter((n) => n.at >= at("243:2") - 1e-9 && n.at < at("244:2")).map((n) => ({ ...n, dur: Math.min(n.dur, at("244:2") - n.at) }));
  const notes = [...bach, ...ep, ...nextSubjects].sort((a, b) => a.at - b.at || b.midi - a.midi);
  const j = judge([...fragmentNotes(q(238, 1), Infinity), ...ep, ...nextSubjects]);
  const from = q(237, 1), to = Math.max(...notes.map((n) => n.at + n.dur));
  const context = fragmentNotes(q(228, 1), q(237, 1));
  const takes: { file: string; mode: "alone" | "context"; slow: boolean }[] = [];
  for (const slow of [false, true]) for (const mode of ["alone", "context"] as const) takes.push({ file: `s1-${mode}${slow ? "-slow" : ""}.mp3`, mode, slow });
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
  writeFileSync(`${OUT}/midi/s1.mid`, writeMidi(notes, from, TEMPO));
  writeFileSync(`${OUT}/s1.json`, JSON.stringify({ note: "XIV completion 1, section 1 (PLAN-1.md), written by tools/xiv/c1.ts", judged: j, episode: S1_EPISODE }, null, 1));
  const page = readFileSync(root("tools/xiv/listen.html"), "utf8").replace("/*CLIPS*/null", JSON.stringify({ tempo: TEMPO, slow: SLOW, page: PAGE, clips: [{ n: "§1", group: "c1", line: "Bach's bars 237-239, then the episode (239-243) and the second subject arriving in A minor", order: "", tier: `C1's judge on the new notes and the join: errors ${j.errors}, licences ${j.licences}`, bars: [], from, to, ctxFrom: q(228, 1), hasTheme: false, notes: notes.map((n) => [n.voice, n.subject, n.midi, n.at, n.dur]), takes }] }));
  writeFileSync(`${OUT}/index.html`, page);
  console.log(JSON.stringify(j, null, 1));
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
