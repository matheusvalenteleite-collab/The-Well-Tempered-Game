/**
 * D1155: BWV 543's prelude as ONE playable line (a prototype, not in the game): the running notes joined from the hands' and the
 * pedal's layers, the rest the band's. Every note of the score sounds; none is added or moved. The rule, onset by onset: when the line
 * is free (its last note ended), it takes the shortest note starting there (a tie: the hand or foot it was in; then the highest), the
 * other notes the band's; it does not take a note that would hold over shorter notes starting under it (it waits for them). Writes workshop/listening/bwv543-prelude/line.json (the notes, each with its source: 0-1 right hand, 2 left hand,
 * 3 pedal; the line's marked) for the prototype page, and prints, bar by bar, how much of the bar the line fills and where it is.
 *   node tools/touch/bwv543-prelude-line.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { BWV543_PRELUDE, build } from "./more-bach.ts";

type N = [on: number, dur: number, midi: number, src: number, dia: number];
export function preludeLine() {
  const { f } = build(BWV543_PRELUDE) as unknown as { f: { tpq: number; length: number; bars: { n: number; on: number }[]; voices: number[][][]; bandVoices?: { of: number; notes: number[][] }[] } };
  const all: N[] = [];
  f.voices.forEach((v, src) => v.forEach((n) => all.push([n[0], n[1], n[2], src, n[3]])));
  for (const b of f.bandVoices ?? []) b.notes.forEach((n) => all.push([n[0], n[1], n[2], b.of, n[3]]));
  all.sort((a, b) => a[0] - b[0] || b[2] - a[2]);
  const line: N[] = [];
  const band: N[] = [];
  let free = 0;
  let last = -1;
  const ons = [...new Set(all.map((n) => n[0]))];
  for (const t of ons) {
    const here = all.filter((n) => n[0] === t);
    if (t < free) {
      band.push(...here);
      continue;
    }
    const best = [...here].sort((a, b) => a[1] - b[1] || Number(b[3] === last) - Number(a[3] === last) || b[2] - a[2])[0];
    // A held note is not taken where shorter notes start under it: the line waits for the running figure (a rest of the line's, the note the band's).
    const next = ons.find((u) => u > t);
    if (next !== undefined && t + best[1] > next && all.some((n) => n[0] === next && n[1] < best[1])) {
      band.push(...here);
      continue;
    }
    line.push(best);
    band.push(...here.filter((n) => n !== best));
    free = t + best[1];
    last = best[3];
  }
  return { f, line, band };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { f, line, band } = preludeLine();
  const SRC = ["RH", "RH", "LH", "Ped"];
  const rows: string[] = [];
  f.bars.forEach((b, i) => {
    const end = f.bars[i + 1]?.on ?? f.length;
    const ln = line.filter((n) => n[0] >= b.on && n[0] < end);
    const filled = ln.reduce((s, n) => s + Math.min(n[1], end - n[0]), 0) / (end - b.on);
    const srcs = [...new Set(ln.map((n) => SRC[n[3]]))].join("+");
    rows.push(`${String(b.n).padStart(2)} line ${String(ln.length).padStart(2)} notes, ${(filled * 100).toFixed(0).padStart(3)}% of the bar, ${srcs.padEnd(10)} band ${band.filter((n) => n[0] >= b.on && n[0] < end).length}`);
  });
  console.log(rows.join("\n"));
  console.log(`line ${line.length} notes (RH ${line.filter((n) => n[3] < 2).length}, LH ${line.filter((n) => n[3] === 2).length}, pedal ${line.filter((n) => n[3] === 3).length}); band ${band.length}`);
  mkdirSync(new URL("../../workshop/listening/bwv543-prelude/", import.meta.url), { recursive: true });
  writeFileSync(new URL("../../workshop/listening/bwv543-prelude/line.json", import.meta.url), JSON.stringify({ tpq: f.tpq, bars: f.bars, line: line.map((n) => n.slice(0, 4)), band: band.map((n) => n.slice(0, 4)) }) + "\n");
  // The prototype's piece for the listening harness (data/sources/organ-fugues/listening/render.cjs `pieceFile`): the line one voice, the rest the band's.
  const sorted = (v: N[]) => [...v].sort((a, b) => a[0] - b[0] || b[2] - a[2]).map((n) => [n[0], n[1], n[2], n[4]]);
  const piece = { ...f, id: "bwv543-1-line", voices: [sorted(line)], voiceNames: ["The line"], bandVoices: [{ of: 0, notes: sorted(band) }], entries: [], playable: [0], defaultVoice: 0 };
  writeFileSync(new URL("../../data/sources/organ-fugues/listening/bwv543-1-line.json", import.meta.url), JSON.stringify([piece]) + "\n");
}
