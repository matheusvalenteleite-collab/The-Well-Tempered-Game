/**
 * D2080 (7 Dec; the owner: "the engine reads printed slurs and dots: yes, try it, with a listening page first"):
 * the PRINT READING TRIAL. Reads the printed slurs and staccato dots of a few concerto movements out of their MuseScore scores (musicxml.ts
 * keeps them) and writes data/touch/print-trial.json: per movement, `marks` (staccato / wedge by voice and onset) and `slurs` (voice, first
 * and last onset), in whole-reading terms (src/touch/print-trial.ts). Lengths only; no note added; nothing off the print.
 * usage: node tools/touch/print-trial.ts [<dir for per-excerpt wtc-reading/2 files>]
 */
import fs from "node:fs";
import { CONCERTOS, readMovement, scoreOf, idOf } from "./concertos.ts";
import { parsePitch } from "../../src/music/pitch.ts";

/** The movements the trial covers: BWV 1052 I (dots), 1056 I (slurs and dots), 1056 II (a few slurs), 1056 III (slurs and dots). */
const PICK: [number, number][] = [[1052, 0], [1056, 0], [1056, 1], [1056, 2]];
/** On in the game: the movements the owner heard and approved. BWV 1056 II was not on his page (D2080). */
const HEARD = new Set(["bwv1052-1", "bwv1056-1", "bwv1056-3"]);
const out: Record<string, unknown> = {};
const report: string[] = [];
for (const [bwv, mi] of PICK) {
  const c = CONCERTOS.find((x) => x.bwv === bwv)!;
  const mv = c.movements[mi];
  const r = readMovement(c, mv);
  const x = scoreOf(c);
  const n = (mv.harpsichords ?? c.harpsichords).length;
  const innerAt = (h: number) => 2 * n + (n <= 2 ? h : 0);
  const bandAt = 2 * n + (n <= 2 ? n : 1);
  // The game voices a written staff of a part lands in: [voice indices], octaves.
  const where = (part: number, staff: number): { vs: number[]; oct: number } | null => {
    const hs = mv.harpsichords ?? c.harpsichords;
    for (const [h, [rh, lh]] of hs.entries()) {
      if (rh[0] === part && rh[1] === staff) return { vs: [2 * h, innerAt(h)], oct: 0 };
      if (lh[0] === part && lh[1] === staff) return { vs: [2 * h + 1, innerAt(h)], oct: 0 };
    }
    const lines = mv.band ?? c.band;
    const i = lines.findIndex((l) => l[1][0] === part && l[1][1] === staff);
    return i < 0 ? null : { vs: [bandAt + i], oct: lines[i][2] ?? 0 };
  };
  const has = (v: number, on: number, midi: number) => r.voices[v]?.some((q) => q[0] === on && q[2] === midi) ?? false;
  const marks: { v: number; on: number; art: string }[] = [];
  const slurs: { v: number; from: number; to: number; kind: "slur" }[] = [];
  const seen = new Set<string>();
  let dotsWritten = 0, dotsKept = 0, slursWritten = 0, slursKept = 0;
  x.parts.forEach((p, pi) => {
    for (const d of p.dots) {
      const w = where(pi, d.staff);
      const on = d.on - r.origin;
      if (!w || on < 0 || on >= r.length) continue;
      dotsWritten++;
      const midi = parsePitch(d.pitch).midi + 12 * w.oct;
      let kept = false;
      for (const v of w.vs) {
        const k = `${v}:${on}`;
        if (!has(v, on, midi) || seen.has(k)) continue;
        seen.add(k);
        marks.push({ v, on, art: d.art === "staccatissimo" ? "wedge" : "staccato" });
        kept = true;
        break;
      }
      if (kept) dotsKept++;
    }
    for (const s of p.slurs) {
      const w = where(pi, s.staff);
      const from = s.from - r.origin, to = s.to - r.origin;
      if (!w || from < 0 || to >= r.length) continue;
      slursWritten++;
      const midi = parsePitch(s.pitch).midi + 12 * w.oct;
      const v = w.vs.find((q) => has(q, from, midi) && r.voices[q].some((z) => z[0] === to));
      if (v === undefined || slurs.some((z) => z.v === v && z.from === from && z.to === to)) continue;
      slurs.push({ v, from, to, kind: "slur" });
      slursKept++;
    }
  });
  marks.sort((a, b) => a.on - b.on || a.v - b.v);
  slurs.sort((a, b) => a.from - b.from || a.v - b.v);
  const id = idOf(c, mi);
  out[id] = { enabled: HEARD.has(id), title: `${c.title}, ${mv.name}`, source: c.page, length: r.length, bars: r.bars, marks, slurs, written: { dots: dotsWritten, slurs: slursWritten }, kept: { dots: dotsKept, slurs: slursKept } };
  report.push(`${id}: dots ${dotsKept}/${dotsWritten} kept (${marks.length} voice notes), slurs ${slursKept}/${slursWritten}`);
}
fs.writeFileSync(new URL("../../data/touch/print-trial.json", import.meta.url), JSON.stringify({ format: "wtc-print-trial/1", pieces: out }) + "\n");
console.log(report.join("\n"));
