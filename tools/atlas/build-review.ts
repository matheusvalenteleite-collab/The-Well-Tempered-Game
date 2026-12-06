/**
 * Game Atlas, the INSTRUMENT REVIEW: one row per recording (a folder of samples) and per synthesized patch that some sound
 * seats, with what the code and the files can state (provenance, technical specification, prominence, the pieces that play it
 * by default, the pieces where it is the player's own voice) and, left blank for the reviewer, a justification and a quality
 * note. Facts come from the source, public/samples/ (ffprobe) and the decision log; nothing here is typed by hand except
 * docs/catalogue/atlas/review-notes.json (the reviewer's own entries, keyed by row id). Output: docs/catalogue/atlas/review.json.
 * Never edit the output by hand: `npm run atlas`.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const store = new Map<string, string>();
const g = globalThis as { localStorage?: unknown };
if (!g.localStorage) g.localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, String(v)), removeItem: (k: string) => void store.delete(k) };

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, "..", "..");
const DIR = join(ROOT, "docs", "catalogue", "atlas");
export const REVIEW_OUT = join(DIR, "review.json");
/** Seat weight for prominence: the lead is what a player hears first, the bass what the rules protect, an inner voice least. */
export const SEAT_WEIGHT = { lead: 3, bass: 2, inner: 1 } as const;
/** A folder name the code uses that is not the folder on disk. */
const FOLDER_ON_DISK: Record<string, string> = { timpLoud: "timpani" };

