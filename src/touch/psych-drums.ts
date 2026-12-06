/**
 * Dnew-abbey-road-psych-1: ABBEY ROAD's drums, five Ringo drummers beside today's (rock-drums.ts `abbey`, kept as
 * "today"), chosen by ABBEY_DRUMS.variant. The owner rejected a first three (6 Dec: "too barebones, badly mixed, and way
 * too simple sounding. i want to see the ringo potential in this"); these are each worked out from one Ringo track, in
 * its manner, never a transcription (no figure copied long enough to count as a recreation):
 *
 * - "rain", RAIN (1966): heavy and loose, the half-open "sloshy" hat on the beat, the snare's ghosted drags, the kick
 *   pushing the "and"; fills that start off the beat, flammed, round the snare and down the toms in sixteenths and
 *   sextuplets.
 * - "tnk", TOMORROW NEVER KNOWS (1966): the loop. A tight sixteenth hat accenting the off-beats, the kick syncopated, the
 *   floor and the low rack tom inside the loop itself, everything squashed by the bus (the record's limiter); at a phrase
 *   end only a stutter, at a cadence a short tom-and-snare stammer.
 * - "ticket", TICKET TO RIDE (1965): the broken beat: the floor tom and a ghosted snare stammering on 1 and 3 under the
 *   ride's quavers, the backbeat solid; turnarounds and fills round the three toms.
 * - "together", COME TOGETHER (1969): laid back and deadened (the tea towel), the hat's "swish" open on the "and"; every
 *   second bar the last beat a sextuplet run from the snare down the three toms.
 * - "steady", the owner's pick (6 Dec: COME TOGETHER "with a steadier beat and tom rolls much less often"): COME
 *   TOGETHER's feel and fills, but its answer bar a groove (no run down the toms), the turnaround only every second
 *   phrase, and a fill only where none came in the last six of the drummer's bars (a crash still marks every cadence):
 *   about a third of the tom work. ABBEY ROAD's default.
 * - "daylife", A DAY IN THE LIFE (1967): the toms as a second melody: a soft off-beat hat, the floor tom on 2, the rack
 *   toms answering; every second bar a flammed tom phrase falling down the kit; fills that tumble.
 *
 * Shared, from how Ringo phrases (and what the first three lacked): a four-bar phrase (bars 1 and 3 the groove, 2 its
 * answer, 4 the answer ending on a turnaround); a fill into every cadence (TouchFugue.cadences, by rock-drums.ts formOf)
 * and into every entry after an episode, its landing a crash with the kick; ghost notes, a slightly late snare, every
 * stroke's level and place a little varied (seeded: the same each time); the toms three (two rack toms and a floor tom,
 * the 1968 Ludwig), pitched from the kit's two (KitHit.pitch). ONE level for the whole piece (never Busoni's, never the
 * score's): the episodes a little softer (PSYCH_DRIFT), the snare on the cross-stick for COME TOGETHER and TICKET TO
 * RIDE, the ghosts left out. The kit (PSYCH_KITS): deadened kick, damped snare and toms, and the whole kit through one bus
 * (chip.ts kitHit: a compressor, a low shelf leaving the bass its band, and a dip where the voices speak), as EMI's
 * 1966-69 close-miked kit.
 * Never the score, the streak or the verdicts (D482); the form only: rock-drums.ts formOf.
 */
import type { KitHit, KitPiece, RockForm } from "./rock-drums.ts";
import { rand, seedOf } from "./drum-fills.ts";

export type AbbeyDrums = "today" | "rain" | "tnk" | "ticket" | "together" | "daylife" | "steady";
export type PsychDrummer = Exclude<AbbeyDrums, "today">;
export const ABBEY_DRUMS_VARIANTS: readonly AbbeyDrums[] = ["today", "rain", "tnk", "ticket", "together", "daylife", "steady"];
/** Which drummer ABBEY ROAD's kit plays: the owner's pick, COME TOGETHER steadied ("steady"; no switch in the game, the
 * others kept for the listening pages only). */
export const ABBEY_DRUMS: { variant: AbbeyDrums } = { variant: "steady" };

/** A beat this long (s) or longer is two of the drummer's crotchets (the drummer between about 70 and 140 to the minute). */
export const PSYCH_DOUBLE_FROM_S = 0.85;
/** The episodes this much quieter (a factor): the groove kept, the form only felt (PSYCH's DRIFT). */
export const PSYCH_DRIFT = 0.84;
/** A drummer's beat this short (s) or shorter fills over two of his beats into a landing (four into the final chord); else one (two). */
export const PSYCH_FILL_TWO_BELOW_S = 0.8;

