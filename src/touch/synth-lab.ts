/**
 * D1170, BATCH 3 ROUND TWO: THE BOLDER DESIGNS AS SWITCHABLE CANDIDATES (MECH.synth, developer view only, OFF for every player).
 * The owner (1 Dec 2026, on D1159's page): the gestures "a bit too shy"; "Let's be more creative"; "We have to try out as many things
 * as possible in the next listening page". Each gesture of each Batch 3 sound has candidates; SYNTH_LAB names the one in use (the
 * defaults are my picks, the listening page renders the others by setting it). Nothing here sounds unless MECH.synth is on.
 *
 * SWITCHED-ON
 *   flick: "spit" (D1158, the owner: "more like a glitch") · "scoop" (a portamento glide into the note from the previous written
 *          note, Carlos's Moog glide; the owner: "acceptable as an option") · "bloom" (a slow filter "wow" opening over a quarter
 *          second, a detuned second oscillator thickening as it opens) · "twoWay" (toward the strong side the scoop, toward the soft
 *          side the bloom)
 *   push:  "biquad" (D1158: the patch's own filter ±1.5 octaves) · "ladder" (a Moog ladder: four saturating poles, resonance up to
 *          the edge of self-oscillation, drive; ±3 octaves, slow) · "morph" (a multimode state-variable filter: toward the soft
 *          side a resonant lowpass going down, toward the strong side lowpass → bandpass → highpass, the Oberheim manner) · "phaser"
 *          (six all-pass stages swept slowly, deeper and higher the further the push, Jarre's colour)
 *   shake: "wheel" (D1158: vibrato) · "graded" (gentle: vibrato; harder: sample-and-hold, the filter jumping to random places on
 *          each sixteenth of the beat; hardest: a rhythmic gate on the sixteenths, the same pitch) · "ring" (gentle vibrato, harder
 *          sample-and-hold, hardest ring modulation: the big-timbre example)
 * GAME BOY
 *   flick: "sweep" (the console's sweep unit: from an octave up down into the note, 60 ms) · "echo" (the delayed echo: the same
 *          note repeated three times on the eighth of the beat, each quieter; no new pitch) · "blip" (CLASSIC CHIP's semitone blip)
 *   push:  "dutyCrush" (toward the strong side the duty narrowing 50 → 25 → 12.5%, toward the soft a bit-crusher, 4 bits down to 2)
 *   shake: "auto" (a fugue: "same"; any other piece: "chord") · "same" (tremolo, then a stutter on the sixteenths: one pitch) ·
 *          "chord" (tremolo, then a fast chip arpeggio through the notes the band is sounding at that moment, within an octave
 *          and a half of the player's note: only pitches written and sounding; none near, the stutter)
 * TOMITA
 *   flick: "scoop" (as SWITCHED-ON's) · push: "echo" (the space echo's presence: toward the strong side the send up to six times,
 *          toward the soft side dry) · shake: "wheel" (the whistle's vibrato deeper, to 45 cents)
 * BIG ("the owner: put examples of big timbre changes"): `big` widens SWITCHED-ON's push (the ladder's resonance into
 * self-oscillation, drive ×3) and the shake's top stage.
 *
 * D1178, ROUND THREE (the owner, 1 Dec 2026, on round two's page: "A Moog ladder. Scoop. Graded but i still found it too shy";
 * GAME BOY "Echo", "Duty and crush", "No tremolo, but directly stutter from the beginning, but a cooler stutter that reaches
 * arpeggiator-likeness?", the chorale's arpeggio "super cool … this seems like what shaking ought always do on gameboy"; TOMITA's
 * echo, scoop and vibrato "too shy", "not well designed"; "be more creative"). The picks are the defaults; new candidates:
 *   SWITCHED-ON shake "graded2": vibrato to 50 cents (from 0), then sample-and-hold of the ladder two octaves either way with its
 *          resonance raised (the computer bleeps), then a full gate on the sixteenths over it; the stages reached sooner (0.3, 0.6).
 *   GAME BOY shake "arp": no tremolo; a stutter on the eighths, then the sixteenths, then an arpeggiator on the sixteenths up
 *          through the notes the band is sounding (each step re-struck), then the chip's chord blur (a step every 1/30 s); in every
 *          piece, fugues too (the owner's question; only written, sounding pitches; none near: the stutter goes on).
 *   TOMITA push "throw": toward the strong side a tape echo thrown across the stereo field (ping-pong on the dotted eighth and
 *          the quarter, feedback to 0.72, the tape's wow, each repeat darker and thinner, ringing on past the note); toward the
 *          soft side the note goes into the distance (its highs closing to 900 Hz, the space's reverb and echo up to eight times).
 *          flick "swoop": the note swoops up from an octave below (or from the previous written note), overshoots by 60 cents and
 *          settles, a resonant band sweeping up through its harmonics, and a burst of the space echo.
 *          shake "rotary": gentle a theremin's wide vibrato (to 70 cents); harder a rotating speaker (its pitch, level and tone
 *          turning together at 6.5 Hz); hardest the rotor at 9 Hz with the tape echo whirling it into space.
 */
