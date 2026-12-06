/**
 * Game Atlas, phase 1: the instruments. Everything here is read from the game's own source (presets, patches,
 * sampled.ts, credits, tuning), so it cannot drift: test/atlas-fresh.test.ts regenerates it and fails when the
 * committed docs/catalogue/atlas/instruments.json differs. Fix: `npm run atlas`.
 * Hand-written facts (owner verdicts, history) live in docs/catalogue/atlas/notes.json, keyed by id.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const store = new Map<string, string>();
const g = globalThis as { localStorage?: unknown };
if (!g.localStorage) g.localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k) };

type Seat = readonly [string, number, number?];
const R = "../../src/touch/";

/** Instrument families, by what the recording or patch is called (first match wins). Anything unmatched is "other" and listed by the test. */
const FAMILIES: [string, RegExp][] = [
  ["oboe", /oboe/i], ["flute", /flute|^fl$|capFl|traverso|organFlute/i], ["recorder", /record/i], ["clarinet", /clarinet/i], ["bassoon", /bassoon/i],
  ["saxophone", /sax/i], ["accordion", /^acc/i],
  ["horn", /horn/i], ["trumpet", /trumpet|clarino|^capTpt|sackbut/i], ["trombone", /trombone/i], ["tuba", /tuba|brassBass/i],
  ["harpsichord", /harpsi|lautenwerk/i], ["organ", /organ|pedal|pleno|^org[A-Z]|bourdon/i], ["piano", /piano|rhodes|grand/i], ["bass", /bass(?!oon)/i], ["plucked", /lute|theorbo|guitar|harp|bandolim|cavaco|tres|^c27$|^cho7$/i],
  ["violin", /violin|^vln|capVln/i], ["viola", /viola|^vla|capVla/i], ["cello", /cello|violone|gamba|viol$/i],
  ["voice", /voice|vox|vocal|choir|sing|sop|alt|ten|bas|vowel|^cap[SATB]/i], ["percussion", /vibe|xylo|marimba|bells|timp|celesta/i],
];
const familyOf = (...names: string[]): string => { for (const [f, re] of FAMILIES) if (names.some((n) => re.test(n))) return f; return "other"; };
const SYNTH_FAMILY = "synthesizer (no recording)";

