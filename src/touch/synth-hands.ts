/**
 * D1158-D1159, THE SYNTHESIZERS' AND CHIPS' HANDS (Batch 3 of the instrument gestures; MECH.synth, developer view only, OFF for every
 * player). One grammar on every synthesized sound (docs/design/GESTURES-MAP.md, D1152-D1153): the FLICK is the attack's bite, the PUSH
 * the tone knob, the SHAKE the motion. This file holds the pure numbers and the one reader that tells the three apart; chip/hands.ts
 * makes them sound (Play.hands, Sounding.synth), src/bench/synthing.ts feeds them from the thumbs.
 *
 * The reader (HandsTracker) is Batches 1-2's parts put together: the FLICK is the guitar's hard-pick reading (guitar.ts PickTracker:
 * the thumb's speed in the note's first 40 ms, never delaying the note); the PUSH is the guitar bend's held displacement (the thumb's
 * average place against where it landed, at most half the bar for the full range, HOLD_SPAN); the SHAKE is the bow's speed
 * estimator's cousin with the direction ignored (bow.ts Backlash: each turn of the thumb counts, by how far it swung; still = 0, a
 * steady to-and-fro = 1). A shake does not move the push (the push is the average place, the shake the motion about it): the push
 * is smoothed more while the thumb shakes, and a flick's own stroke is neither (the reference is taken again once it has passed).
 * Never a note added; never a pitch moved beyond what each design says (a blip or a swoop that lands on the written pitch).
 */
import { Backlash, BOW_READ, SpeedEstimator } from "./bow.ts";
import { HARD_PICK } from "./guitar.ts";
import { HOLD_SPAN } from "./touch-expr.ts";

/** The eight sounds' designs (GESTURES-MAP §4). */
export type HandsKind = "switchedOn" | "classic" | "sid" | "vocal" | "berlin" | "tomita" | "gameboy" | "super16";
/** Which of them are built so far (D1158-D1159: the first four; the rest as the parts carry over). */
// D1170: GAME BOY and TOMITA added (round two, synth-lab.ts).
export const HANDS_BUILT: ReadonlySet<HandsKind> = new Set<HandsKind>(["switchedOn", "classic", "sid", "vocal", "gameboy", "tomita"]);
/** Each preset's design (by its id). */
export const HANDS_OF: Readonly<Record<string, HandsKind>> = {
  analog: "switchedOn",
  chip: "classic",
  sid64: "sid",
  vocalSynth: "vocal",
  berlinSchool: "berlin",
  tomita: "tomita",
  gameboy: "gameboy",
  super16: "super16",
};
/**
 * D1190 (WTC 3.61): the sounds whose hands every player has (the owner, 1 Dec 2026, after round three: "release to players"):
 * SWITCHED-ON, GAME BOY, TOMITA. The others built (CLASSIC CHIP, SID 64, VOCAL SYNTH: round one's, not approved) only where
 * HANDS_SCOPE.all is set (the developer view's SYNTH & CHIP HANDS · ALL SIX).
 */
export const HANDS_RELEASED: ReadonlySet<HandsKind> = new Set<HandsKind>(["switchedOn", "gameboy", "tomita"]);
export const HANDS_SCOPE: { all: boolean } = { all: false };
/** The design a preset's player notes have under MECH.synth, or undefined (not a Batch 3 sound, not built, or not released). */
export const handsOf = (presetId: string | undefined): HandsKind | undefined => {
  const k = presetId ? HANDS_OF[presetId] : undefined;
  return k && HANDS_BUILT.has(k) && (HANDS_SCOPE.all || HANDS_RELEASED.has(k)) ? k : undefined;
};

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0.5);

/**
 * The reader's numbers. FLICK: as the hard pick's (HARD_PICK.flick bar widths a second within ATTACK_MS of the landing). PUSH:
 * nothing within DEAD of the bar (a resting thumb's wander), then rising evenly to 1 at SPAN (half the bar), either way; smoothed
 * with a time constant of TAU s, more (TAU + SHAKE_TAU × the shake) while it shakes. SHAKE: a turn of the thumb is told after
 * it comes back by more than 2 × JITTER_PX; a swing of SWING_MIN bar widths or more counts, by min(1, swing / SWING_FULL) × GAIN;
 * the sum falls away with a time constant of FALL s (a shake of 5 Hz at SWING_FULL: 1; a thumb that stops, silent within a second).
 */
