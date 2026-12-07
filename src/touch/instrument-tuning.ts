/**
 * D327: each sound its own tuning, after historical practice (the owner: "each instrument/preset its own
 * default temperament and pitch"). ⚙ TUNING's first choice, INSTRUMENT DEFAULT, takes it from this one
 * table (change a row here); any other choice is a temperament at a pitch of A, kept for every sound.
 *   HARPSICHORD, ORGAN: Werckmeister III (1691), the well temperament most cited for German keyboards
 *     of Bach's time, at A = 415, the "baroque pitch" period-instrument keyboards use today (Bach's own
 *     pitches varied: Chorton for the organ, Kammerton about a semitone lower elsewhere).
 *   SOLO VOICES: Vallotti (c. 1750), the milder well temperament ensembles of singers with continuo
 *     often use, at A = 415.
 *   PIANO, VOCAL SYNTH, the consoles and synthesizers: equal temperament at A = 440, their own world.
 */
import { PITCHES, TEMPERAMENTS } from "./tuning.ts";
import { RETIRED } from "./sound.ts";

export interface TuningAt {
  /** The temperament (tuning.ts TEMPERAMENTS id). */
  id: string;
  /** The pitch of A (Hz). */
  a: number;
}

/** The table: a sound (sound.ts preset id) → its tuning. A sound not named: TUNING_FALLBACK. */
export const INSTRUMENT_TUNING: Readonly<Record<string, TuningAt>> = {
  harpsichordSampled: { id: "werckmeister", a: 415 },
  chamberOrgan: { id: "werckmeister", a: 415 },
  organSampled: { id: "werckmeister", a: 415 },
  pianoSampled: { id: "equal", a: 440 },
  pianoB1: { id: "equal", a: 440 },
  pianoB2: { id: "equal", a: 440 },
  soloVoices: { id: "vallotti", a: 415 },
  vocalSynth: { id: "equal", a: 440 },
  // D358: the trial presets: a baroque string band at A = 415 (Vallotti, as the singers); a fretted lute near equal, at 415.
  stringConsort: { id: "vallotti", a: 415 },
  // D1376: DDSP STRINGS and DDSP STRINGS + YOU: MIDI-DDSP sings at A = 440 equal (the recordings), so the live line too.
  ddspStrings: { id: "equal", a: 440 },
  ddspYou: { id: "equal", a: 440 },
  // D430: BAROQUE BAND as the consort (its harpsichord with it).
  baroqueBand: { id: "vallotti", a: 415 },
  // D504: ZELENKA TRIO at chamber pitch (A = 415, Vallotti, as the baroque band).
  oboeTrio: { id: "vallotti", a: 415 },
  // D502: BACH BRASS as the band (Kammerton: a baroque brass choir at A = 415).
  bachBrass: { id: "vallotti", a: 415 },
  // D503: JAZZ QUARTET: a vibraphone and a modern grand, tuned equal at A = 440.
  jazzQuartet: { id: "equal", a: 440 },
  // D520: SALSA: a modern band with a grand, equal at A = 440.
  salsa: { id: "equal", a: 440 },
  // D522: CHORINHO likewise.
  chorinho: { id: "equal", a: 440 },
  abbeyRoad: { id: "equal", a: 440 },
  beatles: { id: "equal", a: 440 }, // D1262
  krautrock: { id: "equal", a: 440 },
  bossaNova: { id: "equal", a: 440 },
  // D524: PET SOUNDS: a 1966 Hollywood session, equal at A = 440.
  // D588, D589: VAUDEVILLE (a 1930s pit band) and FLUTE & HARP (Debussy's trio's instruments): modern, equal at A = 440.
  vaudeville: { id: "equal", a: 440 },
  accordion: { id: "equal", a: 440 }, // D1263: a concert accordion's own tuning (equal, 440-442); other tunings (Dellarole's 415, Kujala's Lehman) a question for the owner
  fluteHarp: { id: "equal", a: 440 },
  // D590: ORCHESTRA & ORGAN: the strings, the winds and the church's organ at A = 440, equal (a modern orchestra with its organ).
  orchestraOrgan: { id: "equal", a: 440 },
  // D1270 (trial): CAPELLA at Kammerton, A = 415, Vallotti (as the period bands); CAPELLA 440 the same at today's pitch, for comparison.
  capella: { id: "vallotti", a: 415 },
  capellaChoir: { id: "vallotti", a: 415 },
  capella440: { id: "vallotti", a: 440 },
  // D1318: CAPELLA · RECORDED (the recorded Gloria) as its band was rendered: A = 415, Vallotti.
  capellaRec: { id: "vallotti", a: 415 },
  // D1360: POP CHOIR as its singers were rendered: A = 440, equal.
  popChoir: { id: "equal", a: 440 },
};
/** Every other sound (the consoles, the synthesizers): equal temperament, A = 440. */
export const TUNING_FALLBACK: TuningAt = { id: "equal", a: 440 };

/** The player's choice: INSTRUMENT DEFAULT, or a temperament at a pitch (for every sound). */
export type TuningPref = "instrument" | TuningAt;

export const instrumentTuning = (sound: string): TuningAt => INSTRUMENT_TUNING[sound] ?? INSTRUMENT_TUNING[RETIRED[sound] ?? ""] ?? TUNING_FALLBACK;

/** The tuning in force for a sound under a choice. */
/**
 * D1173: a piece's own tuning on a sound, where it differs from the sound's: the organ fugues on PIPE ORGAN at Chorton, A = 465, Werckmeister
 * III (the owner's pick, D1156: the pitch of Bach's Leipzig organs, about a semitone above today's 440).
 */
export const PIECE_TUNING: Readonly<Record<string, Readonly<Record<string, TuningAt>>>> = Object.fromEntries(
  // D2022: and the big preludes, toccatas and fugues on the same full organ (at the same Chorton).
  ["bwv537", "bwv542", "bwv543-2", "bwv544", "bwv578", "bwv531-1", "bwv531-2", "bwv533-1", "bwv533-2", "bwv536-1", "bwv536-2", "bwv540-1", "bwv540-2", "bwv549-1", "bwv549-2", "bwv565", "bwv568", "bwv569", "bwv572"].map((id) => [id, { chamberOrgan: { id: "werckmeister", a: 465 } }]),
);
export const resolveTuning = (pref: TuningPref, sound: string, piece?: string): TuningAt => (pref === "instrument" ? ((piece ? PIECE_TUNING[piece]?.[sound] : undefined) ?? instrumentTuning(sound)) : pref);

/** A stored value read as a choice (anything unknown: INSTRUMENT DEFAULT). */
export function tuningPrefOf(v: unknown): TuningPref {
  if (v && typeof v === "object") {
    const { id, a } = v as Partial<TuningAt>;
    if (typeof id === "string" && TEMPERAMENTS.some((t) => t.id === id) && (PITCHES as readonly unknown[]).includes(a)) return { id, a: a as number };
  }
  return "instrument";
}

/** The select's value for a choice: "instrument" or "werckmeister@415". */
export const tuningValue = (p: TuningPref): string => (p === "instrument" ? "instrument" : `${p.id}@${p.a}`);
export const tuningOfValue = (v: string): TuningPref => {
  const [id, a] = v.split("@");
  return tuningPrefOf({ id, a: Number(a) });
};

/** "WERCKMEISTER III · A415" (a temperament's parenthesis dropped: "LEHMAN"). */
export const tuningShort = (t: TuningAt): string => `${(TEMPERAMENTS.find((x) => x.id === t.id) ?? TEMPERAMENTS[0]).name.replace(/ \(.*\)$/, "")} · A${t.a}`;
