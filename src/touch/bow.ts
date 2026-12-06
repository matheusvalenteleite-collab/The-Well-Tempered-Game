/**
 * D1055-D1058, THE BOW (MECH.bow: THE NEW LAB, and the developer view's NEW MECHANICS; off everywhere else). The thumb's sideways
 * motion while it holds a bowed note (STRING CONSORT's violin, viola and cello) is the bow, read continuously:
 *
 * - its SPEED (smoothed) sets the sound's COLOUR, not its loudness (D1056: the pp, mf and ff recordings crossfaded, each levelled to
 *   the mf through the phone model within ±0.75 dB, D508): no sway, today's sound exactly; faster, fuller (toward the ff); slower than
 *   an ordinary bow, lighter and airier (toward the pp). Still again, it eases back to today's, never dies (colourOf, colourStep).
 * - its START (D1057, the one decision: made in the first ATTACK_MS, never delaying the note): a still landing today's attack; a
 *   landing already moving fast (a flick) a biting attack (a brief ff front) that settles; a flick and a lift within SPICC_LIFT_MS a
 *   spiccato (the note ends on the consort's spiccato recording); a gentle acceleration after a still landing a soft start that
 *   swells in (the colour rising from the light end more slowly).
 * - its DIRECTION along each thumb's own bar (the bars are mirrored: + is toward the strong side, touch-expr.ts strengthOf) (D1058):
 *   one thumb reversing on a held note is a BOW CHANGE on that note (no new note), as audible as the bow stalled at the turn
 *   (turnAudibility: a quick turn nearly seamless, a stall a small fresh attack, today's join); a join (the other thumb takes the
 *   next note) carries the bow on (a slur) when it goes on the same way, a bow change when the other way (joinOf).
 *
 * Always safe: no bow length; a note held under MIN_HOLD_S gets the normal stroke; never scored or judged; never a note added or a
 * pitch changed; the vibrato automatic, the tremolo a stop only. The speed reading is bow test 2's (prototypes/bow-test2/bowcore.js,
 * a throwaway: its logic copied here): an adaptive-window speed estimate behind a backlash filter. Pure numbers and state
 * (test/d1055-bow.test.ts); chip.ts makes them sound (Play.bow, Sounding.bow), src/bench/bowing.ts feeds them from the thumbs.
 */
import { STRING_BOW_CHANGE } from "./sound.ts";

/** The estimator's and the filter's settings (bow test 2's defaults; px of the screen, ms). */
export const BOW_READ = { jitterPx: 0.4, minWin: 30, maxWin: 600, minTravel: 1.5, resPx: 0.6 } as const;

/**
 * D1056: the bow's speeds, in bar widths a second (a bar is 22% of the screen's width: about 205 px at 932, 147 at 667): under
 * STILL the bow is still (today's colour); at SLOW and under it the lightest; NORMAL an ordinary bow (today's again); FULL and over
 * the fullest. The colour follows a faster bow over RISE_TAU and eases back over EASE_TAU (s).
 */
export const BOW = { still: 0.06, slow: 0.15, normal: 0.5, full: 2.5, riseTau: 0.05, easeTau: 0.25, softTau: 0.18 } as const;
/** D1057: the attack read in the first ATTACK_MS: a flick at FLICK bar widths a second or more; a flick lifted within SPICC_LIFT_MS a spiccato; SOFT_MS the swell's reach. */
export const BOW_ATTACK = { attackMs: 40, flick: 1.5, biteS: 0.09, biteTau: 0.05, spiccLiftMs: 180, softMs: 300, softConfirmMs: 60 } as const;
/** D1055: a note held less than this (s) is not bowed: the normal stroke (no colour, no bow change). */
export const MIN_HOLD_S = 0.08;
/**
 * D1058: a turn's stall (ms the bow was nearly still around it): QUICK_MS or less nearly seamless, STALL_MS or more a small fresh
 * attack (STRING_BOW_CHANGE, today's join). A join's bow decided within JOIN_DECIDE_MS of the landing; the bow giving way counts as
 * moving if it moved within MOVING_MS.
 */
export const BOW_TURN = { quickMs: 40, stallMs: 220, joinDecideMs: 45, movingMs: 120, joinTravelPx: 3 } as const;

/**
 * Backlash ("play") filter (bowcore.js): the output follows the finger but ignores wobbles smaller than h px. It adds h px of lag,
 * never a dead zone in speed. A reversal is reported only after the finger comes back by more than 2h.
 */
export class Backlash {
  y: number | null = null;
  dir: -1 | 0 | 1 = 0;
  h: number;
  constructor(h: number) {
    this.h = h;
  }
  reset() {
    this.y = null;
    this.dir = 0;
  }
  push(raw: number): { y: number; prev?: number; moved: boolean; reversed: boolean } {
    if (this.y === null) {
      this.y = raw;
      return { y: raw, moved: false, reversed: false };
    }
    const d = raw - this.y;
    if (Math.abs(d) <= this.h) return { y: this.y, moved: false, reversed: false };
    const nd = Math.sign(d) as -1 | 1;
    const prev = this.y;
    const reversed = this.dir !== 0 && nd !== this.dir;
    this.dir = nd;
    this.y = raw - this.h * nd;
    return { y: this.y, prev, moved: true, reversed };
  }
}