export interface SynthLab {
  son: { flick: "spit" | "scoop" | "bloom" | "twoWay"; push: "biquad" | "ladder" | "morph" | "phaser"; shake: "wheel" | "graded" | "graded2" | "ring"; big: boolean };
  gb: { flick: "sweep" | "echo" | "blip"; push: "dutyCrush"; shake: "auto" | "same" | "chord" | "arp" };
  tom: { flick: "scoop" | "swoop" | "none"; push: "echo" | "throw"; shake: "wheel" | "rotary" };
}
export const LAB_DEFAULTS: SynthLab = {
  son: { flick: "scoop", push: "ladder", shake: "graded2", big: false },
  gb: { flick: "echo", push: "dutyCrush", shake: "arp" },
  tom: { flick: "swoop", push: "throw", shake: "rotary" },
};
/** The candidates in use (the listening page's renders set it; the game uses the defaults). */
export const SYNTH_LAB: SynthLab = structuredClone(LAB_DEFAULTS);
export function setLab(patch: { son?: Partial<SynthLab["son"]>; gb?: Partial<SynthLab["gb"]>; tom?: Partial<SynthLab["tom"]> }) {
  Object.assign(SYNTH_LAB.son, LAB_DEFAULTS.son, patch.son ?? {});
  Object.assign(SYNTH_LAB.gb, LAB_DEFAULTS.gb, patch.gb ?? {});
  Object.assign(SYNTH_LAB.tom, LAB_DEFAULTS.tom, patch.tom ?? {});
}

/** The numbers (starting points, measured by tools/touch/gesture/calib-synth.cjs before the owner hears them). */
export const LAB = {
  /** The scoop: from the previous note (at most an octave away; none or the same note: from a whole tone below), gliding with this time constant (s). */
  scoop: { maxCents: 1200, fallback: -200, tau: 0.07 },
  /** The bloom: the cutoff from `from` cents down, rising past the note's own by `over` at `peakS`, settling with `tau`; the unison's detune and level. */
  bloom: { from: -2400, over: 700, peakS: 0.28, tau: 0.3, unisonCents: 14, unison: 0.55 },
  /** The ladder: octaves either way, the resonance (0..4, 4 the edge of oscillation) at rest and at full, the drive; `big` the wider set. */
  ladder: { octUp: 3, octDown: 3.5, rest: 2, res: [0.3, 3.3] as const, drive: [1, 2.5] as const, tau: 0.22, bigRes: 3.95, bigDrive: 7 },
  /** The multimode filter: octaves down on the soft side, Q at rest and full. */
  morph: { octDown: 3.5, q: [0.7, 7] as const, tau: 0.22 },
  /** The phaser: stages, its centre's range (× the pitch), the sweep's rate and depth (cents), the wet share at full. */
  phaser: { stages: 6, lo: 1.5, hi: 14, rate: 0.35, depth: 1500, wet: 1, tau: 0.22 },
  /** The graded shake's thresholds: vibrato alone below `snh`, sample-and-hold from it, the gate (or the ring) from `gate`. */
  shake: { snh: 0.4, gate: 0.72, snhCents: 1500, gateDepth: 0.85, gateDuty: 0.55, ringRatio: 1.414, ring: 0.9, vibCents: 30 },
  /** GAME BOY: the sweep (cents, s), the echo (repeats, gain each), the crusher's bits at half and full push, the tremolo, the arpeggio's step (s). */
  gb: { sweepCents: 1200, sweepS: 0.06, echoes: 3, echoGain: 0.45, bits: [4, 2] as const, tremHz: 9, arpStep: 1 / 30, stutterDecay: 0.05 },
  /** TOMITA: the echo's send at full push (× the patch's), the dry trim at full, the vibrato. */
  tom: { sendMax: 6, dryDb: -0.5, vibCents: 45 },
  /** D1178 SWITCHED-ON graded2: the stages' thresholds, the vibrato, the sample-and-hold's reach (cents) and the resonance it adds, the gate. */
  graded2: { snh: 0.3, gate: 0.6, vibCents: 50, snhCents: 2400, snhRes: 2.2, gateDepth: 1, gateDuty: 0.5 },
  /** D1178 GAME BOY arp: the stages' thresholds (eighths, sixteenths, the arpeggiator, the chord blur), the stutter's decay (× the step). */
  arp: { eighths: 0.05, sixteenths: 0.35, arpeggio: 0.6, blur: 0.85, decay: 0.35, floor: 0.12 },
  /** D1178 TOMITA: the throw (times × the beat, feedback, wow, wet at full), the distance (lowpass Hz at full, the space's send ×), the swoop, the rotary. */
  throw: { left: 0.75, right: 1, feedback: 0.72, wowHz: 0.55, wowS: 0.004, wet: 0.75, lp: 2600, hp: 350, keepS: 5, distLp: 900, distSend: 8, dryDb: -2 },
  swoop: { fromCents: -1200, overCents: 60, upS: 0.1, settleTau: 0.05, sweepFrom: 1.2, sweepTo: 7, sweepQ: 7, sweep: 3, burst: 6, burstS: 0.45 },
  rotary: { vibCents: 70, vibHz: 5.6, slowHz: 6.5, fastHz: 9, dopplerCents: 30, trem: 0.85, wob: 1800, whirl: 0.6 },
} as const;

