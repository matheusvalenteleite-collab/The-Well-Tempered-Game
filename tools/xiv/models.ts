// M1 (docs/xiv/PLAN.md): how Bach's fugues on several subjects are built towards their end. The entries are the
// hand-reviewed tables (data/wtc/expert-entries.txt for the 48, D493; data/touch/aof-entries.txt for the Art of
// Fugue, D707), the notes and metres those of data/wtc/fugues.json and more.json, the first subject's length the
// settled one (data/wtc/subjects-settled.json, D163), later subjects' lengths the tables' len=. For each piece: the
// entries by subject, every pair of different subjects sounding together (an entry begun while another subject's
// is still sounding), the first such combination, the final group of entries (each beginning within a bar of the
// previous one's end, to the last), the share of the piece it takes. Prints JSON.
// Usage: node tools/xiv/models.ts <expert-entries.txt> <aof-entries.txt>
import { readFileSync } from "node:fs";
import type { WtcPiece } from "../../src/wtc/corpus.ts";
import { TPQ } from "../../src/wtc/fugue.ts";
import { fugueOf } from "../../src/wtc/library.ts";

const [expertPath, aofPath] = process.argv.slice(2);
const pieces = [...(JSON.parse(readFileSync("data/wtc/fugues.json", "utf8")) as WtcPiece[]), ...(JSON.parse(readFileSync("data/wtc/more.json", "utf8")) as WtcPiece[])];
const settled = (JSON.parse(readFileSync("data/wtc/subjects-settled.json", "utf8")) as { fugues: Record<string, { subject: [number, number, string][] }> }).fugues;
const PIECES: [string, string, string][] = [
  ["wtc1f04", "wtc1f04", "expert"], ["wtc2f04", "wtc2f04", "expert"], ["wtc2f14", "wtc2f14", "expert"], ["wtc2f18", "wtc2f18", "expert"], ["wtc2f23", "wtc2f23", "expert"],
  ["aof08", "bwv1080-08", "aof"], ["aof09", "bwv1080-09", "aof"], ["aof10", "bwv1080-10", "aof"], ["aof11", "bwv1080-11", "aof"], ["aof14", "bwv1080-14", "aof"],
];
interface E { bar: number; q: number; at: number; end: number; voice: string; subject: number; flags: string[] }
function block(text: string, id: string): string[] {
  const lines = text.split("\n");
  const i = lines.findIndex((l) => l.startsWith(`== ${id} `) || l === `== ${id}`);
  const out: string[] = [];
  for (let k = i + 1; k < lines.length && !lines[k].startsWith("== "); k++) out.push(lines[k]);
  return out;
}
const result: unknown[] = [];
for (const [pid, tid, kind] of PIECES) {
  const p = pieces.find((x) => x.id === pid)!;
  const [n, d] = p.meter.split("/").map(Number);
  const barQ = (n * 4) / d;
  const first = (p.bars.find((b) => b.n === 1)?.on ?? 0) / TPQ;
  const endQ = p.length / TPQ - first;
  const lines = block(readFileSync(kind === "expert" ? expertPath : aofPath, "utf8"), tid).map((l) => l.replace(/[;#%].*$/, "").trim()).filter((l) => /^\d/.test(l));
  const lens: Record<number, number> = {};
  const s1 = settled[pid]?.subject;
  if (s1) lens[1] = (s1[s1.length - 1][0] + s1[s1.length - 1][1] - s1[0][0]) / TPQ;
  const raw = lines.map((l) => {
    const [pos, voice, ...flags] = l.split(/\s+/);
    const [b, qq] = pos.split("+");
    const subject = flags.includes("t3") ? 3 : flags.includes("t2") ? 2 : 1;
    const len = flags.find((f) => f.startsWith("len="));
    if (len && subject > 1) lens[subject] ??= Number(len.slice(4));
    if (len && subject === 1 && !s1) lens[1] ??= Number(len.slice(4));
    return { bar: Number(b), q: Number(qq ?? 0), voice, subject, flags };
  });
  // A later subject without len= in the table: its first statement's length as the study's analysis finds it.
  const lf = fugueOf(p);
  for (const sn of [2, 3]) {
    if (lens[sn] || !raw.some((r) => r.subject === sn)) continue;
    const e = lf.later.find((x) => x.subject === sn);
    if (e) lens[sn] = +(e.end - e.at).toFixed(2);
  }
  const es: E[] = raw.map((r) => {
    const at = (r.bar - 1) * barQ + r.q;
    const scale = r.flags.includes("aug") ? 2 : r.flags.includes("dim") ? 0.5 : 1;
    const part = r.flags.includes("part") ? 0.5 : 1;
    return { ...r, at, end: at + (lens[r.subject] ?? 8) * scale * part };
  }).sort((a, b) => a.at - b.at);
  const where = (q: number) => `${Math.floor(q / barQ) + 1}${q % barQ ? `+${+(q % barQ).toFixed(2)}` : ""}`;
  // Combinations: an entry of subject B begun while an entry of subject A (A != B) sounds.
  const combos: { a: number; b: number; at: string; bar: number }[] = [];
  for (const e of es) for (const x of es) if (x.subject !== e.subject && x.at <= e.at + 1e-6 && e.at < x.end - 1e-6) combos.push({ a: x.subject, b: e.subject, at: where(e.at), bar: Math.floor(e.at / barQ) + 1 });
  const pairs = new Map<string, { first: string; count: number; bars: number[] }>();
  for (const c of combos) {
    const k = [c.a, c.b].sort().join("+");
    const v = pairs.get(k) ?? { first: c.at, count: 0, bars: [] };
    v.count++;
    if (!v.bars.includes(c.bar)) v.bars.push(c.bar);
    pairs.set(k, v);
  }
  // All subjects sounding at once.
  const nsub = Math.max(...es.map((e) => e.subject));
  const allAt: string[] = [];
  if (nsub >= 3) for (const e of es) { const sounding = new Set(es.filter((x) => x.at <= e.at + 1e-6 && e.at < x.end - 1e-6).map((x) => x.subject)); if (sounding.size === nsub) allAt.push(where(e.at)); }
  // The final group: back from the last entry, entries each beginning within a bar of the group's running end.
  let k = es.length - 1;
  let start = es[k].at;
  for (let i = es.length - 2; i >= 0; i--) {
    const groupStart = start;
    if (es[i].end >= groupStart - barQ - 1e-6) { start = Math.min(start, es[i].at); k = i; } else break;
  }
  const final = es.slice(k);
  const lastEnd = Math.max(...es.map((e) => e.end));
  result.push({
    piece: pid, meter: p.meter, bars: Math.ceil(endQ / barQ - 1e-6), subjects: nsub, subjectLengths: lens,
    entries: Object.fromEntries([1, 2, 3].filter((s) => es.some((e) => e.subject === s)).map((s) => [s, es.filter((e) => e.subject === s).length])),
    firstEntry: Object.fromEntries([1, 2, 3].filter((s) => es.some((e) => e.subject === s)).map((s) => [s, where(es.find((e) => e.subject === s)!.at)])),
    combinations: Object.fromEntries([...pairs.entries()].map(([kk, v]) => [kk, { first: v.first, statements: v.count, bars: v.bars }])),
    allSubjectsAt: allAt,
    finalGroup: { from: where(start), entries: final.map((e) => `${where(e.at)} ${e.voice} S${e.subject}${e.flags.filter((f) => /inv|aug|dim|part|mod|ans/.test(f)).map((f) => " " + f).join("")}`), bars: +((endQ - start) / barQ).toFixed(1), share: +((endQ - start) / endQ).toFixed(2) },
    lastEntryEnds: where(lastEnd), afterLastEntryBars: +((endQ - lastEnd) / barQ).toFixed(1),
  });
}
console.log(JSON.stringify(result, null, 1));
