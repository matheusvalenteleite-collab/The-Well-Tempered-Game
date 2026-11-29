/**
 * XIV completion 1, "Bach's own words", second version (X21): built only from Bach's own passages of Contrapunctus 14,
 * each copied note for note and moved to another key where the plan needs it. No note is composed; the only
 * decisions are which passages, in which keys, in which order, and where one passage ends and the next begins.
 *
 * A passage: [from, to) in Bach's bars (all four voices), a transposition in semitones, and where it lands. Notes
 * sounding across a passage's end are cut there. The joins are judged with C1's judge together with the passages, and
 * each join is reported (every voice's last note before it and first note after it).
 *
 * usage: node tools/xiv/cento1.ts [--no-audio]
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { judgeSet, q, where } from "./combine.ts";
import { fragmentNotes, render, wav, writeMidi, TEMPO, SLOW, type LNote, type Voice, type Subj } from "./listen.ts";

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const OUT = root("data/xiv/cento1");
const at = (s: string) => { const [b, beat] = s.split(":").map(Number); return q(b, beat); };

interface Statement { subject: number; inverted: boolean; voice: Voice; from: string; to: string }
const statements = JSON.parse(readFileSync(root("data/xiv/fragment.json"), "utf8")).statements as Statement[];

export interface Passage { name: string; from: string; to: string; semis: number; land: string; why: string; octave?: Partial<Record<Voice, number>> }
export const PASSAGES: Passage[] = [
  { name: "E1", from: "230:1", to: "233:2", semis: -5, land: "240:1", why: "Bach's episode before the triple (230-233), down a fourth: from the D minor cadence of 239 to the dominant of A minor (its alto joins Bach's last alto note by a third)" },
  { name: "T2", from: "233:2", to: "240:1", semis: -5, land: "243:2", why: "Bach's triple with his free soprano (233-239), down a fourth: the three subjects in A minor (joined to E1 exactly as Bach joins them, both moved together)" },
  { name: "E3", from: "188:1", to: "193:2", semis: 0, land: "250:1", why: "Bach's episode on S2's tail (188-193): it begins over A in the bass, where the A minor triple ends, and turns to a perfect cadence in G minor" },
  { name: "T4", from: "233:2", to: "240:1", semis: -7, land: "255:2", why: "Bach's triple with his free soprano, down a fifth: the three subjects in G minor" },
  { name: "C5", from: "105:1", to: "114:2", semis: 0, land: "262:1", why: "Bach's close of section I (105-114): S1 in the bass in D minor, the dominant held in the bass (112-113), a perfect cadence; it begins over G in the bass, where the G minor triple ends; the alto's G resolving to F on the last beat, as in Bach (114:2)" },
];

function passageNotes(p: Passage): LNote[] {
  const a = at(p.from), b = at(p.to), shift = at(p.land) - a;
  // Notes already sounding when the passage begins are kept, trimmed to begin at its start.
  const held = fragmentNotes(a - 16, a).filter((n) => n.at + n.dur > a + 1e-9).map((n) => ({ ...n, dur: n.at + n.dur - a, at: a }));
  return [...held, ...fragmentNotes(a, b)].map((n) => {
    const st = statements.find((s) => s.voice === n.voice && n.at >= at(s.from) - 1e-9 && n.at < at(s.to) - 1e-9);
    return { ...n, subject: st ? (`S${st.subject}` as Subj) : "free", midi: n.midi + p.semis + 12 * (p.octave?.[n.voice] ?? 0), at: n.at + shift, dur: Math.min(n.dur, b - n.at) };
  });
}

export function cento(): LNote[] {
  const out = PASSAGES.flatMap(passageNotes);
  // The last chord held: every note sounding at the final beat lasts two more beats.
  const end = Math.max(...out.map((n) => n.at + n.dur));
  for (const n of out) if (n.at + n.dur >= end - 1e-9) n.dur += 2;
  // The alto's F on the last beat (Bach's 114:2, the first note of S2 there) held as the final chord's third.
  out.push({ voice: "A", subject: "free", midi: 65, at: end, dur: 2 });
  for (const n of out) if (n.voice === "A" && Math.abs(n.at + n.dur - (end + 2)) < 1e-9 && n.midi === 67) n.dur -= 2;
  return out.sort((a, b) => a.at - b.at || b.midi - a.midi);
}

const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
const sp = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
export function report(notes: LNote[]) {
  const all = [...fragmentNotes(q(238, 1), Infinity), ...notes];
  const lines = (["S", "A", "T", "B"] as Voice[]).map((v) => all.filter((n) => n.voice === v).map((n) => ({ pitch: sp(n.midi), at: n.at, dur: n.dur })));
  const j = judgeSet(lines);
  const joins = PASSAGES.map((p) => at(p.land)).map((t) => {
    const voices = (["S", "A", "T", "B"] as Voice[]).map((v) => {
      const before = all.filter((n) => n.voice === v && n.at < t - 1e-9).sort((a, b) => b.at - a.at)[0];
      const after = all.filter((n) => n.voice === v && n.at >= t - 1e-9).sort((a, b) => a.at - b.at)[0];
      const leap = before && after ? after.midi - before.midi : null;
      return `${v}: ${before ? `${sp(before.midi)}@${where(before.at)}` : "-"} → ${after ? `${sp(after.midi)}@${where(after.at)}` : "-"}${leap !== null && Math.abs(leap) > 7 ? ` (leap ${leap})` : ""}`;
    });
    return `${where(t)}: ${voices.join("; ")}`;
  });
  return { errors: j.errors, licences: j.licences, faults: j.faults.filter((f) => f.kind !== "forgiven").map((f) => `${f.kind} ${f.rule} ${f.interval} at ${where(f.at)} (${["S", "A", "T", "B"][f.pair[0]]}/${["S", "A", "T", "B"][f.pair[1]]})`), joins };
}

const PAGE = {
  tab: "Completion 1",
  title: "Completion 1, Bach's own words",
  intro: "The first completion, built only from Bach's own passages of this fugue, each copied note for note and moved to another key where the plan needs it (docs/xiv/PLAN-1.md). <b>No note is composed</b>; the choices are which passages, in which keys, and where they join. The subjects in their colours, Bach's free voices grey. Tap the roll to play from any point. <b>Alone</b> starts at bar 237 (Bach's last bars); <b>In context</b> at bar 228.",
  groups: { c1: ["The whole ending, bars 240-271", "Bach's episode before the triple (230-233) moved to A minor; his triple with its free soprano in A minor; his episode on the second subject's tail (188-193) to G minor; the triple in G minor; his close of section I (105-114): the first subject in the bass, the held dominant, the cadence."] },
};

async function main() {
  mkdirSync(`${OUT}/midi`, { recursive: true });
  const notes = cento();
  const bach = fragmentNotes(q(237, 1), Infinity);
  const all = [...bach, ...notes].sort((a, b) => a.at - b.at || b.midi - a.midi);
  const r = report(notes);
  const from = q(237, 1), to = Math.max(...all.map((n) => n.at + n.dur));
  const context = fragmentNotes(q(228, 1), q(237, 1));
  const takes: { file: string; mode: "alone" | "context"; slow: boolean }[] = [];
  for (const slow of [false, true]) for (const mode of ["alone", "context"] as const) takes.push({ file: `c1-${mode}${slow ? "-slow" : ""}.mp3`, mode, slow });
  if (!process.argv.includes("--no-audio")) {
    const tmp = `${OUT}/.tmp`; mkdirSync(tmp, { recursive: true });
    for (const t of takes) {
      const ns = t.mode === "context" ? [...context, ...all] : all;
      const [L, R] = render(ns, t.mode === "context" ? q(228, 1) : from, TEMPO * (t.slow ? SLOW : 1), false);
      writeFileSync(`${tmp}/x.wav`, wav(L, R));
      execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${tmp}/x.wav`, "-codec:a", "libmp3lame", "-b:a", "64k", `${OUT}/${t.file}`]);
    }
    rmSync(tmp, { recursive: true, force: true });
  }
  writeFileSync(`${OUT}/midi/c1.mid`, writeMidi(all, from, TEMPO));
  writeFileSync(`${OUT}/c1.json`, JSON.stringify({ note: "XIV completion 1 (PLAN-1.md), written by tools/xiv/cento1.ts", passages: PASSAGES, judged: r }, null, 1));
  const page = readFileSync(root("tools/xiv/listen.html"), "utf8").replace("/*CLIPS*/null", JSON.stringify({ tempo: TEMPO, slow: SLOW, page: PAGE, clips: [{ n: "1", group: "c1", line: "Bach's bars 237-239, then the completion (240-271)", order: "", tier: `C1's judge over the joins and passages: errors ${r.errors}, licences ${r.licences}`, bars: [], from, to, ctxFrom: q(228, 1), hasTheme: false, notes: all.map((n) => [n.voice, n.subject, n.midi, n.at, n.dur]), takes }] }));
  writeFileSync(`${OUT}/index.html`, page);
  console.log(JSON.stringify(r, null, 1));
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