/** The kit's bus (chip.ts kitHit): a compressor, a low shelf (the deadened kick: the bass's band left to the bass), a high
 * shelf (the top), a peak cut where the voices speak, makeup. */
export interface KitBus {
  lowHz: number;
  lowDb: number;
  threshold: number;
  ratio: number;
  attack: number;
  release: number;
  shelfHz: number;
  shelfDb: number;
  dipHz: number;
  dipQ: number;
  dipDb: number;
  makeupDb: number;
}
export interface PsychKit {
  level: number;
  phone: number;
  send: number;
  /** Seconds before a stroke is let die (a tea towel on the drum, a felt on the kick). */
  damp: Partial<Record<KitPiece, number>>;
  bus: KitBus;
  /** A closed hat chokes a ringing open one. */
  choke: true;
}
const BUS: KitBus = { lowHz: 180, lowDb: -9, threshold: -26, ratio: 4, attack: 0.008, release: 0.12, shelfHz: 7000, shelfDb: 0, dipHz: 2500, dipQ: 0.8, dipDb: -3, makeupDb: 5 };
/** Each drummer's kit: the level set by the listening page's measure (the drums 13 to 17 dB under the music, 15 to 21 in the voices' band; the bass's band at least 3.5 dB under the music's). */
export const PSYCH_KITS: Record<PsychDrummer, PsychKit> = {
  rain: { level: 0.84, phone: 1.25, send: 0.12, damp: { kick: 0.16, snare: 0.24, tomHigh: 0.42, tomLow: 0.5 }, bus: { ...BUS, makeupDb: 2.5 }, choke: true },
  tnk: { level: 0.84, phone: 1.25, send: 0.1, damp: { kick: 0.12, snare: 0.16, tomHigh: 0.3, tomLow: 0.4 }, bus: { ...BUS, threshold: -32, ratio: 8, attack: 0.004, release: 0.09, lowDb: -11, makeupDb: 0.5 }, choke: true },
  ticket: { level: 0.84, phone: 1.25, send: 0.1, damp: { kick: 0.18, snare: 0.3, tomHigh: 0.42, tomLow: 0.55, ride: 0.22 }, bus: { ...BUS, makeupDb: -0.5 }, choke: true },
  steady: { level: 0.84, phone: 1.25, send: 0.05, damp: { kick: 0.12, snare: 0.15, tomHigh: 0.3, tomLow: 0.42 }, bus: { ...BUS, lowDb: -11, makeupDb: 3, shelfDb: -2 }, choke: true },
  together: { level: 0.84, phone: 1.25, send: 0.05, damp: { kick: 0.12, snare: 0.15, tomHigh: 0.3, tomLow: 0.42 }, bus: { ...BUS, lowDb: -11, makeupDb: 3, shelfDb: -2 }, choke: true },
  daylife: { level: 0.84, phone: 1.25, send: 0.1, damp: { kick: 0.14, snare: 0.2, tomHigh: 0.45, tomLow: 0.62 }, bus: { ...BUS, lowHz: 220, lowDb: -14, makeupDb: 4.4 }, choke: true },
};
/** The kit the drummer chosen plays on (band-kits.ts ROCK_DRUMS.styles.abbey). */
export const psychKit = (v: PsychDrummer): PsychKit => PSYCH_KITS[v];

/** The three toms from the kit's two (semitones): the high rack tom, the low rack tom, the floor tom. */
export const TOMS = { T1: ["tomHigh", 2] as const, T2: ["tomHigh", -2.5] as const, FL: ["tomLow", -2] as const };
/** A half-open ("sloshy") hat: the open hat let go after this long (s). */
export const SLOSH_S = 0.2;
const VEL: Record<string, number> = { X: 0.9, x: 0.66, g: 0.22, o: 0.55, s: 0.6, f: 0.7 };

