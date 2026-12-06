/**
 * Dnew-abbey-road-psych-1: ABBEY ROAD's drums made late-60s psychedelic (the owner, 6 Dec: "1968-69 Beatles and psych
 * bands, a Tomorrow Never Knows style beat or else; more Ringo imagination"; PSYCH's kit, which he singles out, the
 * model). Three new drummers beside today's (rock-drums.ts `abbey`, kept as "today"), chosen by ABBEY_DRUMS.variant:
 *
 * - "tnk", TOMORROW NEVER KNOWS (1966): Ringo's loop-like beat, the snare's backbeat answered by the kick on the "and"
 *   of 2 and a floor-tom stroke on the "and" of 3, a tom pick-up into the next bar, the hat in eighths opened on the
 *   last; the same loop the whole piece through, never a fill but into the final chord (in the manner of the record, not
 *   a transcription).
 * - "together", COME TOGETHER / ABBEY ROAD (1969, the album's own): the kick on 1 and 3, a soft, deadened ("tea towel")
 *   snare on 2 and 4, the hat in eighths; every second bar the last beat a sixteenth-triplet run down the toms (the
 *   song's hook); in compound time the 12/8 of "I Want You (She's So Heavy)". A fill and a crash only into an entry
 *   after an episode; the episodes on the cross-stick.
 * - "daylife", A DAY IN THE LIFE (1967): sparse, the toms answering every second bar, melodic and tumbling; into every
 *   entry the toms' answer.
 *
 * What makes PSYCH's drums work (D525, D931, D2017's measure), kept by all three: one steady groove the whole piece
 * through, ONE level (never Busoni's, never the score's), well under the band; under a slow beat (PSYCH_DOUBLE_FROM_S)
 * the drummer's bar over two of the fugue's beats; no crash on every entry; a drier, smaller kit (PSYCH_KIT: PSYCH's send
 * and phone lift, the toms and the snare damped, as EMI's 1967-69 close-miked, deadened kit).
 * Never the score, the streak or the verdicts (D482); the form only: rock-drums.ts formOf.
 */
import type { KitHit, KitPiece, RockForm, RockMoment } from "./rock-drums.ts";
import { fillSlice, seedOf } from "./drum-fills.ts";

export type AbbeyDrums = "today" | "tnk" | "together" | "daylife";
export const ABBEY_DRUMS_VARIANTS: readonly AbbeyDrums[] = ["today", "tnk", "together", "daylife"];
/** Which drummer ABBEY ROAD's kit plays (the listening page's switch; the shipping default the pick). */
export const ABBEY_DRUMS: { variant: AbbeyDrums } = { variant: "today" };

/** A beat this long (s) or longer is two of the drummer's crotchets (the drummer between about 70 and 140 to the minute). */
export const PSYCH_DOUBLE_FROM_S = 0.85;
/** The episodes this much quieter (a factor): the groove kept, the form only felt (PSYCH's DRIFT). */
export const PSYCH_DRIFT = 0.84;
/**
 * The new drummers' kit (chip.ts kitHit by band-kits.ts ROCK_DRUMS.styles.abbey): PSYCH's level, phone lift and send
 * (D525, D931), and the damped pieces (`damp`: seconds before the stroke is let die, a 1960s tea towel on the drum).
 */
export const PSYCH_KIT = { level: 0.84, phone: 1.25, send: 0.08, damp: { tomHigh: 0.32, tomLow: 0.4, snare: 0.28 } as Partial<Record<KitPiece, number>> };

type Hit = (piece: KitPiece, at: number, vel: number) => void;
interface Cell {
  /** The drummer's beat in his bar (0-3 in four, 0-2 in three). */
  q: number;
  /** His bar of three or four (true: a bar of three). */
  triple: boolean;
  /** The second bar of his two-bar phrase. */
  odd: boolean;
  /** The drummer's beat within the fugue's: from `off` (beats), `len` long. */
  off: number;
  len: number;
  compound: boolean;
  episode: boolean;
  /** An entry lands on the next drummer's beat. */
  before: boolean;
}

