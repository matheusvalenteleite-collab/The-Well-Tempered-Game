/**
 * D1170, BATCH 3 ROUND TWO MADE TO SOUND: SWITCHED-ON's bolder flick, push and shake, GAME BOY's and TOMITA's hands (MECH.synth only;
 * the candidates and numbers in src/touch/synth-lab.ts). Two parts, as the first round's (hands.ts):
 *   handsChain: the nodes a player's note needs in its chain before it sounds (a ladder or multimode filter, a phaser, a gate, a ring
 *     modulator, a bit-crusher), each transparent at rest, so a note whose thumb never moves sounds as the patch does;
 *   handsBold: the answer to each SynthCmd. A candidate that is D1158's (the spit, the biquad knob, the mod wheel) is passed to the first
 *     round's handler unchanged.
 * Never a new pitch beyond what each candidate says: the scoop glides from the previous written note, the sweep lands on the written
 * pitch, the echo repeats the note, the arpeggio takes only the pitches the band is sounding (Play.hands.chord, from the score).
 */
import type { Bag } from "./bag.ts";
import { halt } from "./basics.ts";
import { retarget } from "./damping.ts";
import type { Chip } from "../chip.ts";
import type { Patch } from "../sound.ts";
import type { Play } from "./play-types.ts";
import type { SynthCmd } from "../synth-hands.ts";
import { LAB, seeded, SYNTH_LAB } from "../synth-lab.ts";
import { vcfNode, vcfParam } from "./vcf.ts";
import { type Duty, dutyGain, widthOf } from "../touch-expr.ts";
import { CLASSIC_DUTY_TRIM } from "../synth-hands.ts";

const db = (x: number) => 10 ** (x / 20);
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, Number.isFinite(x) ? x : 0));

/** The nodes added to a player's note chain (each null where its candidate is not in use). */
export interface HandsChain {
  /** The ladder (mode 0) or multimode (mode 1) filter. */
  vcf: AudioWorkletNode | null;
  vcfMode: 0 | 1 | null;
  /** The cutoff the filter rests at (Hz): the patch's own cutoff × 2^rest. */
  vcfRest: number;
  /** The patch's own cutoff (Hz). */
  base: number;
  phaser: { stages: BiquadFilterNode[]; wet: GainNode; sweep: GainNode } | null;
  /** The gate (SWITCHED-ON's top shake, GAME BOY's tremolo and stutter): its gain multiplies the note. */
  gate: GainNode | null;
  ring: { g: GainNode; depth: GainNode } | null;
  crush: { shaper: WaveShaperNode; wet: GainNode; dry: GainNode; bits: number } | null;
  /** D1178 TOMITA: the distance's lowpass (open at rest; the rotary's tone wobble moves it too). */
  dist: BiquadFilterNode | null;
  out: AudioNode;
}

/** A constant source at 0, started at t, registered with the note (stopped with its LFOs). */
function offset(self: Chip, bag: Bag, t: number, lfos: AudioScheduledSourceNode[]): ConstantSourceNode | null {
  if (!self.ctx.createConstantSource) return null;
  const n = bag.src(self.ctx.createConstantSource());
  n.offset.value = 0;
  n.start(t);
  lfos.push(n);
  return n;
}

const crushCurve = (bits: number) => {
  const n = 1024;
  const c = new Float32Array(n);
  const steps = 2 ** bits / 2;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    // mid-rise: a quiet passage is a square at the smallest step, never silence
    c[i] = Math.max(-1, Math.min(1, (Math.floor(x * steps) + 0.5) / steps));
  }
  return c;
};