/**
 * Adaptive-window speed estimate (bowcore.js): the window reaches back from the newest sample until it is at least minWin ms long
 * AND the finger has travelled at least minTravel px, but never beyond maxWin ms. When samples stop arriving the estimate is capped
 * by how far it could have gone unseen (resPx over the idle time), so a stopped bow decays to still.
 */
export class SpeedEstimator {
  s: { t: number; y: number }[] = [];
  evInt = 16;
  o: { minWin: number; maxWin: number; minTravel: number; resPx: number };
  constructor(o: { minWin: number; maxWin: number; minTravel: number; resPx: number } = { ...BOW_READ }) {
    this.o = o;
  }
  reset() {
    this.s = [];
    this.evInt = 16;
  }
  push(t: number, y: number) {
    const s = this.s;
    if (s.length) {
      const dt = t - s[s.length - 1].t;
      if (dt > 0) this.evInt += (Math.min(200, Math.max(4, dt)) - this.evInt) * 0.2;
    }
    s.push({ t, y });
    while (s.length > 2 && t - s[1].t > this.o.maxWin) s.shift();
    if (s.length > 400) s.shift();
  }
  /** px/s at `now` (ms). */
  estimate(now: number): number {
    const s = this.s;
    const n = s.length;
    if (n < 2) return 0;
    const last = s[n - 1];
    let ref: { t: number; y: number } | null = null;
    for (let i = n - 2; i >= 0; i--) {
      const c = s[i];
      const dt = last.t - c.t;
      if (dt > this.o.maxWin) break;
      ref = c;
      if (dt >= this.o.minWin && Math.abs(last.y - c.y) >= this.o.minTravel) break;
    }
    if (!ref || last.t <= ref.t) return 0;
    let v = Math.abs(last.y - ref.y) / ((last.t - ref.t) / 1000);
    const extra = now - last.t - 1.5 * this.evInt;
    if (extra > 0) v = Math.min(v, this.o.resPx / (extra / 1000));
    if (now - last.t > 1500) v = 0;
    return v;
  }
}

/** D1056: the colour a bow speed (bar widths a second) asks for: -1 the lightest (pp), 0 today's (mf), 1 the fullest (ff). */
export function colourOf(speed: number): number {
  if (!(speed > BOW.still)) return 0;
  if (speed < BOW.slow) return -(speed - BOW.still) / (BOW.slow - BOW.still);
  const lg = Math.log;
  if (speed < BOW.normal) return -1 + (lg(speed) - lg(BOW.slow)) / (lg(BOW.normal) - lg(BOW.slow));
  return Math.min(1, (lg(speed) - lg(BOW.normal)) / (lg(BOW.full) - lg(BOW.normal)));
}

/** D1056: the three recordings' gains at colour c (equal power: the level held; c 0 the mf alone, exactly today's). */
export function layerMix(c: number): { pp: number; mf: number; ff: number } {
  const x = Number.isFinite(c) ? Math.max(-1, Math.min(1, c)) : 0;
  const a = (Math.abs(x) * Math.PI) / 2;
  const mf = x === 0 ? 1 : Math.cos(a);
  const side = x === 0 ? 0 : Math.sin(a);
  return { pp: x < 0 ? side : 0, mf, ff: x > 0 ? side : 0 };
}

/** D1056: one step of the colour's smoothing over dt s toward `target`: a fuller or lighter colour over `rise`, back toward today's over EASE_TAU. */
export function colourStep(c: number, target: number, dt: number, rise: number = BOW.riseTau): number {
  const away = Math.abs(target) > Math.abs(c) && Math.sign(target || c) === Math.sign(c || target);
  const tau = away ? rise : BOW.easeTau;
  return target + (c - target) * Math.exp(-Math.max(0, dt) / tau);
}

/** D1058: how audible a bow change is (0 nearly seamless .. 1 a small fresh attack) for a stall of `ms` around the turn. */
export function turnAudibility(ms: number): number {
  if (!(ms > BOW_TURN.quickMs)) return 0;
  return Math.min(1, (ms - BOW_TURN.quickMs) / (BOW_TURN.stallMs - BOW_TURN.quickMs));
}

/**
 * D1058: a bow change's shape on the note (chip.ts Sounding.bow "change"): the level falls to `floor` (over 3 ms), holds `still` s,
 * rises over `a` s to an accent of `accentDb` that falls back over about `accentS` s. Audibility 1 is today's join (STRING_BOW_CHANGE,
 * D427); 0 a dip of under 1 dB, nothing held, no accent.
 */
