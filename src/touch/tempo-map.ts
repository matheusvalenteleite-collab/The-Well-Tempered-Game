/**
 * D1083, THE TEMPO MAP (developer-only, OFF by default; the design is docs/research/TEMPO-AND-REPEAT-DESIGN.md, the owner's rulings
 * D1078/D1079): where a piece itself changes tempo, the changes are listed by the PRINT's bar number (and beat), each entry naming its
 * source. This file holds the data's reader and validator, the SLOW/DEFAULT/FAST rule, and the map as a stretch of the game's clock
 * (a `Warp`, like the final slowing and the fermatas), plus `rateAt(tick)`: how fast the music runs at a tick, as a share of the
 * reference tempo, which the judging uses so that a window is "N ms wherever the music is".
 *
 * Nothing here is read unless MECH.tempoMap is on (tempo-map-flag.ts); with no map the game is byte for byte what it was.
 */
import data from "../../data/tempi/tempo-maps.json" with { type: "json" };
import { beatOf, type TouchFugue } from "./fugue.ts";
import type { Warp } from "./phrasing.ts";

/** Where an entry comes from. `print`: Bach's own print (his tempo words and marks); `edition`: the edition the piece is cut from; `recording`; `editorial`: a choice of ours, flagged; `dev-test`: invented, for the tests, never in a real piece. */
export type TempoSource = "print" | "edition" | "recording" | "editorial" | "dev-test";
export const TEMPO_SOURCES: readonly TempoSource[] = ["print", "edition", "recording", "editorial", "dev-test"];

export interface TempoEntry {
  /** The print's bar number, and the beat in it (1 = the bar's first beat, in the metre's beat: beatOf). */
  bar: number;
  beat?: number;
  /** Abrupt: from here the tempo is this share of the reference section's (1 = the reference). */
  factor?: number;
  /** Gradual: from here (from `factor`, or the tempo in force) the tempo moves evenly (the shape of the final slowing) to `to` at the bar and beat named, and stays there. */
  ramp?: { toBar: number; toBeat?: number; to: number };
  /** The printed tempo word (Adagio, Allegro). Shown in play only when `source` is `print`: Bach's own word, never an editor's. */
  word?: string;
  source: TempoSource;
  /** The edition or print named, for the owner. */
  edition?: string;
}
export interface TempoMapSpec {
  /** Which section's tempo is the piece's tempo record (the reference: factor 1). */
  reference?: string;
  /**
   * D1129: the piece's own sections, played with the developer switch off too: a piece that changes metre (the St Anne fugue,
   * 4/2, 6/4, 12/8) has no tempo for its later sections without its map.
   * D1147: likewise every tempo change Bach's text requires (his Adagio, Largo, a new section's pace): on for every player.
   * Only a map without `own` (the invented test map) stays behind the developer switch.
   */
  own?: true;
  entries: TempoEntry[];
}

export const TEMPO_MAPS: Readonly<Record<string, TempoMapSpec>> = (data as unknown as { maps: Record<string, TempoMapSpec> }).maps;
export const tempoMapOf = (id: string): TempoMapSpec | undefined => TEMPO_MAPS[id];

/** The smallest and largest factor an entry may name (the print's relations are rarely beyond 4:1). */
export const FACTOR_MIN = 0.2;
export const FACTOR_MAX = 5;

/** The tick of a bar and beat (null: no such bar, or the beat is outside the bar's length). */
export function tickOfBar(f: TouchFugue, bar: number, beat = 1): number | null {
  const i = f.bars.findIndex((x) => x.n === bar);
  if (i < 0) return null;
  const at = f.bars[i].on + (beat - 1) * beatOf(f, f.bars[i].on).ticks; // D1129: the beat of the bar's own metre
  const end = i + 1 < f.bars.length ? f.bars[i + 1].on : f.length;
  return beat >= 1 && at < end ? at : null;
}