/** One beat of a psychedelic ABBEY ROAD drummer (as rock-drums.ts rockBeat; `dynDb` never read: one level throughout). */
export function psychBeat(v: Exclude<AbbeyDrums, "today">, b: number, per: number, compound: boolean, tick: number, beat: number, beatS: number, form: RockForm): KitHit[] {
  const out: KitHit[] = [];
  const hit: Hit = (piece, at, vel) => void out.push({ piece, at, vel: Math.min(1, vel) });
  const half = beat / 2;
  const bar = Math.max(1, per) * beat;
  if (tick > form.finalAt + half) return out;
  if (Math.abs(tick - form.finalAt) < half) {
    // The final chord: the crash, the kick and the floor tom; then the cymbal rings out.
    hit("crash", 0, 0.7);
    hit("kick", 0, 0.85);
    hit("tomLow", 0, 0.65);
    return out;
  }
  const afterEpisode = (m: RockMoment) => form.episodes.some(([, to]) => Math.abs(to - m.at) < bar);
  const brk = form.moments.find((m) => m.kind === "break" && tick >= m.from - half && tick < m.at - half);
  const fin = form.moments.find((m) => m.kind === "final" && tick >= m.from - half && tick < m.at - half);
  const into = form.moments.find((m) => m.kind === "fill" && tick >= m.from - half && tick < m.at - half);
  const land = form.moments.find((m) => m.kind !== "final" && Math.abs(tick - m.at) < half);
  const episode = form.episodes.some(([a, z]) => tick >= a && tick < z);
  const sub = compound ? [0, 1 / 3, 2 / 3] : [0, 0.5];
  const roll = (m: RockMoment, lo: number, hi: number) => {
    const beats = Math.max(1, Math.round((m.at - m.from) / beat));
    const role = m.kind === "final" ? ("fill" as const) : ("roll" as const);
    const spec = { feel: "rock" as const, variant: m.variant ?? 0, beats, beatS, compound, lo, hi, seed: seedOf(m.at, 23) };
    for (const h of fillSlice(spec, m.from, beat, tick, m.at)) {
      out.push({ piece: h.piece as KitPiece, at: h.t, vel: Math.min(1, h.vel), role, dur: Math.max(0, m.at - (tick + h.t * beat)), ...(h.grace ? { grace: true } : {}) });
    }
  };
  // The flourish into the final chord: Ringo's tumble (drum-fills.ts), the only roll TOMORROW NEVER KNOWS plays.
  if (fin) {
    roll(fin, 0.4, 0.82);
    return out;
  }
  if (brk) {
    // The break: the hat alone, softer (PSYCH's), COME TOGETHER's two toms picking up the final entry.
    const n = Math.max(1, Math.round((brk.at - brk.from) / beat));
    const k = Math.round((tick - brk.from) / beat);
    for (const [j, at] of sub.entries()) hit("hat", at, j === 0 ? 0.36 : 0.26);
    if (v === "together" && k === n - 1) (hit("tomHigh", compound ? 1 / 3 : 0.5, 0.5), hit("tomLow", compound ? 2 / 3 : 0.75, 0.62));
    return out;
  }
  // COME TOGETHER: a fill only into an entry after an episode (Ringo's, sparing).
  if (v === "together" && into && afterEpisode(into)) {
    roll(into, 0.4, 0.8);
    return out;
  }
  // A crash only on an entry after an episode (PSYCH's restraint; TOMORROW NEVER KNOWS's softer, the loop unbroken).
  if (land && land.kind === "fill" && afterEpisode(land)) hit("crash", 0, v === "tnk" ? 0.38 : 0.5);
  if (tick < form.intro) {
    // The first entry alone: the band not yet in.
    if (v === "daylife") {
      for (const [j, at] of sub.entries()) hit("hat", at, j === 0 ? 0.3 : 0.2);
      return out;
    }
    if (v === "together") {
      for (const [j, at] of sub.entries()) hit("hat", at, j === 0 ? 0.4 : 0.26);
      return out;
    }
  }
  // The drummer's beats in this beat of the fugue: two under a slow beat, else one.
  const k = !compound && beatS >= PSYCH_DOUBLE_FROM_S ? 2 : 1;
  const perD = Math.max(1, per) * k;
  const barIdx = Math.max(0, Math.round((tick - b * beat) / bar));
  const triple = perD % 3 === 0 && perD % 4 !== 0;
  const size = triple ? 3 : 4;
  const nextLand = form.moments.find((m) => (m.kind === "fill" || m.kind === "accent" || m.kind === "break") && m.at > tick && m.at - tick <= beat + 1e-6);
  for (let j = 0; j < k; j++) {
    const g = barIdx * perD + b * k + j;
    const q = g % size;
    const odd = Math.floor(g / size) % 2 === 1;
    const off = j / k;
    const len = 1 / k;
    const before = !!nextLand && Math.abs(tick + (off + len) * beat - nextLand.at) < (len * beat) / 2;
    const cell: Cell = { q, triple, odd, off, len, compound, episode, before };
    const at0 = out.length;
    if (v === "tnk") tnk(cell, hit);
    else if (v === "together") together(cell, hit, !!into && Math.abs(tick + (off + len) * beat - into.at) < (len * beat) / 2);
    else daylife(cell, hit, !!into && Math.abs(tick + (off + len) * beat - into.at) < (len * beat) / 2);
    // The drummer's beat placed in the fugue's: `at` in his beats to the fugue's; the first entry alone a little softer.
    for (let i = at0; i < out.length; i++) {
      out[i].at = off + out[i].at * len;
      if (tick < form.intro) out[i].vel *= 0.8;
      if (episode) out[i].vel *= PSYCH_DRIFT;
    }
  }
  // Nothing under the crash's own stroke twice: a landing keeps the crash and the kick.
  if (land && land.kind === "fill") {
    const seen = new Set<string>();
    return out.filter((h) => {
      const key = `${h.piece}:${h.at.toFixed(3)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  return out;
}

/** The hat over one drummer's beat (eighths, or thirds in compound time), thinned in an episode, opened before an entry. */
function hats(c: Cell, hit: Hit, down: number, up: number, openLast = false) {
  const sub = c.compound ? [0, 1 / 3, 2 / 3] : [0, 0.5];
  sub.forEach((at, j) => {
    if (c.episode && j > 0 && !(c.before && j === sub.length - 1)) return;
    const last = j === sub.length - 1;
    const open = last && (c.before || openLast);
    hit(open ? "openhat" : "hat", at, j === 0 ? down : open ? up * 0.95 : up);
  });
}

/** TOMORROW NEVER KNOWS: the loop. */
function tnk(c: Cell, hit: Hit) {
  const late = c.compound ? 2 / 3 : 0.5;
  if (c.triple) {
    if (c.q === 0) hit("kick", 0, 0.85);
    else hit("snare", 0, c.q === 1 ? 0.8 : 0.66);
    if (c.q === 1 && !c.episode) hit("kick", late, 0.58);
    if (c.q === 2 && !c.episode) hit(c.odd ? "tomHigh" : "tomLow", c.compound ? 2 / 3 : 0.75, 0.48);
    hats(c, hit, 0.46, 0.32);
    return;
  }
  switch (c.q) {
    case 0:
      hit("kick", 0, 0.85);
      break;
    case 1:
      hit("snare", 0, 0.8);
      if (!c.episode) hit("kick", late, 0.6);
      break;
    case 2:
      hit("kick", 0, 0.72);
      if (!c.episode) hit("tomLow", late, 0.52);
      break;
    case 3:
      hit("snare", 0, 0.84);
      if (!c.episode) hit("tomHigh", c.compound ? 2 / 3 : 0.75, 0.44);
      break;
  }
  hats(c, hit, c.q === 0 ? 0.5 : 0.42, 0.32, c.q === 3 && !c.episode && !c.compound);
}

/** COME TOGETHER / ABBEY ROAD: the kick on 1 and 3, the deadened snare, the sixteenth-triplet run down the toms. */
function together(c: Cell, hit: Hit, intoEntry: boolean) {
  const snare: KitPiece = c.episode ? "rim" : "snare";
  const run = c.odd && !c.episode && !intoEntry;
  const last = c.triple ? 2 : 3;
  if (c.q === 0) hit("kick", 0, 0.85);
  else if (!c.triple && c.q === 2) hit("kick", 0, 0.74);
  if (c.triple ? c.q >= 1 : c.q % 2 === 1) hit(snare, 0, c.triple && c.q === 2 ? 0.6 : 0.7);
  // The push into the third beat (four) / the 12/8's kick on the last third of one.
  if (!c.episode && !c.triple && c.q === 1) hit("kick", c.compound ? 2 / 3 : 0.75, 0.42);
  if (c.q === last && run) {
    // The run: the hat, then down the toms in sixteenth triplets (thirds in compound time).
    const steps: [KitPiece, number, number][] = c.compound
      ? [["tomHigh", 1 / 3, 0.52], ["tomLow", 2 / 3, 0.64]]
      : [["hat", 1 / 6, 0.3], ["tomHigh", 1 / 3, 0.5], ["tomHigh", 1 / 2, 0.56], ["tomLow", 2 / 3, 0.62], ["tomLow", 5 / 6, 0.68]];
    hit("hat", 0, 0.4);
    for (const [p, at, vel] of steps) hit(p, at, vel);
    return;
  }
  hats(c, hit, c.q === 0 ? 0.5 : 0.42, 0.3);
}

/** A DAY IN THE LIFE: sparse, the toms answering. */
function daylife(c: Cell, hit: Hit, intoEntry: boolean) {
  const last = c.triple ? 2 : 3;
  const answer = c.q === last && (c.odd || intoEntry);
  if (c.q === 0) hit("kick", 0, 0.8);
  else if (!c.triple && c.q === 2) hit("kick", 0, 0.68);
  if (!answer && !c.episode && (c.triple ? c.q === 1 : c.q % 2 === 1)) hit("snare", 0, 0.6);
  if (answer) {
    // The toms' answer, tumbling down (a little softer in an episode: the dialogue kept).
    const steps: [KitPiece, number, number][] = c.compound
      ? [["tomHigh", 0, 0.62], ["tomHigh", 1 / 3, 0.52], ["tomLow", 2 / 3, 0.66]]
      : [["tomHigh", 0, 0.64], ["tomHigh", 0.25, 0.5], ["tomLow", 0.5, 0.68], ["tomLow", 0.75, 0.56]];
    for (const [p, at, vel] of steps) hit(p, at, vel);
    return;
  }
  hats(c, hit, 0.42, 0.28);
}
