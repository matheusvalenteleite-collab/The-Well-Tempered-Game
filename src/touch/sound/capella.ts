/**
 * D1270 (trial, not offered), CAPELLA: a Baroque church ensemble for Bach's vocal and orchestral music (the Mass first), played as
 * historically informed players and singers play: at A = 415 (instrument-tuning.ts), in one church, the singers in front, close and
 * drier, the orchestra behind and wider. The singers (Patch.vox) sing the words: each syllable's vowel from its own recordings
 * (VocalSet's four singers on five vowels), its consonants before the beat and at its end, a breath before each phrase, a straight
 * tone with a light vibrato only on long notes; CAPELLA CHOIR has three singers to a part (Patch.vox.section). The orchestra: strings
 * bowed (STRING_BOW: a joined note a new stroke unless slurred), oboes and flutes tongued as Baroque players (wind-art.ts), natural
 * trumpets tongued without vibrato, timpani struck and let ring; the continuo a cello with a small organ's 8′ stopped flute in unison
 * (no chords: never a note added). Levels: first settings, to be measured.
 */
import { BRASS_TONGUE, CONSORT_CELLO_PHONE_LIFT, LOW_PHONE_LIFT, ORGAN_SEND, P, STRING_BOW, TRIO_BASSOON_PHONE_LIFT, TRIO_SWELL, TRIO_TONGUE } from "./patch-tuning.ts";
import type { Patch } from "./patch-types.ts";

/** The orchestra's share of the church (more than the singers': further back). */
export const CAP_ORCH_SEND = 0.24;
/** The singers' share (closer, drier). */
export const CAP_VOICE_SEND = 0.13;
/** A singer's vibrato: light, only past half a second (Baroque singing: an ornament of long notes, not the tone). */
const CAP_VIB = { depth: 13, rate: 5.3, delay: 0.55 };
const SING_REC = { a: 0.025, d: 0, s: 1, r: 0.12 };
/** The breath before a phrase at -30 dB against the vowel; the consonants at their own levels (vox-cons.ts), trimmed by `cons` dB. */
const VOX = { breath: -30, cons: 0 };
/** CAPELLA CHOIR: two more singers to a part. */
/** The choir's part against a soloist's (its three singers sum about 2 dB louder). */
const CHOIR_TRIM = 0.84;
export const CAP_SECTION = { n: 2, cents: 7, lateMs: 16, db: -3.5, pan: 0.035 };

/** A singer (sample: capS, capA, capT, capB), the synthesized glottis standing in until the recordings load. */
const singer = (sample: "capS" | "capA" | "capT" | "capB", type: "soprano" | "alto" | "tenor" | "bass", level: number, section = false): Patch =>
  P({
    osc: [{ wave: type === "bass" ? "glottalLow" : type === "soprano" ? "glottal" : "glottalWarm" }],
    sing: { vowel: "a", type, size: 1, cons: "l", scoop: 20, over: 4, fall: 30, breath: 0.08, ring: 2 },
    // D1271, D1273: a long note's messa di voce 2 dB (the owner's "yes" for the band's singers; the player's own note never takes it: !p.lead).
    syllable: { cons: "l", scoop: 12, over: 3, fall: 25, messa: 2 },
    amp: { a: 0.025, d: 0.1, s: 1, r: 0.09 },
    rec: SING_REC,
    vib: CAP_VIB,
    send: CAP_VOICE_SEND,
    level,
    sample,
    one: {},
    vox: section ? { ...VOX, section: CAP_SECTION } : VOX,
  });

/** The continuo's organ: a positive's 8′ stopped flute on the bass's notes (as PATCHES.orgFlute). */
const CONTINUO_ORGAN: Patch = P({ osc: [{ wave: "stopGedackt", gain: 0.73 }, { wave: "sine", octave: 1, detune: 0.9, gain: 0.22 }], chiff: { level: 0.2, time: 0.028, at: 3 }, breath: 0.006, amp: { a: 0.02, d: 0.05, s: 1, r: 0.06 }, send: ORGAN_SEND * 0.6, level: 0.233, pipe: { case: 0.12, cents: 0.6 } });

