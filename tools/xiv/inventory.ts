/**
 * XIV: the inventory of possibilities (docs/xiv/INVENTORY.md) as one listening page, one short clip per row.
 *
 * New clips: Bach's own devices, cut from the fragment (every voice as written, the subjects coloured from
 * data/xiv/fragment.json's statements); and three of Nottebohm's two-voice examples read from his article by eye
 * (literature/nottebohm.md §2), each subject completed from its form in tools/xiv/subjects.ts where he writes "usw."
 * Other rows reuse the clips of the earlier pages (LISTEN-1, -2, -3), copied under the row's id; Göncz's rows (in
 * copyright) only with --private, built outside the repository.
 *
 * usage: node tools/xiv/inventory.ts [--no-audio] [--private <goncz clips dir> --out <dir>]
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parsePitch } from "../../src/music/pitch.ts";
import { forms } from "./subjects.ts";
import { q, where } from "./combine.ts";
import { fragmentNotes, render, wav, writeMidi, TEMPO, SLOW, type LNote, type Voice, type Subj } from "./listen.ts";

const root = (p: string) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const qs = (s: string) => { const [b, beat] = s.split(":").map(Number); return q(b, beat); };

export interface Row { id: string; group: string; line: string; order: string; source: string; from: number; to: number; ctxFrom: number | null; notes: LNote[]; context: LNote[]; reuse?: { dir: string; label: string } }

interface Statement { subject: number; inverted: boolean; voice: Voice; from: string; to: string }
const statements = (JSON.parse(readFileSync(root("data/xiv/fragment.json"), "utf8")).statements as Statement[]);
/** The fragment between two places, every voice, the subjects tagged by the statements. */
function bach(from: number, to: number): LNote[] {
  return fragmentNotes(from, to).map((n) => {
    const st = statements.find((s) => s.voice === n.voice && n.at >= qs(s.from) - 1e-9 && n.at < qs(s.to) - 1e-9);
    return { ...n, dur: Math.min(n.dur, to - n.at), subject: st ? (`S${st.subject}` as Subj) : "free" };
  });
}
const BACH: [string, string, string, string, string][] = [
  ["A1", "37:3", "43:3", "the first subject with itself, one bar apart (soprano, then alto a fifth below)", "Bach, bars 37-43"],
  ["A2", "71:1", "77:3", "the first subject inverted, with itself (alto, then tenor)", "Bach, bars 71-77"],
  ["A3", "79:3", "86:3", "the first subject inverted on top, the upright form under it", "Bach, bars 79-86"],
  ["A4", "147:2", "153:3", "the second subject above the first (soprano over bass)", "Bach, bars 147-153"],
  ["A5", "167:2", "174:3", "the first subject above the second (soprano over tenor)", "Bach, bars 167-174"],
  ["A6", "180:2", "188:3", "the first subject twice, in close imitation, above the second in the bass", "Bach, bars 180-188"],
  ["A7", "193:3", "199:2", "the third subject with itself, two bars apart", "Bach, bars 193-199"],
  ["A8", "210:3", "216:3", "the third subject with its opening inverted against it", "Bach, bars 210-216"],
  ["A9", "217:3", "222:4", "the third subject with itself, half a bar apart", "Bach, bars 217-222"],
  ["A10", "225:4", "230:3", "the third subject with itself, three beats apart", "Bach, bars 225-230"],
];

type N = { midi: number; at: number; dur: number };
const formNotes = (name: string, k: number): N[] => forms().find((f) => f.name === name)!.notes.map((n) => ({ midi: parsePitch(n.pitch).midi + 12 * k, at: n.at, dur: n.dur }));
const aug = (ns: N[]) => ns.map((n) => ({ ...n, at: n.at * 2, dur: n.dur * 2 }));
const place = (ns: N[], at: number, voice: Voice, subject: Subj): LNote[] => ns.map((n) => ({ voice, subject, midi: n.midi, at: at + n.at, dur: n.dur }));
/** The theme (Contrapunctus 1's rhythm) inverted on A, as Nottebohm writes it (A D F A B♭ A G F E F G A). */
function themeInvertedOnA(): N[] {
  const m = formNotes("M12 on D", 0);
  const pitches = ["A4", "D4", "F4", "A4", "Bb4", "A4", "G4", "F4", "E4", "F4", "G4", "A4"].map((p) => parsePitch(p).midi);
  return m.map((n, i) => ({ ...n, midi: pitches[i] }));
}
const NOTTEBOHM: [string, string, string, () => LNote[]][] = [
  ["B9", "the theme in long notes on top, the first subject inverted entering under it", "Nottebohm 1881, p. 7 (his 'Hier gesellt sich…'), two voices", () => [...place(aug(formNotes("M12 on D", 1)), 0, "S", "M"), ...place(formNotes("S1 inv on A", 0), 6, "A", "S1")]],
  ["B10", "the mirror: the theme inverted in long notes below, the first subject upright above", "Nottebohm 1881, p. 7 ('Das Beispiel lässt sich umkehren'), two voices", () => [...place(aug(themeInvertedOnA()), 0, "A", "M"), ...place(formNotes("S1 on D", 2), 6, "S", "S1")]],
  ["B11", "the third subject in long notes above the theme at its own speed", "Nottebohm 1881, p. 8 ('Das vergrösserte 3. Thema…'), two voices", () => [...place(formNotes("M12 on D", 0), 0, "A", "M"), ...place(aug(formNotes("S3 on Bb", 1)), 6, "S", "S3")]],
];

