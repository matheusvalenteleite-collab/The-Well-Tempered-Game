// D1295: LISTEN's pure helpers (phase 1, developer view): the piece's sections, bar <-> tick <-> scrubber, the previous/next section,
// the start of PLAY FROM HERE, the scrubber's miniature map. Nothing here touches the audio or the score. docs/design/LISTEN-MODE.md.
import { barAt, barStart, beatOf, type TouchFugue } from "../touch/fugue.ts";
import { formOf, type SeamKind } from "../touch/form-points.ts";
import { stepTempi } from "./tempo-steps.ts";

export interface ListenSection {
  name: string;
  /** The tick of its first bar's start, and where it ends (the next one's start, or the piece's end). */
  from: number;
  to: number;
  bar: number;
}

const KIND_NAME: Record<SeamKind, string> = { exposition: "EXPOSITION", episode: "EPISODE", middle: "MIDDLE ENTRIES", final: "FINAL ENTRIES", coda: "CODA" };

/** The tick of the start of the bar a tick falls in. */
export const barFloor = (f: TouchFugue, tick: number): number => barStart(f, barAt(f, tick));

/**
 * The sections LISTEN jumps between: the piece's own where it has more than one (the WTC's), else the form read from its entries
 * (`formOf`), else its cadences (phrases), else none. Each begins at a bar's start; in order, none empty, the first at the piece's start.
 */
export function sectionsOf(f: TouchFugue): ListenSection[] {
  let raw: { name: string; on: number }[] = [];
  if (f.sections.length > 1) raw = f.sections.map((s) => ({ name: s.name, on: s.from }));
  else if (f.entries.length > 0) {
    const seams = formOf(f).seams;
    raw = seams.map((s) => ({ name: s.stretto && s.kind !== "exposition" ? "STRETTO" : KIND_NAME[s.kind], on: s.on }));
  } else if (f.cadences.length > 1) {
    raw = [{ name: "PHRASE 1", on: 0 }, ...f.cadences.slice(0, -1).map((c, i) => ({ name: `PHRASE ${i + 2}`, on: c.on }))];
  }
  const first = f.bars[0]?.on ?? 0;
  const out: ListenSection[] = [];
  for (const r of raw) {
    const on = out.length === 0 ? first : barFloor(f, r.on);
    if (out.length && on <= out[out.length - 1].from) continue;
    if (on >= f.length) continue;
    out.push({ name: r.name, from: on, to: f.length, bar: barAt(f, on) });
  }
  for (let i = 0; i + 1 < out.length; i++) out[i].to = out[i + 1].from;
  // Fewer than two sections is no sectioning at all (the ⏮/⏭ buttons then go to the piece's start and end).
  return out.length > 1 ? out : [];
}

export const sectionAt = (secs: readonly ListenSection[], tick: number): ListenSection | null => secs.filter((s) => s.from <= tick).at(-1) ?? null;

/** ⏭: the next section's start (null: none after this one). */
export function nextSectionTick(secs: readonly ListenSection[], tick: number): number | null {
  return secs.find((s) => s.from > tick)?.from ?? null;
}

/** ⏮ as a media player does it: within `graceS` seconds of a section's start, the one before (or the piece's start); else this one's start. */
export function prevSectionTick(f: TouchFugue, secs: readonly ListenSection[], tick: number, ticksPerSec: number, graceS = 2): number {
  const first = f.bars[0]?.on ?? 0;
  const cur = sectionAt(secs, tick);
  if (!cur) return first;
  if (tick - cur.from > graceS * ticksPerSec) return cur.from;
  const before = secs.filter((s) => s.from < cur.from).at(-1);
  return before ? before.from : first;
}

/** The scrubber: a share 0..1 of its length to the start of the bar there (snapped to bars), and a tick back to its share. */
export const scrubTick = (f: TouchFugue, x: number): number => barFloor(f, Math.round(Math.max(0, Math.min(1, x)) * Math.max(1, f.length - 1)));
export const scrubX = (f: TouchFugue, tick: number): number => Math.max(0, Math.min(1, tick / Math.max(1, f.length - 1)));

/**
 * PLAY FROM HERE: the tick the run begins at (the start of the current bar; one bar back within its first beat) and whether it is the
 * ordinary scored PLAY (it begins at the piece's start) or an unscored run from the middle.
 */