/** What is wrong with the maps, one line each (empty: all well). `pieceOf` finds a piece by id. */
export function validateTempoMaps(maps: Readonly<Record<string, TempoMapSpec>>, pieceOf: (id: string) => TouchFugue | undefined): string[] {
  const bad: string[] = [];
  for (const [id, m] of Object.entries(maps)) {
    const f = pieceOf(id);
    if (!f) {
      bad.push(`${id}: no such piece`);
      continue;
    }
    if (!Array.isArray(m.entries) || !m.entries.length) bad.push(`${id}: no entries`);
    let last = -1;
    let lastEnd = -1;
    (m.entries ?? []).forEach((e, j) => {
      const w = `${id} entry ${j + 1}`;
      if (!TEMPO_SOURCES.includes(e.source)) bad.push(`${w}: source "${e.source}" is not one of ${TEMPO_SOURCES.join(", ")}`);
      if (e.factor === undefined && !e.ramp) bad.push(`${w}: neither a factor nor a ramp`);
      for (const x of [e.factor, e.ramp?.to]) if (x !== undefined && !(x >= FACTOR_MIN && x <= FACTOR_MAX)) bad.push(`${w}: factor ${x} outside ${FACTOR_MIN}..${FACTOR_MAX}`);
      if (e.word !== undefined && !e.word.trim()) bad.push(`${w}: empty word`);
      const at = tickOfBar(f, e.bar, e.beat ?? 1);
      if (at === null) {
        bad.push(`${w}: no bar ${e.bar} beat ${e.beat ?? 1} in the piece`);
        return;
      }
      if (at <= last) bad.push(`${w}: not after the entry before it`);
      if (at < lastEnd) bad.push(`${w}: begins inside the ramp before it`);
      last = at;
      lastEnd = at;
      if (e.ramp) {
        const to = tickOfBar(f, e.ramp.toBar, e.ramp.toBeat ?? 1);
        if (to === null) bad.push(`${w}: ramp ends at no bar ${e.ramp.toBar}`);
        else if (to <= at) bad.push(`${w}: the ramp ends before it begins`);
        else lastEnd = to;
      }
    });
  }
  return bad;
}

// ---- SLOW / DEFAULT / FAST over a map ------------------------------------------------------------------------------------------

/**
 * D1083 (the owner, D1079 (3): "SLOW on a slow section such as an Adagio: only a little slower, not much"): the FLOOR.
 * SLOW multiplies the whole map by its share (0.75), so every section keeps its place against the others, but a section
 * is never taken below 40 quarter notes a minute by it, and where that floor lies above 90 per cent of the section's own
 * tempo, SLOW is still a tenth slower than DEFAULT there. So an Adagio at 45 is held to 40 (11 per cent slower, not 25),
 * one at 36 plays at 32 (a tenth slower), and anything from about 53 upward is simply 0.75. The order of slow and fast
 * sections never changes (the function is rising). FAST (share 1 or more) multiplies as it is.
 */
export const SLOW_FLOOR_BPM = 40;
export const SLOW_FLOOR_MAX_SHARE = 0.9;
export function sectionBpm(defaultBpm: number, share: number): number {
  if (share >= 1) return defaultBpm * share;
  return Math.min(SLOW_FLOOR_MAX_SHARE * defaultBpm, Math.max(share * defaultBpm, SLOW_FLOOR_BPM));
}

// ---- the map as a clock ----------------------------------------------------------------------------------------------------------

export interface TempoMapStep {
  /** From this tick (the entry's) ... */
  from: number;
  /** ...to this tick (a ramp's end; for an abrupt change the same as `from`) ... */
  to: number;
  /** ...the tempo share at `from` and at `to`. */
  r0: number;
  r1: number;
  word?: string;
  source: TempoSource;
}
export interface TempoMap {
  /** How fast the music runs at a tick, against the played reference tempo (1: as the reference; 0.5: half). */
  rateAt: (tick: number) => number;
  /** The map laid over another warp (final slowing, fermatas): steady time per score tick is the base's divided by the rate. */
  over: (base: Warp, length: number) => Warp;
  /** The tempo share in the tick's section as the print writes it (before SLOW/FAST and the floor), for the words and the card. */
  factorAt: (tick: number) => number;
  /** The printed word in force at a tick: only Bach's own (source "print"), else null. */
  wordAt: (tick: number) => string | null;
  /** The same, with the tick where it was entered (for showing it a few seconds from there). */
  wordSince: (tick: number) => { word: string; from: number } | null;
  /** The entries as ticks (for the tests and the box). */
  steps: readonly TempoMapStep[];
  /** True where the rate is not 1 anywhere. */
  readonly moves: boolean;
  /** The fastest rate anywhere (the widest a window gets in ticks), to start a scan where no window can reach back further. */
  readonly maxRate: number;
}

/**
 * The map of a piece. `refBpm` is the tempo the game plays the reference section at (the player's SLOW, DEFAULT or FAST);
 * `defaultBpm` the DEFAULT step's (the reference tempo), to know the share and apply the floor; omitted: the share is 1.
 */
