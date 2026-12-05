/** A synthesized patch's note (patchNote). Moved out of Chip (chip.ts) as functions of the engine (code audit, Phase 2, D1135): each body as before, `this` written `self`; the method a one-line call. */
import type { Play, Voicing } from "./play-types.ts";
import type { Patch } from "../sound.ts";
import type { Bag } from "./bag.ts";
import { trillGate } from "./trill-shape.ts";
import type { Sounding } from "./damping.ts";
import { halt, oneInstrument } from "./basics.ts";
import { hz } from "../tuning.ts";
import { type Duty, dutyGain, dutyWaveAt, LUTE_TAU, pulseRms, pulseWave, TOUCH_NEUTRAL, widthOf } from "../touch-expr.ts";
import { clocked } from "./curves.ts";
import type { TremulantParts } from "./timbre.ts";
import type { Chip } from "../chip.ts";
import { handsPatch, type PatchParts } from "./hands.ts";
import { handsBold, handsChain } from "./hands-bold.ts";
import { BREATH_LAB, STOP_LAB, SYNTH_TRILL } from "../synth-lab.ts";
import { SID } from "../synth-hands.ts";

/**
 * A note on an instrument of the ensemble (D177): its oscillators, breath, drive, filter (or vowel),
 * envelope, vibrato and tremolo; shaped by the touch (brightness, a soft or accented attack, level).
 */