/** Rows that reuse a clip of an earlier page: [row id, group, line, source dir, source label]. */
const REUSE: [string, string, string, string, string][] = [
  ["A11", "a", "Bach's own triple (bar 233): second, third, first subject from the top, the soprano free", "data/xiv/listen", "0"],
  ["A12", "a", "the triple with the third subject on top (an order Bach did not use)", "data/xiv/listen", "8"],
  ["A13", "a", "the triple with the first subject above the third, a fifth higher (at the twelfth)", "data/xiv/listen", "10"],
  ["B1", "b", "the theme added late, all entries close together, no free voice (the first page: not liked)", "data/xiv/listen", "5"],
  ["B2", "b", "the theme first, in the alto, before the second subject; Bach's triple otherwise (Nottebohm)", "data/xiv/listen2", "N1"],
  ["B3", "b", "Bach's own triple with the theme on top in place of the free soprano (Nottebohm's guess at Bach's)", "data/xiv/listen2", "N2"],
  ["B4", "b", "the same with the theme in its 14-note form (Contrapunctus 5)", "data/xiv/listen2", "N4"],
  ["B5", "b", "the theme first on top, the second subject's opening rewritten to follow it (Riemann)", "data/xiv/listen3", "R1"],
  ["B6", "b", "the theme in the bass, in G minor (Riemann)", "data/xiv/listen3", "R3"],
  ["B8", "b", "the theme in long notes under the second and third subjects (Nottebohm)", "data/xiv/listen2", "N5"],
];
const GONCZ: [string, string, string, string][] = [
  ["B7", "b", "the theme passing through every voice in turn: here on top (Göncz, bar 268)", "G1"],
  ["B7b", "b", "the same, the theme in the bass (Göncz, bar 275)", "G2"],
];

const PAGE = {
  tab: "Combination Inventory",
  title: "Contrapunctus 14: the inventory of combinations, by ear",
  intro: "One short clip for each way of combining the subjects found so far: Bach's own devices in the fragment, the triple in new orders, and the main theme as the completers and Nottebohm combine it. The labels match docs/xiv/INVENTORY.md. Tell me, row by row, what you like and what you don't: that fills the inventory's last column. <b>Alone</b> plays the passage; <b>In context</b> plays the bars before it first.",
  groups: {
    bach: ["A. Without the theme: Bach's own devices", "Cut from the fragment, every voice as Bach wrote it; the subjects coloured."],
    a: ["A. Without the theme: the triple", "Bach's triple and the two new orders the combination test found clean."],
    b: ["B. With the main theme", "How the theme has been joined to the three subjects so far, from the late, bunched entries you did not like to the theme entering first."],
    n: ["B. With the main theme: augmentation and inversion (Nottebohm)", "Three of Nottebohm's two-voice examples, read from his article; each subject completed from its form where he writes 'usw.'. Without context: they are sketches, not passages of the fugue."],
  },
};

const takes = (id: string, ctx: boolean, theme: boolean) => {
  const t: { file: string; mode: "alone" | "context" | "solo"; slow: boolean }[] = [];
  for (const slow of [false, true]) for (const mode of ["alone", ...(ctx ? ["context"] : []), ...(theme ? ["solo"] : [])] as ("alone" | "context" | "solo")[]) t.push({ file: `${id}-${mode}${slow ? "-slow" : ""}.mp3`, mode, slow });
  return t;
};

