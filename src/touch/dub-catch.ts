/**
 * CATCH (batch branch; docs/design/DUB-KINGSTON-CONCEPTS.md, 3 B, easy layer + the hold and the siren).
 * One shared tape echo on a Chip. A CAUGHT note is played a second time into `input` (so only its repeats are heard; the written note
 * itself carries on dry): dotted-quaver (0.75 beat) ping-pong, each pass darker and thinner. Nothing here makes a note: every repeat
 * is a copy of a written one (the siren bends the pitch of the repeats, which the owner counts as sound, 5 Dec).
 * Not wired into the game: the listening page (tools/touch/dub/render-catch.cjs) is what the owner hears first.
 */
import type { Chip } from "./chip.ts";

function sat(k: number) {
  const n = 1024, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(k * x) / k; } // small-signal gain 1; bounded at 1/k
  return c;
}

export class CatchEcho {
  ctx: BaseAudioContext;
  spb: number;
  /** the caught copies come in here */
  input: GainNode;
  fb: GainNode;
  dL: DelayNode;
  dR: DelayNode;
  /** the loop's own darkening: a low-pass that closes while the howl runs */
  lp: BiquadFilterNode;
  wet: GainNode;
  /** inside the loop: closes for a moment at the lift so the stored howl is flushed, not left ringing round the tape */
  gate: GainNode;
  log: { at: number; what: string }[] = [];
  /** the normal feedback: 0.55 gives four to five repeats (0.55^4 = -21 dB) */
  static FB = 0.55;
  static HOWL = 1.0;
  static LP = 2600;
  static HOWL_WET = 0.62;

  constructor(ch: Chip, spb: number) {
    const ctx = (this.ctx = ch.ctx);
    this.spb = spb;
    this.input = ctx.createGain();
    // tape: a short flutter on the delay time, always on (the repeats waver a little, like a real tape)
    this.dL = ctx.createDelay(4); this.dR = ctx.createDelay(4);
    this.dL.delayTime.value = 0.75 * spb; this.dR.delayTime.value = 0.75 * spb;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 130; hp.Q.value = 0.7; // the bass's repeats stay (a C3 is 130 Hz), the rumble goes
    this.lp = ctx.createBiquadFilter(); this.lp.type = "lowpass"; this.lp.frequency.value = CatchEcho.LP; this.lp.Q.value = 0.7;
    const sh = ctx.createWaveShaper(); sh.curve = sat(2.2) as never;
    this.fb = ctx.createGain(); this.fb.gain.value = CatchEcho.FB;
    // left delay, then right delay, then back: a ping-pong with each pass through the same darkening
    this.input.connect(this.dL);
    this.gate = ctx.createGain();
    this.dL.connect(hp).connect(this.lp).connect(sh).connect(this.gate).connect(this.dR);
    this.dR.connect(this.fb).connect(this.dL);
    const oL = ctx.createStereoPanner(), oR = ctx.createStereoPanner();
    oL.pan.value = -0.65; oR.pan.value = 0.65;
    this.wet = ctx.createGain(); this.wet.gain.value = 0.9;
    this.dL.connect(oL).connect(this.wet); this.dR.connect(oR).connect(this.wet);
    this.wet.connect(ch.master);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.9;
    const lg = ctx.createGain(); lg.gain.value = 0.0006; // +-0.6 ms
    lfo.connect(lg); lg.connect(this.dL.delayTime); lg.connect(this.dR.delayTime); lfo.start();
  }

  private note(at: number, what: string) { this.log.push({ at, what }); }

  /** HOLD after a catch: the feedback climbs toward the howl over `rise` seconds and the loop darkens; LIFT at `end`: back in 0.5 s. */
  hold(t: number, end: number, rise = 2 * this.spb) {
    const f = this.fb.gain;
    f.setValueAtTime(CatchEcho.FB, t);
    f.linearRampToValueAtTime(CatchEcho.HOWL, t + rise);
    f.setValueAtTime(CatchEcho.HOWL, end);
    f.linearRampToValueAtTime(0.2, end + 0.5); // the stored howl is also dying on its way round the loop
    f.setValueAtTime(0.2, end + 1.4);
    f.linearRampToValueAtTime(CatchEcho.FB, end + 1.8);
    // the delay lines still hold a second of howl at the lift: the echo's own output ducks so it falls away in about half a second (it is the echo's level, no written note is touched)
    const g = this.gate.gain;
    g.setValueAtTime(1, end);
    g.linearRampToValueAtTime(0, end + 0.4);
    g.setValueAtTime(0, end + 1.4);
    g.linearRampToValueAtTime(1, end + 1.6);
    const w = this.wet.gain;
    w.setValueAtTime(0.9, t); w.linearRampToValueAtTime(CatchEcho.HOWL_WET, t + rise); // the howl's own ceiling: the bass stays audible over it
    w.setValueAtTime(CatchEcho.HOWL_WET, end);
    w.linearRampToValueAtTime(0.1, end + 0.5);
    w.setValueAtTime(0.1, end + 1.4);
    w.linearRampToValueAtTime(0.9, end + 1.9);
    this.lp.frequency.setValueAtTime(CatchEcho.LP, t);
    this.lp.frequency.linearRampToValueAtTime(1500, t + rise);
    this.lp.frequency.setValueAtTime(1500, end);
    this.lp.frequency.linearRampToValueAtTime(CatchEcho.LP, end + 1.9);
    this.note(t, "hold: feedback climbs"); this.note(end, "lift: howl falls away");
  }

  /** SIREN: while held, the vertical drag sets the repeat time. `pts`: [time, y] with y -1 (down: slower, lower) .. +1 (up: closer, higher). */
  siren(pts: [number, number][]) {
    const dt = (y: number) => 0.75 * this.spb * Math.pow(2, -1.1 * y); // up: closer; down: slower
    const d0 = dt(0);
    this.dL.delayTime.setValueAtTime(d0, pts[0][0] - 0.01); this.dR.delayTime.setValueAtTime(d0, pts[0][0] - 0.01);
    for (const [t, y] of pts) { this.dL.delayTime.linearRampToValueAtTime(dt(y), t); this.dR.delayTime.linearRampToValueAtTime(dt(y), t); }
    const te = pts[pts.length - 1][0];
    this.dL.delayTime.linearRampToValueAtTime(d0, te + 0.5); this.dR.delayTime.linearRampToValueAtTime(d0, te + 0.5);
    this.note(pts[0][0], "siren: drag"); this.note(te, "siren: let go");
  }
}