export function bowChangeShape(aud: number): { floor: number; still: number; a: number; accentDb: number; accentS: number } {
  const k = Math.max(0, Math.min(1, aud));
  const c = STRING_BOW_CHANGE;
  return { floor: 0.9 - k * (0.9 - c.floor), still: k * c.still, a: 0.006 + k * (c.a - 0.006), accentDb: k * c.accentDb, accentS: c.accentS };
}

/** What the bow on a held note asks of its sound. */
export type BowEvent = { kind: "bite" } | { kind: "soft" } | { kind: "change"; aud: number; stallMs: number };
/** D1057: how the note started. */
export type BowAttack = "pending" | "still" | "bite" | "soft";

/**
 * One thumb's bow on one held note: positions along its own bar in px (strength × the bar's width: + toward the strong side, so
 * the two mirrored bars read alike), times in ms. move() returns what the sound must do now; colour(t) the colour to sound.
 */
export class BowTracker {
  readonly t0: number;
  private pos0: number;
  private pos: number;
  private filt = new Backlash(BOW_READ.jitterPx);
  private est = new SpeedEstimator();
  /** Smoothed colour, and when it was last stepped. */
  private c = 0;
  private cT: number;
  private lastMoveT: number;
  private fastT: number;
  attack: BowAttack = "pending";
  private softFrom: number | null = null;
  /** Bow changes made on this note. */
  changes = 0;
  /** The fastest the bow went (bar widths a second): the Lab's line. */
  top = 0;
  barPx: number;
  constructor(t0: number, pos: number, barPx: number) {
    this.barPx = barPx;
    this.t0 = t0;
    this.pos0 = this.pos = pos;
    this.cT = t0;
    this.lastMoveT = t0;
    this.fastT = -Infinity;
    this.filt.push(pos);
    this.est.push(t0, pos);
  }
  /** The bow's direction along its bar: +1 toward the strong side, -1 toward the soft, 0 not yet moved. */
  get dir(): -1 | 0 | 1 {
    return this.filt.dir;
  }
  /** The bow's speed now, bar widths a second. */
  speed(t: number): number {
    return this.est.estimate(t) / Math.max(1, this.barPx);
  }
  /** Whether the bow is moving (it moved faster than STILL within MOVING_MS). */
  moving(t: number): boolean {
    return t - this.fastT <= BOW_TURN.movingMs;
  }
  /** How long the bow has been nearly still (ms; 0 while it moves). */
  stillMs(t: number): number {
    return Math.max(0, t - this.fastT);
  }
  private held(t: number) {
    return (t - this.t0) / 1000 >= MIN_HOLD_S;
  }
  /** D1058: the way the bow has gone since the landing, once it has gone JOIN_TRAVEL_PX (a landing's settle is no direction). */
  get away(): -1 | 0 | 1 {
    const d = this.pos - this.pos0;
    return Math.abs(d) >= BOW_TURN.joinTravelPx ? (Math.sign(d) as -1 | 1) : 0;
  }
  move(t: number, pos: number): BowEvent[] {
    this.pos = pos;
    const out: BowEvent[] = [];
    const r = this.filt.push(pos);
    if (r.moved) {
      if (r.reversed) {
        // (bowcore.js: the window must not span the turn, or the two directions cancel out)
        const stall = t - this.lastMoveT;
        const lastT = this.est.s.length ? this.est.s[this.est.s.length - 1].t : t;
        this.est.reset();
        this.est.push(lastT, r.prev ?? r.y);
        this.est.push(t, r.y);
        if (this.held(t)) {
          this.changes++;
          out.push({ kind: "change", aud: turnAudibility(stall), stallMs: Math.round(stall) });
        }
      } else this.est.push(t, r.y);
      this.lastMoveT = t;
    }
    out.push(...this.read(t));
    return out;
  }
  /** The attack's reading and the speed's bookkeeping (also from tick: a thumb that stops sends no moves). */
  private read(t: number): BowEvent[] {
    const v = this.speed(t);
    if (v > BOW.still) this.fastT = t;
    this.top = Math.max(this.top, v);
    const since = t - this.t0;
    if (this.attack === "pending") {
      if (since <= BOW_ATTACK.attackMs && v >= BOW_ATTACK.flick) {
        this.attack = "bite";
        return [{ kind: "bite" }];
      }
      if (since > BOW_ATTACK.attackMs) this.attack = "still";
    }
    // A gentle start: the bow past SLOW within SOFT_MS of a still landing, and still under FLICK SOFT_CONFIRM_MS later (a fast
    // stroke begun after the landing passes SLOW on its way up: an ordinary start).
    if (this.attack === "still" && since <= BOW_ATTACK.softMs && v >= BOW.slow && this.softFrom === null) this.softFrom = t;
    if (this.softFrom !== null && this.attack === "still") {
      if (v >= BOW_ATTACK.flick) this.softFrom = Infinity;
      else if (t - this.softFrom >= BOW_ATTACK.softConfirmMs) {
        this.attack = "soft";
        return [{ kind: "soft" }];
      }
    }
    return [];
  }
  /** Each frame: the attack window closed, the colour stepped (a thumb gone still eases back with no move to say so). */
  tick(t: number): BowEvent[] {
    return this.read(t);
  }
  /** D1056: the colour to sound at t (ms): 0 for a note held under MIN_HOLD_S (the normal stroke). */
  colour(t: number): number {
    const target = this.held(t) ? colourOf(this.speed(t)) : 0;
    this.c = colourStep(this.c, target, (t - this.cT) / 1000, this.attack === "soft" ? BOW.softTau : BOW.riseTau);
    this.cT = t;
    return Math.abs(this.c) < 1e-3 ? 0 : this.c;
  }
  /** D1057: at the lift: a flicked note lifted within SPICC_LIFT_MS ends as a spiccato. */
  lift(t: number): "spicc" | null {
    return this.attack === "bite" && t - this.t0 <= BOW_ATTACK.spiccLiftMs ? "spicc" : null;
  }
}