/** A bar: one grid a row (its length any multiple of 4: the steps of each of four beats; 12 for a compound bar of four). */
type Row = "K" | "S" | "R" | "H" | "Y" | "T1" | "T2" | "FL";
type Bar = Partial<Record<Row, string>>;
interface Drummer {
  /** The groove (bars 1 and 3 of the phrase) and its answer (bars 2 and 4), simple and compound. */
  a: Bar;
  b: Bar;
  ca: Bar;
  cb: Bar;
  /** The phrase's last beat: one beat of strokes (tokens: `S`, `T1`, `FLX`, `K+FLx`, `.` a rest; a beat its tokens evenly). */
  turn: string[];
  /** Fills of two beats into a landing (only the last beat under a slow beat). */
  fills: string[][];
  /** The flourish into the final chord, four beats (the last two under a slow beat). */
  final: string[];
  /** The episodes' backbeat on the cross-stick. */
  rim: boolean;
  /** The turnaround every this many phrases (default 1). */
  turnEvery?: number;
  /** A fill only if none in the last this many of the drummer's bars (default 0: every landing). */
  fillGapBars?: number;
}

const DRUMMERS: Record<PsychDrummer, Drummer> = {
  rain: {
    a: { H: "s-x-s-x-s-xgs-x-", S: "--g-X--g--g-X---", K: "X-----x-X--x----" },
    b: { H: "s-x-s-x-s-x-o-x-", S: "--g-X-g---g-Xg-g", K: "X-----x-X-----x-" },
    ca: { H: "s-xs-xs-xs-x", S: "--gX-g--gX--", K: "X----xX--x--" },
    cb: { H: "s-xs-xs-xo-x", S: "--gX----gXgg", K: "X----xX-----" },
    turn: ["Sf Sg T1x T2x", "Sx Sx T2x FLX", "Sg Sx Sx T1x T2x FLx"],
    fills: [
      ["Sf . Sx Sg", "T1x T2x FLx FLx"],
      ["Sx Sx Sx T1x T1x T2x", "T2x FLx FLx Sx Sx FLX"],
      ["Sf Sg Sx Sf", "T1x . T2x FLx"],
    ],
    final: ["Sx Sg Sx Sg", "Sf Sx T1x T1x", "T1x T2x T2x FLx", "Sx T1x T2x FLx FLx FLX"],
    rim: false,
  },
  tnk: {
    a: { H: "xgXgxgXgxgXgxgXg", K: "X--x----X-x-----", S: "----X--g----X---", FL: "-----------x----", T2: "--------------x-" },
    b: { H: "xgXgxgXgxgXgxgo-", K: "X--x----X-x---x-", S: "----X--g----X-g-", FL: "------x----x----", T1: "-------------x--" },
    ca: { H: "XgxXgxXgxXgx", K: "X--X-x------", S: "---X-----X--", FL: "-----x-----x" },
    cb: { H: "XgxXgxXgxXo-", K: "X--X-x----x-", S: "---X-----X--", FL: "-----x------", T2: "----------x-" },
    turn: ["Sx FLx Sx FLx", "T2x T2x FLx FLx", "Sx Sg FLx FLX"],
    fills: [
      ["K+FLx . FLx FLx", "Sx FLx Sx FLX"],
      ["Hx Hx Sx Sx", "T1x T2x FLx K+FLX"],
    ],
    final: ["Sx Sx FLx FLx", "Sx Sx FLx FLx", "T1x T1x T2x T2x", "FLx FLx FLx FLX"],
    rim: false,
  },
  ticket: {
    a: { Y: "x-o-x-o-x-o-x-o-", FL: "X--x----x-------", S: "-g--X----g--X--g", K: "X-------X-x-----" },
    b: { Y: "x-o-x-o-x-o-x-o-", FL: "X--x----x--x----", S: "-g--X-g--g--X--g", K: "X-------X-x---x-", T1: "-------------x--" },
    ca: { Y: "x-ox-ox-ox-o", FL: "X-x---x-----", S: "-g-X--g--X--", K: "X-----X-x---" },
    cb: { Y: "x-ox-ox-ox-o", FL: "X-x---x-----", S: "-g-X--g--X--", K: "X-----X-x---", T1: "----------x-" },
    turn: ["Sx T1x FLx FLx", "Sf . FLx FLx", "T1x Sx T2x FLx"],
    fills: [
      ["Sx Sx T1x T1x", "T2x T2x FLx FLx"],
      ["Sf Sg Sx .", "FLx Sx FLx FLX"],
      ["Sx Sx Sx Sx Sx Sx", "T1x T2x FLx ."],
    ],
    final: ["Sx Sg Sx Sx", "T1x T1x T2x T2x", "FLx FLx Sx Sx", "Sf T1x T2x FLX"],
    rim: true,
  },
  together: {
    a: { H: "x-s-x-x-x-s-x-x-", K: "X-------X-----x-", S: "----X----g--X--g" },
    b: { H: "x-s-x-x-x-s-----", K: "X-------X-x-----", S: "------X-----------X-----", T1: "-------------------xx---", T2: "---------------------xx-", FL: "-----------------------X" },
    ca: { H: "x-xx-xx-xx-x", K: "X----xX-----", S: "---X--g--X--" },
    cb: { H: "x-xx-xx-----", K: "X----xX-----", S: "------X-----------X-----", T1: "-------------------xx---", T2: "---------------------xx-", FL: "-----------------------X" },
    turn: ["Sx T1x T1x T2x T2x FLx", "T1x T1x T2x FLx FLx FLx"],
    fills: [
      ["Sx . T1x T1x", "T2x T2x FLx FLx"],
      ["Hx Sx Sx T1x T1x T2x", "T2x FLx FLx K+FLx FLx FLX"],
      ["Sf . . Sg", "T1x T2x FLx ."],
    ],
    final: ["Sx Sg Sx Sg", "T1x T1x T1x T2x T2x T2x", "FLx FLx FLx FLx FLx FLx", "Sx T1x T2x FLx K+FLx FLX"],
    rim: true,
  },
  steady: {
    a: { H: "x-s-x-x-x-s-x-x-", K: "X-------X-----x-", S: "----X----g--X--g" },
    b: { H: "x-s-x-x-x-s-x-o-", K: "X-------X-x-----", S: "----X-------X--g" },
    ca: { H: "x-xx-xx-xx-x", K: "X----xX-----", S: "---X--g--X--" },
    cb: { H: "x-xx-xx-xx-o", K: "X----xX-x---", S: "---X-----X-g" },
    turn: ["Sx T1x T1x T2x T2x FLx", "T1x T1x T2x FLx FLx FLx"],
    fills: [
      ["Sx . T1x T1x", "T2x T2x FLx FLx"],
      ["Hx Sx Sx T1x T1x T2x", "T2x FLx FLx K+FLx FLx FLX"],
      ["Sf . . Sg", "T1x T2x FLx ."],
    ],
    final: ["Sx Sg Sx Sg", "T1x T1x T1x T2x T2x T2x", "FLx FLx FLx FLx FLx FLx", "Sx T1x T2x FLx K+FLx FLX"],
    rim: true,
    turnEvery: 2,
    fillGapBars: 6,
  },
  daylife: {
    a: { H: "--x---x---x---x-", K: "X-------x-----x-", FL: "----X------x----", T1: "--x-------------", T2: "-------x------x-", S: "------------x---" },
    b: { H: "--x---x---------", K: "X-------x-------", FL: "----X-------xX-x", T1: "--------fx------", T2: "----------xx----", S: "-------g--------" },
    ca: { H: "--x--x--x--x", K: "X-----x-----", FL: "---X-----x--", T1: "-x----------", T2: "-----x----x-", S: "---------X--" },
    cb: { H: "--x--x------", K: "X-----x-----", FL: "---X------xX", T1: "------fx----", T2: "--------xx--" },
    turn: ["T1f T2x FLx FLX", "T1x T1x T2x T2x FLx FLx"],
    fills: [
      ["T1f T1x T2x T2x", "FLx FLx FLx FLX"],
      ["T1x . T2f .", "FLx T2x FLx K+FLX"],
      ["T1x T1x T1x T2x T2x T2x", "FLx FLx FLx FLx Sx Sx"],
    ],
    final: ["T1x T1x T2x T2x", "FLx FLx T1x T1x", "T2x T2x FLx FLx", "T1f T2x FLx K+FLX"],
    rim: false,
  },
};

