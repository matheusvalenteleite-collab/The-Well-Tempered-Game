/**
 * D1222: the instrument families' shade sets (families.ts FAMILY_SHADES), tuned against the Mass itself: a hill-climb over the
 * sets for two, three and four lines of each family (hue within 30° of the family's, saturation 0.3-0.6, lightness 0.5-0.85),
 * maximising the smallest ΔE00 between two lines that sit together (audit.ts: within two steps, 3 % of the time or more) in any
 * movement, then the number of such pairs under 20. The sung voices' and the continuo's colours are fixed.
 *
 *   node --experimental-strip-types tools/touch/mass-colours/shades.ts
 */
import { readFileSync } from "node:fs";
import { familiesOf, familyInks, FAMILY_SHADES, FAMILY_HUES, BIG_CHORUS } from "../../../src/touch/families.ts";
import { de2000, together, TOGETHER_MIN, DE_MIN } from "./audit.ts";

type Fam = "wood" | "strings" | "brass";
const d = JSON.parse(readFileSync(new URL("../../../data/touch/more-bach.json", import.meta.url), "utf8"));
const pieces = (Array.isArray(d) ? d : Object.values(d)).filter((p: { id: string; voices: unknown[] }) => p.id.startsWith("bwv232") && p.voices.length >= BIG_CHORUS);

function hsl(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return "#" + [f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, "0")).join("");
}

// Each line as a slot: a fixed colour (sung, continuo) or [family, n, index] into the table.
type Slot = string | [Fam, number, number];
const cases: { a: Slot; b: Slot; tog: number }[] = [];
for (const p of pieces) {
  const fams = familiesOf(p.voiceNames);
  const fixed = familyInks(fams);
  const count: Record<string, number> = {};
  for (const f of fams) count[f] = (count[f] ?? 0) + 1;
  const seen: Record<string, number> = {};
  const slots: Slot[] = fams.map((f, i) => {
    const k = seen[f] = (seen[f] ?? -1) + 1;
    return f === "voice" || f === "continuo" || count[f] === 1 || count[f] > 4 ? fixed[i] : [f as Fam, count[f], k];
  });
  for (let i = 0; i < slots.length; i++) for (let j = i + 1; j < slots.length; j++) {
    if (typeof slots[i] === "string" && typeof slots[j] === "string") continue;
    const tog = together(p.voices[i], p.voices[j], (p.tpq ?? 480) / 4);
    if (tog >= TOGETHER_MIN) cases.push({ a: slots[i], b: slots[j], tog });
  }
}

type Gene = [h: number, s: number, l: number];
const table: Record<Fam, Record<number, Gene[]>> = { wood: {}, strings: {}, brass: {} };
let seed = 11;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (const f of ["wood", "strings", "brass"] as Fam[]) for (let n = 2; n <= 4; n++)
  table[f][n] = Array.from({ length: n }, (_, i) => [FAMILY_HUES[f].hue, 0.45, 0.82 - (0.3 * i) / (n - 1)]);
const ink = (s: Slot) => (typeof s === "string" ? s : hsl(...table[s[0]][s[1]][s[2]]));
function score(): [number, number] {
  let min = Infinity, under = 0;
  for (const c of cases) { const e = de2000(ink(c.a), ink(c.b)); min = Math.min(min, e); if (e < DE_MIN) under++; }
  return [min, under];
}
const better = (x: [number, number], y: [number, number]) => x[0] > y[0] + 1e-9 || (Math.abs(x[0] - y[0]) < 1e-9 && x[1] < y[1]);
let cur = score();
for (let it = 0; it < 40000; it++) {
  const f = (["wood", "strings", "brass"] as Fam[])[Math.floor(rnd() * 3)];
  const n = 2 + Math.floor(rnd() * 3);
  const i = Math.floor(rnd() * n);
  const old = table[f][n][i];
  const h0 = FAMILY_HUES[f].hue;
  const step = it < 20000 ? 1 : 0.4;
  const dh = Math.max(-30, Math.min(30, ((old[0] - h0 + 540) % 360) - 180 + (rnd() * 2 - 1) * 12 * step));
  table[f][n][i] = [(h0 + dh + 360) % 360, Math.max(0.3, Math.min(0.6, old[1] + (rnd() * 2 - 1) * 0.08 * step)), Math.max(0.5, Math.min(0.85, old[2] + (rnd() * 2 - 1) * 0.08 * step))];
  const sc = score();
  if (better(sc, cur) || (sc[0] === cur[0] && sc[1] === cur[1])) cur = sc;
  else table[f][n][i] = old;
}
const used = new Set(cases.flatMap((c) => [c.a, c.b]).filter((s) => typeof s !== "string").map((s) => `${(s as [Fam, number])[0]}${(s as [Fam, number])[1]}`));
console.log("sets in use:", [...used].sort().join(" "));
console.log(`smallest ΔE00 between lines that sit together: ${cur[0].toFixed(1)}; pairs under ${DE_MIN}: ${cur[1]} of ${cases.length}`);
const out: Record<string, Record<number, string[]>> = {};
for (const f of ["strings", "brass", "wood"] as Fam[]) { out[f] = {}; for (let n = 2; n <= 4; n++) out[f][n] = table[f][n].map((g) => hsl(...g)); }
console.log(JSON.stringify(out));
void FAMILY_SHADES;