/** The bow giving way at a join: whether it moves, its direction along its own bar, how long it has been still (ms). */
export interface OutBow {
  moving: boolean;
  dir: -1 | 0 | 1;
  stillMs: number;
  colour: number;
  /** D1470 (MECH.freeBow): the bow's level as it gives way (dB against today's); else 0. */
  db?: number;
  /** D1478 (THE FREE BOW): the bow's last stroke on the screen (+1 →, -1 ←, 0 none), the thumb's side, and when that stroke began (ms). */
  sdir?: -1 | 0 | 1;
  side?: "left" | "right";
  strokeT?: number;
  /** D1520: the share of the bow used so far (a seamless bow carried on keeps it; a bow change starts a fresh one). */
  used?: number;
  /** D1529: the giving bow's stroke was over (lifted or thinning, THE AUDIBLE BOW): the new note a fresh stroke with a bite. */
  rested?: boolean;
}
/** The bow giving way, read from its tracker at the landing (none: no bow there, today's join). */
export const outBowOf = (b: BowTracker | undefined, t: number): OutBow | null => (b ? { moving: b.moving(t), dir: b.dir, stillMs: b.stillMs(t), colour: b.colour(t) } : null);

/**
 * D1058, A JOIN'S BOW. At the landing: the bow giving way still (or none), "today" (today's join, D427's bow change, decided at
 * once); moving, "pending": the new note enters under the old as a slur (no bite) and is decided once the new thumb's bow has a
 * direction, or JOIN_DECIDE_MS has passed: the same way along its own bar, "carry" (the slur: nothing more); the other way, a bow
 * change as audible as the stall around the turn (the old bow's still time and the new one's time to move); no move by then, a
 * stall's change (a small fresh attack, as today's join).
 */
export function joinOf(out: OutBow | null, inDir: -1 | 0 | 1, sinceMs: number): { kind: "today" } | { kind: "pending" } | { kind: "carry" } | { kind: "change"; aud: number } {
  if (!out || !out.moving || out.dir === 0) return { kind: "today" };
  if (inDir === 0) return sinceMs >= BOW_TURN.joinDecideMs ? { kind: "change", aud: 1 } : { kind: "pending" };
  if (inDir === out.dir) return { kind: "carry" };
  return { kind: "change", aud: turnAudibility(out.stillMs + sinceMs) };
}

/**
 * D1470-D1479, THE FREE BOW (MECH.freeBow: the developer view's STRING CONSORT; docs/design/STRINGS-FREE-EXPRESSION.md). D1383 lifted
 * D508's cap: the player's own loudness is free. The bow's speed is now the note's LOUDNESS as well as its colour, one rising curve
 * (a faster bow is louder and fuller; a slower one softer and airier), over FREE_BOW's range (about 18 dB): the way a violinist's
 * bow speed makes the sound (Galamian's sounding point, speed and weight; Flesch). A thumb held still keeps its level for REST_AFTER_S,
 * then the note settles softer (a bow drawn more and more slowly), never silent. The bar is the bow's length: its end stops the bow,
 * so a loud stroke must turn sooner (a bow change), as on a violin. A small up-and-down rock of the holding thumb is the left hand's
 * vibrato, the pitch following the thumb itself (vibFollow). Never a note added; never judged or scored.
 */
export const FREE_BOW = {
  /** dB against today's sound at the bow speeds still, slow, normal, full and top (bar widths a second: BOW). */
  dbStill: -8,
  dbSlow: -4,
  dbNormal: 0,
  dbFull: 8,
  dbTop: 10,
  top: 4,
  /** A level rising, falling while the bow moves, settling once still (s). */
  riseTau: 0.07,
  fallTau: 0.2,
  restTau: 1.1,
  /** A still thumb holds its level this long before it settles (a fast line tapped without sway keeps its level). */
  restAfterS: 0.45,
  /** A lifted line's level drifts back to today's over this (s) before its next détaché note takes it. */
  relaxTau: 1.5,
  /** The vibrato: cents per px of the thumb's rock about its own centre (followed over centreTau s), at most vibMax; under jitterPx nothing. */
  vibCentsPerPx: 4,
  vibMax: 40,
  centreTau: 0.2,
  jitterPx: 0.8,
  /** D1478 (fix B): the vibrato only within restPx of the thumb's resting height and while its centre moves slower than slidePxS (a slide); else back to the written pitch over backTau. */
  restPx: 10,
  slidePxS: 60,
  backTau: 0.05,
} as const;