export async function buildInstruments() {
  const P = await import(R + "sound/presets.ts");
  const S = await import(R + "sampled.ts");
  const T = await import(R + "sound/patches.ts");
  const SO = await import(R + "sound.ts");
  const C = await import(R + "sound/credits.ts");
  const TU = await import(R + "instrument-tuning.ts");
  const PATCHES = T.PATCHES as Record<string, { sample?: string; osc?: unknown[]; level?: number }>;
  const SAMPLED = S.SAMPLED as Record<string, { set: string; low?: { set: string }; soft?: { set: string }; short?: { set: string }; fallback?: string; zones?: { set: string }[]; vowels?: Record<string, string> }>;
  const PERIOD = S.PERIOD as Record<string, { folder: string }>;

  /** A set name → its recording folder (a PERIOD bake), or the set name itself for the manifest sets (harpsichord, grand, organ). */
  const folderOf = (set: string) => PERIOD[set]?.folder ?? set;
  const setsOf = (sid: string): string[] => {
    const s = SAMPLED[sid];
    if (!s) return [];
    const out = [s.set, s.low?.set, s.soft?.set, s.short?.set, ...(s.zones ?? []).map((z) => z.set), ...Object.values(s.vowels ?? {}).filter((v) => typeof v === "string")];
    return [...new Set(out.filter((x): x is string => !!x))];
  };

  const all: { p: any; where: string }[] = [
    ...P.PRESETS.map((p: any) => ({ p, where: "PRESETS" })), { p: P.TRAVERSO, where: "TRAVERSO" },
    ...P.TRIALS.map((p: any) => ({ p, where: "TRIALS" })), ...P.PROTOTYPES.map((p: any) => ({ p, where: "PROTOTYPES" })),
  ];
  const seatsOf = (p: any): Record<string, Seat[]> => {
    const o: Record<string, Seat[]> = {};
    if (p.slots) o["slots"] = p.slots.map((id: string) => [id, 0] as Seat);
    for (const [n, v] of Object.entries(p.by ?? {})) o[`by${n}`] = v as Seat[];
    for (const [n, alts] of Object.entries(p.alts ?? {})) (alts as Seat[][]).forEach((a, i) => (o[`alt${n}.${i + 1}`] = a));
    for (const [pc, byN] of Object.entries(p.pieces ?? {})) for (const [n, v] of Object.entries(byN as object)) o[`piece:${pc}.${n}`] = v as Seat[];
    if (p.also) o["also"] = (p.also as string[]).map((id) => [id, 0] as Seat);
    return o;
  };
  const status = (id: string, where: string) =>
    SO.DEVELOPER_ONLY_SOUNDS.has(id) ? "developer-only" : where === "PRESETS" ? "picker" : SO.offered(id) ? "offered-on-some-pieces" : where === "TRAVERSO" ? "hidden (WITH KIMIKO's voice)" : "hidden";

  const sounds = all.map(({ p, where }) => {
    const seats = seatsOf(p);
    const used = [...new Set(Object.values(seats).flat().map((s) => s[0]))].sort();
    const by: Record<string, string[]> = {};
    for (const [k, v] of Object.entries(seats)) if (k !== "also") by[k] = v.map((s) => s[0]);
    return {
      id: p.id as string, name: p.name as string, status: status(p.id, where), declaredIn: where,
      chip: p.slots === null, // the classic chip sound: no instruments of its own
      lineups: by, also: (seats["also"] ?? []).map((s) => s[0]), instruments: used,
      credit: C.CREDITS?.[p.id] ?? null, tuning: TU.INSTRUMENT_TUNING[p.id] ?? null,
      gain: p.gain ?? null, phoneGain: p.phoneGain ?? null, fx: p.fx ?? null,
    };
  });

  const usedBy: Record<string, Set<string>> = {};
  for (const s of sounds) for (const i of s.instruments) (usedBy[i] ??= new Set()).add(s.id);

  const instruments: Record<string, unknown> = {};
  for (const [id, patch] of Object.entries(PATCHES)) {
    const sid = patch.sample;
    const sets = sid ? setsOf(sid) : [];
    const folders = [...new Set(sets.map(folderOf))];
    const main = sid ? folderOf(SAMPLED[sid].set) : null; // the recording the instrument is, the others being its softer, shorter, lower notes
    const fam = familyOf(id, ...(sid ? [sid] : []), ...folders);
    instruments[id] = {
      kind: sid ? "recorded" : "synthesized", sample: sid ?? null, sets, folders, main, articulationFolders: folders.filter((f) => f !== main),
      family: fam === "other" && !sid ? SYNTH_FAMILY : fam,
      usedBy: [...(usedBy[id] ?? [])].sort(),
    };
  }

  /** A recording = a folder: every instrument (patch) that plays from it, and every sound that uses those. */
  const recordings: Record<string, { sets: string[]; instruments: string[]; sounds: string[]; family: string; articulations: string[] }> = {};
  for (const [id, v] of Object.entries(instruments) as [string, any][]) {
    if (!v.main) continue;
    const r = (recordings[v.main] ??= { sets: [], instruments: [], sounds: [], family: "other", articulations: [] });
    r.instruments.push(id);
    r.sets.push(...v.sets.filter((s: string) => folderOf(s) === v.main));
    r.sounds.push(...v.usedBy);
    r.articulations.push(...v.articulationFolders);
  }
  for (const [f, r] of Object.entries(recordings)) {
    r.sets = [...new Set(r.sets)].sort(); r.instruments = [...new Set(r.instruments)].sort(); r.sounds = [...new Set(r.sounds)].sort(); r.articulations = [...new Set(r.articulations)].sort();
    r.family = familyOf(f, ...r.sets, ...r.instruments.filter((i) => (instruments[i] as any).family !== "other").slice(0, 1));
  }
  // Only recordings some sound actually plays; the rest of the folders are patches no preset seats.
  const families: Record<string, { recordings: string[]; instruments: string[]; sounds: string[] }> = {};
  for (const [f, r] of Object.entries(recordings)) {
    if (!r.sounds.length) continue;
    const fam = (families[r.family] ??= { recordings: [], instruments: [], sounds: [] });
    fam.recordings.push(f); fam.instruments.push(...r.instruments.filter((i) => (instruments[i] as any).usedBy.length)); fam.sounds.push(...r.sounds);
  }
  for (const f of Object.values(families)) { f.recordings.sort(); f.instruments = [...new Set(f.instruments)].sort(); f.sounds = [...new Set(f.sounds)].sort(); }
  for (const [id, v] of Object.entries(instruments) as [string, any][]) if (v.kind === "synthesized" && v.usedBy.length) (families[v.family] ??= { recordings: [], instruments: [], sounds: [] }); // keep keys
  const synthByFamily: Record<string, string[]> = {};
  for (const [id, v] of Object.entries(instruments) as [string, any][]) if (v.kind === "synthesized" && v.usedBy.length) (synthByFamily[v.family] ??= []).push(id);
  for (const [f, ids] of Object.entries(synthByFamily)) (families[f] as any).synthesized = ids.sort();

  return { sounds, instruments, recordings, families };
}

export function render(data: unknown): string { return JSON.stringify(data, null, 1) + "\n"; }
export const OUT = fileURLToPath(new URL("../../docs/catalogue/atlas/instruments.json", import.meta.url));

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const data = await buildInstruments();
  mkdirSync(fileURLToPath(new URL("../../docs/catalogue/atlas/", import.meta.url)), { recursive: true });
  writeFileSync(OUT, render(data));
  console.log(`atlas: ${data.sounds.length} sounds, ${Object.keys(data.instruments).length} instruments, ${Object.keys(data.recordings).length} recordings → ${OUT}`);
}