type Out = (piece: KitPiece, at: number, vel: number, x?: Partial<KitHit>) => void;

/** One row's stroke: its piece (a tom pitched, the hat half-open or open) and its level; a flam its grace before. */
function stroke(row: Row | "O" | "Z" | "C", ch: string, at: number, out: Out, step: number) {
  const vel = VEL[ch];
  if (vel === undefined) return;
  if (row === "T1" || row === "T2" || row === "FL") {
    const [piece, pitch] = TOMS[row];
    if (ch === "f") out(piece, Math.max(0, at - Math.min(0.06, step * 0.4)), 0.3, { pitch, grace: true });
    out(piece, at, vel, { pitch });
    return;
  }
  if (row === "H" || row === "O" || row === "Z") {
    if (ch === "o" || row === "O") return out("openhat", at, VEL.o);
    if (ch === "s" || row === "Z") return out("openhat", at, VEL.s, { cut: SLOSH_S });
    return out("hat", at, vel * 0.85);
  }
  const piece: KitPiece = row === "K" ? "kick" : row === "S" ? "snare" : row === "R" ? "rim" : row === "Y" ? "ride" : "crash";
  if (ch === "f") out(piece, Math.max(0, at - Math.min(0.06, step * 0.4)), 0.3, { grace: true });
  out(piece, at, vel);
}