/**
 * D1522-D1526, THE AUDIBLE BOW (MECH.freeBow only; the owner, 5 Dec: "the whole bowing sound effect is too shy or inaudible").
 * `on` false: the free bow as before (the listening page's old clips). (a) D1523 THE BITE: a stroke's start, a set-down and a bow change
 * start a fresh onset of the ff recording beside the note (rise, hold, fall: its scratch and its weight), not only a crossfade to the ff's
 * sustain. (b) D1524 THE BOW CHANGE: a smooth dip of dipDb over about 45 ms, then the bite; a quick turn never under turnFloor. (c) D1525
 * TAP AND HOLD: a still thumb plays one stroke (FREE_BOW.restAfterS), then the bow lifts and the note rings off, falling ringDb over ringS
 * (the violin's quicker, the cello's slower); a moving thumb sustains. D1526: a bow set moving again after ringing off bites afresh.
 * (d) D1522 THE BASS FLOOR (the owner's, under the standing rule "the bass stays audible"): the player's line the lowest voice, a still
 * note thins only to floorDb and never dies.
 */
export const AUDIBLE_BOW = {
  on: true,
  biteRiseS: 0.005,
  biteHoldS: 0.06,
  biteFallS: 0.1,
  /** The fresh onset's level against the note's (at 0 dB the two together about +3 dB, more at the onset's own peak). */
  biteDb: 1,
  /** The dip at audibility 0 and 1 (dB), its fall, hold (at 0 and 1) and rise (s). D1527: holds 16/28 ms measured only 17 ms at 6 dB
   * under (too shy to hear in the mix, the owner D1521); 30/42 ms give a change heard as a baroque bow's (L. Mozart's small softness). */
  dipDb0: 10,
  dipDb1: 15,
  dipFallS: 0.012,
  dipHold0: 0.03,
  dipHold1: 0.042,
  dipRiseS: 0.01,
  turnFloor: 0.5,
  /** The ring-off: dB fallen over ringS (s), the upper lines' and the bass's. */
  ringDb: 48,
  ringS: 0.8,
  ringBassS: 1.6,
  /** A bow below this (dB) has rung off: set moving again, a fresh bite. */
  rungDb: -20,
  floorDb: -10,
  /** D1527: a lifted bow's ringing note darkens as a free string does (its high partials die first, the bow's noise at once): a
   * lowpass from open down to ringDarkHarm × the note's pitch as it rings off, its colour held (not the pp's airier bowing). */
  ringDarkHarm: 2.5,
  ringDarkMinHz: 500,
  /** D1560: a turn WITHIN a held note (the thumb swaying back on the same note) is a fine player's seamless change: a dip of
   * turnDipDb over turnHoldS, no fresh bite (the owner, 5 Dec: the moving bow "a bit shaky"; every sway's turn was a full change,
   * 10-15 dB and a bite, four or five on a 2 s note). The audible change stays where the stroke meets a new note. Off: as D1524. */
  turnSeamless: true,
  /** D1563: a join's change read later than this after the note began (ms) is played seamless (the note's own onset was the change). */
  joinLateMs: 80,
  turnDipDb: 3,
  turnHoldS: 0.02,
  /** D1561: through a turn the bow's level holds (a turn's momentary slowness is not a diminuendo): a fall waits levelHoldS after the
   * bow last moved at BOW.slow or faster. */
  levelHoldS: 0.18,
  /** D1562: a still thumb on an upper line settles to floorDb too, as the bass does (D1522), instead of ringing off to silence (the
   * owner, 5 Dec: tap-and-hold should sound the music, only less beautifully than swaying): over ringBassS, darkening to stillDarkK of
   * the ring's full darkness (a plainer, flatter tone). Off: the upper line rings off (D1525). */
  topFloor: true,
  stillDarkK: 0.5,
} as const;

/** D1524: the free bow's change (AUDIBLE_BOW): its dip's gain, fall, hold and rise (s), for audibility `aud` (raised to turnFloor). */
export function freeChangeShape(aud: number): { floor: number; fall: number; hold: number; rise: number } {
  const A = AUDIBLE_BOW, k = Math.max(A.turnFloor, Math.min(1, Number.isFinite(aud) ? aud : 1));
  return { floor: 10 ** (-(A.dipDb0 + k * (A.dipDb1 - A.dipDb0)) / 20), fall: A.dipFallS, hold: A.dipHold0 + k * (A.dipHold1 - A.dipHold0), rise: A.dipRiseS };
}

