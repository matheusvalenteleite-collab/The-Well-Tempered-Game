/**
 * D1199: PSYCH's fuzz guitar's own pedalboard, one per player note (psych-fx.ts has the design and the numbers). Where the band
 * lane's fuzz stood (after the note's level and the player's level), so a full push is today's tap exactly:
 *
 *   in ─┬─ the lane's crunch (in gain, hp, clip, dc, tone, level, out gain) ── xC ─┬─ wah (dry ⇄ swept band) ─┬─ lane
 *       └─ the fuzz (the same, driven hard) ─────────────────────────── xF ─┘                          └─ the echo (its return by the hold) ─ lane
 * The crossfade's gains are equal-power (xC = cos, xF = sin); the fuzz levelled to the plain tap (FUZZ.outDb).
 */
import { fuzzCurve } from "../band-fx.ts";
import { CRUNCH, ECHO, echoAt, type FxRead, FUZZ, FUZZ_STEP, WAH, wahHz } from "../psych-fx.ts";
import type { Bag } from "./bag.ts";
import { halt } from "./basics.ts";

const db = (x: number) => 10 ** (x / 20);
const curves = new Map<string, Float32Array<ArrayBuffer>>();
const curve = (key: string, make: () => Float32Array<ArrayBuffer>) => {
  let c = curves.get(key);
  if (!c) curves.set(key, (c = make()));
  return c;
};

export interface FxNote {
  /** Where the note's sound comes in (after its level and the player's). */
  input: AudioNode;
  /** The gestures now. */
  cmd(r: FxRead): void;
  /** The thumb lifted (or the note let go) at `s`: the echo held where it is and rung out. */
  lift(s: number): void;
  /** Where this note stood when it ended (a join carries it on). */
  state(now: number): { fuzz: number; echo: number };
}

/**
 * The pedalboard for a note begun at `t` with `carry` (a join's fuzz and echo), its repeats on `beat` (s a quarter), into `lane`.
 * `level` is the player's level as the lane would have had it (Chip.mine).
 */