/**
 * D1275 (trial), CAPELLA's ORCHESTRA (the orchestra session's; the singers above are the singers session's). A Baroque band as
 * period players play it, its colours chosen by measurement where a recording decides:
 * - STRINGS: violins and viola on TinySOL's pp recordings (the lightest bow the game has, and the least vibrato: ±5 cents measured
 *   against ±10 for the VSO2 violin the trial began with; sampled.ts capViolin, capViola), bowed as STRING_BOW (a joined note a
 *   fresh stroke unless slurred, short notes as the reading leaves them), a long note gently swelled and eased (STR_SWELL: a messa
 *   di voce from its written length alone, never the score's loudness); the continuo cello the BAROQUE BAND's.
 * - THE VIOLONE 16′: VSCO's non-vibrato solo contrabass (±1.4 cents) under the continuo line, an octave below (Patch.sub).
 * - WINDS: ZELENKA TRIO's oboes and bassoon (Iowa, straight; their soft and short layers), tongued as that period band's
 *   (TRIO_TONGUE) and in the baroque family's pairs (wind-art.ts), its long notes swelled as the trio's (TRIO_SWELL); the oboe
 *   d'amore the second oboe's recordings, darker; the flute VSCO's non-vibrato flute (±0.5 cents; the trial's VSO2 flute ±6.5)
 *   with the traverso's flattement on long notes only (wind-art.ts baroqueFlute).
 * - TRUMPETS: BACH BRASS's Iowa trumpets recorded without vibrato, bright and tongued; HORN (the Quoniam's corno da caccia):
 *   BACH BRASS's horn, straight. TIMPANI: VSCO's loud layer (hard sticks), its ring cut short.
 * - CONTINUO: the cello with a chamber organ's soft 8′ stopped flute in unison (no chords: never a note added) and the violone.
 * Levels (Kyrie I bars 5-29, each line alone, the computer's mix, ebur128): violin I -23.5, viola -24.4, oboe -23, bassoon -24,
 * flute -25, continuo -22 LUFS (the traverso a little under the oboes; the bass a little over), then every one 2.2 dB down: the
 * whole orchestra -17.5 LUFS there, as ORCHESTRA & ORGAN's (so the A/B is heard at one loudness); on a phone the continuo's and the
 * bassoon's upper partials lifted (phoneLift, as the consort's and the trio's). Against the singers: the singers session's balance.
 */