export function buildTempoMap(f: TouchFugue, spec: TempoMapSpec, o: { refBpm?: number; defaultBpm?: number } = {}): TempoMap {
  const steps: TempoMapStep[] = [];
  let cur = 1;
  for (const e of spec.entries) {
    const at = tickOfBar(f, e.bar, e.beat ?? 1);
    if (at === null) throw new Error(`tempo map: no bar ${e.bar} beat ${e.beat ?? 1} in ${f.id}`);
    const start = e.factor ?? cur;
    const to = e.ramp ? tickOfBar(f, e.ramp.toBar, e.ramp.toBeat ?? 1) : at;
    if (to === null) throw new Error(`tempo map: no bar ${e.ramp?.toBar} in ${f.id}`);
    const end = e.ramp ? e.ramp.to : start;
    steps.push({ from: at, to, r0: start, r1: end, word: e.word, source: e.source });
    cur = end;
  }
  const refBpm = o.refBpm ?? 0;
  const defBpm = o.defaultBpm ?? 0;
  const share = refBpm > 0 && defBpm > 0 ? refBpm / defBpm : 1;
  // The factor as played: the section's own default tempo (default tempo x factor) through the rule, against the reference played.
  const played = (phi: number): number => (share === 1 || refBpm <= 0 ? phi : sectionBpm(defBpm * phi, share) / refBpm);
  /** The pieces of the line, from tick 0 to the last entry, as played. */
  const segs: { a: number; b: number; r0: number; r1: number }[] = [];
  let pos = 0;
  let rate = played(1);
  for (const s of steps) {
    if (s.from > pos) segs.push({ a: pos, b: s.from, r0: rate, r1: rate });
    pos = s.from;
    rate = played(s.r0);
    if (s.to > s.from) {
      segs.push({ a: s.from, b: s.to, r0: rate, r1: played(s.r1) });
      pos = s.to;
      rate = played(s.r1);
    }
  }
  const lastRate = rate;
  const rateAt = (tick: number): number => {
    if (tick >= pos) return lastRate;
    for (let i = segs.length - 1; i >= 0; i--) {
      const s = segs[i];
      if (tick >= s.a) return s.r0 + ((s.r1 - s.r0) * (tick - s.a)) / Math.max(1e-9, s.b - s.a);
    }
    return segs.length ? segs[0].r0 : lastRate;
  };
  const factorAt = (tick: number): number => {
    let c = 1;
    for (const s of steps) {
      if (tick < s.from) break;
      c = s.to > s.from ? (tick >= s.to ? s.r1 : s.r0 + ((s.r1 - s.r0) * (tick - s.from)) / (s.to - s.from)) : s.r0;
    }
    return c;
  };
  const wordSince = (tick: number): { word: string; from: number } | null => {
    let w: { word: string; from: number } | null = null;
    for (const s of steps) if (s.from <= tick && s.source === "print" && s.word) w = { word: s.word, from: s.from };
    return w;
  };
  const wordAt = (tick: number): string | null => wordSince(tick)?.word ?? null;
  const moves = segs.some((s) => Math.abs(s.r0 - 1) > 1e-9 || Math.abs(s.r1 - 1) > 1e-9) || Math.abs(lastRate - 1) > 1e-9;
  const grid = Math.max(1, f.tpq / 8);
  const over = (base: Warp, length: number): Warp => {
    // Nodes: every segment's edges, and a fine grid inside the ramps; between nodes the rate is the exact mean of 1/rate.
    const nodes = new Set<number>([0, length]);
    for (const s of segs) {
      if (s.a < length) nodes.add(s.a);
      if (s.b < length) nodes.add(s.b);
      if (s.r1 !== s.r0) for (let t = s.a + grid; t < Math.min(s.b, length); t += grid) nodes.add(t);
    }
    const ts = [...nodes].sort((x, y) => x - y);
    const n = ts.length - 1;
    const k = new Float64Array(n); // mean of 1/rate on [ts[i], ts[i+1]]
    const at = new Float64Array(n + 1);
    at[0] = base.warp(0);
    for (let i = 0; i < n; i++) {
      const a = ts[i];
      const b = ts[i + 1];
      const r0 = rateAt(a + 1e-7);
      const r1 = rateAt(b - 1e-7);
      k[i] = Math.abs(r1 - r0) < 1e-9 ? 1 / r0 : Math.log(r1 / r0) / (r1 - r0);
      at[i + 1] = at[i] + (base.warp(b) - base.warp(a)) * k[i];
    }
    const first = rateAt(0);
    const last = rateAt(length + 1);
    return {
      warp: (t) => {
        if (t <= 0) return at[0] + (base.warp(t) - at[0]) / first;
        if (t >= length) return at[n] + (base.warp(t) - base.warp(length)) / last;
        let lo = 0;
        let hi = n - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (ts[mid] <= t) lo = mid;
          else hi = mid - 1;
        }
        return at[lo] + (base.warp(t) - base.warp(ts[lo])) * k[lo];
      },
      unwarp: (w) => {
        if (w <= at[0]) return base.unwarp(at[0] + (w - at[0]) * first);
        if (w >= at[n]) return base.unwarp(base.warp(length) + (w - at[n]) * last);
        let lo = 0;
        let hi = n - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (at[mid] <= w) lo = mid;
          else hi = mid - 1;
        }
        return base.unwarp(base.warp(ts[lo]) + (w - at[lo]) / k[lo]);
      },
    };
  };
  const maxRate = Math.max(lastRate, ...segs.map((g) => Math.max(g.r0, g.r1)));
  return { rateAt, over, factorAt, wordAt, wordSince, steps, moves, maxRate };
}