/** D1470: the level (dB against today's) a bow speed asks for: one rising curve, log-linear between FREE_BOW's points. */
export function levelDbOf(speed: number): number {
  const F = FREE_BOW;
  const pts: [number, number][] = [
    [BOW.still, F.dbStill],
    [BOW.slow, F.dbSlow],
    [BOW.normal, F.dbNormal],
    [BOW.full, F.dbFull],
    [F.top, F.dbTop],
  ];
  if (!(speed > pts[0][0])) return F.dbStill;
  for (let i = 1; i < pts.length; i++) {
    const [s1, d1] = pts[i];
    if (speed <= s1) {
      const [s0, d0] = pts[i - 1];
      return d0 + ((d1 - d0) * (Math.log(speed) - Math.log(s0))) / (Math.log(s1) - Math.log(s0));
    }
  }
  return F.dbTop;
}

/** D1470: the colour (bow.ts layerMix: -1 the pp recording, 1 the ff) at a level: softer airier, louder fuller, the same curve. */
export function colourOfDb(db: number): number {
  if (!Number.isFinite(db)) return 0;
  return db < 0 ? Math.max(-1, db / -FREE_BOW.dbStill) : Math.min(1, db / FREE_BOW.dbFull);
}

/** D1470: a lifted line's level `ms` after its last note let go: back toward today's (0 dB) over RELAX_TAU. */
export function relaxDb(db: number, ms: number): number {
  return db * Math.exp(-Math.max(0, ms) / 1000 / FREE_BOW.relaxTau);
}

/**
 * D1470: one held note's free bow: its level from the bow's speed (levelDbOf), smoothed (a rise quick, a fall slower, a still bow's
 * settling slowest and only after REST_AFTER_S), from `startDb` (a slur's carried level, a détaché note's line level).
 */
export class FreeBowLevel {
  db: number;
  private t: number;
  private stillSince: number | null = null;
  /** D1525, D1522: the line the lowest voice (its still note thins to the floor, never dies). */
  readonly bass: boolean;
  /** D1527: how far a lifted bow's note has rung off (0 bowed, 1 rung by ringDb; upper lines only: the bass's floor is bowed). */
  ringK = 0;
  /** D1529: the stroke over (a still bow past restAfterS, THE AUDIBLE BOW): the note given way from it is a fresh stroke, not a slur. */
  resting = false;
  private ringFrom: number | null = null;
  private lastFast: number | null = null;
  constructor(t0Ms: number, startDb = 0, bass = false) {
    this.db = startDb;
    this.t = t0Ms;
    this.bass = bass;
  }
  /** The level at tMs for the bow's speed now (bar widths a second), `held` once past MIN_HOLD_S. */
  step(tMs: number, speed: number, held: boolean): number {
    const dt = Math.max(0, tMs - this.t) / 1000;
    this.t = tMs;
    if (!held) return this.db;
    const F = FREE_BOW;
    const still = !(speed > BOW.still);
    if (!still) (this.stillSince = null), (this.ringFrom = null), (this.ringK = 0), (this.resting = false);
    else if (this.stillSince === null) this.stillSince = tMs;
    if (still && tMs - (this.stillSince ?? tMs) < F.restAfterS * 1000) return this.db;
    // D1525 (THE AUDIBLE BOW): the stroke over, the bow lifts: the note rings off (the bass to its floor, D1522), steadily in dB.
    const A = AUDIBLE_BOW;
    if (still && A.on) {
      this.resting = true;
      const floor = this.bass || A.topFloor, low = floor ? A.floorDb : -A.ringDb;
      if (this.db > low) this.db = Math.max(low, this.db - (A.ringDb / (floor ? A.ringBassS : A.ringS)) * dt);
      const from = (this.ringFrom ??= this.db);
      // D1562: an upper line's floor darkens with it (to stillDarkK), as far as it has settled; the bass stays as it is.
      if (!this.bass) this.ringK = floor ? (from > low ? A.stillDarkK * Math.min(1, (from - this.db) / (from - low)) : 0) : Math.min(1, (from - this.db) / A.ringDb);
      return this.db;
    }
    const target = levelDbOf(speed);
    // D1561: a turn's momentary slowness held through (AUDIBLE_BOW.levelHoldS).
    if (A.on && speed >= BOW.slow) this.lastFast = tMs;
    if (A.on && target < this.db && this.lastFast !== null && tMs - this.lastFast < A.levelHoldS * 1000) return this.db;
    const tau = target > this.db ? F.riseTau : still ? F.restTau : F.fallTau;
    this.db = target + (this.db - target) * Math.exp(-dt / tau);
    return this.db;
  }
}

/**
 * D1471: the left hand's vibrato from the holding thumb's height (px, down +): the pitch follows the thumb's rock about its own
 * slowly-followed centre (up sharper), FREE_BOW.vibCentsPerPx, within ±vibMax; a wobble under jitterPx nothing; a slow drift none.
 */