export function psychFxNote(ctx: BaseAudioContext, bag: Bag, t: number, lane: AudioNode, level: number, beat: number, carry: { fuzz: number; echo: number }): FxNote {
  const G = (v = 1) => {
    const g = bag.add(ctx.createGain());
    g.gain.value = v;
    return g;
  };
  const F = (type: BiquadFilterType, hz: number, q = 0.7071, gain = 0) => {
    const f = bag.add(ctx.createBiquadFilter());
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    f.gain.value = gain;
    return f;
  };
  const input = G(level);
  // The plain tap (the lane's light crunch) and the fuzz (the same pedal driven hard): band-fx.ts BandFx.fuzz's stages, per note.
  const pedal = (o: typeof CRUNCH) => {
    const sh = bag.add(ctx.createWaveShaper());
    sh.curve = curve(`f${o.drive}`, () => fuzzCurve(o.drive));
    sh.oversample = "4x";
    const outG = G(o.level * db(o.outDb));
    input.connect(G(db(o.inDb))).connect(F("highpass", 150, 0.7)).connect(sh).connect(F("highpass", 30, 0.7)).connect(F("lowpass", o.tone, 0.8)).connect(outG);
    return outG;
  };
  const cOut = pedal(CRUNCH);
  const fOut = pedal(FUZZ);
  // The crossfade (equal power).
  const f0 = Math.max(0, Math.min(1, carry.fuzz));
  const xC = G(Math.cos((f0 * Math.PI) / 2));
  const xF = G(Math.sin((f0 * Math.PI) / 2));
  const sum = G(1);
  cOut.connect(xC).connect(sum);
  fOut.connect(xF).connect(sum);
  // The wah after the pedals (a fuzz into a Cry Baby): the guitar giving way to a swept resonant band as the shake grows (equal
  // power). (Before them, Hendrix's order, the fuzz's clip flattened the sweep: measured, D1240.)
  const wDry = G(1);
  const bp = F("bandpass", wahHz(0.5), WAH.q);
  const wWet = G(0);
  const out = G(1);
  sum.connect(wDry).connect(out);
  sum.connect(bp).connect(wWet).connect(out);
  out.connect(lane);
  // The echo: TOMITA's throw (chip/hands-bold.ts throwOn) for a guitar, its wet by the hold.
  const wet = G(0);
  const fbs: GainNode[] = [];
  const mk = (time: number, pan: number) => {
    const d = bag.add(ctx.createDelay(3));
    d.delayTime.value = Math.min(2.5, beat * time);
    const lp = F("lowpass", ECHO.lp);
    const fb = G(0);
    d.connect(F("highpass", ECHO.hp)).connect(lp);
    const pn = ctx.createStereoPanner ? bag.add(ctx.createStereoPanner()) : null;
    if (pn) (pn.pan.value = pan), lp.connect(pn).connect(wet);
    else lp.connect(wet);
    lp.connect(fb);
    fbs.push(fb);
    return { d, fb };
  };
  const L = mk(ECHO.left, -0.85);
  const R = mk(ECHO.right, 0.85);
  L.fb.connect(R.d);
  R.fb.connect(L.d);
  out.connect(L.d);
  // D1240: the echo's return ducked while the wah talks (WAH.duck at full depth): its repeats, of earlier places of the pedal, would
  // smear the sweep.
  const duck = G(1);
  wet.connect(duck).connect(lane);
  const wow = bag.src(ctx.createOscillator());
  wow.frequency.value = ECHO.wowHz;
  const wg = G(ECHO.wowS);
  wow.connect(wg);
  wg.connect(L.d.delayTime);
  wg.connect(R.d.delayTime);
  wow.start(t);
  // The hold's echo: the tape regenerating from the pick on; its return opened by the hold (the carry at once, then from ECHO.startS
  // to ECHO.fullS).
  const e0 = Math.max(0, Math.min(1, carry.echo));
  for (const f of fbs) f.gain.value = ECHO.fb;
  wet.gain.setValueAtTime(ECHO.wet * e0, t);
  if (e0 < 1) {
    wet.gain.setValueAtTime(ECHO.wet * e0, t + ECHO.startS + e0 * (ECHO.fullS - ECHO.startS));
    wet.gain.linearRampToValueAtTime(ECHO.wet, t + ECHO.fullS);
  }
  // Kept alive until a lift sets its end (a player's note has no end of its own until then).
  halt(wow, t + 600);
  let fuzzNow = f0;
  /** When the note is let go (its own end is set as it starts; a lift moves it earlier). */
  let lifted = Infinity;
  const ret = (prm: AudioParam, v: number, now: number, tau: number) => {
    prm.cancelScheduledValues(now);
    prm.setTargetAtTime(v, now, tau);
  };
  return {
    input,
    cmd(r: FxRead) {
      const now = ctx.currentTime;
      if (now >= lifted) return;
      if (r.fuzz > fuzzNow + 1e-3) {
        fuzzNow = r.fuzz;
        ret(xC.gain, Math.cos((fuzzNow * Math.PI) / 2), now, FUZZ_STEP.tau);
        ret(xF.gain, Math.sin((fuzzNow * Math.PI) / 2), now, FUZZ_STEP.tau);
      }
      const w = Math.max(0, Math.min(1, r.wah));
      ret(wDry.gain, Math.cos((w * Math.PI) / 2), now, WAH.tau);
      ret(wWet.gain, Math.sin((w * Math.PI) / 2) * db(WAH.makeupDb), now, WAH.tau);
      bp.frequency.setTargetAtTime(wahHz(r.pos), now, WAH.pedalTau);
      ret(duck.gain, 1 - WAH.duck * w, now, WAH.tau * 3);
    },
    lift(s: number) {
      if (s >= lifted) return;
      lifted = s;
      const e = echoAt(s - t, e0);
      if (wet.gain.cancelAndHoldAtTime) wet.gain.cancelAndHoldAtTime(s);
      else (wet.gain.cancelScheduledValues(s), wet.gain.setValueAtTime(ECHO.wet * e, s));
      halt(wow, s + (e > 0 ? ECHO.ringS : 0.3));
    },
    state(now: number) {
      return { fuzz: fuzzNow, echo: echoAt(Math.min(lifted, now) - t, e0) };
    },
  };
}
