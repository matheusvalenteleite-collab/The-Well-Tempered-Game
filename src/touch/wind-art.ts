/**
 * D1182: EVERY WIND PLAYED AS ITS PLAYERS PLAY IT, BY THE PIECE (the owner, 1 Dec 2026, after D1177's flute: "other wind instruments
 * ought to learn the same things and be improved likewise"). Behind ONE developer switch, `MECH.windArt` ("off" the old sound, the
 * default until the owner has listened; "piece" this). CHORINHO's flute keeps its own (choro-flute.ts, MECH.choroFlute).
 *
 * THE FAULT (measured, D1182: each wind rendered alone through the game's phone path): every patch with `bow: WIND_TONGUE` has no
 * `join`, so the band's joined note (D429: every join not under one of a reading's slurs a `bowChange`) fell back to a string
 * player's bow change (sound.ts bowEntry → STRING_BOW_CHANGE): the note before stopped in 30 ms, the new one held 12 ms at 0.18 of
 * its level and entered 20 ms into a recording still swelling: a dip of 8-18 dB at every joined note (median by wind: 7.7-17.8 dB).
 * Its detached notes entered at the recording's very start, in the player's breath swell (the clarinets -13 to -22 dB at 50 ms,
 * -6 dB only at 122-142 ms; the alto flutes -11 dB at 50 ms). ZELENKA TRIO (TRIO_TONGUE) has its own join and quick onsets: unchanged.
 *
 * WHAT THIS DOES (D1177's machinery, generalised): the piece's STYLE is the flute's (choro-flute.ts choroStyleOf: its pace at its own
 * tempo, its character; ProtoGame sets it): fast, moderate, slow. Each wind (Patch.wind names its row in WINDS) has:
 *   - its ARTICULATION family (PATTERNS): for the running notes (shorter than half a beat; groups of four of their value from the
 *     beat, three in a compound beat: choro-flute.ts runIndex), a pattern by the style of T (tongued), d (a soft legato tongue, the
 *     baroque "ru"/"di", a classical player's legato tongue) and s (slurred); a joined note of half a beat or more is tongued
 *     (T), a note after a silence always tongued. The "classical" family follows the reading's printed slurs (D429) and tongues
 *     the rest softly; it never invents a slur;
 *   - its TONGUE in a joined line (the note before stops, 30 ms; the new one checked an instant, entered where its recording speaks:
 *     choro-flute.ts choroSkip): a reed's and a flute's the flute's (choro-flute.ts TONGUE), a brass player's firmer (brassRow);
 *   - its VIBRATO by the style, or none, as its tradition asks (VIB rows; only on notes long enough; a fixed hash of the note
 *     moves depth, rate and onset a little, as choroVib does);
 *   - every tongued note entered where its own recording speaks (Loaded.speech, found per recording: speechOf).
 * Never a note added; never by the player's right or wrong (the style is the piece's, the same for every player); no level tied to
 * the score (the tongue's dip is the same on every tongued note; no ghosting).
 *
 * SOURCES (the research, D1182): the baroque oboe (BAROQUE BAND's): Hotteterre, Principes de la flûte traversière ... et du haut-bois (1707),
 * tu and ru alternated, the "good" note tu, ru in runs; pairs slurred (coulé); Quantz, Versuch (1752) ch. VI: ti for lively notes, di
 * for sustained ones, did'll in very fast passages (with a supplement for the oboe and bassoon); vibrato (flattement) only an ornament
 * on long notes (Hotteterre; Haynes, The Eloquent Oboe, 2001; Haynes called continuous vibrato "the MSG of music"); the WIND QUINTET's bassoon is read as the classical family's. Choro clarinet:
 * Abel Ferreira slurs the first two sixteenths of each beat and tongues the rest, upward leaps slurred, chromatic runs non legato
 * (Gomes, "Chorando Baixinho de Abel Ferreira", UFMG 2007, figs. 16ff.), Carrilho's slur two/tongue two (Coelho and Koidin 2005);
 * no source on choro clarinet vibrato: none. Jazz saxophone: the swing eighths slurred from the off-beat into the beat, the off-beat
 * tongued (Niehaus, Basic Jazz Conception for Saxophone, 1964; the jazz teaching literature); vibrato late, on long notes. Bossa
 * nova: Getz's "featherlight", "nearly vibratoless" tone (Britannica; Gomes, "Stan Getz e a Bossa Nova", UDESC 2017): a soft legato
 * tongue, little and late vibrato. Early jazz/vaudeville clarinet: a wide vibrato on long notes (Bechet: "wide vibrato", Tulane's Music
 * Rising; NPR); articulation as the choro's, its cousin (polka and ragtime: by analogy, flagged). The modern (French-school) flute and
 * alto flute: vibrato on sustained notes; the classical clarinet, horn, trumpet and trombone: none; a trombone cannot slur on its
 * slide (every change of slide position a legato tongue, "d"): Kleinhammer, The Art of Trombone Playing (1963).
 */