async function main() {
  const priv = process.argv.includes("--private");
  const out = priv ? process.argv[process.argv.indexOf("--out") + 1] : root("data/xiv/inventory");
  const gonczDir = priv ? process.argv[process.argv.indexOf("--private") + 1] : "";
  mkdirSync(`${out}/midi`, { recursive: true });
  const rows: Row[] = [];
  for (const [id, from, to, line, source] of BACH) {
    const f = qs(from), t = qs(to);
    rows.push({ id, group: "bach", line: `${line}`, order: "", source, from: f, to: t, ctxFrom: f - 8, notes: bach(f, t), context: bach(f - 8, f) });
  }
  for (const [id, line, source, build] of NOTTEBOHM) {
    const notes = build().sort((a, b) => a.at - b.at || b.midi - a.midi);
    rows.push({ id, group: "n", line, order: "", source, from: 0, to: Math.max(...notes.map((n) => n.at + n.dur)), ctxFrom: null, notes, context: [] });
  }
  const reused: { id: string; group: string; line: string; dir: string; c: { notes: LNote[] | [string, Subj, number, number, number][]; from: number; to: number; ctxFrom?: number; takes: { file: string; mode: string; slow: boolean }[]; source?: string; order?: string } }[] = [];
  for (const [id, group, line, dir, label] of REUSE) {
    const cs = JSON.parse(readFileSync(root(`${dir}/clips.json`), "utf8")).clips as { n?: number | string; label?: string }[];
    const c = cs.find((x) => String(x.label ?? x.n) === label);
    if (!c) throw new Error(`${dir} ${label}`);
    reused.push({ id, group, line, dir: root(dir), c: c as never });
  }
  if (priv) for (const [id, group, line, label] of GONCZ) {
    const cs = JSON.parse(readFileSync(`${gonczDir}/clips.json`, "utf8")).clips as { label: string }[];
    reused.push({ id, group, line, dir: gonczDir, c: cs.find((x) => x.label === label) as never });
  }
  // Render the new rows.
  if (!process.argv.includes("--no-audio")) {
    const tmp = `${out}/.tmp`; mkdirSync(tmp, { recursive: true });
    for (const r of rows) for (const t of takes(r.id, r.ctxFrom !== null, r.notes.some((n) => n.subject === "M"))) {
      const ns = t.mode === "context" ? [...r.context, ...r.notes] : r.notes;
      const [L, R] = render(ns, t.mode === "context" ? r.ctxFrom! : r.from, TEMPO * (t.slow ? SLOW : 1), t.mode === "solo", 0.9);
      writeFileSync(`${tmp}/x.wav`, wav(L, R));
      execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${tmp}/x.wav`, "-codec:a", "libmp3lame", "-b:a", "64k", `${out}/${t.file}`]);
    }
    rmSync(tmp, { recursive: true, force: true });
  }
  for (const r of rows) writeFileSync(`${out}/midi/${r.id}.mid`, writeMidi(r.notes, r.from, TEMPO));
  // Copy the reused clips' MP3s under the row's id.
  const pageClips: unknown[] = [];
  const arr = (ns: LNote[]) => ns.map((x) => [x.voice, x.subject, x.midi, x.at, x.dur]);
  for (const r of rows) pageClips.push({ n: r.id, group: r.group, line: r.line, order: r.order, tier: r.source, bars: [], from: r.from, to: r.to, ctxFrom: r.ctxFrom ?? undefined, hasTheme: r.notes.some((n) => n.subject === "M"), notes: arr(r.notes), takes: takes(r.id, r.ctxFrom !== null, r.notes.some((n) => n.subject === "M")) });
  for (const u of reused) {
    const ts = u.c.takes.map((t) => ({ ...t, file: `${u.id}-${t.mode}${t.slow ? "-slow" : ""}.mp3`, src: t.file }));
    for (const t of ts) if (existsSync(`${u.dir}/${t.src}`)) copyFileSync(`${u.dir}/${t.src}`, `${out}/${t.file}`);
    const notes = (u.c.notes as unknown[]).map((x) => (Array.isArray(x) ? x : [(x as LNote).voice, (x as LNote).subject, (x as LNote).midi, (x as LNote).at, (x as LNote).dur]));
    pageClips.push({ n: u.id, group: u.group, line: u.line, order: u.c.order ?? "", tier: u.c.source ?? "", bars: [], from: u.c.from, to: u.c.to, ctxFrom: u.c.ctxFrom, hasTheme: notes.some((x) => x[1] === "M"), notes, takes: ts.map(({ src: _s, ...t }) => t) });
  }
  const order = ["bach", "a", "b", "n"];
  pageClips.sort((x, y) => order.indexOf((x as { group: string }).group) - order.indexOf((y as { group: string }).group));
  writeFileSync(`${out}/clips.json`, JSON.stringify({ note: "XIV inventory (docs/xiv/INVENTORY.md), written by tools/xiv/inventory.ts. New rows' notes; reused rows point to their pages.", tempo: TEMPO, slow: SLOW, rows: rows.map((r) => ({ ...r, notes: arr(r.notes), context: arr(r.context) })) }));
  const page = readFileSync(root("tools/xiv/listen.html"), "utf8").replace("/*CLIPS*/null", JSON.stringify({ tempo: TEMPO, slow: SLOW, page: PAGE, clips: pageClips }));
  writeFileSync(`${out}/index.html`, page);
  for (const c of pageClips as { n: string; from: number; to: number }[]) console.log(c.n, where(c.from), "→", where(c.to));
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
