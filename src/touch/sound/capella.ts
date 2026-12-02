/**
 * D1270 (trial, not offered), CAPELLA: a Baroque church ensemble for Bach's vocal and orchestral music (the Mass first), played as
 * historically informed players and singers play: at A = 415 (instrument-tuning.ts), in one church, the singers in front, close and
 * drier, the orchestra behind and wider. The singers (Patch.vox) sing the words: each syllable's vowel from its own recordings
 * (VocalSet's four singers on five vowels), its consonants before the beat and at its end, a breath before each phrase, a straight
 * tone with a light vibrato only on long notes; CAPELLA CHOIR has three singers to a part (Patch.vox.section). The orchestra: D1277
 * below (ORCHESTRA & ORGAN's strings with Bach's own winds, bright, and detached quick notes).
 */
import { BRASS_TONGUE, CELLO_PHONE_LIFT, P, STRING_BOW, TRIO_BASSOON_PHONE_LIFT, TRIO_COMPASS, TRIO_OBOE1, TRIO_SWELL, TRIO_TONGUE, WIND_TONGUE } from "./patch-tuning.ts";
import type { Patch } from "./patch-types.ts";

/** The orchestra's share of the church (more than the singers': further back). */
export const CAP_ORCH_SEND = 0.16;
/** The singers' share (closer, drier). D1305: 0.13 to 0.10, the owner's "voices a little bit more front". */
export const CAP_VOICE_SEND = 0.1;
/**
 * D1305 (the owner on page 3 and the trial, 2 Dec 2026: "make the voices a little bit more front in the mix, perhaps a tiny bit louder
 * than orchestra. not much, just a touch"): every singer 1.2 dB up (CAP_FORWARD) and a little presence on the vowel (a high shelf of
 * 1.5 dB from 2.8 kHz, the singer's formant region; the consonants untouched), with the drier send above: nearer rather than only louder.
 */
export const CAP_FORWARD = 10 ** (1.2 / 20);
const CAP_PRESENCE = { hz: 2800, db: 1.5 } as const;
/** A singer's vibrato: light, only past half a second (Baroque singing: an ornament of long notes, not the tone). */
const CAP_VIB = { depth: 13, rate: 5.3, delay: 0.55 };
const SING_REC = { a: 0.025, d: 0, s: 1, r: 0.12 };
/** The breath before a phrase at -30 dB against the vowel; the consonants at their own levels (vox-cons.ts), trimmed by `cons` dB. */
const VOX = { breath: -30, cons: 0 };
/** D1273: copies of one singer for a part (Patch.vox.section); unused since CAPELLA CHOIR sings on real sections, kept for comparison. */
export const CAP_SECTION = { n: 2, cents: 7, lateMs: 16, db: -3.5, pan: 0.035 };

/** A singer (sample: capS, capA, capT, capB), the synthesized glottis standing in until the recordings load. */
const singer = (sample: "capS" | "capA" | "capT" | "capB" | "capSC" | "capAC" | "capTC" | "capBC", type: "soprano" | "alto" | "tenor" | "bass", level: number, section = false): Patch =>
  P({
    osc: [{ wave: type === "bass" ? "glottalLow" : type === "soprano" ? "glottal" : "glottalWarm" }],
    sing: { vowel: "a", type, size: 1, cons: "l", scoop: 20, over: 4, fall: 30, breath: 0.08, ring: 2 },
    // D1271, D1273: a long note's messa di voce 2 dB (the owner's "yes" for the band's singers; the player's own note never takes it: !p.lead).
    syllable: { cons: "l", scoop: 12, over: 3, fall: 25, messa: 2 },
    amp: { a: 0.025, d: 0.1, s: 1, r: 0.09 },
    rec: SING_REC,
    vib: CAP_VIB,
    send: CAP_VOICE_SEND,
    level: level * CAP_FORWARD,
    shelf: CAP_PRESENCE,
    sample,
    one: {},
    vox: section ? { ...VOX, section: CAP_SECTION } : VOX,
  });


/**
 * D1277 (trial), CAPELLA's ORCHESTRA, rebuilt from ORCHESTRA & ORGAN (the owner preferred it to D1275's: "better polyphony …
 * better articulation, its brighter sound helps polyphony"; then "choose best"). Today's strings as they are (the VSO2 violins,
 * TinySOL's viola at mf, the cello, STRING_BOW, ORCH_SEND's room), with the two single changes that measured better on Kyrie I
 * bars 12-16 (each line rendered alone; D1276's page):
 * - BACH'S OWN INSTRUMENTS ON THE WIND LINES, BRIGHT: the flute (VSO2), ZELENKA TRIO's oboes (the oboes d'amore too, not darkened)
 *   and bassoon, each at the loudness of the string it replaces (measured line by line), their upper range lifted 8 dB over 2.5 kHz
 *   (WIND_BRIGHT): the upper lines heard clear of the others 45% of the time against 40%, the bassoon a line of its own;
 * - QUICK NOTES MORE DETACHED: the band's articulation `short` (music-articulation.ts, D1277), the piece's entry: gaps between notes
 *   1-3 dB deeper on the strings, onsets quicker, the lines clear 43% against 40%.
 * Left out by measurement: the soft (pp) violins (darker, slower to speak, rumble under 200 Hz), swelled long notes, a wetter church,
 * the violone 16' (the upper lines' clarity down to 38%, more low end) and the organ under the bass (darker, +1.7 dB under 200 Hz).
 * No staged doublings (stage.ts is ORCHESTRA & ORGAN's): Bach's winds play their own lines. Trumpets (BACH BRASS's Iowa, no vibrato),
 * horn and timpani as D1275 for the trumpet choruses and the Quoniam. A = 415 measured neutral (CAPELLA's pitch, D1272).
 */
