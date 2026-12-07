/** The patch's types (Osc, Patch, Sing) and the sung vowels and consonants. Moved from sound.ts (code audit, Phase 2, D1119); move only. */
import type { SampledId } from "../sampled.ts";
import type { Wave } from "./waves.ts";
import type { BowEntry } from "./patch-tuning.ts";
import type { WindId } from "../wind-art.ts";

export interface Osc {
  wave: Wave;
  /** Cents off the note, and octaves. */
  detune?: number;
  octave?: number;
  gain?: number;
}

export interface Patch {
  osc: Osc[];
  /** A lowpass (or bandpass) at `freq` times the note's frequency (or Hz when `hz`), opened `env` times at the attack, closing over `envDecay` s; D294: `poles` 4, two in a row (24 dB an octave, a Moog ladder's slope, the resonance on the first); D302: `sweep`, the cutoff moving slowly with the clock by `octaves` either way at `rate` Hz (TOMITA). */
  filter?: { freq: number; hz?: boolean; q?: number; env?: number; envDecay?: number; type?: BiquadFilterType; poles?: 2 | 4; sweep?: { rate: number; octaves: number } };
  /**
   * D294: a Game Boy volume envelope (the pulse channels' NRx2): the note starts at `from` (of 15) and
   * falls one step every `period` 64ths of a second, abruptly as the hardware does, down to `to`, where
   * it holds (amp.s should be to / from).
   */
  steps?: { from: number; to: number; period: number };
  /** Attack, decay, sustain level, release (s). A pluck (sustain 0) dies away over `decay` (s, a time constant, longer low). */
  amp: { a: number; d: number; s: number; r: number };
  /** Vibrato: depth (cents), rate (Hz), how soon it comes (s). */
  vib?: { depth: number; rate: number; delay: number };
  /** Tremolo (amplitude), 0 to 1, at `rate`. */
  trem?: { depth: number; rate: number };
  /** Overdrive, 0 to 10. */
  drive?: number;
  /** A sung vowel: two formants (Hz). */
  vowel?: [number, number];
  /** Breath noise, 0 to 1. */
  breath?: number;
  /** D1191: the breath as air (above the note, patchNote: as BREATH_LAB.air) for this patch, whatever the switch: TOMITA's flute and whistle. */
  breathAir?: boolean;
  level: number;
  /** D190: played from recordings (sampled.ts) where they are loaded; the rest of the patch is its stand-in until then. */
  sample?: SampledId;
  /** D209: the pitch starts `cents` off and settles within `time` (s, a time constant): a lip's scoop, a pluck's twang, a slap's snap. */
  scoop?: { cents: number; time: number };
  /**
   * D297, a period preset's recorded note shaped as the console's envelope shaped its sample (without
   * it a recording plays as recorded): attack `a`, a fall to `s` of the peak (time constant `d`/3),
   * then, held, an exponential fall toward silence with time constant `fade` (s: the SNES's GAIN
   * "exponential decrease", a sustain that is not one), and `r` (s) to let go.
   */
  rec?: { a: number; d: number; s: number; fade?: number; r: number };
  /**
   * D297, MEGA FM: two-operator FM (the YM2612's way): a sine modulator at `ratio` times the note into
   * every oscillator's frequency, its index (the peak deviation over the modulator's frequency) from
   * `index` falling to `to` over `time` s (bright onset, mellower body); `rise`: first rising to
   * `rise.to` within `rise.time` s (a brass's blare); `mod2`: a second modulator, a fixed index (the
   * operator feedback's extra harmonics, which Web Audio cannot loop sample by sample). D302: `mod2.to`
   * and `time`, its index falling too (an e-piano's tine, a slap's click); `fb`, the modulator fed back
   * on itself (chip.ts feedback: its wave brighter, toward a sawtooth); `detune`, the modulator so many
   * cents off its ratio (the chip's DT1: the timbre beating slowly, not a unison's chorus).
   */
  fm?: { ratio: number; index: number; to: number; time: number; rise?: { to: number; time: number }; mod2?: { ratio: number; index: number; to?: number; time?: number }; fb?: number; detune?: number };
  /** D297: the oscillators' sum quantised to so many bits before the envelope (the YM2612's 9-bit DAC grain). */
  bits?: number;
  /** D297: a high-pass (Hz, 12 dB an octave) under the note (the presets' 120 Hz floor: no boom for a phone's limiter). */
  hp?: number;
  /** D297: the share of the note sent to its preset's own effect (Preset.fx: the echo or the hall); none, dry. */
  send?: number;
  /**
   * D297, SID 64: the sawtooth oscillators made pulses of a moving width (the SID's pulse-width
   * modulation): each sawtooth less itself delayed by `width` of a period, the width swinging by
   * `depth` either way at `rate` Hz (0: a fixed width). D305: `clock`, the swing following the clock
   * (continuous from note to note, as a free-running LFO; without it each note's own from its onset).
   */
  pwm?: { width: number; depth: number; rate: number; clock?: boolean };
  /**
   * D297, CHAMBER ORGAN: a pipe's speech: a breath of noise at the onset (band-passed about the
   * `at`th harmonic, peak `level` of the note's), gone within `time` s.
   */
  chiff?: { level: number; time: number; at: number };
  /**
   * D297, SWITCHED-ON and MODULAR: the analog drift: each note a little out of tune, by up to `cents`,
   * the offset wandering slowly with time (a sine of `rate` Hz over the clock, so a voice's notes move
   * together and each voice, its own rate, apart from the others).
   */
  drift?: { cents: number; rate: number };
  /** D302: a portamento (s) into a joined note, from the note before's pitch (Play.from): TOMITA's whistle, TRACKER's tone portamento. */
  slide?: number;
  /** D302, TOMITA's phased strings: two allpass stages swept with the clock between `lo` and `hi` Hz at `rate`, beside the dry sound. */
  phaser?: { rate: number; lo: number; hi: number };
  /** D302, TOMITA's theatrical stereo: the voice's place wandering by `depth` at `rate` Hz with the clock (within ±0.35). */
  autopan?: { rate: number; depth: number };
  /** D302, VOCAL SYNTH: a sung voice (chip.ts singNote, Sing). */
  sing?: Sing;
  /**
   * D302, SOLO VOICES: a sung recording's syllable (chip.ts sampledNote): a new syllable begun with its
   * consonant (`cons`, CONSONANTS: the voice opening from a lowpass, a plosive's burst), the pitch
   * scooped from `scoop` cents below to `over` above; joined, the vowel goes on, the pitch gliding from
   * the note before (Play.from); a phrase's end falls `fall` cents. D305: `messa`, a long note's
   * messa di voce (dB): from its written length alone (never the player's touch), a note of 0.9 s or
   * more swells by that much to two fifths of its length and eases to that much under by its end.
   */
  syllable?: { cons: Sing["cons"]; scoop: number; over: number; fall: number; messa?: number };
  /**
   * D1270 (trial), CAPELLA's singers: a recorded singer who sings the words (Play.sung: the syllable's vowel from its own recording
   * set, SampledInstrument.vowels; its consonants made around it, chip/vox-cons.ts; the breath before a phrase). `section`: the part
   * sung by a small choir: `n` more singers on the same recordings (each its own passages, a few cents and ms apart, a little softer).
   */
  vox?: { breath: number; cons: number; section?: { n: number; cents: number; lateMs: number; db: number; pan: number } };
  /**
   * D349, PIPE ORGAN: a pipe of one organ (chip.ts): a joined note's pipe still speaks (its own attack
   * and chiff: another pipe, not the same one going on; the organist joins by the release); the note
   * placed in the case by its key, not its voice (`case`: the C side, C D E F♯ G♯ A♯, that much to the
   * left of the voice's place, the C♯ side to the right, as a case's pipes stand); each key's pipe a
   * fraction of a cent from true (`cents`, fixed per key: one rank's pipes, not a voice wandering); the
   * player's note neither louder nor brighter (the same pipes); and on a phone `phoneOsc` added (a
   * pedal's upper ranks, which its small speaker hears).
   */
  pipe?: { case: number; cents: number; phoneOsc?: Osc[] };
  /**
   * D357: a synthesized rank sounding with this patch's note an octave below (chip.ts Chip.note, as one
   * note: `together`): the recorded plenum pedal's Subbass 16' (its recordings are at 8' pitch, measured).
   */
  under?: Patch;
  /**
   * D357, a reed's speech and body (the organ's Trompete; chip.ts patchNote): the pitch speaking `bloom`
   * cents flat and rising to true (time constant, s) as the tongue settles; a brief rattle of the tongue
   * on the shallot (the level beaten `rattle.depth` at `rattle.rate` Hz, gone within `rattle.time` s);
   * the resonator's formant (a peak at `formant` Hz, `q`, `db`); its compass (a low shelf at twice the
   * note: `compass.low` dB at C2 to `compass.high` at C6: full at the bottom, thinner at the top).
   * `share`: the reed's part of a chorus it sounds in (its gestures scaled by it: registration.ts).
   */
  reed?: { bloom: { cents: number; time: number }; rattle: { depth: number; rate: number; time: number }; formant: number; q: number; db: number; compass: { low: number; high: number }; share?: number };
  /**
   * D358 (docs/playback/SOUND-PRINCIPLES.md), one instrument or one ensemble (chip.ts oneInstrument): the
   * player's note is the band's (never louder, never brighter, let go alike). A keyboard's or a plucked
   * instrument's note placed by its key across the instrument (`span`: the pan from the lowest key `lo`
   * to the highest `hi`, about the voice's place; bass left, as the player sits), each key a fixed
   * fraction of a cent from true (`cents`: one instrument's strings, the same whoever plays them);
   * `courses`, a lute's paired strings (Play.choirs): the course's second string in unison (`unison`),
   * and below `split` an octave string (`octave`) in place of it.
   */
  one?: {
    span?: number;
    lo?: number;
    hi?: number;
    cents?: number;
    courses?: { split: number; unison: { gain: number; cents: number; delay: number; shelf: number }; octave: { gain: number; shelf: number; cents?: number } };
    /** D365: the keys below `from` lighter, easing over `over` semitones to `db` (a lute's bass courses against a guitar's low strings). */
    low?: { from: number; over: number; db: number };
  };
  /**
   * D358: a bowed string's joined note is a new bow stroke, not a slur (chip.ts sampledNote): the
   * recording entered `skip` s after its onset (some of the bow's bite kept, where a slur skips 0.25 s),
   * rising over `a` s while the note before crossfades out (the bow change's small dip). D427: the
   * player's bow change STRING_BOW_CHANGE, a slur STRING_SLUR (bowEntry, giveWayFall).
   */
  bow?: { skip: number; a: number; join?: BowEntry };
  /** D1174, D1177: CHORINHO's flute, played as a choro flautist plays it, by the piece (src/touch/choro-flute.ts); MECH.choroFlute "off" gives the old sound. */
  choroFlute?: boolean;
  /** D1177: a wind's detached note entered where its recording speaks (choro-flute.ts choroSkip), not in its slow swell from silence (PSYCH's flute); MECH.choroFlute "off" gives the old onsets. */
  speaks?: boolean;
  /** D1182: a wind played as its players play it, by the piece (src/touch/wind-art.ts WINDS: its articulation, tongue and vibrato); read only with MECH.windArt "piece". */
  wind?: WindId;
  /**
   * D365 (SOUND-PRINCIPLES.md §10): on a phone only, a high shelf of `db` from `hz` up (chip.ts sampledNote):
   * a bass instrument's upper partials, the band its small speaker gives, lifted (never its fundamental,
   * which only feeds the phone's limiter); the same for the band's notes and the player's.
   */
  /** D503: and `cut`, a high-pass (Hz) under it on a phone (a fundamental its speaker cannot give): it only fed its limiter (JAZZ QUARTET's bass). */
  phoneLift?: { hz: number; db: number; cut?: number };
  /** D502: on a phone only, a high-pass (Hz, 2 poles) under the useful range of a low instrument's fundamental there (BACH BRASS's bass). */
  phoneHp?: number;
  /**
   * D645: on a phone only, a harmonic exciter (chip.ts sampledNote, the "virtual bass" of a small speaker): the note's
   * low band (a lowpass at `lp` Hz) driven (`drive`) through a soft clip, its new upper harmonics high-passed (2 poles at
   * `hp` Hz: none of it under the speaker's band) and mixed in at `db` under the note; the bass line's fundamentals,
   * which the speaker cannot give, heard by their harmonics where it can. The band's notes and the player's alike.
   */
  phoneExcite?: { lp: number; drive: number; hp: number; db: number };
  /**
   * D430: a second instrument sounding the same note with this one (chip.ts Chip.note, as one note:
   * `together`), `level` of it: BAROQUE BAND's continuo harpsichord doubling the cello's bass line (it plays
   * only where the bass plays: it enters with it). `pan` its own seat (absolute, -1 to 1; absent: the
   * voice's), `late` seconds after the note (the harpsichordist a moment behind the cellist's bow, so its
   * pluck is heard as its own entrance, not a blur in the cello's attack); `phoneLevel` its level on a phone, where it differs.
   */
  double?: { patch: Patch; level: number; phoneLevel?: number; pan?: number; late?: number };
  /** D1275 (trial), CAPELLA's continuo: the violone's 16′, the line an octave below on its own instrument (chip/voice-note.ts). */
  sub?: { patch: Patch; level: number; phoneLevel?: number; pan?: number; late?: number };
  /**
   * D503, the vibraphone's motor (chip.ts sampledNote; the Iowa recordings are motor off): the resonators' discs
   * turning, the level beaten at `rate` Hz down to 1 - `depth`, coming in over `rise` s after the strike (the bar's
   * own attack is not beaten), its phase the audio clock's (one motor turns every disc); a struck note too. The
   * player's held note's SWAY sets its speed (touch-expr.ts holdMode "trem").
   */
  motor?: { rate: number; depth: number; rise: number };
  /** D503: a high shelf on every note of the patch (`db` from `hz`): JAZZ QUARTET's piano voiced a little brighter. */
  shelf?: { hz: number; db: number };
  /** D525: a send (its level) into the band's tape echo (chip.ts BAND_ECHO): KRAUTROCK's guitar, its repeats behind it (an effect: no note added). */
  echo?: number;
  /**
   * D504, ZELENKA TRIO: the instrument's compass (MIDI, inclusive): a note outside it played an octave nearer
   * (chip.ts Chip.note, `inCompass`), the band's and the player's alike; trio.ts chooses which voice each
   * instrument takes so that this happens as seldom as the music allows (and counts it).
   */
  compass?: { lo: number; hi: number };
  /**
   * D504: the basso continuo on this line: the instruments that join the bass (each `level` of it, its own
   * seat and a moment late), sounding only on the notes the piece's continuo script gives them (Play.continuo:
   * trio.ts, by the music's structure, never by the player's score). `octave`: on a strong beat (Play.continuo
   * "strong") the harpsichordist's left hand takes the octave below too, spread `spread` s from the bass up.
   */
  continuo?: readonly ContinuoPart[];
  /**
   * D504, a wind player's shading of a long note (the band's; the player's is the thumb's, Sounding.shape): a
   * note of `min` s or more swells by `db` to two fifths of its length and eases back by its end (to `db` under
   * where it is not joined on); the brightness follows it (`tone` dB of high shelf at the top of the swell).
   */
  swell?: { db: number; min: number; tone: number };
  /** D540: the lane of a band's chain (band-fx.ts ChainSpec.lanes) this patch's notes join: the organ's Leslie, the guitar's fuzz. */
  lane?: string;
  /**
   * TRIAL (CAPELLA's "performed better" A/B/C, inert unless a patch sets it): a section of `n` players on the line (chip/voice-note.ts
   * noteNow): the note and `n` - 1 more players on the same recordings, each a little out of tune (within ±`cents`), late (0 to
   * `lateMs`), softer or louder (within ±`db`) and beside the first (within ±`pan`), by a fixed hash of the note (no randomness from
   * run to run), the section as loud as the one player (each 1/√n); each further player entered a little later in its recording (`skip` s each) and let go first at the cap (Play.spare 3).
   * The band's notes only (never the player's own).
   */
  ensemble?: { n: number; cents: number; lateMs: number; db: number; pan: number; skip?: number };
  /**
   * TRIAL (as `ensemble`, inert unless set): each note a little different from the last, as no player repeats a note exactly (the
   * round-robin a sampler would have; one recording per note here): its onset within ±`ms`, its tuning within ±`cents`, its level
   * within ±`db` and its brightness within ±`tone` dB (the high shelf), by a fixed hash of the note. The band's notes only.
   */
  humanize?: { ms: number; cents: number; db: number; tone?: number; skipMs?: number; lead?: boolean };
  /**
   * TRIAL (as `ensemble`, inert unless set): the band's line of this instrument shaped by its phrases (bench/game/step.ts with
   * band-phrase.ts): a phrase runs between rests; its level rises to `peakDb` toward its middle and falls back by its end (an arch in
   * time, `startDb` and `endDb` at its ends). D1271's singers' phrasing for an instrument; never the player's own line.
   */
  phrase?: { peakDb: number; startDb?: number; endDb?: number; restBeats?: number };
}