import { MECH } from "../bench/mechanics.ts";
import type { Patch } from "./sound/patch-types.ts";
import { type ChoroStyle, choroStyleNow, runIndex, TONGUE } from "./choro-flute.ts";

/** How a joined note is joined: T tongued, d a soft legato tongue, s slurred. */
export type Join = "T" | "d" | "s";
export type WindFamily = "choro" | "baroque" | "swing" | "bossa" | "classical";
export type VibRow = { cents: number; air: number; rate: number; delay: number; grow: number; min: number };
export type WindId =
  | "choroClarinet"
  | "ragtimeClarinet"
  | "bossaAltoFlute"
  | "harpAltoFlute"
  | "bossaSax"
  | "jazzSax"
  | "baroqueOboe"
  | "baroqueFlute"
  | "baroqueBassoon"
  | "baroqueTrumpet"
  | "baroqueHorn"
  | "classicalFlute"
  | "classicalOboe"
  | "classicalClarinet"
  | "classicalBassoon"
  | "classicalHorn"
  | "classicalTrumpet"
  | "classicalTrombone";

/**
 * The running notes' pattern by the style (index: the note's place in its group, choro-flute.ts runIndex; a compound beat reads the
 * first three, two notes to the beat the first two).
 */
export const PATTERNS: Record<WindFamily, Record<ChoroStyle, string>> = {
  // Carrilho (D1177) and Abel Ferreira (slur two, tongue two on the beat).
  choro: { fast: "TsTT", moderate: "TssT", slow: "Tsss" },
  // Hotteterre's tu ru, Quantz's did'll in quick runs; pairs slurred (coulé) at a moderate or slow pace.
  baroque: { fast: "TdTd", moderate: "TsTs", slow: "TsTs" },
  // Slur from the off-beat into the beat, tongue the off-beat.
  swing: { fast: "sTsT", moderate: "sTsT", slow: "sTsT" },
  // Getz's soft legato.
  bossa: { fast: "TsTs", moderate: "Tsds", slow: "Tsss" },
  // The print's slurs (the reading's, D429); everything else a soft legato tongue.
  classical: { fast: "Tddd", moderate: "Tddd", slow: "Tddd" },
};

/** A soft legato tongue (d): hardly a dip, no accent. */
export const SOFT = { still: 0.003, floor: 0.72, a: 0.016, accentDb: 0, accentS: 0.06 } as const;
/** A brass player's tongue: firmer than a reed's or a flute's (longer check, lower floor, a little more accent). */
const brassRow = (r: (typeof TONGUE)[ChoroStyle]) => ({ ...r, still: r.still + 0.003, floor: r.floor * 0.6, accentDb: r.accentDb + 0.5 });

const v = (cents: number, air: number, rate: number, delay: number, grow: number, min: number): VibRow => ({ cents, air, rate, delay, grow, min });
const NONE: Record<ChoroStyle, VibRow | null> = { fast: null, moderate: null, slow: null };

export interface WindArt {
  family: WindFamily;
  brass?: boolean;
  /** A slide: no slur, every slurred change a soft tongue (the trombone). */
  slide?: boolean;
  vib: Record<ChoroStyle, VibRow | null>;
}