const STR_SWELL = { db: 1.2, min: 0.9, tone: 1 } as const;
/** The orchestra's string bow: STRING_BOW, a little quicker to speak (a light Baroque bow's start). */
const CAP_BOW = { ...STRING_BOW, a: 0.022 } as const;
const VIOLONE: Patch = P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 2.4, q: 0.8, env: 1.4, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.035, d: 0.2, s: 0.9, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.388, sample: "capViolone", bow: CAP_BOW, one: {}, swell: STR_SWELL, phoneLift: LOW_PHONE_LIFT });
export const CAPELLA_ORCHESTRA = {
  capViolin: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.2 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.03, d: 0.2, s: 0.88, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.598, sample: "capViolin", bow: CAP_BOW, one: {}, swell: STR_SWELL }),
  capViola: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.03, d: 0.2, s: 0.88, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.637, sample: "capViola", bow: CAP_BOW, one: {}, swell: STR_SWELL }),
  capOboe: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.4 }], filter: { freq: 4.6, q: 1.4, env: 1.2, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.95, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.419, sample: "trioOboe1", bow: TRIO_TONGUE, one: {}, swell: TRIO_SWELL, wind: "baroqueOboe" }),
  capOboe2: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.5 }], filter: { freq: 3.6, q: 1.2, env: 1, envDecay: 0.1 }, amp: { a: 0.035, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.035, d: 0.1, s: 0.95, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.349, sample: "trioOboe2", bow: TRIO_TONGUE, one: {}, swell: TRIO_SWELL, wind: "baroqueOboe" }),
  /** The oboes d'amore (a minor third under the oboe, the pear-shaped bell veiling the tone): the two oboes' recordings, darker. */
  capOboeDamore: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.5 }], filter: { freq: 3.2, q: 1.1, env: 0.9, envDecay: 0.1 }, amp: { a: 0.035, d: 0.1, s: 0.9, r: 0.11 }, rec: { a: 0.035, d: 0.1, s: 0.95, r: 0.11 }, send: CAP_ORCH_SEND, level: 0.373, sample: "trioOboe1", bow: TRIO_TONGUE, one: {}, swell: TRIO_SWELL, wind: "baroqueOboe", shelf: { hz: 2500, db: -3 } }),
  capOboeDamore2: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.8, q: 1, env: 0.9, envDecay: 0.1 }, amp: { a: 0.035, d: 0.1, s: 0.9, r: 0.11 }, rec: { a: 0.035, d: 0.1, s: 0.95, r: 0.11 }, send: CAP_ORCH_SEND, level: 0.365, sample: "trioOboe2", bow: TRIO_TONGUE, one: {}, swell: TRIO_SWELL, wind: "baroqueOboe", shelf: { hz: 2500, db: -3 } }),
  capFlute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.442, sample: "capFlute", bow: TRIO_TONGUE, one: {}, swell: TRIO_SWELL, wind: "baroqueFlute" }),
  capBassoon: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.4, q: 1, env: 1.3, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.95, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.582, sample: "trioBassoon", bow: TRIO_TONGUE, one: {}, swell: TRIO_SWELL, wind: "baroqueBassoon", phoneLift: TRIO_BASSOON_PHONE_LIFT }),
  capTrumpet: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.015, d: 0.1, s: 0.92, r: 0.12 }, send: CAP_ORCH_SEND, level: 0.854, sample: "brassTrumpetMf", bow: BRASS_TONGUE, one: {}, wind: "baroqueTrumpet", shelf: { hz: 2800, db: 1.5 } }),
  capHorn: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.25 }, { wave: "sine", gain: 0.4 }], filter: { freq: 2.2, q: 0.8, env: 2, envDecay: 0.3 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.018, d: 0.1, s: 0.92, r: 0.12 }, send: CAP_ORCH_SEND, level: 1.009, sample: "brassHorn", bow: BRASS_TONGUE, one: {}, wind: "baroqueHorn" }),
  /** Hard sticks on small calf heads: VSCO's loud layer, the ring let go sooner (the note's length, then a short release). */
  capTimpani: P({ osc: [{ wave: "triangle" }, { wave: "saw", octave: 1, gain: 0.3 }], filter: { freq: 14, q: 0.7, env: 3, envDecay: 0.06 }, amp: { a: 0.002, d: 0.5, s: 0, r: 0.18 }, rec: { a: 0.001, d: 0, s: 1, r: 0.18 }, send: CAP_ORCH_SEND, level: 0.699, sample: "capTimp", one: {} }),
  capContinuo: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.035, d: 0.2, s: 0.9, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.466, sample: "consortCello", bow: CAP_BOW, one: {}, swell: STR_SWELL, phoneLift: CONSORT_CELLO_PHONE_LIFT, double: { patch: CONTINUO_ORGAN, level: 0.7, pan: 0.05 }, sub: { patch: VIOLONE, level: 1, pan: 0.1, late: 0.004 } }),
} satisfies Record<string, Patch>;

export const CAPELLA_PATCHES = {
  // Levels measured (Cum Sancto bars 1-20, computer mix, each singer alone: within 0.6 dB, the bass +1 dB to match), then all +3 dB:
  // the five singers 1 dB over the whole orchestra (they were 1.9 dB under); D1273: -1.2 dB again after the orchestra came 2.2 dB down (D1275)
  // and the phrasing went in (measured: singers -17.5, orchestra -19.9 LUFS, now about 1.2 dB over). The choir's part 1.5 dB under (its three singers add 2 dB).
  capSop: singer("capS", "soprano", 0.74),
  capAlt: singer("capA", "alto", 0.76),
  capTen: singer("capT", "tenor", 0.86),
  capBas: singer("capB", "bass", 0.85),
  capSopChoir: singer("capS", "soprano", 0.74 * CHOIR_TRIM, true),
  capAltChoir: singer("capA", "alto", 0.76 * CHOIR_TRIM, true),
  capTenChoir: singer("capT", "tenor", 0.86 * CHOIR_TRIM, true),
  capBasChoir: singer("capB", "bass", 0.85 * CHOIR_TRIM, true),
  ...CAPELLA_ORCHESTRA,
} satisfies Record<string, Patch>;