/** D504: one instrument of a basso continuo (Patch.continuo). */
export interface ContinuoPart {
  patch: Patch;
  level: number;
  phoneLevel?: number;
  pan?: number;
  late?: number;
  octave?: boolean;
  spread?: number;
  /**
   * D590, a STAGED sound (ORCHESTRA & ORGAN): the part joins the line in unison from this stage of the piece's form on
   * (Play.stage, stage.ts: by the music's structure only, never the player's score), not by the continuo's script.
   */
  from?: number;
  /** D590: and until this stage (exclusive): the winds give way to the organ (a phone's cap of 18 sustained notes, D249, held). */
  until?: number;
}

/**
 * D302, VOCAL SYNTH: a singing voice by formant synthesis (chip.ts singNote), after the character
 * singing synthesizers' manner: a glottal source (SHAPES.glottal) and breath noise through five
 * formants in parallel (VOWELS: the vowel `vowel` of the voice type `type`, scaled by `size`: under 1
 * a larger vocal tract, over 1 a smaller, younger one); each new syllable begun with its consonant
 * (`cons`: "l", "d", "n", "r" or "m": the formants coming from the consonant's into the vowel's, a
 * plosive's burst, a nasal's murmur, a tap's dip), the pitch scooped up from `scoop` cents below to
 * `over` cents above and settling (the onset's "shakuri"), the vibrato late (Patch.vib); a joined note
 * no new syllable: the vowel goes on, the pitch glides from the note before (Play.from) with the same
 * small overshoot; at a phrase's end (Play.final) the pitch falls `fall` cents as the voice lets go;
 * `breath` the breathiness (0-1); `ring` a lift (dB) about 3 kHz, the bright, forward "idol" timbre
 * (and the band a phone's speaker gives best).
 */
