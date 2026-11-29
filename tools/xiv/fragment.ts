/**
 * XIV F1: writes data/xiv/fragment.json from the reviewed statements (data/touch/pieces.json, `bwv1080-14`, D707 as
 * corrected by X5) and the reading in docs/xiv/FRAGMENT.md (sections and cadences, typed from that reading).
 * Statement spans: S1 and S3 as placed, S3 with its last note; S2 its full length, 24 quarters from its first note
 * (F1: 23 quarters to its arrival, plus that note), not the game's 7½. Usage: node tools/xiv/fragment.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

type N = [number, number, number, number];
const here = (f: string) => fileURLToPath(new URL(f, import.meta.url));
const p = (JSON.parse(readFileSync(here("../../data/touch/pieces.json"), "utf8")) as { id: string; voices: N[][]; entries: { voice: number; on: number; end: number; theme?: number; inverted?: boolean }[] }[]).find((x) => x.id === "bwv1080-14")!;
const Q = 1920, BAR = 4 * Q, V = ["S", "A", "T", "B"];
const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
const nm = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
const pos = (t: number) => `${Math.floor(t / BAR) + 1}:${+((t % BAR) / Q + 1).toFixed(3)}`;
const st = p.entries.map((e) => {
  const subject = e.theme ?? 1;
  const end = subject === 2 ? e.on + 24 * Q : subject === 3 && !e.inverted ? e.end + Q : e.end;
  return { subject, inverted: !!e.inverted, voice: V[e.voice], v: e.voice, on: e.on, end, from: pos(e.on), to: pos(end), first: nm(p.voices[e.voice].find((n) => n[0] === e.on)![2]), midi: p.voices[e.voice].find((n) => n[0] === e.on)![2] };
});
const combinations = [];
for (let i = 0; i < st.length; i++)
  for (let j = i + 1; j < st.length; j++) {
    const [a, b] = [st[i], st[j]];
    if (a.v === b.v || !(b.on < a.end && a.on < b.end)) continue;
    const [up, lo] = a.v < b.v ? [a, b] : [b, a];
    combinations.push({ at: b.from, upper: `S${up.subject}${up.inverted ? " inv" : ""} ${up.voice} ${up.from}`, lower: `S${lo.subject}${lo.inverted ? " inv" : ""} ${lo.voice} ${lo.from}`, together_quarters: (Math.min(a.end, b.end) - b.on) / Q, lag_quarters: (b.on - a.on) / Q, semitones_between_first_notes: up.midi - lo.midi });
  }
const triple = { from: "235:3", to: "239:1", alto: "S2 233:2", tenor: "S3 235:3", bass: "S1 234:3", soprano: "free", end: "all three end on 239:1, D minor (perfect cadence)" };
const sections = [
  { n: "I", from: "1:3", to: "114:1", subject: "S1", begins: "bass alone", ends: "dominant pedal 112-113, perfect cadence in d 114:1" },
  { n: "II", from: "114:2", to: "193:1", subject: "S2, then S1+S2", begins: "alto alone 115-120", ends: "perfect cadence in g 193:1" },
  { n: "III", from: "193:2", to: "233:1", subject: "S3, strettos, S3 head inverted", begins: "tenor alone 194", ends: "half cadence in d 233:1 (bass Bb-A)" },
  { n: "III/IV", from: "233:2", to: "239 (breaks off)", subject: "S1+S2+S3", begins: "alto alone 233:2-3.5, voices enter one by one", ends: "perfect cadence in d 239:1; the fragment breaks off" },
];
const cadences = [
  [13, "d", "perfect", "weak"], [37, "d", "perfect", ""], [44, "C", "perfect", "elided with bass S1"], [48, "F", "perfect", "weak, turned to V7 of Bb"],
  ["61:3", "d", "perfect", "dominant without bass; bass enters with S1"], [82, "d", "half", ""], [86, "g", "perfect", "weak, V6/4-i"], [101, "d", "deceptive", ""],
  [109, "d", "half", ""], [114, "d", "perfect", "after dominant pedal; ends I"], [141, "a", "perfect", "ends S2's exposition"], [147, "d", "perfect", "weak, V6-i"],
  [154, "a", "perfect", ""], [167, "Bb", "perfect", "weak"], [178, "g", "deceptive", ""], [179, "D", "perfect", "on V of g, heard as a half close"],
  [193, "g", "perfect", "ends II"], [208, "d", "deceptive", ""], [217, "d", "half", ""], [226, "c", "perfect", "ends on C major (4-3)"],
  [233, "d", "half", "Phrygian bass Bb-A; texture to one voice"], [239, "d", "perfect", "the three subjects end together"],
].map(([bar, key, kind, note]) => ({ bar, key, kind, ...(note ? { note } : {}) }));
const out = {
  source: "data/touch/pieces.json bwv1080-14 (Mutopia MIDI), statements per data/touch/aof-entries.txt (D707, X5); reading: docs/xiv/FRAGMENT.md",
  subject2_length: { first: "114:2", arrival: "120:1", quarters: 23, notes: 42, note: "plus its last note; the game's data has 7.5 quarters (the head)" },
  sections,
  cadences,
  statements: st.map(({ subject, inverted, voice, from, to, first }) => ({ subject, inverted, voice, from, to, first })),
  doubtful: [
    { at: "157:3 T", verdict: "statement (S1 from A3)", added: true },
    { at: "218:1 B", verdict: "statement (S3 on F3, stretto)", added: true },
    { at: "213:3 A", verdict: "statement of S3's head, inverted", added: true },
    { at: "222:3 B", verdict: "statement of S3's head, inverted", added: true },
    { at: "98:2 S", verdict: "probable S1 inverted (head shortened, last note G for A)", added: false },
  ],
  triple,
  combinations,
};
writeFileSync(here("../../data/xiv/fragment.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`${st.length} statements, ${combinations.length} combinations`);
