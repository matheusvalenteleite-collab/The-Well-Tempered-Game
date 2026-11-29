/**
 * XIV C1: the combination test (docs/xiv/COMBINE-DESIGN.md, approved). Which simultaneous combinations of
 * Contrapunctus 14's subjects (and the Art of Fugue's main theme, the working fourth subject, X9) are good
 * counterpoint by the project's own judge, calibrated first on Bach (§4: a judge that condemns Bach is wrong).
 *
 * The judge (§3). Each pair of lines: the two-voice judge `evaluateCounterpoint` (src/wtc/counterpoint.ts, D119)
 * with Bach's licences (`withLicences`, D132), each line judged against the other, the faults counted once. The
 * metre: 4/4 read in the half-note pulse (the fragment's alla breve: Bach's autograph and Riemann write 2/2), so a
 * strong beat is every half note; time 0 is a bar line. The whole: (a) a fourth between two lines is a fault only
 * if no other line sounds below them (in more than two voices a fourth between upper voices is consonant: audit
 * fault 6 of docs/wtc/COMPOSE.md); (b) parallel fifths and octaves between the outer voices count double;
 * (c) on every strong beat where three or more lines sound, the sonority is read as a chord (triads and sevenths,
 * the judge's own list); a beat that is none is a warning.
 *
 * The relaxations the calibration needed are in RELAX, each with the bars of Bach's that need it (COMBINATIONS.md).
 *
 * The search (§2). Every subject's forms (tools/xiv/subjects.ts), in every octave that keeps the line inside the
 * fragment's compass, at every onset that keeps its metric phase (half-note steps: Bach never shifts a subject by a
 * quarter against the pulse in this fugue), overlapping by at least a bar. Pairs first; then sets of three and four
 * assembled from the pairs that pass (at most one error each), judged whole, kept if all lines sound together for
 * at least a bar; the lines in a set ordered by their mean pitch and each fitted to a voice's range (S A T B, the
 * fragment's lowest and highest notes in bars 1-239). Ranked by errors, then warnings, then the spread of the entries.
 *
 * Usage:
 *   node tools/xiv/combine.ts calibrate            # §4: the fragment's combinations, Riemann's (needs his .mxl)
 *   node tools/xiv/combine.ts search [--json]      # the search; --json writes data/xiv/combinations.json
 *   node tools/xiv/combine.ts all <riemann.mxl>    # both, and the data file
 */
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { evaluateCounterpoint } from "../../src/wtc/counterpoint.ts";
import { withLicences } from "../../src/wtc/licences.ts";
import { parsePitch } from "../../src/music/pitch.ts";
import type { WtcNote } from "../../src/wtc/fugues.ts";
import { forms, formLength, shiftOctaves, type Form } from "./subjects.ts";

const EPS = 1e-6;
const midi = (p: string) => parsePitch(p).midi;

/**
 * The calibration's relaxations (§4.1). Each is off in `strict` mode, which the test uses to show what Bach needs.
 * - upperFourths: a fourth (or eleventh) between two lines is consonant when a third line sounds below both (the design's rule).
 * - upperTritones: an augmented fourth or diminished fifth between two upper lines is consonant when the sonority
 *   with the line below is a dominant or diminished chord (bar 236: the tenor's B natural against the alto's F over
 *   the bass's G, a dominant-seventh shape over the subdominant degree, and its kind in every combination of S3).
 */
export const RELAX = { upperFourths: true, upperTritones: true };

export interface Fault {
  rule: string;
  at: number;
  interval: string;
  /** "error", or "licence" (a fault Bach takes in the 48, D132), or "forgiven" (by the whole, (a)). */
  kind: "error" | "licence" | "forgiven";
  pair: [number, number];
  why?: string;
}

/** The note of a line sounding at t. */
const soundingAt = (ns: WtcNote[], t: number) => ns.find((n) => n.at <= t + EPS && t < n.at + n.dur - EPS);

