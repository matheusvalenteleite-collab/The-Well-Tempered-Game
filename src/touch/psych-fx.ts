/**
 * D1199, PSYCH'S GUITAR PLAIN AT THE TAP, ITS EFFECTS BY GESTURE (the owner, 28 Nov 2026: "the psych guitar seems too much at its
 * basic sound. Things like delay and big effects ought to be such that you can add them by doing horizontal and vertical things,
 * but not immediately on by simply tapping"; prototype behind PSYCH_FX.on, OFF for every player until the owner has heard it).
 *
 * On the player's fuzz guitar (KRAUTROCK v2's k2Fuzz, rockGuitar2) with the guitarist's hands (MECH.guitar), each note has its own
 * pedalboard in place of the band lane's fuzz (chip/psych-fx-note.ts; the note joins the lane "guitarFx", the lane's place only):
 * - THE TAP: today's light crunch (D1106: the lane's fuzz, which at a guitar's level barely clips) without the lane's echo. Plain.
 * - THE PUSH (the thumb held sideways from its landing, as the bend: Batch 2's quarter-tone bend kept) STEPS ON THE FUZZ in proportion:
 *   the crunch crossfaded into the same pedal driven hard (FUZZ: a real fuzz's buzz and sustain), levelled to the tap.
 *   The fuzz stays where the push took it for the rest of the note (a pedal stepped on, not a knob held: the bend can come back to
 *   pitch while the fuzz sustains).
 * - THE SHAKE (to and fro about the push: Batch 2's vibrato kept) ROCKS A WAH: its depth the shake's energy (the synth hands' reader),
 *   its pedal following the thumb's own swing (heel at one end of the swing, toe at the other), so the wah talks in the hand's rhythm.
 * - THE LONG HOLD GROWS A TAPE ECHO: TOMITA's throw (D1178, the owner: "i specially like the echo space delay features"), a ping-pong
 *   tape echo on the beat, its return silent for the first ECHO.startS of a note, then opening to full by ECHO.fullS: taps stay plain.
 * - A SLIDE is the same string glided (D1064): smeared by whatever echo the note has. A JOIN (hammer-on, pull-off) carries the fuzz and
 *   the echo on from the note before (the pedals stay down through a phrase); a fresh tap after a gap starts plain again.
 * - THE LIFT lets the echo ring out (ECHO.ringS), the repeats dying on the tape; the fuzz and the wah end with the string.
 * Colour and sustain, never level (D508): each stage levelled (the trims, measured on the phone model: DECISIONS D1199).
 */

/** The switch (developer view and renders only until the owner has heard it). */
export const PSYCH_FX = { on: false };

/**
 * The plain tap: the band lane's own light crunch, per note (band-fx.ts krautrock's guitar lane, D1106's numbers: into it IN dB, the
 * clip DRIVE, TONE, LEVEL, after it OUT dB): today's tap exactly, without the lane's echo.
 */
export const CRUNCH = { inDb: 10, drive: 2.5, tone: 2600, level: 0.06, outDb: 16.3 };
/**
 * The fuzz the push steps on: the same pedal driven hard (IN dB more into the clip, its TONE a little higher: a Fuzz Face's sustain
 * and buzz), levelled to the plain tap by OUT dB (measured on the phone model, the notes' first half second: DECISIONS D1199).
 */
export const FUZZ = { inDb: 34, drive: 3, tone: 3200, level: 0.06, outDb: 4.2 };
/** How fast the fuzz follows a push (s, a time constant) and how much push brings it all (the push's own 0..1, HANDS.span half the bar). */
export const FUZZ_STEP = { tau: 0.05, full: 0.6 };
/**
 * The wah, bold (D1240, the owner on D1199's page: "wah wah too discreet. shaking horizontally is the hardest mechanic to do ... so
 * it's gotta have a more noticeable effect"): after the pedals, a Cry Baby's resonant band (a bandpass of Q, swept HEEL to TOE Hz, log) taking over
 * from the dry guitar as the shake grows (equal power), made up by MAKEUP dB (measured: level with the dry note on the phone
 * model). The depth is the shake's energy × GAIN (a modest shake is the whole pedal), within TAU s; the pedal follows the thumb's
 * swing about its average (SWING bar widths either way the whole travel), within PEDAL_TAU s. While it talks the echo's return is
 * ducked by DUCK × the depth (its repeats, of earlier places of the pedal, smeared the sweep: measured).
 */
export const WAH = { heel: 320, toe: 2400, q: 5, makeupDb: 12, duck: 0.7, gain: 2.5, tau: 0.04, pedalTau: 0.012, swing: 0.03, avgTau: 0.25 };
/**
 * The echo (TOMITA's throw for a guitar): LEFT and RIGHT × the beat, the repeats between HP and LP, the tape's wow, regenerating at
 * FB from the pick on (the attack's repeats circulating on the tape, unheard); what the hold opens is the return: silent until
 * STARTS s into the note, WET at FULLS; after the lift it rings RINGS s.
 */
export const ECHO = { left: 0.75, right: 1, hp: 300, lp: 2600, wowHz: 0.55, wowS: 0.004, wet: 0.45, fb: 0.55, startS: 0.3, fullS: 1.6, ringS: 5 };

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0);

/** The echo's share (0..1) `heldS` into a note that began with `carry` of it (a join's). */
export function echoAt(heldS: number, carry = 0): number {
  const grown = clamp01((heldS - ECHO.startS) / (ECHO.fullS - ECHO.startS));
  return Math.max(clamp01(carry), grown);
}
/** The fuzz's share (0..1) for a push (either way, 0..1). */
export const fuzzOf = (push: number): number => clamp01(Math.abs(push) / FUZZ_STEP.full);
/** The wah pedal's frequency (Hz) at `pos` (0 the heel .. 1 the toe). */
export const wahHz = (pos: number): number => WAH.heel * (WAH.toe / WAH.heel) ** clamp01(pos);

/** What a note's pedalboard is told (Sounding.guitar's "fx"): the push's fuzz (0..1, latched by the note), the shake's depth, the pedal's place. */
export interface FxRead {
  fuzz: number;
  wah: number;
  pos: number;
}

/**
 * The reading for one held thumb: the fuzz latched at the push's highest while the thumb is down (its slides keep the pedal down;
 * the engine latches each note's too), the wah's pedal from the thumb's swing about its slow average. Pure; the caller's clock (ms).
 */
export class FxHand {
  private avg: number;
  private lastT: number;
  private fuzzMax = 0;
  constructor(tMs: number, x: number) {
    this.avg = clamp01(x);
    this.lastT = tMs;
  }
  get fuzz() {
    return this.fuzzMax;
  }
  read(tMs: number, x: number, push: number, shake: number): FxRead {
    const dt = Math.max(0, tMs - this.lastT) / 1000;
    this.lastT = tMs;
    const k = 1 - Math.exp(-dt / WAH.avgTau);
    this.avg += (clamp01(x) - this.avg) * k;
    this.fuzzMax = Math.max(this.fuzzMax, fuzzOf(push));
    const pos = clamp01(0.5 + (clamp01(x) - this.avg) / (2 * WAH.swing));
    return { fuzz: this.fuzzMax, wah: clamp01(shake * WAH.gain), pos };
  }
}