const WIND_BRIGHT = { hz: 2500, db: 8 } as const;
const STRING = { filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.2 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, send: CAP_ORCH_SEND, bow: STRING_BOW, one: {} } as const;
const OBOE: Patch = { ...TRIO_OBOE1, send: CAP_ORCH_SEND, level: TRIO_OBOE1.level * 0.52, shelf: WIND_BRIGHT };
/** The second oboe on the first's recordings (Iowa's, the brighter: the trio's second oboe set measured 7 dB darker in 2-5 kHz). */
const OBOE2: Patch = OBOE;
export const CAPELLA_ORCHESTRA = {
  capViolin: P({ ...STRING, osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], level: 0.6, sample: "consortViolin" }),
  capViolin2: P({ ...STRING, osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], level: 0.6, sample: "consortViolin" }),
  capViola: P({ ...STRING, osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.15 }, level: 0.6, sample: "consortViola" }),
  capContinuo: P({ ...STRING, osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.15 }, level: 0.45, sample: "capCello", phoneLift: CELLO_PHONE_LIFT }),
  /** D1278: the Domine Deus's continuo pizzicato (the parts' marking): VSCO's cello section plucked, at the bowed cello's loudness (measured: Domine Deus bars 1-12, the continuo alone). */
  capContinuoPizz: P({ osc: [{ wave: "triangle" }, { wave: "sine", gain: 0.5 }], filter: { freq: 3, q: 1, env: 1.5, envDecay: 0.08 }, amp: { a: 0.003, d: 0.8, s: 0, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.3, sample: "consortCelloPizz", one: {}, phoneLift: { hz: 700, db: 10 } }),
  capOboe: OBOE,
  capOboe2: OBOE2,
  capOboeDamore: OBOE,
  capOboeDamore2: OBOE2,
  capFlute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.43 * 0.79, sample: "trialFlute", bow: WIND_TONGUE, one: {}, wind: "classicalFlute", shelf: WIND_BRIGHT }),
  capBassoon: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.4, q: 1, env: 1.3, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.95, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.62, sample: "trioBassoon", bow: TRIO_TONGUE, one: {}, phoneLift: TRIO_BASSOON_PHONE_LIFT, compass: TRIO_COMPASS.bassoon, swell: TRIO_SWELL, shelf: WIND_BRIGHT }),
  capTrumpet: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.015, d: 0.1, s: 0.92, r: 0.12 }, send: CAP_ORCH_SEND, level: 0.854, sample: "brassTrumpetMf", bow: BRASS_TONGUE, one: {}, wind: "baroqueTrumpet", shelf: { hz: 2800, db: 1.5 } }),
  capHorn: P({ osc: [{ wave: "triangle" }, { wave: "saw", gain: 0.25 }, { wave: "sine", gain: 0.4 }], filter: { freq: 2.2, q: 0.8, env: 2, envDecay: 0.3 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.018, d: 0.1, s: 0.92, r: 0.12 }, send: CAP_ORCH_SEND, level: 1.009, sample: "brassHorn", bow: BRASS_TONGUE, one: {}, wind: "baroqueHorn" }),
  /** Hard sticks on small calf heads: VSCO's loud layer, the ring let go sooner (the note's length, then a short release). */
  capTimpani: P({ osc: [{ wave: "triangle" }, { wave: "saw", octave: 1, gain: 0.3 }], filter: { freq: 14, q: 0.7, env: 3, envDecay: 0.06 }, amp: { a: 0.002, d: 0.5, s: 0, r: 0.18 }, rec: { a: 0.001, d: 0, s: 1, r: 0.18 }, send: CAP_ORCH_SEND, level: 0.699, sample: "capTimp", one: {} }),
} satisfies Record<string, Patch>;

export const CAPELLA_PATCHES = {
  // Levels measured (Cum Sancto bars 1-20, computer mix, each singer alone: within 0.6 dB, the bass +1 dB to match), then all +3 dB:
  // the five singers 1 dB over the whole orchestra (they were 1.9 dB under); D1273: -1.2 dB again after the orchestra came 2.2 dB down (D1275)
  // and the phrasing went in (measured: singers -17.5, orchestra -19.9 LUFS, now about 1.2 dB over). The choir's part 1.5 dB under (its three singers add 2 dB).
  capSop: singer("capS", "soprano", 0.74),
  capAlt: singer("capA", "alto", 0.76),
  capTen: singer("capT", "tenor", 0.86),
  capBas: singer("capB", "bass", 0.85),
  // D1273: CAPELLA CHOIR on real sections (four singers of a part in each recording, the Choral Singing Dataset), one note a part:
  // the copies of one singer (Patch.vox.section) no longer used; the sections levelled to the soloists' sets, so the same levels.
  capSopChoir: singer("capSC", "soprano", 0.74),
  capAltChoir: singer("capAC", "alto", 0.76),
  capTenChoir: singer("capTC", "tenor", 0.86),
  capBasChoir: singer("capBC", "bass", 0.85),
  ...CAPELLA_ORCHESTRA,
} satisfies Record<string, Patch>;