export const HANDS = { dead: 0.02, span: HOLD_SPAN, tau: 0.08, shakeTau: 0.25, jitterPx: 1.2, swingMin: 0.012, swingFull: 0.08, gain: 0.33, fall: 0.3, settleMs: HARD_PICK.settleMs } as const;

/**
 * D1242: the shake's reach (the owner, 1 Dec 2026: the shake is the hardest gesture, so its effect must be the most noticeable,
 * D1240): the shake's energy × GAIN, so a modest shake (±0.02-0.03 of the bar at 3-5 Hz, measured 0.3-0.7 before) reaches the
 * designs' middle and top stages (SWITCHED-ON's sample-and-hold and gate, GAME BOY's arpeggiator, TOMITA's rotor). 1: as before.
 */
export const SHAKE_REACH = { gain: 2.2 }; // D1242: was 1 (the owner, 1 Dec 2026: "stronger shake")

/** What the reader says at a moment: the flick once (first reading only), the push (-1 toward the soft side .. 1 toward the strong), the shake (0..1). */
export interface HandsRead {
  flick: boolean;
  /** D1170: the flick's way (+1 toward the strong side, -1 toward the soft), when `flick`. */
  dir?: number;
  push: number;
  shake: number;
}

/**
 * One held thumb on a synthesized note: `move` at each new position (strength across its bar, 0..1), `tick` each frame between
 * moves (a thumb standing still: the shake falls away, the push settles). The timebase is the caller's (ms).
 */
export class HandsTracker {
  private sp = new SpeedEstimator({ ...BOW_READ });
  private bl = new Backlash(HANDS.jitterPx);
  private t0: number;
  private ref: number;
  private x: number;
  private lastT: number;
  private smooth = 0;
  private energy = 0;
  private ext: number;
  private flicked = false;
  private told = false;
  private settled = true;
  private unsettledUntil = 0;
  readonly barPx: number;
  constructor(tMs: number, x: number, barPx: number) {
    this.t0 = this.lastT = tMs;
    this.x = this.ref = clamp01(x);
    this.barPx = Math.max(1, barPx);
    this.sp.push(tMs, this.x * this.barPx);
    this.bl.push(this.x * this.barPx);
    this.ext = this.x * this.barPx;
  }
  /** The thumb at `x` (strength) at tMs. */
  move(tMs: number, x: number): HandsRead {
    this.x = clamp01(x);
    this.sp.push(tMs, this.x * this.barPx);
    const dt = tMs - this.t0;
    let flick = false;
    let dir = 0;
    if (!this.told && dt <= HARD_PICK.attackMs && this.sp.estimate(tMs) / this.barPx >= HARD_PICK.flick) {
      this.flicked = this.told = flick = true;
      dir = this.x >= this.ref ? 1 : -1;
      this.settled = false;
      this.unsettledUntil = this.t0 + HANDS.settleMs;
    }
    if (dt > HARD_PICK.attackMs) this.told = true;
    // A turn of the thumb: its swing counts toward the shake (a flick's own stroke is not a shake).
    const r = this.bl.push(this.x * this.barPx);
    if (r.reversed && r.prev !== undefined) {
      const swing = Math.abs(r.prev - this.ext) / this.barPx;
      this.ext = r.prev;
      if (this.settled && swing >= HANDS.swingMin) this.energy += Math.min(1, swing / HANDS.swingFull) * HANDS.gain;
    }
    return { flick, ...(flick ? { dir } : {}), ...this.advance(tMs) };
  }
  /** Time passing with the thumb still (or between its events). */
  tick(tMs: number): { push: number; shake: number } {
    return this.advance(tMs);
  }
  private advance(tMs: number): { push: number; shake: number } {
    const dt = Math.max(0, (tMs - this.lastT) / 1000);
    this.lastT = tMs;
    // The flick's own stroke passed: the reference is where the thumb is now.
    if (!this.settled && tMs >= this.unsettledUntil) {
      this.settled = true;
      this.ref = this.x;
      this.smooth = 0;
    }
    this.energy = Math.min(1.5, this.energy) * Math.exp(-dt / HANDS.fall);
    const shake = Math.min(1, this.energy * SHAKE_REACH.gain);
    const target = this.settled ? this.x - this.ref : 0;
    const tau = HANDS.tau + HANDS.shakeTau * shake;
    this.smooth += (target - this.smooth) * (1 - Math.exp(-dt / tau));
    return { push: pushOf(this.smooth), shake };
  }
  get wasFlick(): boolean {
    return this.flicked;
  }
}