export function playFrom(f: TouchFugue, tick: number): { from: number; bar: number; scored: boolean } {
  const first = f.bars[0]?.on ?? 0;
  let bar = barAt(f, tick);
  if (bar > 1 && tick - barStart(f, bar) < beatOf(f, tick).ticks) bar -= 1;
  const from = bar <= 1 ? first : barStart(f, bar);
  return { from, bar, scored: from <= first };
}

/** The miniature map: per voice, `bins` cells across the piece, 1 where a note sounds (entries 2), for the scrubber to draw. */
export function mapOf(f: TouchFugue, bins = 200): { lines: Uint8Array[]; sections: number[] } {
  const per = Math.max(1, f.length) / bins;
  const lines = f.voices.map((notes, v) => {
    const a = new Uint8Array(bins);
    for (const [on, dur] of notes) for (let i = Math.floor(on / per); i <= Math.min(bins - 1, Math.floor((on + Math.max(dur, 1) - 1) / per)); i++) a[i] = Math.max(a[i], 1);
    for (const e of f.entries) if (e.voice === v) for (let i = Math.floor(e.on / per); i <= Math.min(bins - 1, Math.floor((e.end - 1) / per)); i++) a[i] = 2;
    return a;
  });
  return { lines, sections: sectionsOf(f).map((s) => s.from / Math.max(1, f.length)) };
}

/**
 * D1336 (the owner: the tempo button "says 'default' but player has no idea what it does before he clicks … it would be better to have a tempo
 * button wherein one can drag the tempo from the middle (default tempo from game) to left and right, going all the way from super slow (study)
 * to super fast"): LISTEN's tempo is a slider. The centre is the game's tempo for the piece (what PLAY would play), marked; left runs down to
 * RATE_MIN (STUDY, half), right up to RATE_MAX; the run's tempo is the game's times the rate; applied on release.
 */
export const RATE_MIN = 0.5;
export const RATE_MAX = 1.6;
const SNAP = 0.025;
/** The rate at a position 0..1 of the slider (the centre is 1, a little snap there; each half linear). */
export function rateAt(x: number): number {
  const u = Math.max(0, Math.min(1, x));
  if (Math.abs(u - 0.5) < SNAP) return 1;
  return Math.round((u < 0.5 ? RATE_MIN + (1 - RATE_MIN) * (u / 0.5) : 1 + (RATE_MAX - 1) * ((u - 0.5) / 0.5)) * 100) / 100;
}
/** The position 0..1 of a rate (the inverse of rateAt). */
export const xOfRate = (r: number): number => {
  const q = Math.max(RATE_MIN, Math.min(RATE_MAX, r));
  return q <= 1 ? (0.5 * (q - RATE_MIN)) / (1 - RATE_MIN) : 0.5 + (0.5 * (q - 1)) / (RATE_MAX - 1);
};
/** The run's tempo (quarter notes a minute) for a rate over the game's tempo. */
export const rateBpm = (base: number, rate: number): number => Math.max(20, Math.round(base * rate * 10) / 10);
/**
 * Sounds whose band is a PRE-RECORDED one (the coming CAPELLA recorded pilot): they cannot be dragged to any tempo, so LISTEN offers the three
 * steps SLOW · NORMAL · FAST instead of the slider (the owner, 2 Dec 2026). Add the sound's id here when the pilot lands.
 */
// D1318: CAPELLA · RECORDED (the recorded Gloria, recorded-band.ts).
export const RECORDED_SOUNDS: ReadonlySet<string> = new Set<string>(["capellaRec", "popChoir", "ddspStrings", "ddspYou"]);
/**
 * The three steps' rates over `base` (the tempo PLAY would play: the piece's step chosen), so that rateBpm(base, rate) is the step's own
 * tempo whichever step was chosen (D1318: a recording exists at exactly those three); the piece's own SLOW and FAST where it has them,
 * else 0.75 and 1.25.
 */
export function stepRates(id: string, base: number): { slow: number; normal: number; fast: number } {
  const s = stepTempi(id);
  return s ? { slow: s.slow / base, normal: s.default / base, fast: s.fast / base } : { slow: 0.75, normal: 1, fast: 1.25 };
}

/** "HEAR IT FROM BAR n": where LISTEN begins after the crowd left at bar `failedBar`: two bars before it (never before bar 1). */
export function hearFrom(f: TouchFugue, failedBar: number): number {
  const bar = Math.max(1, failedBar - 2);
  return bar <= 1 ? (f.bars[0]?.on ?? 0) : barStart(f, bar);
}
