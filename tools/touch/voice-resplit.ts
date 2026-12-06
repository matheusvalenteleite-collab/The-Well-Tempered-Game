/**
 * Voice split, round 2 (Dnew-claude-voice-split-round2-1): the lines of the pieces whose edition does not follow them (tools/touch/voice-resplit.json),
 * for the MORE BACH pieces that are not suite movements (those use suite-voices.ts). Builds each piece unsplit, gives every note a line by the beam
 * search of suite-voices.ts (the edition's voice a mild prior), writes tools/touch/voice-resplit/<id>.json (codes in RESPLIT_ORDER; 10 + v band-only),
 * then builds it split and checks that the multiset of notes (onset:length:midi, band-only notes too) is IDENTICAL. Run: `node tools/touch/voice-resplit.ts [id…]`.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { SPECS, build, RESPLIT_PROBE, RESPLIT_ORDER } from "./more-bach.ts";
import { assign } from "./suite-voices.ts";
import { parsePitch } from "../../src/music/pitch.ts";

type Built = { voices: readonly (readonly (readonly number[])[])[]; bandVoices?: readonly { notes: readonly (readonly number[])[] }[]; barTicks: number; spell: Record<number, string>; playable?: number[] };
const key = (f: Built) => [...f.voices.flat(), ...(f.bandVoices ?? []).flatMap((b) => b.notes)].map((n) => `${n[0]}:${n[1]}:${n[2]}`).sort().join("|");
const cfgFile = new URL("./voice-resplit.json", import.meta.url);
const CFG = JSON.parse(readFileSync(cfgFile, "utf8")) as Record<string, { names: string[]; playable?: number[] }>;
const only = process.argv.slice(2);
mkdirSync(new URL("./voice-resplit/", import.meta.url), { recursive: true });
for (const id of Object.keys(CFG).filter((i) => !only.length || only.includes(i))) {
  const spec = SPECS.find((x) => x.id === id)!;
  const cfg = CFG[id];
  RESPLIT_PROBE.off = true;
  const before = build(spec).f as unknown as Built;
  RESPLIT_PROBE.off = false;
  const bandBefore = (before.bandVoices ?? []).length;
  // Notes the unsplit build already holds band-only join the lines' material as ordinary notes (their own voice the prior).
  const all = [...before.voices.flatMap((v, vi) => v.map((n) => ({ n: n as unknown as [number, number, number, number], vi }))), ...(before.bandVoices ?? []).flatMap((b) => b.notes.map((n) => ({ n: n as unknown as [number, number, number, number], vi: (b as unknown as { of: number }).of })))].sort((p, q) => RESPLIT_ORDER(p as never, q as never));
  const x = all.map(({ n, vi }) => [n[0], n[1], before.spell[n[2]] ?? parsePitch("C4").name, vi, "0"] as [number, number, string, number, string]);
  const codeOf = assign(x as never, cfg.names.length, before.barTicks, (n) => (n as unknown as [number, number, string, number])[3]);
  const codes = x.map((n) => codeOf.get(n as never)!);
  // An exact twin written twice in one voice (the build keeps both) stays: band-only on its twin's line, so that no note is left out.
  codes.forEach((c, i) => {
    if (c >= 0) return;
    const t = x.findIndex((m, j) => codes[j] >= 0 && m[0] === x[i][0] && parsePitch(m[2]).midi === parsePitch(x[i][2]).midi);
    codes[i] = 10 + (codes[t] % 10);
  });
  const dropped = codes.filter((c) => c < 0).length;
  if (dropped) { console.log(`${id}: ${dropped} notes would be left out (exact twins in one voice): not written`); process.exitCode = 1; continue; }
  writeFileSync(new URL(`./voice-resplit/${id}.json`, import.meta.url), JSON.stringify({ about: `Voice split round 2: the line of each note of ${id} (${cfg.names.map((n, i) => `${i} ${n}`).join(", ")}; 10 + a line: band-only), in RESPLIT_ORDER.`, codes }) + "\n");
  const after = build(spec).f as unknown as Built;
  const same = key(before) === key(after);
  const count = (f: (v: number) => boolean) => codes.filter(f).length;
  // Per line: share of its onsets another line shares (D1733: an inner line is playable under 85%).
  const onsets = cfg.names.map((_, v) => new Set(all.filter((_, i) => codes[i] === v || codes[i] === 10 + v).map(({ n }) => n[0])));
  const coin = onsets.map((s, v) => { const o = new Set(onsets.flatMap((t, w) => (w === v ? [] : [...t]))); return s.size ? Math.round((100 * [...s].filter((t) => o.has(t)).length) / s.size) : 0; });
  const leaps: string[] = [];
  cfg.names.forEach((_, v) => {
    const ln = all.map(({ n }, i) => ({ n, c: codes[i] })).filter((a) => a.c === v).map((a) => a.n).sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < ln.length; i++) if (Math.abs(ln[i][2] - ln[i - 1][2]) >= 12 && ln[i][0] - (ln[i - 1][0] + ln[i - 1][1]) < before.barTicks / 4) leaps.push(`${v}@${ln[i][0]}`);
  });
  console.log(`${id}: ${all.length} notes (${bandBefore} voices band-only before); lines ${cfg.names.map((_, v) => count((c) => c === v)).join("/")}, band-only ${count((c) => c >= 10)}, left out ${dropped}; multiset ${same && !dropped ? "IDENTICAL" : "DIFFERS"}; onset sharing % ${coin.join("/")}; octave+ leaps within a quarter ${leaps.length}`);
  if (!same || dropped) process.exitCode = 1;
}
