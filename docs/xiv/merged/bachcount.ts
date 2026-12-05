// Step 2 of the merged page: how often Bach himself does each thing the page's judges mark. The same judges
// (tools/xiv/judges.ts, exactly as the page runs them) over Bach's own texts: Contrapunctus 14 (the fragment), then
// Contrapuncti 1-11 (Mutopia; 12 and 13, the mirror fugues, are not in the corpus), then the 48 fugues of the WTC.
// Only pieces in 4/4 or 2/2 (the judges read strong beats on quarters 1 and 3 of a 4-quarter bar, as in XIV).
// Windows of four bars, stepping by two; a window's faults are counted only in its middle two bars, so that the
// cut notes at its edges are never counted. Voices top to bottom: S A T B (three voices S A B, two S B).
// Usage: node tools/xiv/bachcount.ts <more.json (the Art of Fugue corpus)> <out.json>
import { readFileSync, writeFileSync } from "node:fs";
import { judge, kindOf, midiOf, type N } from "./judges.ts";

interface Piece { id: string; meter: string; voices: [number, number, string, number][][]; bars: { n: number; on: number }[]; length: number }
import { TPQ } from "../../src/wtc/kern.ts";
const [morePath, outPath] = process.argv.slice(2);
const wtc = JSON.parse(readFileSync("data/wtc/fugues.json", "utf8")) as Piece[];
const aof = (JSON.parse(readFileSync(morePath, "utf8")) as Piece[]).filter((p) => /^aof(0\d|1[01]|14)$/.test(p.id));
const corpus: { set: "C14" | "AoF" | "WTC"; p: Piece }[] = [
  ...aof.filter((p) => p.id === "aof14").map((p) => ({ set: "C14" as const, p })),
  ...aof.filter((p) => p.id !== "aof14").map((p) => ({ set: "AoF" as const, p })),
  ...wtc.map((p) => ({ set: "WTC" as const, p })),
];
const name = (id: string) => id.startsWith("aof") ? `Contrapunctus ${+id.slice(3)}` : `WTC ${id[3] === "1" ? "I" : "II"}/${+id.slice(5)}`;

interface Hit { set: string; piece: string; bar: number; beat: number; what: string }
const hits = new Map<string, Hit[]>();
const bars: Record<string, number> = { C14: 0, AoF: 0, WTC: 0 };
const pieces: Record<string, string[]> = { C14: [], AoF: [], WTC: [], skipped: [] };
for (const { set, p } of corpus) {
  if (!["4/4", "2/2"].includes(p.meter) || p.voices.length > 4) { pieces.skipped.push(`${name(p.id)} (${p.meter}, ${p.voices.length} voices)`); continue; }
  pieces[set].push(name(p.id));
  const zero = p.bars.find((b) => b.n === 1)!.on;
  const letters = p.voices.length === 4 ? ["S", "A", "T", "B"] : p.voices.length === 3 ? ["S", "A", "B"] : ["S", "B"];
  const all: N[] = p.voices.flatMap((v, k) => v.map((n) => [letters[k], "free", midiOf(n[2]), (n[0] - zero) / TPQ, n[1] / TPQ] as N));
  const lastBar = Math.max(...p.bars.map((b) => b.n));
  bars[set] += lastBar;
  for (let k = 1; k <= lastBar; k += 2) {
    const w0 = (k - 2) * 4, w1 = (k + 2) * 4, c0 = (k - 1) * 4, c1 = (k + 1) * 4;
    const notes = all.filter((n) => n[3] < w1 - 1e-6 && n[3] + n[4] > w0 + 1e-6).map((n) => {
      const a = Math.max(n[3], w0), e = Math.min(n[3] + n[4], w1);
      return [n[0], n[1], n[2], a, e - a] as N;
    });
    for (const f of judge({ notes })) {
      if (f.t < c0 - 1e-6 || f.t >= c1 - 1e-6) continue;
      const hit = { set, piece: name(p.id), bar: Math.floor(f.t / 4) + 1, beat: +((f.t % 4) + 1).toFixed(2), what: f.what };
      for (const key of [...new Set([`${f.judge}|${f.grade}|${f.rule}`, kindOf(f)])].filter((k, i, a) => a.indexOf(k) === i)) { if (!hits.has(key)) hits.set(key, []); hits.get(key)!.push(hit); }
    }
  }
}
const out: Record<string, unknown> = {};
for (const [key, hs] of [...hits].sort()) {
  const by = (s: string) => hs.filter((h) => h.set === s);
  out[key] = {
    C14: { n: by("C14").length, bars: [...new Set(by("C14").map((h) => h.bar))], examples: by("C14").slice(0, 6).map((h) => `${h.bar}:${h.beat} ${h.what}`) },
    AoF: { n: by("AoF").length, examples: by("AoF").filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 3)) === 0).slice(0, 3).map((h) => `${h.piece} ${h.bar}:${h.beat}`) },
    WTC: { n: by("WTC").length, examples: by("WTC").filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 3)) === 0).slice(0, 3).map((h) => `${h.piece} ${h.bar}:${h.beat}`) },
    whats: [...new Set(hs.map((h) => h.what))].slice(0, 12),
  };
}
writeFileSync(outPath, JSON.stringify({ bars, pieces, counts: out }, null, 1));
console.log(JSON.stringify(bars), JSON.stringify(pieces.skipped));
for (const [k, v] of Object.entries(out) as [string, any][]) console.log(k.padEnd(40), "C14", String(v.C14.n).padStart(4), "AoF", String(v.AoF.n).padStart(5), "WTC", String(v.WTC.n).padStart(5), v.C14.bars.slice(0, 8).join(","));