export function patchNote(self: Chip, midi: number, at: number, dur: number, v: Voicing, pt: Patch, p: Play, bag: Bag): Sounding {
  if (pt.pipe) [v, pt, p] = self.piped(midi, v, pt, p);
  if (pt.one) [v, p] = oneInstrument(midi, v, pt.one, p, false);
  const ctx = self.ctx;
  const t = Math.max(at, ctx.currentTime);
  // D297, the analog drift (Patch.drift): the note's tuning off by a slow sine of the clock (no nodes).
  if (pt.drift) p = { ...p, detune: (p.detune ?? 0) + pt.drift.cents * Math.sin(2 * Math.PI * pt.drift.rate * t + pt.drift.rate * 40) };
  const pluck = pt.amp.s === 0;
  const tail = pluck || p.envelope === "piano" || p.envelope === "dulcimer";
  const end = Math.max(t + 0.05, at + dur - 0.01);
  const f0 = hz(midi);
  const bright = 2 ** ((p.bright ?? 0) * 1.3);
  const peak = pt.level * v.gain * (p.level ?? 1) * 0.5;
  const mix = bag.add(ctx.createGain());
  const oscs: OscillatorNode[] = [];
  /** D297: the pulse-width sweeps (SID 64), stopped with the note. */
  const pwmLfos: OscillatorNode[] = [];
  // D1158 (Play.hands): the pulse-width sweeps the shake adds (SID 64), the filters the push and the flick move.
  const hk = p.hands?.kind;
  const pwmShakes: PatchParts["pwm"] = [];
  const duties: { n: OscillatorNode; g: GainNode; w0: number; gain: number; start: Duty; wave: Duty }[] = [];
  for (const o of pt.osc) {
    // D311: a pulse voice's width from the player's touch (GAME BOY's pulses), its loudness kept (pulseRms).
    const w0 = widthOf(o.wave);
    const wave = p.pw !== undefined && !p.pwContinuous && w0 !== undefined && o.wave !== "square" ? pulseWave(p.pw) : o.wave;
    const n = bag.src(self.osc(wave));
    n.frequency.value = f0 * 2 ** (o.octave ?? 0);
    const det = (o.detune ?? 0) + (p.detune ?? 0);
    n.detune.value = det;
    if (pt.scoop && !(p.legato && !pluck)) {
      // D209: the pitch comes in from off and settles (no extra nodes: the oscillator's own detune).
      // D302: not on a joined note (it would mark a new attack).
      n.detune.setValueAtTime(det + pt.scoop.cents, t);
      n.detune.setTargetAtTime(det, t, pt.scoop.time);
    }
    // D357: a reed's pitch speaking a little flat as its tongue settles (Patch.reed.bloom; joined, none).
    if (pt.reed && !pt.scoop && !(p.legato && !pluck)) {
      n.detune.setValueAtTime(det - pt.reed.bloom.cents * (pt.reed.share ?? 1), t);
      n.detune.setTargetAtTime(det, t, pt.reed.bloom.time);
    }
    const g = bag.add(ctx.createGain());
    g.gain.value = (o.gain ?? 1) * (wave !== o.wave && w0 !== undefined ? pulseRms(w0) / pulseRms(widthOf(wave) ?? w0) : 1);
    // D1015: GAME BOY's held pulse, its duty stepped by the thumb's sway (touch-expr.ts "duty"), its RMS kept as above.
    if (p.hold === "duty" && w0 !== undefined && o.wave !== "square") duties.push({ n, g, w0, gain: o.gain ?? 1, start: pulseWave(widthOf(wave) ?? w0), wave: pulseWave(widthOf(wave) ?? w0) });
    if (pt.pwm && o.wave === "saw") {
      // D297, SID 64's pulse-width modulation: the sawtooth less itself `width` of a period later is a
      // pulse of that width (halved: within ±1); the delay swung by an LFO moves the width.
      // D311: the SID's width from the player's touch (12.5% to 50%, any between), its loudness kept, its sweep within it.
      const width = p.pwContinuous && p.pw !== undefined ? p.pw : pt.pwm.width;
      const pw = { ...pt.pwm, width, depth: Math.min(pt.pwm.depth, Math.max(0, width - 0.03)) };
      if (width !== pt.pwm.width) g.gain.value *= pulseRms(pt.pwm.width) / pulseRms(width);
      const f = f0 * 2 ** (o.octave ?? 0);
      const half = bag.add(ctx.createGain());
      half.gain.value = 0.5;
      const late = bag.add(ctx.createDelay(0.05));
      late.delayTime.value = pw.width / f;
      const neg = bag.add(ctx.createGain());
      neg.gain.value = -0.5;
      n.connect(half).connect(g);
      n.connect(late).connect(neg).connect(g);
      // D305: following the clock (SWITCHED-ON's slow PWM: one free-running LFO across the notes).
      // D1158: SID 64's shake: a pulse-width sweep of its own, its speed and depth the thumb's (silent at rest).
      if (hk === "sid") {
        const sl = bag.src(ctx.createOscillator());
        const sd = bag.add(ctx.createGain());
        sl.frequency.value = SID.pwmHz[0];
        sd.gain.value = 0;
        sl.connect(sd).connect(late.delayTime);
        sl.start(t);
        pwmLfos.push(sl);
        pwmShakes.push({ lfo: sl, depth: sd, f, max: Math.max(0, Math.min(SID.pwmDepth, pw.width - 0.03 - pw.depth)) });
      }
      if (pw.depth && pw.rate && pw.clock) clocked(late.delayTime, t, end + pt.amp.r, (x) => (pw.width + pw.depth * Math.sin(2 * Math.PI * pw.rate * x)) / f, 0.05);
      else if (pw.depth && pw.rate) {
        const lfo = bag.src(ctx.createOscillator());
        lfo.frequency.value = pw.rate;
        const sweep = bag.add(ctx.createGain());
        sweep.gain.value = pw.depth / f;
        lfo.connect(sweep).connect(late.delayTime);
        lfo.start(t);
        pwmLfos.push(lfo);
      }
      g.connect(mix);
    } else n.connect(g).connect(mix);
    oscs.push(n);
  }
  // D297, two-operator FM (Patch.fm): a sine modulator at `ratio` times the note into every
  // oscillator's frequency, its depth (index x the modulator's frequency, Hz) from `index` to `to`
  // over `time` (a time constant of a third of it), through `rise` first where given; a second
  // modulator at a fixed index. The modulators follow the vibrato and the bends (ratios kept).
  const mods: { o: OscillatorNode; ratio: number; det: number }[] = [];
  if (pt.fm) {
    const fm = pt.fm;
    const mod = (ratio: number, det = 0) => {
      const o = bag.src(ctx.createOscillator());
      // D302: the modulator fed back on itself (the YM2612's operator 1: a brighter, saw-like wave).
      if (fm.fb) o.setPeriodicWave(self.feedback(fm.fb));
      o.frequency.value = f0 * ratio;
      o.detune.value = (p.detune ?? 0) + det;
      const depth = bag.add(ctx.createGain());
      o.connect(depth);
      for (const n of oscs) depth.connect(n.frequency);
      mods.push({ o, ratio, det });
      return depth.gain;
    };
    // D311: MEGA FM's index (the timbre throughout: fmScale) and BLEEPS' mallet (the strike's burst: strike), from the player's touch.
    const xi = p.fmScale ?? 1;
    const xs0 = p.strike ?? 1;
    const hz1 = f0 * fm.ratio * xi;
    // D302: the modulator a few cents off its ratio (the chip's DT1: a slow beating in the timbre).
    const d = mod(fm.ratio, fm.detune ?? 0);
    // D302: a joined note goes on at the body's index (no bright onset: the YM2612 legato, no key-on).
    const joinedOn = p.legato && !pluck;
    d.setValueAtTime((joinedOn ? fm.to : fm.index * xs0) * hz1, t);
    let from = t;
    if (fm.rise && !joinedOn) {
      d.linearRampToValueAtTime(fm.rise.to * xs0 * hz1, t + fm.rise.time);
      from = t + fm.rise.time;
    }
    d.setTargetAtTime(fm.to * hz1, from, fm.time / 3);
    if (fm.mod2) {
      // A second modulator: a fixed index, or (D302) its own fall (an e-piano's tine, a slap's click).
      const m2 = fm.mod2;
      const g2 = mod(m2.ratio, -(fm.detune ?? 0) / 2);
      const hz2 = f0 * m2.ratio * xi;
      if (m2.to !== undefined && m2.time) {
        g2.setValueAtTime((joinedOn ? m2.to : m2.index * xs0) * hz2, t);
        g2.setTargetAtTime(m2.to * hz2, t, m2.time / 3);
      } else g2.value = m2.index * hz2;
    }
  }
  /** Every oscillator whose pitch moves with the note (the carriers and, D297, the modulators). */
  const tuned = [...oscs, ...mods.map((m) => m.o)];
  // D1287 (SYNTH_TRILL.oneTone): an ornament as one tone, its pitch moved note to note (Play.steps), each oscillator's own detune kept.
  if (p.steps?.length) {
    const tau = (p.stepGlide ?? SYNTH_TRILL.glide) / 3;
    for (const o of tuned) {
      const d0 = o.detune.value;
      for (const s of p.steps) o.detune.setTargetAtTime(d0 + s.cents, Math.max(t, s.at), tau);
    }
  }
  // D302, a portamento into a joined note (Patch.slide: TOMITA's whistle, TRACKER's tone portamento).
  if (pt.slide && p.legato && p.from !== undefined && p.from !== midi) {
    for (const [i, n] of oscs.entries()) {
      const k = 2 ** (pt.osc[i].octave ?? 0);
      n.frequency.setValueAtTime(hz(p.from) * k, t);
      n.frequency.setTargetAtTime(f0 * k, t, pt.slide / 3);
    }
  }
  let breath: AudioBufferSourceNode | null = null;
  if (pt.breath) {
    breath = bag.src(self.noise());
    const bp = bag.add(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.value = Math.min(9000, f0 * 2);
    bp.Q.value = 2;
    const bg = bag.add(ctx.createGain());
    bg.gain.value = pt.breath * 2;
    if (BREATH_LAB.air || pt.breathAir) {
      // D1178 (a listening-page switch, off): the breath as air above the note, not a rush at twice its pitch (the owner: "a weird
      // low hiss"); each note's noise from its own place in the one-second loop.
      bp.frequency.value = Math.min(9000, Math.max(3000, f0 * 2));
      bp.Q.value = 0.8;
      const hp = bag.add(ctx.createBiquadFilter());
      hp.type = "highpass";
      hp.frequency.value = Math.max(1200, f0 * 1.2);
      hp.Q.value = 0.7;
      // (the air nearer the phone's band is heard more: 4.4 dB less of it keeps the instrument's loudness, measured)
      bg.gain.value = pt.breath * 2 * 0.6;
      breath.connect(hp).connect(bp).connect(bg).connect(mix);
    } else breath.connect(bp).connect(bg).connect(mix);
  }
  let src: AudioNode = mix;
  if (pt.bits) {
    // D297: the DAC's grain: the oscillators' sum (within ±1) on 2^bits levels, before the envelope.
    const sh = bag.add(ctx.createWaveShaper());
    sh.curve = self.stairs(pt.bits);
    src = src.connect(sh);
  }
  if (pt.drive) {
    const sh = bag.add(ctx.createWaveShaper());
    const k = pt.drive * 6;
    const curve = new Float32Array(512);
    for (let i = 0; i < 512; i++) {
      const x = (i / 511) * 2 - 1;
      curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
    }
    sh.curve = curve;
    src = src.connect(sh);
  }
  if (pt.vowel) {
    // Two formants in parallel: a sung vowel.
    const out = bag.add(ctx.createGain());
    for (const [i, f] of pt.vowel.entries()) {
      const bp = bag.add(ctx.createBiquadFilter());
      bp.type = "bandpass";
      bp.frequency.value = f * (1 + ((p.bright ?? 0) * 0.15));
      bp.Q.value = 6;
      const g = bag.add(ctx.createGain());
      g.gain.value = i ? 0.7 : 1.4;
      src.connect(bp).connect(g).connect(out);
    }
    src = out;
  }
  const fl = pt.filter ? bag.add(ctx.createBiquadFilter()) : null;
  let f2n: BiquadFilterNode | null = null;
  if (fl && pt.filter) {
    fl.type = pt.filter.type ?? "lowpass";
    fl.Q.value = pt.filter.q ?? 0.7;
    const base = Math.min(16000, (pt.filter.hz ? pt.filter.freq : f0 * pt.filter.freq) * bright);
    // D302: joined, the filter does not open anew (no "wah" of an attack).
    // D311: BLEEPS' mallet: a harder strike opens the filter further (never under the base).
    const top = p.legato && !pluck ? base : Math.min(18000, base * Math.max(1, (pt.filter.env ?? 1) * (p.strike ?? 1)) * (1 + (p.accent ?? 0) * 0.8) * (1 + (p.crisp ?? 0) * 0.6));
    fl.frequency.setValueAtTime(top, t);
    fl.frequency.setTargetAtTime(base, t + 0.005, pt.filter.envDecay ?? 0.1);
    src = src.connect(fl);
    if (pt.filter.poles === 4) {
      // D294: a second pole pair, the same sweep (24 dB an octave, the resonance on the first alone).
      const f2 = bag.add(ctx.createBiquadFilter());
      f2.type = fl.type;
      f2.Q.value = 0.6;
      f2n = f2;
      f2.frequency.setValueAtTime(top, t);
      f2.frequency.setTargetAtTime(base, t + 0.005, pt.filter.envDecay ?? 0.1);
      src = src.connect(f2);
    }
    // D302, TOMITA: the filter sweeping slowly with the clock (continuous from note to note).
    const sw = pt.filter.sweep;
    if (sw) {
      const at = (x: number) => Math.min(16000, base * 2 ** (sw.octaves * Math.sin(2 * Math.PI * sw.rate * x)));
      for (const f of [fl, ...(pt.filter.poles === 4 && src !== fl ? [src as BiquadFilterNode] : [])]) clocked(f.frequency, t + Math.max(0.12, (pt.filter.envDecay ?? 0.1) * 4), end + pt.amp.r, at);
    }
  } else if (bright !== 1) {
    const tone = bag.add(ctx.createBiquadFilter());
    tone.type = "lowpass";
    tone.frequency.value = Math.min(16000, f0 * 8 * bright);
    src = src.connect(tone);
  }
  if (pt.hp) {
    // D297: the 120 Hz floor (12 dB an octave): the bass's pitch from its harmonics, no boom.
    const hp = bag.add(ctx.createBiquadFilter());
    hp.type = "highpass";
    hp.frequency.value = pt.hp;
    hp.Q.value = 0.7071;
    src = src.connect(hp);
  }
  // D645: on a phone, a synthesized bass's upper partials lifted as a recorded one's are (Patch.phoneLift, D365, not a recording's stand-in; its cut
  // under them), and its harmonics made from its own low band (Patch.phoneExcite).
  if (self.phone && pt.phoneLift && !pt.sample) src = self.phoneLift(bag, src, pt.phoneLift);
  if (self.phone && pt.phoneExcite && !pt.sample) src = self.excite(bag, src, src, pt.phoneExcite);
  if (pt.reed) src = self.reedBody(src, pt.reed, f0, midi, t, !!(p.legato && !pluck), bag);
  if (pt.phaser) {
    // D302, TOMITA's phased strings: two allpass stages swept with the clock, beside the dry sound: moving notches.
    const ph = pt.phaser;
    const wet = bag.add(ctx.createGain());
    wet.gain.value = 0.5;
    const dry = bag.add(ctx.createGain());
    dry.gain.value = 0.5;
    const sum = bag.add(ctx.createGain());
    let chain: AudioNode = src;
    for (let k = 0; k < 2; k++) {
      const ap = bag.add(ctx.createBiquadFilter());
      ap.type = "allpass";
      ap.Q.value = 0.6;
      clocked(ap.frequency, t, end + pt.amp.r, (x) => ph.lo * (ph.hi / ph.lo) ** (0.5 + 0.5 * Math.sin(2 * Math.PI * ph.rate * x + k * 0.6)));
      chain = chain.connect(ap);
    }
    chain.connect(wet).connect(sum);
    src.connect(dry).connect(sum);
    src = sum;
  }
  // D1158: SID 64's filter, open and flat until the push closes it down with its resonance (the player's note only).
  let sidF: BiquadFilterNode | null = null;
  if (hk === "sid") {
    sidF = bag.add(ctx.createBiquadFilter());
    sidF.type = "lowpass";
    sidF.frequency.value = SID.open;
    sidF.Q.value = 0.7;
    src = src.connect(sidF);
  }
  // D1170: round two's nodes (SWITCHED-ON's ladder, multimode filter or phaser, its gate or ring; GAME BOY's crusher and gate).
  const hLfos: AudioScheduledSourceNode[] = [];
  const bold = hk === "switchedOn" || hk === "gameboy" || hk === "tomita";
  const hch = hk === "switchedOn" || hk === "gameboy" || hk === "tomita" ? handsChain(self, hk, src, { pt, f0, t, base: pt.filter ? Math.min(16000, (pt.filter.hz ? pt.filter.freq : f0 * pt.filter.freq) * bright) : Math.min(16000, f0 * 6), peak, bag, lfos: hLfos }) : null;
  if (hch) src = hch.out;
  // D311: the player's touch: a lowpass (the echo manual, the lute stop, a closed singer), the wah's peak, a swell.
  const xs = p.hold ? self.touchStage(src, p, f0, bag) : null;
  if (xs) src = xs.out;
  src = self.shelf(src, Math.max(1200, Math.min(3500, f0 * 4)), t, p.tone ?? 0, p.crisp ?? 0, bag);
  const dull = p.muffleable ? bag.add(ctx.createBiquadFilter()) : null;
  if (dull) {
    dull.type = "lowpass";
    dull.frequency.value = 16000;
    src = src.connect(dull);
  }
  // D1158: the level the hands' tone changes take back (the phone model's), before the envelope.
  const hsTrim = hk ? bag.add(ctx.createGain()) : null;
  if (hsTrim) src = src.connect(hsTrim);
  const g = bag.add(ctx.createGain());
  const a0 = Math.max(0.002, pt.amp.a * (1 + (p.soft ?? 0) * 4) * (1 - (p.crisp ?? 0) * 0.5));
  // D1287 (SYNTH_TRILL.fit): a short note's attack and release inside it (they ran in the wrong order: silence, then a late blip and a click).
  const fit = SYNTH_TRILL.fit && !tail;
  const a = fit ? Math.max(0.002, Math.min(a0, (end - t) * 0.4)) : a0;
  const st = pt.steps;
  const sus = st ? (peak * st.to) / st.from : peak * pt.amp.s;
  // D302: joined to the next: held to the crossfade, not released before it.
  const relAt0 = Math.max(t + a + 0.02, end - (p.tie ? Math.min(pt.amp.r, p.tie / 2) : pt.amp.r));
  const relAt = fit ? Math.max(t + a, Math.min(relAt0, end - 0.004)) : relAt0;
  g.gain.setValueAtTime(0, t);
  if (p.legato && !pluck) g.gain.linearRampToValueAtTime(sus || peak * 0.7, t + 0.02);
  else {
    g.gain.linearRampToValueAtTime(peak * (1 + (p.accent ?? 0) * 0.7), t + a);
    // D311: the lute stop (a harpsichord's stand-in before its recording): the shorter ring.
    if (pluck) g.gain.setTargetAtTime(0, t + a, p.lute ? LUTE_TAU : pt.amp.d * 2 ** (-(midi - 60) / 30));
    else if (st) {
      // D294: the Game Boy's volume envelope: a step of 1/15 every period/64 s, abrupt, down to its floor.
      for (let k = 1; k <= st.from - st.to; k++) {
        const at = t + a + (k * st.period) / 64;
        if (at >= relAt) break;
        g.gain.setValueAtTime((peak * (st.from - k)) / st.from, at);
      }
    } else g.gain.setTargetAtTime(sus, t + a, pt.amp.d / 3);
  }
  if (!tail) {
    const held = st && !p.legato ? (peak * Math.max(st.to, st.from - Math.floor(((relAt - t - a) * 64) / st.period))) / st.from : sus;
    g.gain.setValueAtTime(held, relAt);
    g.gain.linearRampToValueAtTime(0, end);
  }
  // The LFOs, stopped with the note (D184: they ran on 2 s past its end, and past an early stop).
  const lfos: AudioScheduledSourceNode[] = [...pwmLfos, ...hLfos];
  let xtrem: { lfo: OscillatorNode; rate: number } | undefined;
  if (pt.trem) {
    const lfo = bag.src(ctx.createOscillator());
    // D311: the vibraphone's motor, its speed the thumb's (held sideways).
    if (p.hold === "trem") xtrem = { lfo, rate: pt.trem.rate };
    lfos.push(lfo);
    const depth = bag.add(ctx.createGain());
    const tg = bag.add(ctx.createGain());
    lfo.frequency.value = pt.trem.rate;
    depth.gain.value = pt.trem.depth * 0.5;
    tg.gain.value = 1 - pt.trem.depth * 0.5;
    lfo.connect(depth).connect(tg.gain);
    src = src.connect(tg);
    lfo.start(t);
  }
  // D1076: the organ's tremulant brought in by the player's sway (shake-voice.ts "tremulant", behind SHAKE_PROTO).
  let trX: TremulantParts | undefined;
  if (p.hold === "tremulant" && !pluck) {
    trX = self.touchTremulant(src, t, bag);
    src = trX.out;
    lfos.push(trX.lfo);
    for (const o of tuned) trX.pitch.connect(o.detune);
  }
  // D311: the player's vibrato, its depth the thumb's (the patch's own the base).
  // D1015: a duty-stepped pulse keeps the player's vibrato as it was, its depth no longer the thumb's (touch-expr.ts "duty").
  // D1158: SWITCHED-ON's mod wheel (and SID 64's vibrato where it has no pulse-width sweep): the shake's vibrato, on the patch's own.
  const handsVib = hk === "switchedOn" || hk === "tomita" || (hk === "sid" && !pwmShakes.length);
  const lfoN = lfos.length;
  const xvib = p.hold === "vibrato" || p.hold === "duty" || handsVib ? self.touchVibrato(tuned.map((o) => o.detune), t, pt.vib?.depth ?? 0, pt.vib?.delay ?? 0.3, pt.vib?.rate ?? 5.5, bag, lfos) : null;
  if (!xvib && pt.vib && end - t > pt.vib.delay + 0.1) {
    const lfo = bag.src(ctx.createOscillator());
    lfos.push(lfo);
    const depth = bag.add(ctx.createGain());
    lfo.frequency.value = pt.vib.rate;
    depth.gain.setValueAtTime(0, t);
    depth.gain.setValueAtTime(0, t + pt.vib.delay);
    depth.gain.linearRampToValueAtTime(pt.vib.depth, t + pt.vib.delay + 0.25);
    lfo.connect(depth);
    for (const o of tuned) depth.connect(o.detune);
    lfo.start(t);
  }
  // D213: the subject's vibrato (a plucked patch only a shimmer).
  self.vibrato(tuned.map((o) => o.detune), t, end, pluck ? Math.min(3, p.vib ?? 0) : (p.vib ?? 0), bag, lfos);
  if (p.trill && ctx.createConstantSource) {
    // A whole tone above and back: a square wave of 0 or 200 cents.
    const lfo = bag.src(ctx.createOscillator());
    lfo.type = "square";
    lfo.frequency.value = 7.5;
    const depth = bag.add(ctx.createGain());
    depth.gain.value = 100;
    const centre = bag.src(ctx.createConstantSource());
    lfos.push(lfo, centre);
    centre.offset.value = 100;
    lfo.connect(depth);
    for (const o of tuned) (depth.connect(o.detune), centre.connect(o.detune));
    lfo.start(t + 0.06);
    centre.start(t + 0.06);
  }
  const pan = ctx.createStereoPanner ? bag.add(ctx.createStereoPanner()) : null;
  const dyn = bag.add(ctx.createGain());
  // D1172: a trill's gates (the organ's keys), between the envelope and the dynamics.
  const gate = trillGate(ctx, bag, p, t);
  if (pan) {
    pan.pan.value = Math.max(-1, Math.min(1, v.pan));
    // D302, TOMITA's theatrical stereo: the voice wandering slowly about its place (within ±0.35, a phone's mix).
    const ap = pt.autopan;
    if (ap) clocked(pan.pan, t, end + pt.amp.r, (x) => Math.max(-0.35, Math.min(0.35, v.pan + ap.depth * Math.sin(2 * Math.PI * ap.rate * x))));
    src.connect(g);
    (gate ? (g.connect(gate), gate) : g).connect(dyn).connect(pan).connect(self.busOf(p, pt, midi));
  } else {
    src.connect(g);
    (gate ? (g.connect(gate), gate) : g).connect(dyn).connect(self.busOf(p, pt, midi));
  }
  self.send(pan ?? dyn, p.room, bag);
  // D297: the preset's own effect (the echo, the hall), from this voice's patch.
  const fxG = self.fxSend(pan ?? dyn, pt.send, bag);
  if (pt.chiff && !p.legato) {
    // D297, CHAMBER ORGAN: the pipe's chiff: band-passed noise about the `at`th harmonic, past the
    // envelope (the pipe's slower speech), up in 3 ms and gone within `time`.
    // D1164: an organist's trill note speaks lightly (a third of the chiff).
    const ch = p.trillKey ? { ...pt.chiff, level: pt.chiff.level / 3 } : pt.chiff;
    const nz = bag.src(self.noise());
    const bp = bag.add(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.value = Math.min(9000, f0 * ch.at);
    bp.Q.value = 2;
    const cg = bag.add(ctx.createGain());
    cg.gain.setValueAtTime(0, t);
    cg.gain.linearRampToValueAtTime(peak * ch.level * 2, t + 0.003);
    cg.gain.setTargetAtTime(0, t + 0.003, ch.time / 3);
    nz.connect(bp).connect(cg).connect(dyn);
    nz.start(t);
    halt(nz, t + ch.time * 2 + 0.03);
  }
  // D184: a plucked or struck note is damped at its written end (it rang 6 s whatever its length:
  // fifty voices at once on a phone); a lead note's end is its hold, so it rings as it would.
  const damp = tail && end + 0.5 < t + 6;
  // D302: the damper quicker for a detached note (80 ms let a detached pluck ring into the next: no gap
  // heard); D304: only a detached note's, the rest ring as they did.
  if (damp) g.gain.setTargetAtTime(0, Math.max(t + a + 0.01, end), p.apart ? 0.03 : 0.08);
  const last = tail ? (damp ? end + 0.5 : t + 6) : end + 0.05;
  for (const l of lfos) halt(l, last + 0.1);
  for (const o of tuned) (o.start(t), halt(o, last));
  if (breath) (breath.start(t, BREATH_LAB.air || pt.breathAir ? ((midi * 0.137 + t * 0.71) % 1) * 0.9 : 0), halt(breath, last));
  let stopped = false;
  const shape0 = p.hold ? self.touchShape({ ...xs, vib: xvib && !hk ? { depth: xvib, base: pt.vib?.depth ?? 0 } : undefined, trem: xtrem, ...(trX ? { tremulant: { amp: trX.amp, pitch: trX.pitch } } : {}) }, () => !stopped) : undefined;
  // D1015: the duty step (the wave swapped as the console's duty register is written; the patch's own vibrato as it was).
  const shape = duties.length
    ? (s: number) => {
        if (stopped) return;
        // (The vibrato answers the move as a still thumb's would: at the patch's own depth, whatever the sway.)
        shape0?.(0);
        for (const d of duties) {
          const w = dutyWaveAt(d.start, p.touch ?? TOUCH_NEUTRAL, s);
          if (d.wave === w) continue;
          d.wave = w;
          d.n.setPeriodicWave(self.wave(w) as PeriodicWave);
          d.g.gain.setValueAtTime(d.gain * dutyGain(d.w0, w, d.start), ctx.currentTime);
        }
      }
    : shape0;
  const legacy = hk && (!bold || hk === "switchedOn")
    ? handsPatch(self, { p, pt, t, f0, peak, fl, f2: f2n, mix, sidF, trim: hsTrim!, vib: xvib, vibLfo: xvib ? ((lfos[lfoN] as OscillatorNode | undefined) ?? null) : null, vibBase: pt.vib?.depth ?? 0, pwm: pwmShakes, dyn, lfos, bag, live: () => !stopped })
    : null;
  const synth = hk && bold
    ? handsBold(self, { p, pt, t, end, midi, f0, peak, fl, f2: f2n, mix, trim: hsTrim!, vib: xvib, vibLfo: xvib ? ((lfos[lfoN] as OscillatorNode | undefined) ?? null) : null, vibBase: pt.vib?.depth ?? 0, detunes: tuned.map((o) => o.detune), oscs: oscs.map((o, i) => ({ o, wave: pt.osc[i]?.wave ?? "" })), chain: hch, fx: fxG, dyn, outTo: pan ?? self.busOf(p, pt, midi), bus: self.busOf(p, pt, midi), lfos, bag, live: () => !stopped }, legacy)
    : (legacy ?? undefined);
  return {
    shape,
    ...(synth ? { synth } : {}),
    stop: (when = ctx.currentTime) => {
      if (stopped) return;
      stopped = true;
      const s = Math.max(when, t + 0.02);
      if (STOP_LAB.smooth && !tail && !st) {
        // D1180 (a switch, off): the level the envelope has at s, from its own schedule (cancelAndHoldAtTime held the wrong one).
        const pk = peak * (1 + (p.accent ?? 0) * 0.7);
        let lv = p.legato && !pluck ? (sus || peak * 0.7) * Math.min(1, (s - t) / 0.02) : s < t + a ? (pk * (s - t)) / a : sus + (pk - sus) * Math.exp(-(s - t - a) / (pt.amp.d / 3));
        if (s >= relAt) lv = sus * Math.max(0, 1 - (s - relAt) / Math.max(1e-3, end - relAt));
        g.gain.cancelScheduledValues(s);
        g.gain.setValueAtTime(Math.max(0, lv), s);
      } else if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(s);
      else (g.gain.cancelScheduledValues(s), g.gain.setValueAtTime(sus || peak * 0.3, s));
      g.gain.linearRampToValueAtTime(0, s + Math.max(0.02, p.legato ? 0.02 : pt.amp.r));
      for (const o of tuned) halt(o, s + pt.amp.r + 0.1);
      if (breath) halt(breath, s + pt.amp.r + 0.1);
      for (const l of lfos) halt(l, s + pt.amp.r + 0.15);
    },
    bend: (cents: number) => {
      if (stopped) return;
      for (const [i, o] of oscs.entries()) o.detune.setTargetAtTime((pt.osc[i].detune ?? 0) + (p.detune ?? 0) + cents, ctx.currentTime, 0.02);
      for (const m of mods) m.o.detune.setTargetAtTime((p.detune ?? 0) + m.det + cents, ctx.currentTime, 0.02);
    },
    glide: (to: number, tau?: number, at?: number) => {
      if (stopped) return;
      const f = hz(to), w = Math.max(ctx.currentTime, at ?? 0);
      for (const [i, o] of oscs.entries()) o.frequency.setTargetAtTime(f * 2 ** (pt.osc[i].octave ?? 0), w, tau ?? 0.025);
      for (const m of mods) m.o.frequency.setTargetAtTime(f * m.ratio, w, tau ?? 0.025);
    },
    muffle: () => {
      if (stopped || !dull) return;
      dull.frequency.setTargetAtTime(500, ctx.currentTime, 0.01);
    },
    dyn: (level: number) => {
      if (!stopped) dyn.gain.setTargetAtTime(Math.max(0.05, level), ctx.currentTime, 0.06);
    },
  };
}