export class VibFollow {
  private c: number | null = null;
  private t = 0;
  private rest: number | null = null;
  private cv = 0;
  cents = 0;
  push(tMs: number, y: number): number {
    const F = FREE_BOW;
    if (this.c === null) {
      this.c = this.rest = y;
      this.t = tMs;
      return (this.cents = 0);
    }
    const dt = Math.max(0, tMs - this.t) / 1000;
    this.t = tMs;
    const c0 = this.c;
    this.c = y + (this.c - y) * Math.exp(-dt / F.centreTau);
    // D1478 (fix B): a slide (the thumb away from its resting height, or its centre on the move) is no vibrato: the note slid from stays in tune.
    if (dt > 0) this.cv = Math.abs(this.c - c0) / dt;
    if (Math.abs(y - this.rest!) > F.restPx || this.cv > F.slidePxS) return (this.cents *= Math.exp(-dt / F.backTau));
    const d = this.c - y;
    const a = Math.max(0, Math.abs(d) - F.jitterPx) * Math.sign(d);
    return (this.cents = Math.max(-F.vibMax, Math.min(F.vibMax, a * F.vibCentsPerPx)));
  }
}

/**
 * D1478, THE TWO-THUMB BOW (THE FREE BOW; the owner's idea, 5 Dec: docs/design/STRINGS-FREE-EXPRESSION.md, "Two-thumb passes"). One
 * bow lies across the whole phone: a thumb moving right (→, screen +1) draws a DOWN-BOW, moving left (←, -1) an UP-BOW, for both
 * thumbs. A STROKE counts only after STROKE.minPx of travel (fix C: a resting thumb's wobble or a vibrato's sideways drift is no
 * stroke, and no bow change on a held note). At a PASS (the note handed from one thumb to the other) the outgoing thumb's last stroke
 * and the incoming thumb's first decide how the bow joins the notes (passOf). The incoming note enters at once as a slur; the decision
 * comes with the new thumb's first stroke (at once for a thumb landing on the move), or, with none within the window, a slur.
 */
export const STROKE = {
  /** Travel (px along the bar, about 1 mm) before a direction counts, and before a turn counts as a bow change. */
  minPx: 6,
  /** Back from the turn by this much (px): the thumb has left it (the stall's end). */
  leavePx: 1.5,
  /** A thumb landing on the move (brushPx within brushMs of the landing: a brush, not a settle) has its first stroke at once. */
  brushPx: 3,
  brushMs: 40,
} as const;

/** D1478: the pass's window and the shapes of its joins (s, dB). */
export const PASS = {
  /** The decision waits for the new thumb's first stroke at most a third of the note, and never more than maxS. */
  share: 1 / 3,
  maxS: 0.25,
  /** The note given way to keeps sounding this long while the pass is undecided (a slur's own overlap), then slurs out. */
  holdS: 0.05,
  /** The lifted bow change: the new note set down gapS after the landing (at most gapShare of the note; at least minGapS after the decision), with a bite; a note under spiccS the spiccato. */
  gapS: 0.06,
  gapShare: 0.25,
  minGapS: 0.02,
  spiccS: 0.3,
  /** A stroke's own character: down-bow heavier at its start and easing at an even speed, up-bow lighter and growing (dB, s). */
  startDb: 1.5,
  startTau: 0.2,
  /** D1495: the easing (down-bow) or growing (up-bow) peaks driftMaxDb at driftPeakS and then settles back, so a long seamless bow (Both> or Both<) does not drift ever further: the two directions stay level with each other. */
  driftPeakS: 1.2,
  driftMaxDb: 1.5,
} as const;

/** D1478, D1495: the three joins. flow: one bow, seamless; change: a bow change on the string (détaché); lifted: a lifted bow change. (D1478's louré, a pressed slur, is parked: D1495.) */
export type PassKind = "flow" | "change" | "lifted" | "turn";

/**
 * D1520, THE BOW'S LENGTH (THE FREE BOW; docs/reports/STRINGS-CONTINUOUS-BOW.md). A real bow lasts a few seconds: about eight at a
 * medium level, longer soft, shorter loud. A seamless bow carried from note to note (Both> or Both<, D1495) uses it up; when it is
 * used up the bow is turned, quietly ("turn"), on the next written note, never inside a held one (a held note is never re-struck)
 * and never softer after (the turn's dip is the bow change's own, then back to the player's level, D1383). "endless": no length
 * (before D1520); "a": the turn as soon as the bow is used up; "b" (the developer view's): from `nearShare` of the bow on, the turn
 * waits for the first natural spot (bowSpotOf), at the latest when the bow is used up.
 */