export interface Sing {
  vowel: Vowel;
  type: VoiceType;
  size: number;
  cons: "l" | "d" | "n" | "r" | "m";
  scoop: number;
  over: number;
  fall: number;
  breath: number;
  ring: number;
  /** D304: a lowpass (Hz, 12 dB an octave) over the voice: nothing glitters above the singer's formants. */
  top?: number;
  /** D304: the formants' bandwidths times this (over 1: lower Qs, a softer, less "ringing" vowel). */
  bw?: number;
  /** D304: dB on F3-F5 (the singer's formant: under 0 less brassy). */
  upper?: number;
  /**
   * D305: the first formant tuned to the pitch where the pitch rises past it (a soprano opening her jaw
   * on high notes: F1 kept `tune` times f0 at least; Sundberg; Joliveau, Smith and Wolfe 2004 measured
   * sopranos tuning their first resonance to f0 above about 400-500 Hz).
   */
  tune?: number;
  /** D305: an aspirated onset: this much more breath at a new syllable, gone within about 60 ms. */
  aspirate?: number;
}
export type Vowel = "a" | "e" | "i" | "o" | "u";
export type VoiceType = "soprano" | "alto" | "tenor" | "bass";
/**
 * D302: five formants (Hz, dB, bandwidth Hz) of each vowel sung by each voice type: the classic
 * singing-voice formant table of formant synthesis (as tabulated in the Csound manual's appendix of
 * formant values), rounded.
 */