/** The push (-1 .. 1) for a displacement `dx` (strength now less strength at the reference). */
export function pushOf(dx: number): number {
  if (!Number.isFinite(dx)) return 0;
  const a = Math.abs(dx);
  if (a <= HANDS.dead) return 0;
  return Math.sign(dx) * Math.min(1, (a - HANDS.dead) / (HANDS.span - HANDS.dead));
}

/** What a note is told while it sounds (Sounding.synth). */
export type SynthCmd = { kind: "flick"; dir?: number } | { kind: "push"; v: number } | { kind: "shake"; e: number };

/** What the engine is asked for a player's note (Play.hands): the design. */
export interface HandsPlay {
  kind: HandsKind;
  /** D1170: the beat (s a quarter note) the gate, the sample-and-hold and the echo keep time by. */
  beat?: number;
  /** D1197: a beat's time on the audio clock (the grid the patterns fall on: beat × k from it). */
  grid?: number;
  /** D1170: the pitches the band sounds while the note lasts (from `at` s after its start), for GAME BOY's arpeggio; and whether the piece is a fugue. */
  chord?: { at: number; m: number[] }[];
  fugue?: boolean;
}

// ---- The designs' numbers (GESTURES-MAP §4; the starting points of the prototype, trimmed by tools/touch/gesture/calib-synth.cjs) ----

/**
 * SWITCHED-ON (Moog modular, Carlos). FLICK: the filter envelope's amount: the cutoff up spitCents, falling back with time constant
 * spitTau s (~70 ms to settle), the ladder's resonance kicked (spitQ) and a resonant bandpass sweep of the raw oscillators (the "zap":
 * from zapFrom × the pitch down to zapTo × it over zapS s, at `zap` of the raw level) for the spit that a low cutoff would swallow. PUSH: the cutoff knob, ±KNOB_CENTS (1.5 octaves), the resonance up to Q_ADD more as it
 * opens. SHAKE: the mod wheel, vibrato up to WHEEL_CENTS at WHEEL_HZ. TRIM_DB: the level taken back at the extremes (phone model).
 */
export const SWITCHED = { spitCents: 2400, spitTau: 0.05, spitQ: 8, spitDb: 2, zap: 8, zapQ: 6, zapFrom: 28, zapTo: 5, zapS: 0.08, knobCents: 1800, qAdd: 3, wheelCents: 25, wheelHz: 5.5 } as const;

/**
 * CLASSIC CHIP. FLICK: a pitch blip, a semitone below the written pitch rising into it over BLIP_S (a tracker's quick note slide).
 * PUSH: duty steps (touch-expr.ts dutyWaveAt, D1015) on the pulses; the triangle bass none. SHAKE: tracker vibrato (4xy): speed
 * from VIB_HZ[0] to VIB_HZ[1], depth up to VIB_CENTS.
 */
export const CLASSIC = { blipCents: 100, blipS: 0.03, vibHz: [4.5, 9] as readonly [number, number], vibCents: 40 } as const;

