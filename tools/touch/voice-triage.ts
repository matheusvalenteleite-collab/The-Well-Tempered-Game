/**
 * Voice-split round 2 (branch claude/voice-split-round2): a machine triage of every piece in data/touch/more-bach.json for parts that carry more than
 * one real line (chords or overlapping notes inside a part, a polyphonic texture in one staff, fewer parts than the texture has voices), and for
 * parts that look wrongly separated (crossings, leaps of an octave and more within a beat). Prints a ranked Markdown table.
 * Run: `node tools/touch/voice-triage.ts [--json]`.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
type N = number[];
type P = { id: string; title: string; bwv: string; collection: string; tpq: number; barTicks: number; length: number; voiceNames: string[]; voices: N[][]; bandVoices?: { of: number; notes: N[] }[]; playable?: number[] };
const pieces: P[] = JSON.parse(readFileSync(`${ROOT}data/touch/more-bach.json`, "utf8"));
const split: Record<string, unknown> = JSON.parse(readFileSync(new URL("./suite-voices.json", import.meta.url), "utf8"));

const pct = (a: number[], q: number) => (a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(q * a.length))] : 0);

/** Notes of at least a sixteenth only (shorter ones are ornaments or runs: they do not make a line). */
export function analyse(p: P) {
  const min = p.tpq / 4;
  const parts = p.voices.map((v) => v.filter((n) => n[1] >= min));
  const band = (p.bandVoices ?? []).flatMap((b) => b.notes.filter((n) => n[1] >= min));
  const all = [...parts.flat(), ...band].sort((a, b) => a[0] - b[0]);
  // concurrency over all onsets: how many notes (≥ a sixteenth, sounding at least a sixteenth past the onset) sound
  const conc: number[] = [];
  const onsets = [...new Set(all.map((n) => n[0]))];
  let lo = 0;
  const alive: N[] = [];
  let k = 0;
  for (const t of onsets) {
    while (k < all.length && all[k][0] <= t) alive.push(all[k++]);
    for (let i = alive.length - 1; i >= 0; i--) if (alive[i][0] + alive[i][1] <= t) alive.splice(i, 1);
    conc.push(alive.filter((n) => n[0] + n[1] >= t + min || n[0] === t).length);
    lo++;
  }
  const texture = pct(conc, 0.9);
  const share3 = conc.filter((c) => c >= 3).length / (conc.length || 1);
  const share4 = conc.filter((c) => c >= 4).length / (conc.length || 1);
  // per part: share of its notes that sound while another note of the same part sounds (chords, overlapping lines)
  const chordShare = parts.map((v) => {
    if (!v.length) return 0;
    const s = [...v].sort((a, b) => a[0] - b[0]);
    let over = 0;
    for (let i = 0; i < s.length; i++) {
      let hit = false;
      for (let j = Math.max(0, i - 8); j < Math.min(s.length, i + 8) && !hit; j++) if (j !== i && s[j][0] < s[i][0] + s[i][1] - min / 2 && s[i][0] < s[j][0] + s[j][1] - min / 2) hit = true;
      if (hit) over++;
    }
    return over / s.length;
  });
  // crossings between adjacent parts (the upper below the lower at a shared moment) and octave leaps within a beat
  let cross = 0, pairs = 0;
  for (let a = 0; a + 1 < parts.length; a++) {
    const up = parts[a], lw = parts[a + 1];
    for (const n of up) {
      const m = lw.find((q) => q[0] === n[0]);
      if (m) {
        pairs++;
        if (m[2] > n[2]) cross++;
      }
    }
  }
  let leaps = 0, steps = 0;
  parts.forEach((v) => {
    const s = [...v].sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < s.length; i++) {
      if (s[i][0] === s[i - 1][0]) continue;
      steps++;
      if (Math.abs(s[i][2] - s[i - 1][2]) >= 12 && s[i][0] - (s[i - 1][0] + s[i - 1][1]) < p.tpq) leaps++;
    }
  });
  const noteCount = p.voices.flat().length + (p.bandVoices ?? []).reduce((a, b) => a + b.notes.length, 0);
  return { parts: parts.length, texture, share3, share4, chordShare, cross: pairs ? cross / pairs : 0, leapRate: steps ? leaps / steps : 0, noteCount, bandNotes: band.length, dur: p.length / p.barTicks };
}

const rows = pieces.map((p) => {
  const a = analyse(p);
  const done = p.id in split || (p.bandVoices?.length ?? 0) > 0;
  const maxChord = Math.max(...a.chordShare, 0);
  const fewer = a.texture - a.parts;
  // the score: missing voices first (a texture of 3 in 2 parts), then a part carrying chords, then the signs of wrong separation
  const score = (fewer > 0 ? 40 * fewer : 0) + maxChord * 60 + a.share3 * 20 + Math.min(1, a.cross * 4) * 15 + Math.min(1, a.leapRate * 10) * 10 - (done ? 1000 : 0);
  const conf = fewer > 0 && (maxChord > 0.15 || a.share3 > 0.3) ? "high" : fewer > 0 || maxChord > 0.2 ? "medium" : "none";
  return { p, a, done, score, conf, fewer, maxChord };
});
rows.sort((x, y) => y.score - x.score);
if (process.argv.includes("--json")) console.log(JSON.stringify(rows.map((r) => ({ id: r.p.id, score: r.score, conf: r.conf, parts: r.a.parts, texture: r.a.texture, ...r.a }))));
else {
  console.log("| rank | collection | piece | parts now | voices detected | 3+ sounding | max chord share in a part | crossings | conf. |\n|---|---|---|---|---|---|---|---|---|");
  rows.filter((r) => r.conf !== "none" && !r.done && !["mass", "mo", "cantata", "motet", "concerto", "cu3"].includes(r.p.collection)).slice(0, 400).forEach((r, i) => console.log(`| ${i + 1} | ${r.p.collection} | ${r.p.id} ${r.p.title}${r.done ? " (done)" : ""} | ${r.a.parts} (${r.p.voiceNames.join("/")}) | ${r.a.texture} | ${(r.a.share3 * 100).toFixed(0)}% | ${(r.maxChord * 100).toFixed(0)}% | ${(r.a.cross * 100).toFixed(0)}% | ${r.conf} |`));
}