const role = (i: number, n: number): "lead" | "bass" | "inner" => (i === 0 ? "lead" : i === n - 1 ? "bass" : "inner");
const NOTE_RE = /^([A-G])(s?)(-?\d)$/;
const midi = (n: string): number => { const m = NOTE_RE.exec(n); if (!m) return NaN; return { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1] as "C"] + (m[2] ? 1 : 0) + 12 * (Number(m[3]) + 1); };
const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const noteName = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
const mb = (bytes: number) => (bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.round(bytes / 1e3)} kB`);

/** public/samples/LICENSES.txt as blocks: a first line starting at the margin, then its indented lines. */
function licenceBlocks(): { head: string; text: string }[] {
  const lines = readFileSync(join(ROOT, "public", "samples", "LICENSES.txt"), "utf8").split("\n");
  const blocks: { head: string; text: string }[] = [];
  for (const l of lines) {
    if (/^\s+\S/.test(l) && blocks.length) blocks[blocks.length - 1].text += " " + l.trim();
    else if (l.trim()) blocks.push({ head: l, text: l.trim() });
  }
  return blocks;
}

/** Decision rows by number: its bold title (the decision in capitals) and the whole row for matching. */
function decisionRows(): { d: string; n: number; title: string; row: string }[] {
  const dir = join(ROOT, "docs", "decisions");
  const out: { d: string; n: number; title: string; row: string }[] = [];
  for (const f of readdirSync(dir).filter((x) => /^D\d{4}-D\d{4}\.md$/.test(x))) {
    for (const line of readFileSync(join(dir, f), "utf8").split("\n")) {
      const m = /^\| (D\d+) \|/.exec(line);
      if (!m) continue;
      const t = /\*\*([^*]{8,})\*\*/.exec(line);
      out.push({ d: m[1], n: Number(m[1].slice(1)), title: (t?.[1] ?? "").replace(/\.$/, "").slice(0, 200), row: line });
    }
  }
  return out;
}
/** An id specific enough to search the log for (a plain word like "violin" would match everything). */
const searchable = (id: string) => /[A-Z0-9]/.test(id) || id.length >= 8;

function probe(folder: string) {
  const dir = join(ROOT, "public", "samples", FOLDER_ON_DISK[folder] ?? folder);
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir);
  const mp3 = files.filter((f) => f.endsWith(".mp3"));
  if (!mp3.length) return null;
  const sizes = mp3.map((f) => ({ f, s: statSync(join(dir, f)).size }));
  const big = sizes.reduce((a, b) => (b.s > a.s ? b : a));
  let rate = 0, ch = 0, kbps = 0;
  try {
    const o = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=sample_rate,channels,bit_rate", "-of", "default=nw=1", join(dir, big.f)], { encoding: "utf8" });
    const get = (k: string) => Number(new RegExp(`${k}=(\\d+)`).exec(o)?.[1] ?? 0);
    rate = get("sample_rate"); ch = get("channels"); kbps = get("bit_rate") / 1000;
  } catch { /* ffprobe missing: the file facts stay blank, the test only warns */ }
  const total = files.reduce((a, f) => a + statSync(join(dir, f)).size, 0);
  const mp3bytes = sizes.reduce((a, b) => a + b.s, 0);
  // Constant bit rate: the longest sample is the biggest file.
  const longest = kbps ? Math.round(((big.s * 8) / (kbps * 1000)) * 10) / 10 : null;
  const stems = new Set(mp3.map((f) => f.replace(/\.mp3$/, "")));
  const layered = [...stems].filter((s) => /-v\d+$/.test(s)).length;
  const rr = [...stems].filter((s) => /(rr|-\d+$|_\d+$)/i.test(s) && !/-v\d+$/.test(s)).length;
  return { dir: `public/samples/${FOLDER_ON_DISK[folder] ?? folder}/`, mp3Files: mp3.length, mp3Bytes: mp3bytes, allBytes: total, fileRate: rate || null, channels: ch || null, kbps: kbps ? Math.round(kbps) : null, longest, layered, rr };
}

export async function buildReview() {
  const atlas = JSON.parse(readFileSync(join(DIR, "instruments.json"), "utf8"));
  const pieces = JSON.parse(readFileSync(join(DIR, "pieces.json"), "utf8"));
  const notes = JSON.parse(readFileSync(join(DIR, "notes.json"), "utf8"));
  const mine = existsSync(join(DIR, "review-notes.json")) ? JSON.parse(readFileSync(join(DIR, "review-notes.json"), "utf8")) : {};
  const S = await import("../../src/touch/sampled.ts");
  const T = await import("../../src/touch/sound/patches.ts");
  const MAN = (await import("../../src/audio/sample-manifest.ts")).SAMPLE_MANIFEST as Record<string, { notes: string[]; layers: number[] }>;
  const PERIOD = S.PERIOD as Record<string, { folder: string; rate: number; bits: number }>;
  const PATCHES = T.PATCHES as Record<string, any>;
  const soundById: Record<string, any> = Object.fromEntries(atlas.sounds.map((s: any) => [s.id, s]));
  const blocks = licenceBlocks();
  const rows = decisionRows();

  // The player's own voice, per piece: the game's own rule (flow.ts defaultVoice, fresh player), over every piece the game loads.
  const { COLLECTIONS: GAME } = await import("../touch/stretch/collections.ts");
  const { defaultVoice } = await import("../../src/bench/flow.ts");
  const voiceOf: Record<string, number> = {};
  for (const [, ps] of GAME as readonly (readonly [string, readonly any[]])[]) for (const f of ps) voiceOf[f.id] = defaultVoice(f, f.voices.map((_: unknown, i: number) => i), { fresh: true });

  // The unit a row stands for: a recording folder (every patch playing from it) or a synthesized patch.
  const unitOf = (patch: string): { key: string; kind: "recorded" | "synthesized" } | null => {
    const v = atlas.instruments[patch];
    if (!v) return null;
    return v.main ? { key: v.main, kind: "recorded" } : { key: patch, kind: "synthesized" };
  };

  type Use = { pieces: Set<string>; weight: number; lead: number; inner: number; bass: number; own: Set<string>; bySound: Record<string, Set<string>> };
  const use: Record<string, Use> = {};
  const get = (k: string): Use => (use[k] ??= { pieces: new Set(), weight: 0, lead: 0, inner: 0, bass: 0, own: new Set(), bySound: {} });

  // Every sound's seats, by role, over all its line-ups (not only the default pieces).
  for (const s of atlas.sounds as any[]) {
    for (const [k, patches] of Object.entries(s.lineups) as [string, string[]][]) {
      patches.forEach((p, i) => { const u = unitOf(p); if (u) ((get(u.key).bySound[s.id] ??= new Set()).add(patches.length === 1 && k === "slots" ? "slot" : role(i, patches.length))); });
    }
    for (const p of s.also as string[]) { const u = unitOf(p); if (u) (get(u.key).bySound[s.id] ??= new Set()).add("extra"); }
  }
  // The pieces that open on a sound, seat by seat.
  for (const p of pieces.pieces as any[]) {
    const lu: string[] | undefined = p.lineup ? pieces.lineups[p.lineup] : undefined;
    if (!lu) continue;
    const n = lu.length;
    const seen = new Set<string>();
    lu.forEach((patch, i) => {
      const u = unitOf(patch); if (!u) return;
      const r = role(i, n);
      const x = get(u.key);
      x[r]++; x.weight += SEAT_WEIGHT[r]; seen.add(u.key);
    });
    for (const k of seen) get(k).pieces.add(p.id);
    const v = voiceOf[p.id];
    if (v !== undefined && lu[v]) { const u = unitOf(lu[v]); if (u) get(u.key).own.add(p.id); }
  }

  const reasons = (ids: string[], noteKeys: string[]) => {
    const out: { d: string; what: string }[] = [];
    for (const k of noteKeys) for (const n of notes.instruments?.[k] ?? []) for (const d of n.d ?? []) out.push({ d, what: n.text });
    const hit = ids.filter(searchable);
    if (hit.length) {
      const re = new RegExp(`(^|[^A-Za-z0-9])(${hit.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})([^A-Za-z0-9]|$)`);
      const found = rows.filter((r) => r.title && re.test(r.row)).sort((a, b) => b.n - a.n).slice(0, 4);
      for (const r of found) if (!out.some((o) => o.d === r.d)) out.push({ d: r.d, what: r.title });
    }
    return out;
  };

  const folderFor = new Map<string, string>(); // recording key → folder whose files we probe
  const items: any[] = [];

  for (const [key, rec] of Object.entries(atlas.recordings) as [string, any][]) {
    if (!rec.sounds.length) continue;
    const manKey = key in MAN ? key : FOLDER_ON_DISK[key] ?? key;
    const man = MAN[manKey];
    const midis = (man?.notes ?? []).map(midi).filter((x) => !Number.isNaN(x));
    const f = probe(key);
    const own = (rec.sets as string[]).map((s) => PERIOD[s]).filter(Boolean);
    const bake = [...new Set(own.map((b) => `${b.rate} Hz, ${b.bits} bits`))];
    const disk = FOLDER_ON_DISK[key] ?? key;
    const lead = (h: string) => { const t: string[] = []; let m: RegExpExecArray | null; let rest = h; while ((m = /^([\w.\-/]+)\/\s+/.exec(rest))) { t.push(m[1]); rest = rest.slice(m[0].length); } return t; };
    let blk = blocks.filter((b) => lead(b.head).some((t) => t === disk || t.endsWith("/" + disk)));
    if (!blk.length) blk = blocks.filter((b) => b.head.includes(disk + "/"));
    folderFor.set(key, f?.dir ?? "");
    const u = get(key);
    items.push({
      id: key, name: key, kind: "recorded", family: rec.family,
      provenance: {
        source: blk.length ? blk.map((b) => b.text).join(" ") : null,
        licence: blk.length ? (/CC0/.test(blk[0].text) ? "CC0" : /CC BY 4/.test(blk[0].text) ? "CC BY 4.0" : /CC BY 3/.test(blk[0].text) ? "CC BY 3.0" : /any project|free use|public domain/i.test(blk.map((b) => b.text).join(" ")) ? "free use, no formal licence" : "see source text") : null,
        where: f?.dir ?? null, code: "src/touch/sampled.ts (SAMPLED, PERIOD), src/audio/sample-manifest.ts",
      },
      specs: {
        sampledPitches: midis.length || null, range: midis.length ? `${noteName(Math.min(...midis))} to ${noteName(Math.max(...midis))}` : null,
        velocityLayers: man?.layers?.length ? man.layers.length : 1, roundRobins: f && f.rr ? f.rr : 0,
        files: f?.mp3Files ?? null, longestSampleSeconds: f?.longest ?? null, onDisk: f ? mb(f.mp3Bytes) : null, onDiskAllFormats: f ? mb(f.allBytes) : null,
        fileFormat: f ? `${f.kbps ?? "?"} kbit/s ${f.channels === 2 ? "stereo" : "mono"} MP3, ${f.fileRate ?? "?"} Hz (lossy: no bit depth)` : null,
        inGame: bake.length ? bake.join("; ") : null, bakes: own.length,
      },
      instruments: rec.instruments, sounds: Object.fromEntries(Object.entries(u.bySound).map(([s, r]) => [s, [...r].sort()])),
    });
  }

  for (const [id, v] of Object.entries(atlas.instruments) as [string, any][]) {
    if (v.kind !== "synthesized" || !v.usedBy.length) continue;
    const p = PATCHES[id];
    const waves = (p.osc ?? []).map((o: any) => o.wave + (o.octave ? ` ${o.octave > 0 ? "+" : ""}${o.octave} oct` : "") + (o.detune ? ` (detune ${o.detune})` : ""));
    const extras = Object.keys(p).filter((k) => !["osc", "level", "send", "amp"].includes(k));
    const u = get(id);
    items.push({
      id, name: id, kind: "synthesized", family: v.family,
      provenance: { source: "Our own synthesis code (Web Audio); no recording.", licence: "ours", where: null, code: "src/touch/sound/patches.ts (PATCHES." + id + ")" },
      specs: { method: `${waves.length ? waves.join(" + ") : "no oscillator"}${extras.length ? "; " + extras.join(", ") : ""}`, level: p.level ?? null },
      instruments: [id], sounds: Object.fromEntries(Object.entries(u.bySound).map(([s, r]) => [s, [...r].sort()])),
    });
  }

  const sndName = (id: string) => soundById[id]?.name ?? id;
  const catalogue: Record<string, any> = Object.fromEntries((pieces.pieces as any[]).map((p) => [p.id, p]));
  const rowsOut = items.map((it) => {
    const u = get(it.id);
    const ids = [it.id, ...(it.instruments as string[])];
    const sounds = Object.entries(it.sounds as Record<string, string[]>).map(([s, r]) => ({ id: s, name: sndName(s), status: soundById[s]?.status, seats: r })).sort((a, b) => a.name.localeCompare(b.name));
    const m = mine[it.id] ?? {};
    return {
      ...it,
      prominence: { pieces: u.pieces.size, weight: u.weight, lead: u.lead, inner: u.inner, bass: u.bass },
      defaultIn: [...u.pieces].sort(), ownVoiceIn: [...u.own].sort(),
      sounds,
      reasons: reasons(ids, [it.id, ...(it.instruments as string[])]),
      justification: m.justification ?? "", improvement: m.improvement ?? "",
    };
  }).sort((a, b) => b.prominence.weight - a.prominence.weight || a.id.localeCompare(b.id));

  const names: Record<string, string> = {};
  for (const r of rowsOut) for (const id of [...r.defaultIn, ...r.ownVoiceIn]) names[id] = catalogue[id]?.name ? `${catalogue[id].title} (${catalogue[id].name})` : catalogue[id]?.title ?? id;
  return {
    about: { seatWeight: SEAT_WEIGHT, voice: "The player's own voice is the one the game offers a first-time player (WTC fugues: the easiest voice; other fugues: the second to enter; preludes: the right hand; chorales: the soprano) and plays the instrument of its seat.", pieces: Object.keys(catalogue).length },
    rows: rowsOut, pieceNames: names,
  };
}

export const renderReview = (d: unknown) => JSON.stringify(d, null, 1) + "\n";

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const d = await buildReview();
  writeFileSync(REVIEW_OUT, renderReview(d));
  const rec = d.rows.filter((r: any) => r.kind === "recorded").length;
  console.log(`atlas review: ${d.rows.length} rows (${rec} recordings, ${d.rows.length - rec} synthesized) → ${REVIEW_OUT}`);
}