/** The two-voice judge both ways, faults counted once. Times must be ≥ 0, 0 on a bar line. */
export function judgePair(a: WtcNote[], b: WtcNote[], ia = 0, ib = 1): Fault[] {
  const out: Fault[] = [];
  const seen = new Set<string>();
  for (const [line, given] of [[a, b], [b, a]] as const) {
    const ev = withLicences(evaluateCounterpoint({ line, given, bar: 4, beat: 2, phase: 0, judged: new Set(line.map((_, i) => i)) }));
    for (const v of ev.violations) {
      const interval = v.detail?.interval ?? "";
      const key = `${v.ruleId}|${v.at}|${v.ruleId === "wtc.cp.parallel" ? "" : interval}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ rule: v.ruleId.replace("wtc.cp.", ""), at: v.at, interval, kind: v.severity === "error" ? "error" : "licence", pair: [ia, ib] });
    }
  }
  return out.sort((x, y) => x.at - y.at);
}

const CHORDS = [[0, 4, 7], [0, 3, 7], [0, 3, 6], [0, 4, 7, 10], [0, 3, 7, 10], [0, 4, 7, 11], [0, 3, 6, 10], [0, 3, 6, 9]];
const oneChord = (pcs: number[]) => Array.from({ length: 12 }, (_, r) => r).some((r) => CHORDS.some((c) => pcs.every((x) => c.some((y) => (y + r) % 12 === x))));
const isFourth = (iv: string) => /^P(4|11|18)$/.test(iv);
const isTritone = (iv: string) => /^(A(4|11)|d(5|12))$/.test(iv);

export interface Judged {
  faults: Fault[];
  errors: number;
  /** Errors with outer-voice parallels counted double. */
  score: number;
  licences: number;
  forgiven: number;
  /** Strong beats (3+ lines) that are no chord. */
  noChord: number[];
  /** Strong beats (3+ lines) with a fourth over the lowest line that is not a suspension (held over and resolved
   * down by step): the 6/4 Büsing objects to (later.md A2). A warning, counted apart. */
  bassFourths: number[];
  strongBeats: number;
}

/** The whole (§3): every pair, then the rules of more than two voices. */
export function judgeSet(lines: WtcNote[][], pairCache?: (i: number, j: number) => Fault[]): Judged {
  const faults: Fault[] = [];
  for (let i = 0; i < lines.length; i++)
    for (let j = i + 1; j < lines.length; j++) faults.push(...(pairCache ? pairCache(i, j) : judgePair(lines[i], lines[j], i, j)).map((f) => ({ ...f, pair: [i, j] as [number, number] })));
  const below = (f: Fault) => {
    // Another line sounding below both lines of the pair, at the fault's note.
    const pa = soundingAt(lines[f.pair[0]], f.at), pb = soundingAt(lines[f.pair[1]], f.at);
    if (!pa || !pb) return null;
    const low = Math.min(midi(pa.pitch), midi(pb.pitch));
    const others = lines.map((l, k) => (k === f.pair[0] || k === f.pair[1] ? null : soundingAt(l, f.at))).filter((n): n is WtcNote => !!n);
    const bass = others.filter((n) => midi(n.pitch) < low);
    return bass.length ? { bass, pcs: [pa, pb, ...others].map((n) => midi(n.pitch) % 12) } : null;
  };
  for (const f of faults) {
    // Errors and licences alike: a licence is a fault Bach excuses in two voices; in more it may be no fault at all.
    if (f.kind === "forgiven" || f.rule === "parallel") continue;
    if (RELAX.upperFourths && isFourth(f.interval) && below(f)) { f.kind = "forgiven"; f.why = "fourth between upper voices"; }
    else if (RELAX.upperTritones && isTritone(f.interval)) {
      const b = below(f);
      if (b && oneChord(b.pcs)) { f.kind = "forgiven"; f.why = "tritone between upper voices, in a chord"; }
    }
  }
  // Outer voices at a time: the highest and lowest lines sounding.
  let score = 0;
  for (const f of faults) {
    if (f.kind !== "error") continue;
    score += 1;
    if (f.rule === "parallel" && lines.length > 2) {
      const sounding = lines.map((l, k) => ({ k, n: soundingAt(l, f.at) })).filter((x) => x.n);
      const ps = sounding.map((x) => midi(x.n!.pitch));
      const hi = sounding[ps.indexOf(Math.max(...ps))].k, lo = sounding[ps.indexOf(Math.min(...ps))].k;
      if ((f.pair[0] === hi && f.pair[1] === lo) || (f.pair[0] === lo && f.pair[1] === hi)) score += 1;
    }
  }
  const start = Math.max(0, Math.min(...lines.map((l) => l[0].at)));
  const end = Math.max(...lines.map((l) => l[l.length - 1].at + l[l.length - 1].dur));
  const noChord: number[] = [];
  const bassFourths: number[] = [];
  let strongBeats = 0;
  for (let t = Math.ceil(start / 2) * 2; t < end - EPS; t += 2) {
    const ns = lines.map((l) => soundingAt(l, t)).filter((n): n is WtcNote => !!n);
    if (ns.length < 3) continue;
    strongBeats++;
    if (!oneChord(ns.map((n) => midi(n.pitch) % 12))) noChord.push(t);
    const low = Math.min(...ns.map((n) => midi(n.pitch)));
    const suspended = (l: WtcNote[], n: WtcNote) => {
      if (n.at >= t - EPS) return false;
      const nx = l[l.indexOf(n) + 1];
      return !!nx && midi(n.pitch) - midi(nx.pitch) > 0 && midi(n.pitch) - midi(nx.pitch) <= 2;
    };
    if (lines.some((l) => { const n = soundingAt(l, t); return !!n && (midi(n.pitch) - low) % 12 === 5 && midi(n.pitch) > low && !suspended(l, n); })) bassFourths.push(t);
  }
  return {
    faults,
    errors: faults.filter((f) => f.kind === "error").length,
    score,
    licences: faults.filter((f) => f.kind === "licence").length,
    forgiven: faults.filter((f) => f.kind === "forgiven").length,
    noChord,
    bassFourths,
    strongBeats,
  };
}

// ---------------------------------------------------------------- the notes of real pieces (calibration)

interface PieceJson { id: string; voices: [number, number, number, number][][]; spell: Record<string, string> }
const TPQ = 1920;
function fragment(): WtcNote[][] {
  const all = JSON.parse(readFileSync(fileURLToPath(new URL("../../data/touch/pieces.json", import.meta.url)), "utf8")) as PieceJson[];
  const p = all.find((x) => x.id === "bwv1080-14")!;
  return p.voices.map((v) => v.map((n) => ({ pitch: p.spell[String(n[2])].trim(), at: n[0] / TPQ, dur: n[1] / TPQ })));
}
/** Bar and beat (1-4) of the fragment to quarters. */
export const q = (bar: number, beat: number) => (bar - 1) * 4 + (beat - 1);
const VOICE: Record<string, number> = { S: 0, A: 1, T: 2, B: 3 };
const VNAME = ["S", "A", "T", "B"];
export const where = (t: number) => `${Math.floor(t / 4) + 1}:${+((t % 4) + 1).toFixed(2)}`;

/** A statement's notes cut from a voice: from its onset for `len` quarters (its arrival included). */
const cut = (v: WtcNote[], from: number, len: number) => v.filter((n) => n.at >= from - EPS && n.at <= from + len + EPS);
/** Lines rebased so that `zero` (a bar line) is time 0. */
const rebase = (ls: WtcNote[][], zero: number) => ls.map((l) => l.filter((n) => n.at >= zero - EPS).map((n) => ({ ...n, at: n.at - zero })));

export interface CalItem { name: string; parts: { voice: string; subject: number; from: number }[] }
/** The subjects' lengths to their arrival (quarters): S1 18, S2 23, S3 14, M 16. */
const LEN: Record<number, number> = { 1: 18, 2: 23, 3: 14, 4: 16 };

/** §4.1: the fragment's own combinations (F1: data/xiv/fragment.json, `combinations` and `triple`). */
export const FRAGMENT_COMBINATIONS: CalItem[] = [
  { name: "147-153 S2 (S) over S1 (B)", parts: [{ voice: "S", subject: 2, from: q(147, 2) }, { voice: "B", subject: 1, from: q(148, 3) }] },
  { name: "156-162 S2 (A) over S1 (T)", parts: [{ voice: "A", subject: 2, from: q(156, 2) }, { voice: "T", subject: 1, from: q(157, 3) }] },
  { name: "167-173 S1 (S) over S2 (T)", parts: [{ voice: "S", subject: 1, from: q(169, 3) }, { voice: "T", subject: 2, from: q(167, 2) }] },
  { name: "180-187 S1 (A), S1 (S) over S2 (B)", parts: [{ voice: "S", subject: 1, from: q(183, 3) }, { voice: "A", subject: 1, from: q(182, 3) }, { voice: "B", subject: 2, from: q(180, 2) }] },
  { name: "233-239 S2 (A), S3 (T), S1 (B): the triple", parts: [{ voice: "A", subject: 2, from: q(233, 2) }, { voice: "T", subject: 3, from: q(235, 3) }, { voice: "B", subject: 1, from: q(234, 3) }] },
];

export interface CalResult { name: string; subjectsOnly: Judged; withFree: Judged | null; detail: string[] }

/** Judge a combination in a real text: the subjects' lines alone, then with the other voices sounding (the whole texture). */
export function calibrateItem(voices: WtcNote[][], it: CalItem, names = VNAME): CalResult {
  const from = Math.min(...it.parts.map((p) => p.from));
  const zero = Math.floor(from / 4) * 4;
  const to = Math.max(...it.parts.map((p) => p.from + LEN[p.subject]));
  const lines = it.parts.map((p) => cut(voices[VOICE[p.voice]], p.from, LEN[p.subject]));
  const subjectsOnly = judgeSet(rebase(lines, zero));
  const used = new Set(it.parts.map((p) => VOICE[p.voice]));
  const free = [0, 1, 2, 3].filter((v) => !used.has(v)).map((v) => voices[v].filter((n) => n.at + n.dur > from + EPS && n.at < to + EPS));
  const withFree = free.length && free.some((l) => l.length) ? judgeSet(rebase([...lines, ...free.filter((l) => l.length)], zero)) : null;
  const lineName = (k: number) => (k < it.parts.length ? `${it.parts[k].voice} S${it.parts[k].subject}` : "free");
  const detail = [...subjectsOnly.faults, ...(withFree?.faults.filter((f) => f.pair[0] >= it.parts.length || f.pair[1] >= it.parts.length) ?? [])]
    .filter((f) => f.kind !== "licence" || true)
    .map((f) => `${where(f.at + zero)} ${f.kind} ${f.rule} ${f.interval} (${lineName(f.pair[0])} / ${lineName(f.pair[1])})${f.why ? `: ${f.why}` : ""}`);
  void names;
  return { name: it.name, subjectsOnly, withFree, detail };
}

/** §4.1 again, with the search's own forms placed as Bach places them: the search must find Bach's combinations. */
export function canonicalAtBach(it: CalItem): { placements: Placement[]; judged: Judged } {
  const v = fragment();
  const fs = forms();
  const placements = it.parts.map((p) => {
    const first = cut(v[VOICE[p.voice]], p.from, 0)[0];
    const cands = fs.filter((f) => f.subject === p.subject && !f.inverted && midi(f.notes[0].pitch) % 12 === midi(first.pitch) % 12);
    // Of the forms that start on Bach's pitch, the one whose intervals match his line best.
    const bach = cut(v[VOICE[p.voice]], p.from, LEN[p.subject]).map((n) => midi(n.pitch));
    const cost = (f: Form) => f.notes.slice(0, 7).reduce((s, n, i) => s + Math.abs(midi(n.pitch) - midi(f.notes[0].pitch) - ((bach[i] ?? bach[0]) - bach[0])), 0);
    const f = cands.sort((a, b) => cost(a) - cost(b))[0];
    const k = Math.round((midi(first.pitch) - midi(f.notes[0].pitch)) / 12);
    return { form: f, k, on: p.from };
  });
  const zero = Math.floor(Math.min(...placements.map((p) => p.on)) / 4) * 4;
  const ps = placements.map((p) => ({ ...p, on: p.on - zero }));
  return { placements: ps, judged: judgeSet(ps.map(placeNotes)) };
}

/** Riemann's combinations (§4.3, information): his statements from tools/xiv/entries.ts over his MusicXML. */
export async function riemann(path: string): Promise<CalResult[]> {
  const { readMusicXml } = await import("../touch/musicxml.ts");
  const { findEntries, midiOfSpelled } = await import("./entries.ts");
  const s = readMusicXml(path);
  const keyed = new Map<string, WtcNote[]>();
  for (const part of s.parts) for (const [on, dur, pitch, staff, voice] of part.notes) {
    const k = `${part.name}|${staff}|${voice}`;
    (keyed.get(k) ?? keyed.set(k, []).get(k)!).push({ pitch, at: on / TPQ, dur: dur / TPQ });
  }
  const voices = [...keyed.values()].map((l) => l.sort((a, b) => a.at - b.at));
  if (voices.length !== 4) throw new Error(`Riemann: ${voices.length} lines`);
  const hits = findEntries(voices.map((l) => l.map((n) => [n.at * TPQ, n.dur * TPQ, midiOfSpelled(n.pitch)] as [number, number, number])), s.bars, TPQ).filter((h) => h.bar >= 240);
  // Group the statements into combinations: those that overlap the first of a group.
  const groups: (typeof hits)[] = [];
  for (const h of hits) {
    const g = groups[groups.length - 1];
    if (g && h.on / TPQ < g[0].on / TPQ + 12) g.push(h);
    else groups.push([h]);
  }
  return groups.filter((g) => g.length >= 3).map((g) => {
    const it: CalItem = {
      name: `Riemann ${g[0].bar}: ${g.map((h) => `${VNAME[h.line]} S${h.theme}${h.head ? "" : " (head rewritten)"}`).join(", ")}`,
      // A tail-only hit of S2 starts at its 7th note, 3 quarters into the subject.
      parts: g.map((h) => ({ voice: VNAME[h.line], subject: h.theme, from: h.on / TPQ - (h.head ? 0 : 3) })),
    };
    return calibrateItem(voices, it);
  });
}

// ---------------------------------------------------------------- the search

/** How many sets the last search judged whole (all lines together long enough, each in a voice's range). */
export let lastTried = 0;
export interface Placement { form: Form; k: number; on: number }
export const placeNotes = (p: Placement): WtcNote[] => shiftOctaves(p.form.notes, p.k).map((n) => ({ ...n, at: n.at + p.on }));
/** The fragment's compass per voice, bars 1-239 (MIDI): S 62-84, A 53-79, T 48-70, B 36-62. */
export const RANGE: [number, number][] = [[62, 84], [53, 79], [48, 70], [36, 62]];
const lo = (ns: WtcNote[]) => Math.min(...ns.map((n) => midi(n.pitch)));
const hi = (ns: WtcNote[]) => Math.max(...ns.map((n) => midi(n.pitch)));
const mean = (ns: WtcNote[]) => ns.reduce((s, n) => s + midi(n.pitch) * n.dur, 0) / ns.reduce((s, n) => s + n.dur, 0);

/** Fit lines (highest mean first) to voices in order: the voice indices, or null. */
export function fitVoices(lines: WtcNote[][]): number[] | null {
  const order = lines.map((l, i) => ({ i, m: mean(l) })).sort((a, b) => b.m - a.m).map((x) => x.i);
  const res: number[] = new Array(lines.length);
  const go = (k: number, v: number): boolean => {
    if (k === order.length) return true;
    for (let w = v; w <= 4 - (order.length - k); w++) {
      const l = lines[order[k]];
      if (lo(l) >= RANGE[w][0] && hi(l) <= RANGE[w][1]) { res[order[k]] = w; if (go(k + 1, w + 1)) return true; }
    }
    return false;
  };
  return go(0, 0) ? res : null;
}

/** All placements of a form: octaves inside the fragment's compass. Onsets are added by the search. */
function octaves(f: Form): number[] {
  const out: number[] = [];
  for (let k = -3; k <= 3; k++) {
    const l = lo(f.notes) + 12 * k, h = hi(f.notes) + 12 * k;
    if (l >= RANGE[3][0] && h <= RANGE[0][1]) out.push(k);
  }
  return out;
}

const overlap = (a: WtcNote[], b: WtcNote[]) => Math.min(a[a.length - 1].at + a[a.length - 1].dur, b[b.length - 1].at + b[b.length - 1].dur) - Math.max(a[0].at, b[0].at);

export interface SetResult {
  subjects: number[];
  placements: { form: string; k: number; on: number; voice: string }[];
  /** Subjects top to bottom (by mean pitch). */
  order: string;
  together: number;
  errors: number;
  score: number;
  licences: number;
  forgiven: number;
  noChord: number;
  bassFourths: number;
  bassFourthsAt: number[];
  strongBeats: number;
  spread: number;
  faults: string[];
  firstBeats: string[];
}

/** Every passing combination of the given subjects. `maxPairErrors`: the errors a pair may bring; `maxErrors`: the set's. */
export function search(subjects: number[], opts: { maxPairErrors?: number; maxPairLicences?: number; maxErrors?: number; minTogether?: number; filter?: (ps: Placement[]) => boolean; allow?: (p: Placement, first: Placement) => boolean; firstAllow?: (p: Placement) => boolean; forms?: Form[] } = {}): SetResult[] {
  const { maxPairErrors = 1, maxPairLicences = 99, maxErrors = 1 } = opts;
  /** Pairs: two bars together at least; sets of three and four: all lines together three bars at least (Bach's
   * triple, 235:3-239:1, has three and a half). */
  const minTogether = opts.minTogether ?? (subjects.length > 2 ? 12 : 8);
  const fs = opts.forms ?? forms();
  const bySubject = subjects.map((s) => fs.filter((f) => f.subject === s));
  const [first, ...rest] = bySubject;
  // The pair cache: by forms, relative octave and relative onset.
  const cache = new Map<string, Fault[]>();
  const pairFaults = (a: Placement, b: Placement): Fault[] => {
    const key = `${a.form.name}|${b.form.name}|${b.k - a.k}|${b.on - a.on}`;
    let r = cache.get(key);
    if (!r) {
      // Judge at a common shift that makes all times ≥ 0 and keeps the bar line (multiples of 4).
      const shift = Math.max(0, Math.ceil(-Math.min(a.on, b.on) / 4) * 4);
      r = judgePair(placeNotes({ ...a, on: a.on + shift }), placeNotes({ ...b, on: b.on + shift }));
      r = r.map((f) => ({ ...f, at: f.at - shift }));
      cache.set(key, r);
    }
    return r;
  };
  const lic = (fl: Fault[]) => fl.filter((f) => f.kind === "licence").length;
  const errs = (fl: Fault[]) => (lic(fl) > maxPairLicences ? 99 : fl.filter((f) => f.kind === "error" && !isFourth(f.interval) && !isTritone(f.interval)).length);
  const results: SetResult[] = [];
  let tried = 0;
  for (const f1 of first) for (const k1 of octaves(f1)) {
    const p1: Placement = { form: f1, k: k1, on: 0 };
    if (opts.firstAllow && !opts.firstAllow(p1)) continue;
    const n1 = placeNotes(p1);
    const len1 = formLength(f1.notes);
    // Candidates of every other subject against the first.
    const cands = rest.map((forms_) => {
      const out: Placement[] = [];
      for (const f of forms_) for (const k of octaves(f)) {
        const len = formLength(f.notes);
        const par = (f.phase - f1.phase + 2) % 2;
        for (let on = Math.ceil((-len + minTogether - par) / 2) * 2 + par; on <= len1 - minTogether; on += 2) {
          const p: Placement = { form: f, k, on };
          if (opts.allow && !opts.allow(p, p1)) continue;
          if (overlap(n1, placeNotes(p)) < minTogether) continue;
          if (errs(pairFaults(p1, p)) <= maxPairErrors) out.push(p);
        }
      }
      return out;
    });
    const pick: Placement[] = [p1];
    const rec = (i: number) => {
      if (i === cands.length) {
        if (opts.filter && !opts.filter(pick)) return;
        const lines = pick.map(placeNotes);
        const together = Math.min(...lines.map((l) => l[l.length - 1].at + l[l.length - 1].dur)) - Math.max(...lines.map((l) => l[0].at));
        if (together < minTogether) return;
        const voices = fitVoices(lines);
        if (!voices) return;
        tried++;
        const shift = Math.max(0, Math.ceil(-Math.min(...pick.map((p) => p.on)) / 4) * 4);
        const shifted = lines.map((l) => l.map((n) => ({ ...n, at: n.at + shift })));
        const j = judgeSet(shifted, (a, b) => pairFaults(pick[a], pick[b]).map((f) => ({ ...f, at: f.at + shift })));
        if (j.errors > maxErrors) return;
        const order = pick.map((p, x) => ({ s: p.form.subject, m: mean(lines[x]) })).sort((a, b) => b.m - a.m).map((x) => `S${x.s}`).join("-");
        const ons = pick.map((p) => p.on);
        results.push({
          subjects: pick.map((p) => p.form.subject),
          placements: pick.map((p, x) => ({ form: p.form.name, k: p.k, on: p.on, voice: VNAME[voices[x]] })),
          order,
          together,
          errors: j.errors,
          score: j.score,
          licences: j.licences,
          forgiven: j.forgiven,
          noChord: j.noChord.length,
          bassFourths: j.bassFourths.length,
          bassFourthsAt: j.bassFourths.map((t) => t - shift),
          strongBeats: j.strongBeats,
          spread: Math.max(...ons) - Math.min(...ons),
          faults: j.faults.filter((f) => f.kind !== "forgiven").map((f) => `${f.kind} ${f.rule} ${f.interval} at ${f.at - shift} (S${pick[f.pair[0]].form.subject}/S${pick[f.pair[1]].form.subject})`),
          firstBeats: firstBeats(shifted, shift),
        });
        return;
      }
      for (const c of cands[i]) {
        // Every pair with the ones already picked must pass too.
        let ok = true;
        for (let x = 1; x < pick.length && ok; x++) if (errs(pairFaults(pick[x], c)) > maxPairErrors) ok = false;
        if (!ok) continue;
        pick.push(c);
        rec(i + 1);
        pick.pop();
      }
    };
    rec(0);
  }
  lastTried = tried;
  return results.sort((a, b) => a.score - b.score || a.licences - b.licences || a.bassFourths - b.bassFourths || a.noChord - b.noChord || a.spread - b.spread);
}

/** The notes of the first two strong beats where all lines sound, top to bottom: to hear and check a combination. */
function firstBeats(lines: WtcNote[][], shift: number): string[] {
  const start = Math.max(...lines.map((l) => l[0].at));
  const out: string[] = [];
  for (let t = Math.ceil(start / 2) * 2; out.length < 2; t += 2) {
    const ns = lines.map((l) => soundingAt(l, t)).filter((n): n is WtcNote => !!n);
    if (ns.length < lines.length) { if (t > start + 40) break; continue; }
    out.push(`${t - shift}: ${ns.map((n) => n.pitch).sort((a, b) => midi(b) - midi(a)).join(" ")}`);
  }
  return out;
}

// ---------------------------------------------------------------- CLI

const show = (j: Judged) => `errors ${j.errors} (score ${j.score}), licences ${j.licences}, fourths/tritones forgiven ${j.forgiven}, no-chord strong beats ${j.noChord.length}/${j.strongBeats}, fourths over the bass ${j.bassFourths.length}${j.bassFourths.length ? ` (${j.bassFourths.join(", ")})` : ""}`;
export function calibrate() {
  const v = fragment();
  const out = FRAGMENT_COMBINATIONS.map((it) => {
    const r = calibrateItem(v, it);
    const c = canonicalAtBach(it);
    return { ...r, canonical: c };
  });
  return out;
}

async function main() {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === "calibrate" || cmd === "all") {
    for (const r of calibrate()) {
      console.log(`\n${r.name}\n  subjects only: ${show(r.subjectsOnly)}${r.withFree ? `\n  whole texture: ${show(r.withFree)}` : ""}\n  search's forms at Bach's places: ${show(r.canonical.judged)}`);
      for (const d of r.detail) console.log(`    ${d}`);
      for (const f of r.canonical.judged.faults) if (f.kind !== "licence") console.log(`    [forms] ${f.kind} ${f.rule} ${f.interval} at ${f.at}`);
    }
    const path = arg && existsSync(arg) ? arg : null;
    if (path) for (const r of await riemann(path)) {
      console.log(`\n${r.name}\n  subjects only: ${show(r.subjectsOnly)}${r.withFree ? `\n  whole texture: ${show(r.withFree)}` : ""}`);
      for (const d of r.detail) console.log(`    ${d}`);
    }
  }
  if (cmd === "search" || cmd === "all") {
    const t0 = Date.now();
    const report = runAll();
    console.log(JSON.stringify(report.summary, null, 1));
    console.error(`search ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    if (process.argv.includes("--json") || cmd === "all") writeFileSync(fileURLToPath(new URL("../../data/xiv/combinations.json", import.meta.url)), JSON.stringify(report, null, 1) + "\n");
  }
}

// ---------------------------------------------------------------- the predictions

const pcOf = (p: Placement) => midi(shiftOctaves(p.form.notes, p.k)[0].pitch) % 12;
const mod12 = (x: number) => ((x % 12) + 12) % 12;
/**
 * Bach's triple combination (233-239) as the frame the literature adds the main theme to: S2 five quarters before
 * S1, S3 four after it; S2 a minor third above S1's level and S3 a minor sixth (F and B flat over D), or, with S1
 * "at the twelfth" (Daniel), S1 a fifth higher against the same S2 and S3 (A under F and B flat). Octaves free, so
 * every voice order is tried.
 */
export const BACH_TRIPLE = {
  firstAllow: (p: Placement) => p.form.subject === 1 && !p.form.inverted,
  allow: (p: Placement, p1: Placement) => {
    const r = mod12(pcOf(p) - pcOf(p1));
    if (p.form.subject === 2) return p.on === -5 && (r === 3 || r === 8);
    if (p.form.subject === 3) return p.on === 4 && (r === 8 || r === 1);
    return true;
  },
  filter: (ps: Placement[]) => {
    const p1 = ps[0];
    const r2 = mod12(pcOf(ps.find((p) => p.form.subject === 2)!) - pcOf(p1));
    const r3 = mod12(pcOf(ps.find((p) => p.form.subject === 3)!) - pcOf(p1));
    return (r2 === 3 && r3 === 8) || (r2 === 8 && r3 === 1);
  },
};
/** In a set built on Bach's triple: is S1 at Bach's level ("octave") or a fifth higher ("twelfth")? */
const s1Level = (r: SetResult) => {
  const fs = forms();
  const pl = (s: number) => r.placements.find((p) => fs.find((f) => f.name === p.form)!.subject === s)!;
  const pc = (x: { form: string; k: number }) => midi(fs.find((f) => f.name === x.form)!.notes[0].pitch) % 12;
  return mod12(pc(pl(2)) - pc(pl(1))) === 3 ? "octave" : "twelfth";
};
const themeOf = (r: SetResult) => {
  const p = r.placements.find((x) => /^R?M/.test(x.form));
  return p ? p.form.split(" ")[0] : "-";
};
const above = (r: SetResult, a: string, b: string) => r.order.split("-").indexOf(a) < r.order.split("-").indexOf(b);
const inBass = (r: SetResult, s: string) => r.order.endsWith(s);
/** A result's entries as bars, placed where Bach's triple stands (S1 at 234:3). */
const atBach = (r: SetResult) => ({ ...r, bars: r.placements.map((p) => `${p.form} ${p.voice} ${where(q(234, 3) + p.on)}${p.k ? ` (${p.k > 0 ? "+" : ""}${p.k} oct)` : ""}`) });

/** The tiers a result can reach: "fails" (an error), "passes" (licences only: faults Bach takes in the 48),
 * "clean" (no error, no licence), "clean, no 6/4" (and no unprepared fourth over the bass on a strong beat). */
export const tierOf = (r: SetResult) => (r.errors ? "fails" : r.licences ? "passes" : r.bassFourths ? "clean" : "clean, no 6/4");
/** Counts per tier, the better tiers including the worse: passes ⊇ clean ⊇ clean, no 6/4. */
function tiers(rs: SetResult[]) {
  const t = { judged: rs.length, passes: 0, clean: 0, cleanNo64: 0 };
  for (const r of rs) {
    const x = tierOf(r);
    if (x !== "fails") t.passes++;
    if (x === "clean" || x === "clean, no 6/4") t.clean++;
    if (x === "clean, no 6/4") t.cleanNo64++;
  }
  return t;
}
const by = (rs: SetResult[], key: (r: SetResult) => string) => {
  const m = new Map<string, SetResult[]>();
  for (const r of rs) (m.get(key(r)) ?? m.set(key(r), []).get(key(r))!).push(r);
  return Object.fromEntries([...m.entries()].map(([k, v]) => [k, tiers(v)] as const).sort((a, b) => b[1].cleanNo64 - a[1].cleanNo64 || b[1].clean - a[1].clean || b[1].passes - a[1].passes));
};
const bestPer = (rs: SetResult[], key: (r: SetResult) => string) => {
  const m: Record<string, SetResult> = {};
  for (const r of rs) if (!m[key(r)]) m[key(r)] = r;
  return m;
};
const faultTally = (rs: SetResult[]) => {
  const f: Record<string, number> = {};
  for (const r of rs) for (const x of r.faults) if (x.startsWith("error")) { const k = x.replace(/^error /, "").replace(/ at [-\d.]+ /, " "); f[k] = (f[k] ?? 0) + 1; }
  return Object.fromEntries(Object.entries(f).sort((a, b) => b[1] - a[1]).slice(0, 12));
};

/** The searches the report needs: pairs, the triple, the four, and Bach's triple with the main theme added. */
export function runAll() {
  const pairs: Record<string, ReturnType<typeof tiers> & { byOrder: Record<string, ReturnType<typeof tiers>> }> = {};
  for (const [a, b] of [[1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [3, 4]]) {
    const rs = search([a, b], { maxPairErrors: 99, maxErrors: 99 });
    pairs[`S${a}+S${b}`] = { ...tiers(rs), byOrder: by(rs, (r) => r.order) };
  }
  // The triple, free alignments (pairs without errors); and at Bach's alignment (every voice order, all kept).
  const triple = search([1, 2, 3], { maxPairErrors: 0, maxErrors: 0 });
  const tripleBach = search([1, 2, 3], { ...BACH_TRIPLE, maxPairErrors: 99, maxErrors: 99 });
  // The four, free alignments: pairs clean (no error, no licence).
  const four = search([1, 2, 3, 4], { maxPairErrors: 0, maxPairLicences: 0, maxErrors: 0 });
  // Bach's triple + the main theme (Nottebohm's question), near misses kept.
  const bm = search([1, 2, 3, 4], { ...BACH_TRIPLE, maxPairErrors: 3, maxErrors: 6 });
  // The control: the main theme backwards (pitches reversed, rhythm kept), in the same frame. A judge that
  // passes it as often as the theme cannot tell a fit from an accident (Büsing's A3, later.md).
  const retro = (f: Form): Form => { const ps = f.notes.map((n) => n.pitch).reverse(); return { ...f, name: `R${f.name}`, level: `R${f.level}`, notes: f.notes.map((n, i) => ({ ...n, pitch: ps[i] })) }; };
  const themes = forms().filter((f) => f.subject === 4 && !f.name.includes("syn"));
  const control = search([1, 2, 3, 4], { ...BACH_TRIPLE, maxPairErrors: 3, maxErrors: 6, forms: [...forms().filter((f) => f.subject !== 4), ...themes.map(retro)] });
  const n1 = (r: SetResult) => r.order === "S2-S4-S3-S1";
  const good = (r: SetResult) => r.errors === 0;
  const summary = {
    pairs,
    triple: {
      free: { ...tiers(triple), note: "pairs without errors only", byOrder: by(triple, (r) => r.order) },
      atBach: { ...tiers(tripleBach), byOrder: by(tripleBach, (r) => `${r.order} (S1 ${s1Level(r)})`) },
      untried: {
        s3AboveS2: { free: tiers(triple.filter((r) => above(r, "S3", "S2"))), atBach: tiers(tripleBach.filter((r) => above(r, "S3", "S2"))) },
        s1AboveS3: { free: tiers(triple.filter((r) => above(r, "S1", "S3"))), atBach: tiers(tripleBach.filter((r) => above(r, "S1", "S3"))) },
      },
    },
    four: { ...tiers(four), note: "pairs clean only", orders: Object.keys(by(four, (r) => r.order)).length, byOrder: by(four, (r) => r.order), byTheme: by(four, themeOf) },
    bachTriplePlusTheme: {
      ...tiers(bm),
      byTheme: by(bm, themeOf),
      byOrder: by(bm, (r) => r.order),
      byS1Level: by(bm, s1Level),
      failures: faultTally(bm.filter((r) => !good(r))),
      nottebohmN1: {
        order: "S2-S4-S3-S1 (top to bottom), S1 at Bach's level",
        byTheme: by(bm.filter((r) => n1(r) && s1Level(r) === "octave"), themeOf),
        failuresM12: faultTally(bm.filter((r) => n1(r) && s1Level(r) === "octave" && themeOf(r) === "M12" && !good(r))),
        parallelsS2S4: by(bm.filter((r) => n1(r) && s1Level(r) === "octave"), (r) => `${themeOf(r)}: ${r.faults.some((f) => f.includes("parallel") && f.includes("(S2/S4)")) ? "fifths/octaves S2-S4" : "no parallels S2-S4"}`),
      },
      hughes: {
        s2AboveS4: tiers(bm.filter((r) => above(r, "S2", "S4"))),
        s4AboveS2: tiers(bm.filter((r) => above(r, "S4", "S2"))),
        parallelsS2S4: { s2Above: bm.filter((r) => above(r, "S2", "S4") && r.faults.some((f) => f.includes("parallel") && f.includes("(S2/S4)"))).length, s4Above: bm.filter((r) => above(r, "S4", "S2") && r.faults.some((f) => f.includes("parallel") && f.includes("(S2/S4)"))).length },
        s4InBass: tiers(bm.filter((r) => inBass(r, "S4"))),
        s4NotInBass: tiers(bm.filter((r) => !inBass(r, "S4"))),
        s1Twelfth: by(bm.filter((r) => s1Level(r) === "twelfth"), (r) => (inBass(r, "S1") ? "S1 in the bass" : "S1 not in the bass")),
        layerings: by(bm.filter((r) => r.order === "S2-S4-S3-S1" || r.order === "S2-S3-S4-S1"), (r) => `${r.order}, ${themeOf(r)}, S1 ${s1Level(r)}`),
      },
      bassTest: by(bm.filter((r) => inBass(r, "S4")), (r) => `S1 ${s1Level(r)}, ${themeOf(r)}`),
      bassFourthsAt: (() => {
        const h: Record<string, number> = {};
        for (const r of bm.filter((x) => inBass(x, "S4") && tierOf(x) === "clean")) {
          const p = r.placements.find((x) => x.form.startsWith("M"))!;
          for (const t of r.bassFourthsAt) { const k = `${themeOf(r)}, ${t - p.on} quarters after the theme's first note`; h[k] = (h[k] ?? 0) + 1; }
        }
        return h;
      })(),
      control: { theme: by(bm.filter((r) => !themeOf(r).includes("syn")), themeOf), backwards: by(control, themeOf) },
    },
  };
  const pick = (rs: SetResult[]) => rs.map(atBach);
  return {
    note: "XIV C1 (docs/xiv/COMBINATIONS.md), written by tools/xiv/combine.ts. Tiers: fails (an error of the judge, after Bach's licences D132 and the calibration's four-voice rules); passes (licences only); clean (no licence); clean, no 6/4 (and no unprepared fourth over the lowest line on a strong beat). Counts are voicings: each octave placement (so each voice order) counted. Onsets in quarters from S1's; the bach-placed lists also as bars, S1 at 234:3. k: octaves from the form as read.",
    summary,
    best: {
      bachTriplePlusTheme_perOrder: pick(Object.values(bestPer(bm, (r) => r.order))),
      bachTriplePlusTheme_perTheme: pick(Object.values(bestPer(bm, (r) => `${themeOf(r)} S1 ${s1Level(r)}`))),
      nottebohmN1: pick(Object.values(bestPer(bm.filter((r) => n1(r) && s1Level(r) === "octave"), themeOf))),
      bassTest: pick(Object.values(bestPer(bm.filter((r) => inBass(r, "S4")), (r) => `${s1Level(r)} ${themeOf(r)}`))),
      tripleAtBach: pick(Object.values(bestPer(tripleBach, (r) => `${r.order} ${s1Level(r)}`))),
      fourFree_perOrder: Object.values(bestPer(four, (r) => r.order)),
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