/** The chain's nodes for a player's note on a Batch 3 sound with round-two candidates; `src` the chain so far; returns the new end. */
export function handsChain(self: Chip, kind: string, src: AudioNode, o: { pt: Patch; f0: number; t: number; base: number; peak: number; bag: Bag; lfos: AudioScheduledSourceNode[] }): HandsChain {
  const ctx = self.ctx;
  const { bag } = o;
  const ch: HandsChain = { vcf: null, vcfMode: null, vcfRest: o.base, base: o.base, phaser: null, gate: null, ring: null, crush: null, dist: null, out: src };
  if (kind === "switchedOn") {
    const L = SYNTH_LAB.son;
    if (L.push === "ladder" || L.push === "morph") {
      const mode = L.push === "ladder" ? 0 : 1;
      const n = vcfNode(ctx, mode);
      if (n) {
        bag.add(n);
        ch.vcf = n;
        ch.vcfMode = mode;
        ch.vcfRest = Math.min(16000, o.base * 2 ** LAB.ladder.rest);
        vcfParam(n, "cutoff").value = ch.vcfRest;
        vcfParam(n, "res").value = mode === 0 ? LAB.ladder.res[0] : LAB.morph.q[0];
        vcfParam(n, "drive").value = 1;
        vcfParam(n, "morph").value = 0;
        src = src.connect(n);
      }
    } else if (L.push === "phaser") {
      const inp = bag.add(ctx.createGain());
      const out = bag.add(ctx.createGain());
      const wet = bag.add(ctx.createGain());
      wet.gain.value = 0;
      src.connect(inp);
      inp.connect(out);
      let x: AudioNode = inp;
      const stages: BiquadFilterNode[] = [];
      const sweep = bag.add(ctx.createGain());
      sweep.gain.value = 0;
      const lfo = bag.src(ctx.createOscillator());
      lfo.frequency.value = LAB.phaser.rate;
      lfo.connect(sweep);
      lfo.start(o.t);
      o.lfos.push(lfo);
      for (let i = 0; i < LAB.phaser.stages; i++) {
        const a = bag.add(ctx.createBiquadFilter());
        a.type = "allpass";
        a.frequency.value = Math.min(12000, o.f0 * 4 * 2 ** ((i - 2.5) / 2.5));
        a.Q.value = 0.6;
        sweep.connect(a.detune);
        x = x.connect(a);
        stages.push(a);
      }
      x.connect(wet).connect(out);
      ch.phaser = { stages, wet, sweep };
      src = out;
    }
    if (L.shake === "graded" || L.shake === "graded2") {
      const gt = bag.add(ctx.createGain());
      src = src.connect(gt);
      ch.gate = gt;
    } else if (L.shake === "ring") {
      const rg = bag.add(ctx.createGain());
      const depth = bag.add(ctx.createGain());
      depth.gain.value = 0;
      const car = bag.src(ctx.createOscillator());
      car.frequency.value = o.f0 * LAB.shake.ringRatio;
      car.connect(depth).connect(rg.gain);
      car.start(o.t);
      o.lfos.push(car);
      src = src.connect(rg);
      ch.ring = { g: rg, depth };
    }
  } else if (kind === "gameboy") {
    // The crusher (wet/dry), at the note's own scale (its peak to full scale and back), then the gate.
    const inp = bag.add(ctx.createGain());
    const out = bag.add(ctx.createGain());
    const dry = bag.add(ctx.createGain());
    const wet = bag.add(ctx.createGain());
    const pre = bag.add(ctx.createGain());
    const post = bag.add(ctx.createGain());
    const shaper = bag.add(ctx.createWaveShaper());
    // (before the envelope: the oscillators at their own level, about ±1)
    const sc = 1;
    pre.gain.value = 1 / sc;
    post.gain.value = sc;
    wet.gain.value = 0;
    shaper.curve = crushCurve(LAB.gb.bits[0]);
    src.connect(inp);
    inp.connect(dry).connect(out);
    inp.connect(pre).connect(shaper).connect(post).connect(wet).connect(out);
    const gt = bag.add(ctx.createGain());
    out.connect(gt);
    src = gt;
    ch.crush = { shaper, wet, dry, bits: LAB.gb.bits[0] };
    ch.gate = gt;
  } else if (kind === "tomita") {
    // D1178: the distance's lowpass (open at rest) and a gate for the rotary's level.
    const lp = bag.add(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.frequency.value = 18000;
    lp.Q.value = 0.7;
    const gt = bag.add(ctx.createGain());
    src = src.connect(lp).connect(gt);
    ch.dist = lp;
    ch.gate = gt;
  }
  ch.out = src;
  return ch;
}

/** What handsBold needs of the note (patchNote's own parts). */
export interface BoldParts {
  p: Play;
  pt: Patch;
  t: number;
  end: number;
  midi: number;
  f0: number;
  peak: number;
  fl: BiquadFilterNode | null;
  f2: BiquadFilterNode | null;
  mix: AudioNode;
  trim: GainNode;
  vib: GainNode | null;
  vibLfo: OscillatorNode | null;
  vibBase: number;
  /** The tuned oscillators' detunes (the scoop, the sweep, the arpeggio connect here) and the oscillators with their patch waves. */
  detunes: AudioParam[];
  oscs: { o: OscillatorNode; wave: string }[];
  chain: HandsChain | null;
  /** The note's send to its preset's effect (TOMITA's space echo), and the patch's amount. */
  fx: GainNode | null;
  /** The note after its envelope, and where it goes (the echo's tap and its way out). */
  dyn: GainNode;
  outTo: AudioNode;
  /** D1178: the note's bus (where the TOMITA throw's stereo echoes go). */
  bus: AudioNode;
  lfos: AudioScheduledSourceNode[];
  bag: Bag;
  live: () => boolean;
}

/** The previous player note's pitch on each engine (the scoop's start). */
const PREV = new WeakMap<Chip, { midi: number; at: number }>();

/** The round-two handler (SWITCHED-ON, GAME BOY, TOMITA); `legacy` the first round's, for D1158's candidates. */
export function handsBold(self: Chip, a: BoldParts, legacy: ((cmd: SynthCmd) => void) | null): (cmd: SynthCmd) => void {
  const ctx = self.ctx;
  const kind = a.p.hands!.kind;
  const beat = clamp(a.p.hands?.beat ?? 0.5, 0.15, 2);
  // D1197: the music's own beat grid (a beat's time on the audio clock, Play.hands.grid): the rhythmic patterns fall on the
  // piece's sixteenths and eighths, not on wherever the thumb landed (the note's start, as before, where the game gives none).
  const grid = Number.isFinite(a.p.hands?.grid) ? (a.p.hands!.grid as number) : a.t;
  const prev = PREV.get(self);
  PREV.set(self, { midi: a.midi, at: a.t });
  const fromCents = prev && a.t - prev.at < 4 && prev.midi !== a.midi ? clamp((prev.midi - a.midi) * 100, -LAB.scoop.maxCents, LAB.scoop.maxCents) : LAB.scoop.fallback;
  const filters = [a.fl, a.f2].filter((f): f is BiquadFilterNode => !!f);
  const son = kind === "switchedOn" ? SYNTH_LAB.son : null;
  const gb = kind === "gameboy" ? SYNTH_LAB.gb : null;
  const tom = kind === "tomita" ? SYNTH_LAB.tom : null;
  const ch = a.chain;
  // Offsets: the pitch (scoop, sweep, arpeggio), the knob on the patch's biquads, the filter's motion (bloom, sample-and-hold) in cents.
  const pitch = offset(self, a.bag, a.t, a.lfos);
  if (pitch) for (const d of a.detunes) pitch.connect(d);
  const knob = son && filters.length ? offset(self, a.bag, a.t, a.lfos) : null;
  if (knob) for (const f of filters) knob.connect(f.detune);
  /** Where a motion of the cutoff in cents goes: the worklet's `cents`, else the biquads' detune. */
  const cutoffCents: AudioParam[] = ch?.vcf ? [vcfParam(ch.vcf, "cents")] : filters.map((f) => f.detune);
  const motion = son ? offset(self, a.bag, a.t, a.lfos) : null;
  if (motion) for (const c of cutoffCents) motion.connect(c);
  // The sample-and-hold: a stepped source scheduled once, its depth by the shake.
  let snh: GainNode | null = null;
  const snhOn = () => {
    if (snh || !son) return snh;
    const s = offset(self, a.bag, a.t, a.lfos);
    if (!s) return null;
    const r = seeded(a.midi * 131 + Math.round(a.t * 10));
    const step = beat / 4;
    const now = ctx.currentTime;
    s.offset.setValueAtTime(r() * 2 - 1, now);
    for (let x = grid + Math.ceil((now - grid) / step - 1e-6) * step, k = 0; x < Math.min(a.end, now + 30) && k < 400; x += step, k++) s.offset.setValueAtTime(r() * 2 - 1, x);
    snh = a.bag.add(ctx.createGain());
    snh.gain.value = 0;
    s.connect(snh);
    for (const c of cutoffCents) snh.connect(c);
    // D1178: the patch's own filter jumps with it (the ladder rests above it, so alone its jumps were hidden: the owner's "too shy")
    if (ch?.vcf) for (const f of filters) snh.connect(f.detune);
    return snh;
  };
  // The gate's pattern (on/off on the sixteenths, or a stutter's re-strikes), scheduled once from its first use.
  let pat: { src: ConstantSourceNode; amt: GainNode } | null = null;
  const patternOn = (stutter: boolean) => {
    if (pat || !ch?.gate) return pat;
    const s = offset(self, a.bag, a.t, a.lfos);
    if (!s) return null;
    const step = beat / 4;
    const now = ctx.currentTime;
    // aligned to the beat grid (D1197)
    const k0 = Math.ceil((now - grid) / step - 1e-6);
    for (let k = k0; k < k0 + 400; k++) {
      const x = grid + k * step;
      if (x > Math.min(a.end, now + 30)) break;
      if (stutter) {
        s.offset.setValueAtTime(1, x);
        s.offset.setTargetAtTime(0, x + 0.004, LAB.gb.stutterDecay);
      } else {
        s.offset.setValueAtTime(1, x);
        s.offset.setValueAtTime(1, x + step * LAB.shake.gateDuty - 0.004);
        s.offset.linearRampToValueAtTime(0, x + step * LAB.shake.gateDuty);
        s.offset.setValueAtTime(0, x + step - 0.004);
        s.offset.linearRampToValueAtTime(1, x + step);
      }
    }
    const amt = a.bag.add(ctx.createGain());
    amt.gain.value = 0;
    s.connect(amt).connect(ch.gate.gain);
    pat = { src: s, amt };
    return pat;
  };
  /** The gate at depth d (0..1) with its loudness kept: base (1 - d)·c, the pattern d·c, c = 1/√(mean power). */
  const gateDepth = (d: number, duty: number, now: number) => {
    if (!ch?.gate) return;
    const pow = duty + (1 - duty) * (1 - d) ** 2;
    const c = d > 0 ? Math.min(db(3), 1 / Math.sqrt(pow)) : 1;
    retarget(ch.gate.gain, (1 - d) * c, now, 0.03);
    if (pat) retarget(pat.amt.gain, d * c, now, 0.03);
  };
  // GAME BOY's tremolo: an LFO into the gate.
  let trem: GainNode | null = null;
  const tremOn = () => {
    if (trem || !ch?.gate) return trem;
    const l = a.bag.src(ctx.createOscillator());
    l.frequency.value = LAB.gb.tremHz;
    l.start(ctx.currentTime);
    a.lfos.push(l);
    trem = a.bag.add(ctx.createGain());
    trem.gain.value = 0;
    l.connect(trem).connect(ch.gate.gain);
    return trem;
  };
  // GAME BOY's arpeggio: the pitch offset stepped through the chord (scheduled from its start, cancelled when it ends).
  let arping = false;
  const chordAt = (x: number): number[] => {
    const segs = a.p.hands?.chord ?? [];
    let cur: number[] = [];
    for (const s of segs) if (a.t + s.at <= x + 1e-6) cur = s.m;
    const near = [...new Set(cur.filter((m) => m !== a.midi && Math.abs(m - a.midi) <= 18))].sort((x1, y1) => x1 - y1);
    return near;
  };
  let pushV = 0;
  let trimPush = 1;
  let trimShake = 1;
  const setTrim = (now: number) => retarget(a.trim.gain, trimPush * trimShake, now, 0.05);
  // the bloom's unison oscillator, made once
  let unison = false;

  // ---- D1178, round three ----
  /** A source running past the note (an echo's tail), stopped at `until`. */
  const keepUntil = (until: number) => {
    const k = a.bag.src(ctx.createConstantSource());
    k.start(ctx.currentTime);
    halt(k, until);
  };
  // SWITCHED-ON graded2: the resonance the sample-and-hold adds to the ladder.
  let resAdd: ConstantSourceNode | null = null;
  // GAME BOY arp: the re-strike patterns into the gate (by name), the arpeggiator's and the blur's pitch schedules.
  const strikes = new Map<string, GainNode>();
  const strikeOn = (name: string, step: number, tau: number) => {
    let g = strikes.get(name);
    if (g || !ch?.gate) return g ?? null;
    const s = offset(self, a.bag, a.t, a.lfos);
    if (!s) return null;
    const now = ctx.currentTime;
    const k0 = Math.ceil((now - grid) / step - 1e-6);
    for (let k = k0; k < k0 + 600; k++) {
      const x = grid + k * step;
      if (x > Math.min(a.end, now + 30)) break;
      s.offset.setValueAtTime(1, x);
      s.offset.setTargetAtTime(0, x + 0.003, tau);
    }
    g = a.bag.add(ctx.createGain());
    g.gain.value = 0;
    s.connect(g).connect(ch.gate.gain);
    strikes.set(name, g);
    return g;
  };
  /** The mean power of a re-strike pattern (base b, depth d, decay tau, every `step` s), for its loudness kept. */
  const strikePow = (b: number, d: number, tau: number, step: number) => b * b + ((2 * b * d * tau) / step) * (1 - Math.exp(-step / tau)) + ((d * d * tau) / (2 * step)) * (1 - Math.exp((-2 * step) / tau));
  const tonesAt = (x: number) => [a.midi, ...chordAt(x)].sort((m1, m2) => m1 - m2);
  const pitchSched = new Map<string, GainNode>();
  const pitchOn = (name: string, step: number) => {
    let g = pitchSched.get(name);
    if (g) return g;
    const s = offset(self, a.bag, a.t, a.lfos);
    if (!s) return null;
    const now = ctx.currentTime;
    // the arpeggiator on the grid; the chip's blur (1/30 s) from the note's start
    const g0 = name === "blur" ? a.t : grid;
    const k0 = Math.ceil((now - g0) / step - 1e-6);
    for (let k = k0; k < k0 + 900; k++) {
      const x = g0 + k * step;
      if (x > Math.min(a.end, now + 30)) break;
      const tt = tonesAt(x);
      s.offset.setValueAtTime((tt[k % tt.length] - a.midi) * 100, x);
    }
    g = a.bag.add(ctx.createGain());
    g.gain.value = 0;
    s.connect(g);
    for (const d of a.detunes) g.connect(d);
    pitchSched.set(name, g);
    return g;
  };
  // TOMITA: the throw (built once), what the push and the shake each ask of it, the rotor.
  let thr: { inG: GainNode; wet: GainNode; fbs: GainNode[] } | null = null;
  const throwOn = () => {
    if (thr) return thr;
    const T = LAB.throw;
    const inG = a.bag.add(ctx.createGain());
    const wet = a.bag.add(ctx.createGain());
    wet.gain.value = 0;
    const mk = (time: number, pan: number) => {
      const d = a.bag.add(ctx.createDelay(3));
      d.delayTime.value = Math.min(2.5, beat * time);
      const hp = a.bag.add(ctx.createBiquadFilter());
      hp.type = "highpass";
      hp.frequency.value = T.hp;
      const lp = a.bag.add(ctx.createBiquadFilter());
      lp.type = "lowpass";
      lp.frequency.value = T.lp;
      const fb = a.bag.add(ctx.createGain());
      fb.gain.value = 0;
      d.connect(hp).connect(lp);
      const pn = ctx.createStereoPanner ? a.bag.add(ctx.createStereoPanner()) : null;
      if (pn) (pn.pan.value = pan), lp.connect(pn).connect(wet);
      else lp.connect(wet);
      lp.connect(fb);
      return { d, fb };
    };
    const L = mk(T.left, -0.85);
    const R = mk(T.right, 0.85);
    // ping-pong: left feeds right, right feeds left
    L.fb.connect(R.d);
    R.fb.connect(L.d);
    a.dyn.connect(inG).connect(L.d);
    wet.connect(a.bus);
    // the tape's wow
    const wow = a.bag.src(ctx.createOscillator());
    wow.frequency.value = T.wowHz;
    const wg = a.bag.add(ctx.createGain());
    wg.gain.value = T.wowS;
    wow.connect(wg);
    wg.connect(L.d.delayTime);
    wg.connect(R.d.delayTime);
    wow.start(ctx.currentTime);
    const until = Math.max(ctx.currentTime, a.end) + T.keepS;
    halt(wow, until);
    keepUntil(until);
    thr = { inG, wet, fbs: [L.fb, R.fb] };
    return thr;
  };
  let throwPush = 0;
  let throwShake = 0;
  const setThrow = (now: number) => {
    const x = Math.max(throwPush, throwShake);
    if (x <= 0 && !thr) return;
    const t = throwOn();
    retarget(t.wet.gain, LAB.throw.wet * x, now, 0.08);
    for (const f of t.fbs) retarget(f.gain, x > 0 ? 0.3 + (LAB.throw.feedback - 0.3) * x : 0, now, 0.08);
  };
  let fxNow = a.pt.send ?? 0;
  let rotor: { osc: OscillatorNode; amp: GainNode; wob: GainNode } | null = null;
  const rotorOn = () => {
    if (rotor || !ch?.gate) return rotor;
    const osc = a.bag.src(ctx.createOscillator());
    osc.frequency.value = LAB.rotary.slowHz;
    osc.start(ctx.currentTime);
    a.lfos.push(osc);
    const amp = a.bag.add(ctx.createGain());
    amp.gain.value = 0;
    osc.connect(amp).connect(ch.gate.gain);
    const wob = a.bag.add(ctx.createGain());
    wob.gain.value = 0;
    if (ch.dist) osc.connect(wob).connect(ch.dist.detune);
    rotor = { osc, amp, wob };
    return rotor;
  };

  return (cmd: SynthCmd) => {
    if (!a.live()) return;
    const now = ctx.currentTime;
    if (cmd.kind === "flick") {
      const dir = cmd.dir ?? 1;
      const fk = son ? (son.flick === "twoWay" ? (dir >= 0 ? "scoop" : "bloom") : son.flick) : gb ? gb.flick : tom ? tom.flick : "none";
      if (fk === "spit") return legacy?.(cmd);
      if (fk === "scoop" && pitch) {
        // A glide into the note from the previous written note (or a whole tone below): quick to the start, then the glide.
        pitch.offset.cancelScheduledValues(now);
        pitch.offset.setValueAtTime(pitch.offset.value, now);
        pitch.offset.linearRampToValueAtTime(fromCents, now + 0.012);
        pitch.offset.setTargetAtTime(0, now + 0.012, LAB.scoop.tau);
      } else if (fk === "swoop" && pitch) {
        // D1178: up from an octave below (or the previous written note), past the pitch, settling; a resonant band sweeping up
        // through the harmonics; a burst of the space echo.
        const S = LAB.swoop;
        const from = prev && a.t - prev.at < 4 && prev.midi !== a.midi && Math.abs(prev.midi - a.midi) <= 12 ? fromCents : S.fromCents;
        pitch.offset.cancelScheduledValues(now);
        pitch.offset.setValueAtTime(from, now);
        pitch.offset.linearRampToValueAtTime(S.overCents, now + S.upS);
        pitch.offset.setTargetAtTime(0, now + S.upS, S.settleTau);
        const z = a.bag.add(ctx.createBiquadFilter());
        z.type = "bandpass";
        z.Q.value = S.sweepQ;
        z.frequency.setValueAtTime(Math.min(9000, a.f0 * S.sweepFrom), now);
        z.frequency.exponentialRampToValueAtTime(Math.min(10000, a.f0 * S.sweepTo), now + S.upS * 1.6);
        const zg = a.bag.add(ctx.createGain());
        zg.gain.setValueAtTime(0, now);
        zg.gain.linearRampToValueAtTime(S.sweep, now + S.upS * 0.5);
        zg.gain.setTargetAtTime(0, now + S.upS * 1.2, 0.08);
        a.mix.connect(z).connect(zg).connect(a.trim);
        if (a.fx) {
          a.fx.gain.cancelScheduledValues(now);
          a.fx.gain.setValueAtTime(Math.max(fxNow, (a.pt.send ?? 0.1) * S.burst), now);
          a.fx.gain.setTargetAtTime(fxNow, now + S.burstS, 0.15);
        }
      } else if (fk === "bloom" && motion) {
        const B = LAB.bloom;
        motion.offset.cancelScheduledValues(now);
        motion.offset.setValueAtTime(B.from, now);
        motion.offset.linearRampToValueAtTime(B.over, now + B.peakS);
        motion.offset.setTargetAtTime(0, now + B.peakS, B.tau);
        if (!unison) {
          unison = true;
          // a second oscillator a few cents sharp, thickening as the filter opens (into the raw mix, before the filters)
          const u = a.bag.src(self.osc("saw"));
          u.frequency.value = a.f0;
          u.detune.value = B.unisonCents;
          if (pitch) pitch.connect(u.detune);
          const ug = a.bag.add(ctx.createGain());
          ug.gain.setValueAtTime(0, now);
          ug.gain.linearRampToValueAtTime(B.unison, now + B.peakS * 1.5);
          u.connect(ug).connect(a.mix);
          u.start(now);
          a.lfos.push(u);
          halt(u, a.end + 0.5);
        }
      } else if (fk === "sweep" && pitch) {
        pitch.offset.cancelScheduledValues(now);
        pitch.offset.setValueAtTime(LAB.gb.sweepCents, now);
        pitch.offset.linearRampToValueAtTime(0, now + LAB.gb.sweepS);
      } else if (fk === "blip" && pitch) {
        pitch.offset.cancelScheduledValues(now);
        pitch.offset.setValueAtTime(-100, now);
        pitch.offset.linearRampToValueAtTime(0, now + 0.03);
      } else if (fk === "echo") {
        // The delayed echo: the note's output on the eighth of the beat, three times, each quieter, a little darker.
        const d = a.bag.add(ctx.createDelay(2));
        d.delayTime.value = beat / 2;
        const fb = a.bag.add(ctx.createGain());
        fb.gain.value = LAB.gb.echoGain;
        const lp = a.bag.add(ctx.createBiquadFilter());
        lp.type = "lowpass";
        lp.frequency.value = 3500;
        const eg = a.bag.add(ctx.createGain());
        eg.gain.value = LAB.gb.echoGain;
        a.dyn.connect(d);
        d.connect(lp).connect(eg).connect(a.outTo);
        lp.connect(fb).connect(d);
        // kept alive past the note for the repeats
        const keep = a.bag.src(ctx.createConstantSource());
        keep.start(now);
        halt(keep, Math.max(now, a.end) + (beat / 2) * (LAB.gb.echoes + 1));
      }
      return;
    }
    if (cmd.kind === "push") {
      const v = clamp(cmd.v, -1, 1);
      pushV = v;
      const x = Math.abs(v);
      if (son) {
        if (son.push === "biquad") return legacy?.(cmd);
        const big = son.big;
        if (ch?.vcf && ch.vcfMode === 0) {
          const L = LAB.ladder;
          const oct = v >= 0 ? L.rest + (L.octUp - L.rest) * v - L.rest : -(L.rest + L.octDown) * x;
          vcfParam(ch.vcf, "cents").setTargetAtTime(1200 * oct, now, L.tau);
          vcfParam(ch.vcf, "res").setTargetAtTime(L.res[0] + ((big ? L.bigRes : L.res[1]) - L.res[0]) * x, now, L.tau);
          vcfParam(ch.vcf, "drive").setTargetAtTime(L.drive[0] + ((big ? L.bigDrive : L.drive[1]) - L.drive[0]) * x, now, L.tau);
          knob?.offset.setTargetAtTime(1200 * L.octUp * Math.max(0, v), now, L.tau);
        } else if (ch?.vcf && ch.vcfMode === 1) {
          const M = LAB.morph;
          vcfParam(ch.vcf, "morph").setTargetAtTime(Math.max(0, v), now, M.tau);
          const oct = v >= 0 ? -LAB.ladder.rest * v : -(LAB.ladder.rest + M.octDown) * x;
          vcfParam(ch.vcf, "cents").setTargetAtTime(1200 * oct, now, M.tau);
          vcfParam(ch.vcf, "res").setTargetAtTime(M.q[0] + ((v >= 0 ? M.q[1] * 0.6 : M.q[1]) - M.q[0]) * x, now, M.tau);
          vcfParam(ch.vcf, "drive").setTargetAtTime(1 + (big ? 4 : 1) * x, now, M.tau);
          knob?.offset.setTargetAtTime(1200 * LAB.ladder.octUp * Math.max(0, v), now, M.tau);
        } else if (ch?.phaser) {
          const P = LAB.phaser;
          const c = a.f0 * 2 ** (Math.log2(P.lo) + (Math.log2(P.hi) - Math.log2(P.lo)) * ((v + 1) / 2));
          ch.phaser.stages.forEach((s, i) => s.frequency.setTargetAtTime(Math.min(12000, c * 2 ** ((i - 2.5) / 2.5)), now, P.tau));
          ch.phaser.wet.gain.setTargetAtTime(P.wet * Math.min(1, x * 1.6), now, P.tau);
          ch.phaser.sweep.gain.setTargetAtTime(P.depth * x, now, P.tau);
          knob?.offset.setTargetAtTime(1800 * v * 0.6, now, P.tau);
        } else return legacy?.(cmd);
        trimPush = db(boldTrimDb(son.big && son.push === "ladder" ? "big" : son.push, v, self.phone, a.pt.hp !== undefined));
        setTrim(now);
      } else if (gb) {
        // Toward the strong side the duty narrows (a pulse voice); toward the soft side the crusher.
        trimPush = 1;
        for (const { o, wave } of a.oscs) {
          const w0 = widthOf(wave as never);
          if (w0 === undefined) continue;
          const order = ["pulse50", "pulse25", "pulse12"];
          const i0 = Math.max(0, order.indexOf(wave));
          const steps = v > 0.66 ? 2 : v > 0.33 ? 1 : 0;
          const w = order[Math.min(2, i0 + steps)] as Duty;
          o.setPeriodicWave(self.wave(w) as PeriodicWave);
          // the loudness kept as CLASSIC CHIP's duty steps keep it (D1015's dutyGain, D1158's measured table)
          const tt = CLASSIC_DUTY_TRIM[self.phone ? "phone" : "full"];
          trimPush = dutyGain(w0, w, wave as Duty) * db(tt[w] - tt[wave as Duty]);
        }
        if (ch?.crush) {
          const c = ch.crush;
          const soft = Math.max(0, -v);
          const bits = soft <= 0.5 ? LAB.gb.bits[0] : Math.round(LAB.gb.bits[0] - (LAB.gb.bits[0] - LAB.gb.bits[1]) * ((soft - 0.5) / 0.5));
          if (bits !== c.bits) ((c.bits = bits), (c.shaper.curve = crushCurve(bits)));
          const wet = Math.min(1, soft * 2);
          c.wet.gain.setTargetAtTime(wet, now, 0.03);
          c.dry.gain.setTargetAtTime(1 - wet, now, 0.03);
        }
        if (v <= 0.33) trimPush = db(boldTrimDb("crush", Math.min(0, v), self.phone, a.pt.hp !== undefined));
        setTrim(now);
      } else if (tom && tom.push === "throw") {
        // D1178: strong side the tape echo thrown across the field; soft side the note into the distance.
        const T = LAB.throw;
        throwPush = Math.max(0, v);
        setThrow(now);
        const far = Math.max(0, -v);
        if (ch?.dist) ch.dist.frequency.setTargetAtTime(18000 * (T.distLp / 18000) ** far, now, 0.12);
        const s0 = a.pt.send ?? 0.1;
        fxNow = s0 * (1 + (T.distSend - 1) * far);
        if (a.fx) a.fx.gain.setTargetAtTime(fxNow, now, 0.12);
        trimPush = db(boldTrimDb("throw", v, self.phone, a.pt.hp !== undefined));
        setTrim(now);
      } else if (tom) {
        if (a.fx) {
          const s0 = a.pt.send ?? 0;
          fxNow = s0 * (v >= 0 ? 1 + (LAB.tom.sendMax - 1) * v : 1 + v);
          a.fx.gain.setTargetAtTime(fxNow, now, 0.1);
        }
        trimPush = db(LAB.tom.dryDb * Math.max(0, v));
        setTrim(now);
      }
      return;
    }
    // The shake.
    const e = clamp(cmd.e, 0, 1);
    if (son && son.shake === "graded2") {
      // D1178: vibrato, then the sample-and-hold with the ladder's resonance raised, then a full gate over it; reached sooner.
      const G = LAB.graded2;
      if (a.vib && a.vibLfo) {
        retarget(a.vib.gain, a.vibBase + (G.vibCents - a.vibBase) * Math.min(1, e / G.snh), now, 0.06);
        if (e > 0) a.vibLfo.frequency.setTargetAtTime(5.8, now, 0.05);
      }
      const sE = clamp((e - G.snh) / (G.gate - G.snh), 0, 1);
      if (sE > 0) snhOn();
      // (by the square root: the jumps heard as soon as the stage is reached)
      if (snh) retarget(snh.gain, G.snhCents * Math.sqrt(sE), now, 0.04);
      if (sE > 0 && !resAdd && ch?.vcf && ch.vcfMode === 0) {
        resAdd = offset(self, a.bag, a.t, a.lfos);
        resAdd?.connect(vcfParam(ch.vcf, "res"));
      }
      if (resAdd) resAdd.offset.setTargetAtTime(G.snhRes * sE, now, 0.05);
      const gE = clamp((e - G.gate) / (1 - G.gate), 0, 1);
      if (gE > 0) patternOn(false);
      gateDepth(G.gateDepth * gE, LAB.shake.gateDuty, now);
      return;
    }
    if (son) {
      if (son.shake === "wheel") return legacy?.(cmd);
      const S = LAB.shake;
      const vibE = Math.min(1, e / S.snh);
      if (a.vib && a.vibLfo) {
        retarget(a.vib.gain, a.vibBase + (S.vibCents - a.vibBase) * vibE, now, 0.06);
        if (e > 0) a.vibLfo.frequency.setTargetAtTime(5.5, now, 0.05);
      }
      const sE = clamp((e - S.snh) / (S.gate - S.snh), 0, 1);
      if (sE > 0) snhOn();
      if (snh) retarget(snh.gain, S.snhCents * sE * (son.big ? 1.6 : 1), now, 0.05);
      const gE = clamp((e - S.gate) / (1 - S.gate), 0, 1);
      if (son.shake === "graded") {
        if (gE > 0) patternOn(false);
        gateDepth(S.gateDepth * gE, S.gateDuty, now);
      } else if (ch?.ring) {
        const r = S.ring * gE;
        // out = x·((1 - r) + r·sin): its loudness kept (mean power (1 - r)² + r²/2)
        // (on a phone the ring's sidebands, higher than the note, are heard louder: RING_PHONE_DB at full)
        const c = (r > 0 ? 1 / Math.sqrt((1 - r) ** 2 + r * r * 0.5) : 1) * (self.phone ? db(RING_PHONE_DB * gE) : 1);
        retarget(ch.ring.g.gain, (1 - r) * c, now, 0.04);
        retarget(ch.ring.depth.gain, r * c, now, 0.04);
      }
      return;
    }
    if (gb && gb.shake === "arp") {
      // D1178: no tremolo: a stutter on the eighths, then the sixteenths, then the arpeggiator on the sixteenths (re-struck), then
      // the chip's chord blur; only the band's sounding pitches (none near: the stutter goes on).
      const A = LAB.arp;
      const step8 = beat / 2, step16 = beat / 4;
      const has = chordAt(now).length > 0;
      const stage = e < A.eighths ? 0 : e < A.sixteenths ? 1 : e < A.arpeggio || !has ? 2 : e < A.blur ? 3 : 4;
      const want: Record<string, number> = { s8: stage === 1 ? 1 : 0, s16: stage === 2 ? 1 : 0, a16: stage === 3 ? 1 : 0 };
      const taus: Record<string, number> = { s8: step8 * A.decay, s16: step16 * A.decay, a16: step16 * 0.9 };
      const steps: Record<string, number> = { s8: step8, s16: step16, a16: step16 };
      let pow = 1;
      const d = 1 - A.floor;
      for (const k of ["s8", "s16", "a16"]) {
        const g = want[k] ? strikeOn(k, steps[k], taus[k]) : strikes.get(k);
        if (!g) continue;
        if (want[k]) pow = strikePow(A.floor, d, taus[k], steps[k]);
      }
      const on = stage >= 1 && stage <= 3;
      const c = on ? Math.min(db(6), 1 / Math.sqrt(pow)) : 1;
      if (ch?.gate) retarget(ch.gate.gain, on ? A.floor * c : 1, now, 0.02);
      for (const [k, g] of strikes) retarget(g.gain, want[k] ? d * c : 0, now, 0.02);
      // the pitch: the arpeggiator on the sixteenths, the blur every 1/30 s
      if (stage >= 3) pitchOn(stage === 3 ? "a16" : "blur", stage === 3 ? step16 : LAB.gb.arpStep);
      for (const [k, g] of pitchSched) retarget(g.gain, (k === "a16" && stage === 3) || (k === "blur" && stage === 4) ? 1 : 0, now, 0.005);
      return;
    }
    if (gb) {
      const mode = gb.shake === "auto" ? (a.p.hands?.fugue ? "same" : "chord") : gb.shake;
      const tE = Math.min(1, e / 0.5);
      const top = e >= 0.5;
      const tr = tremOn();
      if (tr && ch?.gate) {
        // the tremolo: the gate's base 1 - d/2, the LFO ±d/2
        const d = top ? 0.25 : 0.6 * tE;
        // its loudness kept: mean power (1 - d/2)² + (d/2)²/2
        const c = 1 / Math.sqrt((1 - d / 2) ** 2 + (d / 2) ** 2 / 2);
        retarget(ch.gate.gain, (1 - d / 2) * c, now, 0.04);
        retarget(tr.gain, (d / 2) * c, now, 0.04);
      }
      const chord = mode === "chord" ? chordAt(now) : [];
      if (top && mode === "chord" && chord.length && pitch) {
        if (!arping) {
          arping = true;
          pitch.offset.cancelScheduledValues(now);
          const tones = (x: number) => [a.midi, ...chordAt(x)];
          let k = 0;
          for (let x = now; x < Math.min(a.end, now + 20); x += LAB.gb.arpStep, k++) {
            const tt = tones(x);
            pitch.offset.setValueAtTime((tt[k % tt.length] - a.midi) * 100, x);
          }
        }
      } else if (arping && !top) {
        arping = false;
        pitch?.offset.cancelScheduledValues(now);
        pitch?.offset.setValueAtTime(0, now);
      }
      if (top && (mode === "same" || !chord.length)) {
        if (tr) retarget(tr.gain, 0, now, 0.03);
        patternOn(true);
        const d = 0.8 * clamp((e - 0.5) / 0.3, 0, 1);
        // a stutter's re-strikes decay to ~15% between: the mean power about 0.35 of a held note
        if (ch?.gate && pat) {
          const c = d > 0 ? Math.min(db(5), db((2 * d) / 0.8) / Math.sqrt(1 - d + d * 0.3)) : 1;
          retarget(ch.gate.gain, (1 - d) * c, now, 0.03);
          retarget(pat.amt.gain, d * c, now, 0.03);
        }
      } else if (pat) retarget(pat.amt.gain, 0, now, 0.03);
      trimShake = 1;
      return;
    }
    if (tom && tom.shake === "rotary") {
      // D1178: a theremin's wide vibrato; then a rotating speaker (pitch, level and tone turning together); then the rotor fast and
      // the tape echo whirling it away.
      const R = LAB.rotary;
      const r = clamp((e - 0.4) / 0.35, 0, 1);
      const w = clamp((e - 0.75) / 0.25, 0, 1);
      const hzR = R.slowHz + (R.fastHz - R.slowHz) * w;
      if (a.vib && a.vibLfo) {
        const cents = e < 0.4 ? a.vibBase + (R.vibCents - a.vibBase) * (e / 0.4) : R.vibCents * (1 - r) + R.dopplerCents * r;
        retarget(a.vib.gain, cents, now, 0.06);
        a.vibLfo.frequency.setTargetAtTime(r > 0 ? R.vibHz * (1 - r) + hzR * r : R.vibHz, now, 0.08);
      }
      if (r > 0) rotorOn();
      if (rotor && ch?.gate) {
        rotor.osc.frequency.setTargetAtTime(hzR, now, 0.15);
        const t = (R.trem * r) / 2;
        const c = 1 / Math.sqrt((1 - t) ** 2 + (t * t) / 2);
        retarget(ch.gate.gain, (1 - t) * c, now, 0.05);
        retarget(rotor.amp.gain, t * c, now, 0.05);
        retarget(rotor.wob.gain, R.wob * r, now, 0.05);
        // the horn's tone: the lowpass brought down to where its turning is heard
        if (ch.dist) ch.dist.frequency.setTargetAtTime(Math.min(18000, 18000 * (Math.max(2500, a.f0 * 4) / 18000) ** r), now, 0.1);
      }
      throwShake = R.whirl * w;
      setThrow(now);
      return;
    }
    if (tom && a.vib && a.vibLfo) retarget(a.vib.gain, a.vibBase + (LAB.tom.vibCents - a.vibBase) * e, now, 0.06);
    void pushV;
  };
}

/**
 * The round-two push's level trims (dB at half and full push, strong and soft sides; D508: within about 1 LU on the phone model),
 * fitted by tools/touch/gesture/calib-synth.cjs SET=bold (D1170: each the mean of the lead's and the bass's, against the note at rest;
 * the phone's on a phone context through the phone model, the full band's on a computer's).
 */
/** The ring modulator's level on a phone at its full depth (dB; measured, D1170). */
export const RING_PHONE_DB = -2.5;
export const BOLD_TRIM: Record<string, Record<"phone" | "full", { strong: readonly [number, number]; soft: readonly [number, number] }>> = {
  ladder: { phone: { strong: [-1.6, -1.3], soft: [-0.3, 1] }, full: { strong: [-0.2, 0], soft: [-0.6, 0] } },
  big: { phone: { strong: [-1.4, -1.1], soft: [0.4, 1.5] }, full: { strong: [-0.1, 0.1], soft: [0, 1.5] } },
  morph: { phone: { strong: [3, -1.7], soft: [-5, -2.8] }, full: { strong: [5.4, 3], soft: [-2.6, -3.2] } },
  phaser: { phone: { strong: [-1.8, -2.9], soft: [0, -0.5] }, full: { strong: [-0.6, -3.1], soft: [-2.4, -3.9] } },
  crush: { phone: { strong: [0, 0], soft: [0, -0.8] }, full: { strong: [0, 0], soft: [0, -0.6] } },
  throw: { phone: { strong: [0, 0], soft: [0, 0] }, full: { strong: [0, 0], soft: [0, 0] } },
};
export function boldTrimDb(push: string, v: number, phone: boolean, _bass: boolean): number {
  const t = BOLD_TRIM[push]?.[phone ? "phone" : "full"];
  if (!t) return 0;
  const x = Math.abs(v);
  const [h, f] = v >= 0 ? t.strong : t.soft;
  return (x <= 0.5 ? h * (x / 0.5) : h + (f - h) * ((x - 0.5) / 0.5)) || 0;
}