/** One beat (0-3) of a bar's grid. */
function gridBeat(bar: Bar, q4: number, out: Out) {
  for (const [row, grid] of Object.entries(bar) as [Row, string][]) {
    const n = grid.length / 4;
    for (let i = 0; i < n; i++) stroke(row, grid[q4 * n + i], i / n, out, 1 / n);
  }
}

/** One beat of tokens (a fill's, a turnaround's). */
function tokenBeat(beat: string, out: Out) {
  const toks = beat.trim().split(/\s+/);
  toks.forEach((tok, i) => {
    if (tok === ".") return;
    for (const part of tok.split("+")) {
      const m = /^(T1|T2|FL|K|S|R|H|O|Z|Y|C)([XxgfoS]?)$/.exec(part);
      if (!m) continue;
      stroke(m[1] as Row, m[2] || "x", i / toks.length, out, 1 / toks.length);
    }
  });
}

/** The landings a drummer fills into (ticks): the cadences, the entries after an episode; none in the break or the last bar. */
const landMemo = new WeakMap<RockForm, number[]>();
function landings(form: RockForm, bar: number): number[] {
  let l = landMemo.get(form);
  if (l) return l;
  const brk = form.moments.filter((m) => m.kind === "break");
  const afterEp = form.moments.filter((m) => m.kind === "fill" && form.episodes.some(([, to]) => Math.abs(to - m.at) < bar)).map((m) => m.at);
  const all = [...(form.cadences ?? []), ...afterEp].filter((t) => t > form.intro && t < form.finalAt - bar && !brk.some((m) => t > m.from - bar && t <= m.at)).sort((a, b) => a - b);
  l = all.filter((t, i) => i === 0 || t - all[i - 1] >= bar);
  landMemo.set(form, l);
  return l;
}

