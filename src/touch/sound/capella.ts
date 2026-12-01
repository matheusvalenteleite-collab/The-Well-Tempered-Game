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
import { BRASS_TONGUE, ORGAN_SEND, P, STRING_BOW, WIND_TONGUE } from "./patch-tuning.ts";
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
    syllable: { cons: "l", scoop: 12, over: 3, fall: 25, messa: 1.2 },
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
const CONTINUO_ORGAN: Patch = P({ osc: [{ wave: "stopGedackt", gain: 0.73 }, { wave: "sine", octave: 1, detune: 0.9, gain: 0.22 }], chiff: { level: 0.2, time: 0.028, at: 3 }, breath: 0.006, amp: { a: 0.02, d: 0.05, s: 1, r: 0.06 }, send: ORGAN_SEND * 0.6, level: 0.3, pipe: { case: 0.12, cents: 0.6 } });

export const CAPELLA_PATCHES = {
  // Levels measured (Cum Sancto bars 1-20, computer mix, each singer alone: within 0.6 dB, the bass +1 dB to match), then all +3 dB:
  // the five singers 1 dB over the whole orchestra (they were 1.9 dB under). The choir's part 1.5 dB under (its three singers add 2 dB).
  capSop: singer("capS", "soprano", 0.85),
  capAlt: singer("capA", "alto", 0.87),
  capTen: singer("capT", "tenor", 0.99),
  capBas: singer("capB", "bass", 0.98),
  capSopChoir: singer("capS", "soprano", 0.85 * CHOIR_TRIM, true),
  capAltChoir: singer("capA", "alto", 0.87 * CHOIR_TRIM, true),
  capTenChoir: singer("capT", "tenor", 0.99 * CHOIR_TRIM, true),
  capBasChoir: singer("capB", "bass", 0.98 * CHOIR_TRIM, true),
  capViolin: P({ osc: [{ wave: "saw", gain: 0.7 }, { wave: "sine", gain: 0.6 }], filter: { freq: 4.5, q: 0.7, env: 1.4, envDecay: 0.2 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.04, d: 0.2, s: 0.88, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.42, sample: "consortViolin", bow: STRING_BOW, one: {} }),
  capViola: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3.2, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.04, d: 0.2, s: 0.88, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.42, sample: "consortViola", bow: STRING_BOW, one: {} }),
  capOboe: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.4 }], filter: { freq: 4.2, q: 1.4, env: 1.2, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.4, sample: "baroqueOboe", bow: WIND_TONGUE, one: {}, wind: "baroqueOboe" }),
  capFlute: P({ osc: [{ wave: "sine" }, { wave: "triangle", octave: 1, gain: 0.15 }], amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.92, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.38, sample: "trialFlute", bow: WIND_TONGUE, one: {}, wind: "baroqueOboe" }),
  capBassoon: P({ osc: [{ wave: "reed" }, { wave: "sine", gain: 0.6 }], filter: { freq: 2.4, q: 1, env: 1.3, envDecay: 0.1 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.1 }, rec: { a: 0.03, d: 0.1, s: 0.95, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.85, sample: "trioBassoon", bow: WIND_TONGUE, one: {}, wind: "baroqueOboe" }),
  capTrumpet: P({ osc: [{ wave: "triangle", gain: 0.8 }, { wave: "saw", gain: 0.35 }, { wave: "sine", gain: 0.4 }], filter: { freq: 3.2, q: 1, env: 2.4, envDecay: 0.2 }, amp: { a: 0.02, d: 0.1, s: 0.9, r: 0.12 }, rec: { a: 0.018, d: 0.1, s: 0.92, r: 0.12 }, send: CAP_ORCH_SEND, level: 1.2, sample: "brassTrumpetMf", bow: BRASS_TONGUE, one: {} }),
  capTimpani: P({ osc: [{ wave: "triangle" }, { wave: "saw", octave: 1, gain: 0.3 }], filter: { freq: 14, q: 0.7, env: 3, envDecay: 0.06 }, amp: { a: 0.002, d: 0.5, s: 0, r: 0.3 }, send: CAP_ORCH_SEND, level: 0.9, sample: "capTimp", one: {} }),
  capContinuo: P({ osc: [{ wave: "saw", gain: 0.6 }, { wave: "triangle", gain: 0.6 }], filter: { freq: 3, q: 0.8, env: 1.6, envDecay: 0.15 }, amp: { a: 0.05, d: 0.2, s: 0.9, r: 0.12 }, rec: { a: 0.04, d: 0.2, s: 0.9, r: 0.1 }, send: CAP_ORCH_SEND, level: 0.55, sample: "consortCello", bow: STRING_BOW, one: {}, double: { patch: CONTINUO_ORGAN, level: 0.7, pan: 0.05 } }),
} satisfies Record<string, Patch>;
