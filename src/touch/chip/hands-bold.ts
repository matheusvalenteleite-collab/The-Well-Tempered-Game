/**
 * D1169, BATCH 3 ROUND TWO MADE TO SOUND: SWITCHED-ON's bolder flick, push and shake, GAME BOY's and TOMITA's hands (MECH.synth only;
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
  const ch: HandsChain = { vcf: null, vcfMode: null, vcfRest: o.base, base: o.base, phaser: null, gate: null, ring: null, crush: null, out: src };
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
    if (L.shake === "graded") {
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
    for (let x = now, k = 0; x < Math.min(a.end, now + 30) && k < 400; x += step, k++) s.offset.setValueAtTime(r() * 2 - 1, x);
    snh = a.bag.add(ctx.createGain());
    snh.gain.value = 0;
    s.connect(snh);
    for (const c of cutoffCents) snh.connect(c);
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
    // aligned to the note's start
    const k0 = Math.ceil((now - a.t) / step);
    for (let k = k0; k < k0 + 400; k++) {
      const x = a.t + k * step;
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
      } else if (tom) {
        if (a.fx) {
          const s0 = a.pt.send ?? 0;
          a.fx.gain.setTargetAtTime(s0 * (v >= 0 ? 1 + (LAB.tom.sendMax - 1) * v : 1 + v), now, 0.1);
        }
        trimPush = db(LAB.tom.dryDb * Math.max(0, v));
        setTrim(now);
      }
      return;
    }
    // The shake.
    const e = clamp(cmd.e, 0, 1);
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
    if (tom && a.vib && a.vibLfo) retarget(a.vib.gain, a.vibBase + (LAB.tom.vibCents - a.vibBase) * e, now, 0.06);
    void pushV;
  };
}

/**
 * The round-two push's level trims (dB at half and full push, strong and soft sides; D508: within about 1 LU on the phone model),
 * fitted by tools/touch/gesture/calib-synth.cjs SET=bold (D1169: each the mean of the lead's and the bass's, against the note at rest;
 * the phone's on a phone context through the phone model, the full band's on a computer's).
 */
/** The ring modulator's level on a phone at its full depth (dB; measured, D1169). */
export const RING_PHONE_DB = -2.5;
export const BOLD_TRIM: Record<string, Record<"phone" | "full", { strong: readonly [number, number]; soft: readonly [number, number] }>> = {
  ladder: { phone: { strong: [-1.6, -1.3], soft: [-0.3, 1] }, full: { strong: [-0.2, 0], soft: [-0.6, 0] } },
  big: { phone: { strong: [-1.4, -1.1], soft: [0.4, 1.5] }, full: { strong: [-0.1, 0.1], soft: [0, 1.5] } },
  morph: { phone: { strong: [3, -1.7], soft: [-5, -2.8] }, full: { strong: [5.4, 3], soft: [-2.6, -3.2] } },
  phaser: { phone: { strong: [-1.8, -2.9], soft: [0, -0.5] }, full: { strong: [-0.6, -3.1], soft: [-2.4, -3.9] } },
  crush: { phone: { strong: [0, 0], soft: [0, -0.8] }, full: { strong: [0, 0], soft: [0, -0.6] } },
};
export function boldTrimDb(push: string, v: number, phone: boolean, _bass: boolean): number {
  const t = BOLD_TRIM[push]?.[phone ? "phone" : "full"];
  if (!t) return 0;
  const x = Math.abs(v);
  const [h, f] = v >= 0 ? t.strong : t.soft;
  return (x <= 0.5 ? h * (x / 0.5) : h + (f - h) * ((x - 0.5) / 0.5)) || 0;
}