export type BowLengthMode = "endless" | "a" | "b";
export const BOW_LENGTH = {
  mode: "b" as BowLengthMode,
  /** Seconds of one bow at the free bow's level 0 (a medium level), halved for every `halfDb` louder, within [minS, maxS]. */
  midS: 8,
  halfDb: 6,
  minS: 2.5,
  maxS: 20,
  nearShare: 0.6,
  /** The turn's audibility (bowChangeShape): a brief, light lift at the new note, heard but quick (the page's check: about as deep as a supple real bow change). */
  aud: 0.5,
  /** A leap: this many semitones or more (a fourth). */
  leapSemis: 5,
};
/** D1520: the share of a bow used a second at the free bow's level `db`. */
export const bowUseRate = (db: number): number => 1 / Math.max(BOW_LENGTH.minS, Math.min(BOW_LENGTH.maxS, BOW_LENGTH.midS * 2 ** (-db / BOW_LENGTH.halfDb)));
/** D1520: where a new note stands in the music: on a beat, after a longer note, a leap from the note before. */
export interface BowSpot {
  beat: boolean;
  /** The note given way to's length and pitch, and the new note's. */
  prevS?: number;
  prevMidi?: number;
  noteS?: number;
  midi?: number;
}
/** D1520: a natural spot for a bow change: the new note on a beat, after a note longer than it, or a leap of a fourth or more. */
export function bowSpotOf(sp: BowSpot | undefined): "beat" | "long" | "leap" | null {
  if (!sp) return null;
  if (sp.prevMidi !== undefined && sp.midi !== undefined && Math.abs(sp.midi - sp.prevMidi) >= BOW_LENGTH.leapSemis) return "leap";
  if (sp.prevS !== undefined && sp.noteS !== undefined && sp.prevS > sp.noteS * 1.2) return "long";
  return sp.beat ? "beat" : null;
}
/** D1520: whether a seamless pass with `used` of the bow gone turns the bow here. */
export function bowRunsOut(mode: BowLengthMode, used: number, sp: BowSpot | undefined): boolean {
  if (mode === "endless") return false;
  if (used >= 1) return true;
  return mode === "b" && used >= BOW_LENGTH.nearShare && bowSpotOf(sp) !== null;
}

/**
 * D1478, D1495 (the owner's simple rule, 5 Dec), THE PASS CLASSIFIER. `path` the hand-over (+1 left thumb to right, -1 right to
 * left); `out` the outgoing thumb's last stroke (screen: +1 →, -1 ←; 0 none ever); `inn` the incoming thumb's first stroke (0 none in
 * the window). The same way both (Both> or Both<, whichever thumb hands to which): one bow carried on, seamless. Opposite ways: Toward
 * (the thumbs converging, ><) a bow change on the string; Away (diverging, <>) a lifted one. A thumb that never strokes carries the bow on.
 */
export function passOf(path: 1 | -1, out: -1 | 0 | 1, inn: -1 | 0 | 1): PassKind {
  if (inn === 0 || out === 0) return "flow";
  if (inn === out) return "flow";
  return out === path ? "change" : "lifted";
}

/** D1478: the pass's decision window (ms) for a note of `noteS` s (unknown: the most). */
export const passWindowMs = (noteS?: number): number => 1000 * Math.min(PASS.maxS, noteS !== undefined && noteS > 0 ? noteS * PASS.share : PASS.maxS);

/** D1478, D1495: a stroke's character (dB added to the free bow's level) `e` s after it began, by its direction (screen: +1 down-bow, -1 up-bow). */
export function strokeDb(dir: -1 | 0 | 1, e: number): number {
  if (!dir || !(e >= 0)) return 0;
  const P = PASS, u = e / P.driftPeakS;
  return dir * (P.startDb * Math.exp(-e / P.startTau) - P.driftMaxDb * u * Math.exp(1 - u));
}

/**
 * D1478 (fix C), THE STROKE READER: one thumb's direction along its bar (px, any sign convention: the caller converts to the screen).
 * `first` the first stroke (once STROKE.minPx from the landing), `dir` the stroke now; a turn counts once the thumb has come back
 * STROKE.minPx from the furthest point (a smaller back-and-forth is ignored), reported with how long the bow lingered at the turn.
 */
export class StrokeReader {
  first: -1 | 0 | 1 = 0;
  dir: -1 | 0 | 1 = 0;
  private origin: number;
  private ext: number;
  private extT: number;
  private leaveT: number | null = null;
  private t0: number;
  constructor(t: number, pos: number) {
    this.origin = this.ext = pos;
    this.extT = this.t0 = t;
  }
  /** A new position: a turn returns { stallMs }, else null. */
  push(t: number, pos: number): { stallMs: number } | null {
    if (this.dir === 0) {
      const go = Math.abs(pos - this.origin);
      if (go >= STROKE.minPx || (go >= STROKE.brushPx && t - this.t0 <= STROKE.brushMs)) {
        this.dir = this.first = Math.sign(pos - this.origin) as -1 | 1;
        this.ext = pos;
        this.extT = t;
      }
      return null;
    }
    const d = this.dir;
    if ((pos - this.ext) * d > 0) {
      this.ext = pos;
      this.extT = t;
      this.leaveT = null;
      return null;
    }
    const back = (this.ext - pos) * d;
    if (back >= STROKE.leavePx && this.leaveT === null) this.leaveT = t;
    if (back < STROKE.minPx) return null;
    const stallMs = Math.max(0, (this.leaveT ?? t) - this.extT);
    this.dir = -d as -1 | 1;
    this.ext = pos;
    this.extT = t;
    this.leaveT = null;
    return { stallMs };
  }
}