/** D1178: the breath's colour (patchNote's breath noise; the owner: "a weird low hiss"): "pitch" today's (a band at twice the pitch, so a
 * low note's breath is a low rush), "air" (above max(1.2 kHz, 1.2 × the pitch), centred at max(3 kHz, 2 × the pitch), each note's noise
 * from its own place in the loop). A listening-page switch: today's stays until the owner hears it. */
export const BREATH_LAB: { air: boolean } = { air: false };

/** A small seeded random (the sample-and-hold's steps: the same every render). */
export function seeded(seed: number): () => number {
  let s = Math.floor(seed * 9973) % 2147483647 || 1;
  return () => ((s = (s * 48271) % 2147483647) / 2147483647);
}

/**
 * D1180: a synthesized note stopped by the thumb (patchNote's stop) cancelled its envelope with cancelAndHoldAtTime; with some
 * envelopes Chrome holds the wrong level (TOMITA's flute: from full to almost nothing within 20 ms of the stop, measured), so the
 * old note is cut, not released: a click, with a low thump from the waveform's jump, heard at the next note's attack (the owner:
 * "a kind of low frequency click sound"). `smooth`: the envelope's level at the stop worked out from its own schedule and released
 * from there. A listening-page switch, off until the owner hears it. D1194 (the owner, 1 Dec 2026: "all waiting for my ear is
 * approved"): on for every note, the game's and the Lab's (a bug fix); `false` brings back today's stop.
 */
export const STOP_LAB: { smooth: boolean } = { smooth: true };

/**
 * D1287, TOMITA'S TRILLS (the owner, 2 Dec 2026: "horrible … we keep on finding problems with trills in the game"). Measured: a synthesized
 * note shorter than its attack plus 20 ms had its release scheduled before its rise (patch-note.ts relAt past the note's end), so the
 * envelope ran in the wrong order: TOMITA's choir and strings (attacks of 0.12 and 0.1 s) sounded nothing for a mordent's two quick notes
 * and its trill notes, then a late blip at full level cut by the oscillator's stop (a click); the flute likewise in part; the whistle's
 * notes each scooped from 45 cents flat and swelling over 30 ms, so a mordent smeared into one pitch, each repeated in the tape echo.
 * `fit`: a short note's attack at most 40% of it, its release inside it (every synthesized patch's notes, the player's too).
 * `oneTone`: a band ornament on a sustained synthesized patch played as a synthesist plays it, one held tone whose pitch moves from note to
 * note (Play.steps, a glide of `glide` s at most): the envelope, the scoop and the echo's onset once. Listening-page switches, off.
 */
// D1288 (the owner, 2 Dec 2026: "C is best, ship it"): both on; `oneTone` on TOMITA's patches only (`oneToneSounds`: the sound heard), `fit` on every synthesized patch (a bug fix).
export const SYNTH_TRILL: { fit: boolean; oneTone: boolean; glide: number; oneToneSounds: string[] } = { fit: true, oneTone: true, glide: 0.012, oneToneSounds: ["tomita"] };

/**
 * Dnew-capella-voice-1 (owner chose D, 6 Dec; the default for every sung patch, not a switch): CAPELLA's singers made more musical (docs/reviews/capella-voice.md). Setting air 0, vib 1, vibDelay null, legato false gives the old sound A (tests only).
 * `air`: the air the 16 kHz / 7 kHz recordings lost (an exciter on each sung note: the voice above 3 kHz made to ring above 7 kHz, mixed at
 * `air` of the note's level) and `bright` dB of the singer's upper formants (a shelf at 4.5 kHz). `vib`: the vibrato's depth (1 today's) and
 * `vibDelay` (s) where it starts (today's: the patch's 0.55 s). `legato`: a syllable's vowel held into the next syllable's consonant (the
 * consonant the articulation, not a silence); a written rest or a breath (a gap over `legatoMax` s) kept.
 */
export const VOICE_LAB: { air: number; bright: number; vib: number; vibDelay: number | null; legato: boolean; legatoMax: number } = { air: 1, bright: 0, vib: 1.8, vibDelay: 0.2, legato: true, legatoMax: 0.4 };