/**
 * SID 64. FLICK: a hard-restart click: a noise burst of CLICK_S through a bandpass at CLICK_HZ, CLICK_LEVEL of the note's peak.
 * PUSH: the SID filter, a lowpass swept with its resonance: toward the strong side the cutoff comes down from open to
 * STRONG.mult × the note's pitch with the resonance up to STRONG.q; toward the soft side to SOFT.mult × the pitch, STRONG.q SOFT.q;
 * nothing at rest (open, Q 0.7). SHAKE: pulse-width modulation speed from PWM_HZ[0] to PWM_HZ[1] and depth up to PWM_DEPTH (of the
 * period; kept inside the width); a patch with no pulse-width sweep, the vibrato up to PWM_VIB_CENTS.
 */
export const SID = { clickS: 0.018, clickHz: 3000, clickLevel: 1, open: 20000, strong: { mult: 5, q: 7 }, soft: { mult: 2.5, q: 1.5 }, pwmHz: [0.8, 6] as readonly [number, number], pwmDepth: 0.3, pwmVibCents: 25 } as const;

/**
 * VOCAL SYNTH. FLICK: a crisper consonant: a short noise burst (BURST_S, level BURST_LEVEL, a "d"'s) through the formants.
 * PUSH: the vowel morphs: toward the strong side "a" to "e" (at half) to "i", toward the soft side to "o" to "u" (the formants,
 * their strengths and their widths moved; the level matched, TRIM_DB). SHAKE: the vibrato's depth up to SHAKE_CENTS.
 */
export const VOCAL = { burstS: 0.015, burstLevel: 4, shakeCents: 30 } as const;

/**
 * THE PUSH'S LEVEL TRIM (D508: any loudness change on the player's own voice within about 1 LU on the phone model). A pair [at half the
 * push, at the full push] of dB added to the note's gain, by the side pushed (strong toward the strong edge, soft toward the soft),
 * the patch's class (a bass has a high-pass: Patch.hp) and the listener (a phone through the phone model: two 600 Hz high-passes,
 * ebur128; a computer full band), each fitted by tools/touch/gesture/calib-synth.cjs (D1158: DECISIONS). Between 0 and half, and
 * between half and the full push, linear. What a filter or a vowel does to the phone's band is not what it does to the full band
 * (a dark filter is quieter on a phone and louder on a computer), so the two differ, sometimes in sign.
 */
export type Pair = readonly [half: number, full: number];
export interface TrimSet {
  strong: Pair;
  soft: Pair;
}
type Trims = Record<"lead" | "bass", Record<"phone" | "full", TrimSet>>;
export const PUSH_TRIM: Record<"switchedOn" | "sid", Trims> = {
  switchedOn: {
    lead: { phone: { strong: [-1, -0.9], soft: [1.45, 2.7] }, full: { strong: [-0.1, 0], soft: [-0.3, -1.7] } },
    bass: { phone: { strong: [-1.8, -2.4], soft: [2.2, 6] }, full: { strong: [-0.2, -0.3], soft: [0, 0.1] } },
  },
  sid: {
    lead: { phone: { strong: [-0.8, -1.7], soft: [-0.5, 1.9] }, full: { strong: [-0.3, -1], soft: [-0.2, 0.1] } },
    bass: { phone: { strong: [-0.1, -2.2], soft: [-0.3, -0.8] }, full: { strong: [-0.1, -1.2], soft: [-0.2, -0.8] } },
  },
};
/** The trim (dB) at push v (-1 .. 1) from a set. */
export function pushTrimDb(v: number, t: TrimSet): number {
  const x = Math.max(-1, Math.min(1, Number.isFinite(v) ? v : 0));
  const a = Math.abs(x);
  const [h, f] = x >= 0 ? t.strong : t.soft;
  return (a <= 0.5 ? h * (a / 0.5) : h + (f - h) * ((a - 0.5) / 0.5)) || 0;
}
/** CLASSIC CHIP's duty steps' own loudness (dB added on the pulse a push steps to, against the 25%), over D1015's table: phone, full. */
export const CLASSIC_DUTY_TRIM: Record<"phone" | "full", Record<"pulse12" | "pulse25" | "pulse50", number>> = {
  phone: { pulse12: -1, pulse25: 0, pulse50: 0.3 },
  full: { pulse12: 1.2, pulse25: 0, pulse50: -1 },
};