export const VOWELS: Record<VoiceType, Record<Vowel, [number, number, number][]>> = {
  soprano: {
    a: [[800, 0, 80], [1150, -6, 90], [2900, -32, 120], [3900, -20, 130], [4950, -50, 140]],
    e: [[350, 0, 60], [2000, -20, 100], [2800, -15, 120], [3600, -40, 150], [4950, -56, 200]],
    i: [[270, 0, 60], [2140, -12, 90], [2950, -26, 100], [3900, -26, 120], [4950, -44, 120]],
    o: [[450, 0, 70], [800, -11, 80], [2830, -22, 100], [3800, -22, 130], [4950, -50, 135]],
    u: [[325, 0, 50], [700, -16, 60], [2700, -35, 170], [3800, -40, 180], [4950, -60, 200]],
  },
  alto: {
    a: [[800, 0, 80], [1150, -4, 90], [2800, -20, 120], [3500, -36, 130], [4950, -60, 140]],
    e: [[400, 0, 60], [1600, -24, 80], [2700, -30, 120], [3300, -35, 150], [4950, -60, 200]],
    i: [[350, 0, 50], [1700, -20, 100], [2700, -30, 120], [3700, -36, 150], [4950, -60, 200]],
    o: [[450, 0, 70], [800, -9, 80], [2830, -16, 100], [3500, -28, 130], [4950, -55, 135]],
    u: [[325, 0, 50], [700, -12, 60], [2530, -30, 170], [3500, -40, 180], [4950, -64, 200]],
  },
  tenor: {
    a: [[650, 0, 80], [1080, -6, 90], [2650, -7, 120], [2900, -8, 130], [3250, -22, 140]],
    e: [[400, 0, 70], [1700, -14, 80], [2600, -12, 100], [3200, -14, 120], [3580, -20, 120]],
    i: [[290, 0, 40], [1870, -15, 90], [2800, -18, 100], [3250, -20, 120], [3540, -30, 120]],
    o: [[400, 0, 40], [800, -10, 80], [2600, -12, 100], [2800, -12, 120], [3000, -26, 120]],
    u: [[350, 0, 40], [600, -20, 60], [2700, -17, 100], [2900, -14, 120], [3300, -26, 120]],
  },
  bass: {
    a: [[600, 0, 60], [1040, -7, 70], [2250, -9, 110], [2450, -9, 120], [2750, -20, 130]],
    e: [[400, 0, 40], [1620, -12, 80], [2400, -9, 100], [2800, -12, 120], [3100, -18, 120]],
    i: [[250, 0, 60], [1750, -30, 90], [2600, -16, 100], [3050, -22, 120], [3340, -28, 120]],
    o: [[400, 0, 40], [750, -11, 80], [2400, -21, 100], [2600, -20, 120], [2900, -40, 120]],
    u: [[350, 0, 40], [600, -20, 80], [2400, -32, 100], [2675, -28, 120], [2950, -36, 120]],
  },
};
/**
 * D302: where each consonant's formants start (F1, F2, F3 in Hz for a man's voice, scaled with the
 * singer; F4, F5 the vowel's), how long it takes (s), how much of the voice sounds through it, its
 * burst (a plosive's or a tap's noise), and (SOLO VOICES) the lowpass (Hz) a recorded voice opens from.
 */
export const CONSONANTS: Record<Sing["cons"], { f: [number, number, number]; time: number; voiced: number; burst: number; open: number }> = {
  l: { f: [360, 1000, 2600], time: 0.05, voiced: 0.4, burst: 0, open: 900 },
  // (D304: the d's and the r's bursts softer: 0.5 and 0.12 rang on every note as clicks.)
  d: { f: [300, 1700, 2600], time: 0.035, voiced: 0, burst: 0.16, open: 900 },
  n: { f: [260, 1250, 2500], time: 0.055, voiced: 0.35, burst: 0, open: 500 },
  r: { f: [350, 1500, 2300], time: 0.025, voiced: 0.25, burst: 0.05, open: 1200 },
  m: { f: [260, 900, 2300], time: 0.055, voiced: 0.3, burst: 0, open: 450 },
};