/** Each wind's row. Vibrato: ± cents, ± air (fraction of the level), rate Hz, from s, growing over s, on notes of `min` s or more. */
export const WINDS: Record<WindId, WindArt> = {
  choroClarinet: { family: "choro", vib: NONE },
  ragtimeClarinet: { family: "choro", vib: { fast: v(10, 0.04, 5.8, 0.2, 0.25, 0.5), moderate: v(14, 0.05, 5.6, 0.18, 0.25, 0.4), slow: v(16, 0.06, 5.4, 0.15, 0.3, 0.35) } },
  bossaAltoFlute: { family: "bossa", vib: { fast: v(5, 0.04, 5, 0.4, 0.35, 1.0), moderate: v(7, 0.05, 5, 0.35, 0.4, 0.7), slow: v(9, 0.06, 4.8, 0.3, 0.4, 0.5) } },
  harpAltoFlute: { family: "classical", vib: { fast: v(8, 0.06, 5.4, 0.18, 0.25, 0.45), moderate: v(10, 0.07, 5.2, 0.15, 0.25, 0.35), slow: v(12, 0.08, 5, 0.12, 0.3, 0.3) } },
  bossaSax: { family: "bossa", vib: { fast: v(6, 0.02, 5.2, 0.5, 0.4, 1.2), moderate: v(8, 0.02, 5, 0.45, 0.4, 0.9), slow: v(10, 0.03, 4.8, 0.4, 0.4, 0.7) } },
  jazzSax: { family: "swing", vib: { fast: v(10, 0.03, 5.5, 0.35, 0.3, 0.8), moderate: v(14, 0.04, 5.3, 0.3, 0.35, 0.6), slow: v(16, 0.05, 5, 0.28, 0.35, 0.5) } },
  // A flattement (a finger's: the pitch only, no air) on the long notes, more of them at a slower pace.
  baroqueOboe: { family: "baroque", vib: { fast: null, moderate: v(6, 0, 4.5, 0.3, 0.4, 1.2), slow: v(8, 0, 4.5, 0.25, 0.4, 0.9) } },
  // D1275 (trial), CAPELLA's orchestra, tongued as Baroque players in pairs (the baroque family's patterns). The traverso's
  // flattement (Hotteterre's finger vibrato: the pitch only, slower and lighter than the oboe's) on the long notes alone; the
  // bassoon, the natural trumpet and the horn straight (VSCO's and Iowa's recordings are themselves without vibrato).
  baroqueFlute: { family: "baroque", vib: { fast: null, moderate: v(5, 0, 4, 0.35, 0.45, 1.2), slow: v(7, 0, 4, 0.3, 0.45, 0.9) } },
  baroqueBassoon: { family: "baroque", vib: NONE },
  baroqueTrumpet: { family: "baroque", brass: true, vib: NONE },
  baroqueHorn: { family: "baroque", brass: true, vib: NONE },
  classicalFlute: { family: "classical", vib: { fast: v(8, 0.06, 5.4, 0.18, 0.25, 0.45), moderate: v(10, 0.07, 5.2, 0.15, 0.25, 0.35), slow: v(12, 0.08, 5, 0.12, 0.3, 0.3) } },
  // VSCO's oboe carries its own vibrato in its recordings: nothing added.
  classicalOboe: { family: "classical", vib: NONE },
  classicalClarinet: { family: "classical", vib: NONE },
  classicalBassoon: { family: "classical", vib: NONE },
  classicalHorn: { family: "classical", brass: true, vib: NONE },
  classicalTrumpet: { family: "classical", brass: true, vib: NONE },
  classicalTrombone: { family: "classical", brass: true, slide: true, vib: NONE },
};

/** How much a note's vibrato may differ from the next: depth ±, rate ±, onset + (s) (choro-flute.ts VIB_SPREAD's). */
const SPREAD = { depth: 0.15, rate: 0.04, delay: 0.04 };

/** This patch's wind row, when the switch is on (null: as before). */
export const windOf = (pt: Patch | null | undefined): WindArt | null => (MECH.windArt === "piece" && pt?.wind ? WINDS[pt.wind] : null);

/**
 * How a JOINED band note is joined: `pos` ticks since its bar began, `dur` its written value, `beat` the beat's ticks; `place` the
 * reading's slur at this note (D429: "first", "mid", "last"), read by the classical family only.
 */
export function windJoin(w: WindArt, pos: number, dur: number, beat: number, place?: string, style: ChoroStyle = choroStyleNow()): Join {
  let j: Join;
  if (w.family === "classical" && (place === "mid" || place === "last")) j = "s";
  else {
    const i = runIndex(pos, dur, beat);
    if (i < 0) j = "T";
    else {
      const pat = PATTERNS[w.family][style];
      j = pat[i % pat.length] as Join;
    }
  }
  return j === "s" && w.slide ? "d" : j;
}

/** The tongue's shape in a joined line (sampled-note's bow entry): T the style's tongue (a brass player's firmer), d the soft one. */
export function windTongue(w: WindArt, soft = false, style: ChoroStyle = choroStyleNow()) {
  if (soft) return SOFT;
  return w.brass ? brassRow(TONGUE[style]) : TONGUE[style];
}

/** The vibrato of a note `len` s long (null: none), the style's, moved a little by `seed` (a fixed hash of the note). */
export function windVib(w: WindArt, len: number, seed: number, style: ChoroStyle = choroStyleNow()): Omit<VibRow, "min"> | null {
  const r = w.vib[style];
  if (!r || len < r.min) return null;
  let h = Math.imul(Math.round(seed) ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  const rnd = () => ((h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0), (h / 2 ** 32) * 2 - 1);
  const k = 1 + SPREAD.depth * rnd();
  return { cents: r.cents * k, air: r.air * k, rate: r.rate * (1 + SPREAD.rate * rnd()), delay: r.delay + (SPREAD.delay * (rnd() + 1)) / 2, grow: r.grow };
}
