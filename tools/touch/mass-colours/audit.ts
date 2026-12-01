/**
 * D1222: the Mass in B minor's line colours, audited by measurement. For every movement, every pair of lines: how alike their
 * colours are in the music box (CIEDE2000 between the inks the game draws them in) and how often they sit together (the share of
 * the time either sounds that both sound within two staff steps of each other, where the eye must tell them apart). A pair is
 * CONFUSABLE where ΔE00 < 20 and they sit together 3 % of the time or more.
 *
 *   node --experimental-strip-types tools/touch/mass-colours/audit.ts [--after] > docs/audits/mass-colours/BEFORE.md
 */
import { readFileSync } from "node:fs";
import { familiesOf, familyInks, BIG_CHORUS } from "../../../src/touch/families.ts";
import { inkOf, showFamilies } from "../../../src/touch/voice-inks.ts";

type Note = [on: number, dur: number, midi: number, step: number];
interface Piece { id: string; title: string; voiceNames: string[]; voices: Note[][] }

export function hexLab(hex: string): [number, number, number] {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const X = (0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.95047;
  const Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const Z = (0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (841 / 108) * t + 4 / 29);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}

/** CIEDE2000 (Sharma, Wu, Dalal 2005). */
export function de2000(h1: string, h2: string): number {
  const [L1, a1, b1] = hexLab(h1);
  const [L2, a2, b2] = hexLab(h2);
  const rad = Math.PI / 180;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cb = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7)));
  const ap1 = (1 + G) * a1, ap2 = (1 + G) * a2;
  const Cp1 = Math.hypot(ap1, b1), Cp2 = Math.hypot(ap2, b2);
  const hp = (b: number, a: number) => { const h = Math.atan2(b, a) / rad; return h < 0 ? h + 360 : h; };
  const hp1 = hp(b1, ap1), hp2 = hp(b2, ap2);
  const dL = L2 - L1, dC = Cp2 - Cp1;
  let dh = hp2 - hp1;
  if (Cp1 * Cp2 === 0) dh = 0; else if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin((dh / 2) * rad);
  const Lb = (L1 + L2) / 2, Cpb = (Cp1 + Cp2) / 2;
  let hb = hp1 + hp2;
  if (Cp1 * Cp2 !== 0) hb = Math.abs(hp1 - hp2) > 180 ? (hp1 + hp2 + (hp1 + hp2 < 360 ? 360 : -360)) / 2 : (hp1 + hp2) / 2;
  const T = 1 - 0.17 * Math.cos((hb - 30) * rad) + 0.24 * Math.cos(2 * hb * rad) + 0.32 * Math.cos((3 * hb + 6) * rad) - 0.2 * Math.cos((4 * hb - 63) * rad);
  const SL = 1 + (0.015 * (Lb - 50) ** 2) / Math.sqrt(20 + (Lb - 50) ** 2), SC = 1 + 0.045 * Cpb, SH = 1 + 0.015 * Cpb * T;
  const RT = -2 * Math.sin(2 * 30 * Math.exp(-(((hb - 275) / 25) ** 2)) * rad) * Math.sqrt(Cpb ** 7 / (Cpb ** 7 + 25 ** 7));
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}

/** The inks the game draws a piece's lines in. */
export function inksOf(p: Piece): string[] {
  const n = p.voices.length;
  if (n >= BIG_CHORUS) return familyInks(familiesOf(p.voiceNames));
  showFamilies(undefined);
  return Array.from({ length: n }, (_, v) => inkOf(v, n));
}

/** The share of the time either line sounds that both sound within two steps of each other (sampled on a 16th grid). */
export function together(a: Note[], b: Note[], grid: number): number {
  const at = (ns: Note[]) => { const m = new Map<number, number>(); for (const [on, dur, , st] of ns) for (let t = Math.ceil(on / grid) * grid; t < on + dur; t += grid) m.set(t, st); return m; };
  const A = at(a), B = at(b);
  let either = 0, close = 0;
  const keys = new Set([...A.keys(), ...B.keys()]);
  for (const t of keys) { either++; const x = A.get(t), y = B.get(t); if (x !== undefined && y !== undefined && Math.abs(x - y) <= 2) close++; }
  return either ? close / either : 0;
}

export const DE_MIN = 20;
export const TOGETHER_MIN = 0.03;

export function audit(pieces: Piece[]) {
  const rows: { id: string; title: string; n: number; pairs: { a: string; b: string; de: number; tog: number }[]; minDe: number }[] = [];
  for (const p of pieces) {
    const inks = inksOf(p);
    const tpq = (p as unknown as { tpq: number }).tpq ?? 480;
    const pairs = [];
    let minDe = Infinity;
    for (let i = 0; i < inks.length; i++) for (let j = i + 1; j < inks.length; j++) {
      const de = de2000(inks[i], inks[j]);
      const tog = together(p.voices[i], p.voices[j], tpq / 4);
      if (tog >= TOGETHER_MIN) minDe = Math.min(minDe, de);
      if (de < DE_MIN && tog >= TOGETHER_MIN) pairs.push({ a: `${p.voiceNames[i]} ${inks[i]}`, b: `${p.voiceNames[j]} ${inks[j]}`, de, tog });
    }
    pairs.sort((x, y) => x.de - y.de);
    rows.push({ id: p.id, title: p.title.replace(/^Mass in B minor, BWV 232: /, ""), n: inks.length, pairs, minDe });
  }
  return rows;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const d = JSON.parse(readFileSync(new URL("../../../data/touch/more-bach.json", import.meta.url), "utf8"));
  const all: Piece[] = (Array.isArray(d) ? d : Object.values(d)).filter((p: Piece) => p.id.startsWith("bwv232"));
  const rows = audit(all);
  const total = rows.reduce((s, r) => s + r.pairs.length, 0);
  console.log(`# The Mass's line colours (${process.argv.includes("--after") ? "after" : "before"} D1222)\n`);
  console.log(`Confusable pairs (ΔE00 < ${DE_MIN}, together ≥ ${TOGETHER_MIN * 100} % of the time): **${total}** over ${rows.length} movements.\n`);
  console.log("| movement | lines | closest pair that sits together (ΔE00) | confusable pairs |\n|---|---|---|---|");
  for (const r of rows) console.log(`| ${r.title} | ${r.n} | ${r.minDe === Infinity ? "–" : r.minDe.toFixed(1)} | ${r.pairs.map((q) => `${q.a} / ${q.b} (ΔE ${q.de.toFixed(1)}, ${(q.tog * 100).toFixed(0)} %)`).join("; ") || "none"} |`);
}