/** One beat of a Ringo drummer for ABBEY ROAD (as rock-drums.ts rockBeat; one level throughout, so no `dynDb`). */
export function psychBeat(v: PsychDrummer, b: number, per: number, compound: boolean, tick: number, beat: number, beatS: number, form: RockForm): KitHit[] {
  const D = DRUMMERS[v];
  const out: KitHit[] = [];
  const half = beat / 2;
  if (tick > form.finalAt + half) return out;
  if (Math.abs(tick - form.finalAt) < half) {
    // The final chord: the crash, the kick and the floor tom; then the cymbal rings out.
    out.push({ piece: "crash", at: 0, vel: 0.85 }, { piece: "kick", at: 0, vel: 0.9 }, { piece: "tomLow", at: 0, vel: 0.75, pitch: TOMS.FL[1] });
    return out;
  }
  // The drummer's beats in this beat of the fugue: two under a slow beat, else one.
  const k = !compound && beatS >= PSYCH_DOUBLE_FROM_S ? 2 : 1;
  const dlen = beat / k;
  const dS = beatS / k;
  const perD = Math.max(1, per) * k;
  const fugueBar = Math.max(1, per) * beat;
  const triple = perD % 3 === 0 && perD % 4 !== 0;
  const size = triple ? 3 : 4;
  const barIdx = Math.max(0, Math.round((tick - b * beat) / fugueBar));
  const nFill = dS <= PSYCH_FILL_TWO_BELOW_S ? 2 : 1;
  const nFinal = 2 * nFill;
  const lands = landings(form, fugueBar);
  const eps = dlen / 4;
  // The landings filled into: all, or (a steadier drummer) only those with none filled in the last fillGapBars bars.
  const gap = (D.fillGapBars ?? 0) * size * dlen;
  const filled = gap ? lands.filter(((last) => (L: number) => (L - last >= gap - eps ? ((last = L), true) : false))(-Infinity)) : lands;
  for (let j = 0; j < k; j++) {
    const s = tick + j * dlen;
    const g = barIdx * perD + b * k + j;
    const q = g % size;
    const phrase = Math.floor(g / size) % 4;
    const q4 = triple ? [0, 1, 3][q] : q;
    const episode = form.episodes.some(([a, z]) => s >= a && s < z);
    const intro = s < form.intro - eps;
    const brk = form.moments.find((m) => m.kind === "break" && s >= m.from - eps && s < m.at - eps);
    const into = filled.find((L) => L > s + eps && L - s <= nFill * dlen + eps);
    const landing = lands.some((L) => Math.abs(L - s) < eps);
    const beatHits: KitHit[] = [];
    let fill = false;
    const put: Out = (piece, at, vel, x) => void beatHits.push({ piece, at, vel, ...x });
    const pick = <T>(xs: readonly T[], seed: number) => xs[Math.floor(rand(seed, 5) * xs.length) % xs.length];
    if (s >= form.finalAt - nFinal * dlen - eps) {
      // The flourish into the final chord.
      const left = Math.round((form.finalAt - s) / dlen);
      tokenBeat(D.final[D.final.length - left] ?? D.final[D.final.length - 1], put);
      fill = true;
    } else if (brk) {
      // The break before the final entry: the hat (or ride) and the ghosts only, the last beat the turnaround.
      if (s + dlen >= brk.at - eps) tokenBeat(pick(D.turn, seedOf(brk.at, 29)), put);
      else {
        const bar = compound ? D.ca : D.a;
        gridBeat({ ...(bar.H ? { H: bar.H } : {}), ...(bar.Y ? { Y: bar.Y } : {}), S: (bar.S ?? "").replace(/[xX]/g, "-") }, q4, put);
      }
      fill = s + dlen >= brk.at - eps;
    } else if (into !== undefined && !intro) {
      // A fill into a cadence or an entry after an episode (seeded by its landing: the same each time).
      const left = Math.round((into - s) / dlen);
      const f = pick(D.fills, seedOf(into, 37));
      tokenBeat(f[f.length - left] ?? f[f.length - 1], put);
      fill = true;
    } else {
      const bar = phrase % 2 === 1 ? (compound ? D.cb : D.b) : compound ? D.ca : D.a;
      if (phrase === 3 && q === size - 1 && !episode && !intro && Math.floor(g / size / 4) % (D.turnEvery ?? 1) === (D.turnEvery ?? 1) - 1) {
        tokenBeat(pick(D.turn, seedOf(s, 41)), put);
        fill = true;
      } else if (intro) {
        // The first entry alone: the hat or the ride, the ghosts.
        gridBeat({ ...(bar.H ? { H: bar.H } : {}), ...(bar.Y ? { Y: bar.Y } : {}), S: (D.a.S ?? "").replace(/[xX]/g, "-") }, q4, put);
      } else {
        gridBeat(bar, q4, put);
      }
    }
    if (landing && !intro) {
      // The landing: the crash and the kick; the hat's stroke under it left out.
      for (let i = beatHits.length - 1; i >= 0; i--) if (beatHits[i].at === 0 && (beatHits[i].piece === "hat" || beatHits[i].piece === "openhat" || beatHits[i].piece === "ride" || beatHits[i].piece === "kick")) beatHits.splice(i, 1);
      beatHits.push({ piece: "crash", at: 0, vel: 0.78 }, { piece: "kick", at: 0, vel: 0.9 });
    }
    const seed = seedOf(Math.round(s), 31);
    beatHits.forEach((h, i) => {
      // An episode: the ghosts out, the backbeat on the cross-stick (two of them), a little softer.
      if (episode && !fill && !landing) {
        if (h.vel < 0.3 && h.piece !== "hat") return;
        if (D.rim && h.piece === "snare") h = { ...h, piece: "rim" };
        h.vel *= PSYCH_DRIFT;
      }
      if (intro) h.vel *= 0.8;
      // The hands: every stroke a little varied in level and place, the snare a touch late (laid back).
      if (h.piece !== "crash") {
        h.vel *= 1 + 0.16 * (rand(seed, i) - 0.5);
        h.at += (rand(seed, i + 101) - 0.5) * 0.012 + (h.piece === "snare" || h.piece === "rim" ? 0.012 : 0);
      }
      out.push({ ...h, at: Math.max(0, (j + Math.min(0.999, h.at)) / k), vel: Math.min(1, h.vel) });
    });
  }
  return out;
}
