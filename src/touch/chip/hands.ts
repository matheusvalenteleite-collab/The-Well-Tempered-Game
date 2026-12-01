/**
 * D1158-D1159, THE SYNTHESIZERS' AND CHIPS' HANDS made to sound (MECH.synth; Play.hands, Sounding.synth; the numbers and the reader in
 * src/touch/synth-hands.ts). Three builders, one per note maker, each taking the parts its note already has and answering a
 * SynthCmd: handsPatch (patchNote: SWITCHED-ON, SID 64), handsChip (the classic chip's plain pulse and triangle voice), handsSing
 * (singNote: VOCAL SYNTH). Every parameter moved is moved by an added node (a constant source into a detune, a trim gain), never by
 * rescheduling what the note already schedules (its envelope, its sweeps, its landing), so a note without hands is exactly as before.
 * Nothing here adds a note or moves a pitch beyond the blip, which lands on the written pitch.
 */
import type { Play } from "./play-types.ts";
import type { Bag } from "./bag.ts";
import { retarget } from "./damping.ts";
import { BLOOM_MOVE, type Duty, dutyGain, dutyWaveAt, pulseWave, TOUCH_NEUTRAL, widthOf } from "../touch-expr.ts";
import { CLASSIC, CLASSIC_DUTY_TRIM, PUSH_TRIM, pushTrimDb, SID, type SynthCmd, SWITCHED, VOCAL } from "../synth-hands.ts";
import { CONSONANTS, VOWELS, type Patch } from "../sound.ts";
import type { Chip } from "../chip.ts";

/** A constant source at 0 (an offset to automate), started at t and stopped with the note; null where the browser has none. */
function offsetNode(self: Chip, bag: Bag, t: number, lfos: AudioScheduledSourceNode[]): ConstantSourceNode | null {
  const ctx = self.ctx;
  if (!ctx.createConstantSource) return null;
  const n = bag.src(ctx.createConstantSource());
  n.offset.value = 0;
  n.start(t);
  lfos.push(n);
  return n;
}
/** A target on an AudioParam, from where it is now. */
const toward = (a: AudioParam, v: number, now: number, tau: number) => retarget(a, v, now, tau);
const db = (x: number) => 10 ** (x / 20);

/** The parts of a patch note the hands reach (patchNote's own, `null` where the patch has none). */
export interface PatchParts {
  p: Play;
  pt: Patch;
  t: number;
  f0: number;
  peak: number;
  /** The patch's filter (and its second pole pair, D294), the SID filter added for the push. */
  fl: BiquadFilterNode | null;
  f2: BiquadFilterNode | null;
  /** The raw oscillators' sum (before the filters): the spit's zap is taken from it. */
  mix: AudioNode;
  sidF: BiquadFilterNode | null;
  /** The gain before the envelope, for the level taken back. */
  trim: GainNode;
  /** The vibrato's depth (touchVibrato's) and its LFO, the patch's own base depth. */
  vib: GainNode | null;
  vibLfo: OscillatorNode | null;
  vibBase: number;
  /** SID 64's pulse-width sweeps added for the shake (per oscillator). */
  pwm: { lfo: OscillatorNode; depth: GainNode; f: number; max: number }[];
  /** The note's gain after its envelope: where a click is added. */
  dyn: GainNode;
  lfos: AudioScheduledSourceNode[];
  bag: Bag;
  live: () => boolean;
}

/** SWITCHED-ON and SID 64 (patchNote). */
export function handsPatch(self: Chip, a: PatchParts): (cmd: SynthCmd) => void {
  const ctx = self.ctx;
  const kind = a.p.hands!.kind;
  const filters = [a.fl, a.f2].filter((f): f is BiquadFilterNode => !!f);
  // SWITCHED-ON: the cutoff knob and the envelope's spit, two offsets into the filters' detune (cents).
  const knob = kind === "switchedOn" && filters.length ? offsetNode(self, a.bag, a.t, a.lfos) : null;
  const spit = kind === "switchedOn" && filters.length ? offsetNode(self, a.bag, a.t, a.lfos) : null;
  for (const f of filters) for (const n of [knob, spit]) n?.connect(f.detune);
  const q0 = a.pt.filter?.q ?? 0.7;
  const trims = kind === "switchedOn" || kind === "sid" ? PUSH_TRIM[kind][a.pt.hp !== undefined ? "bass" : "lead"][self.phone ? "phone" : "full"] : null;
  let shake = 0;
  /** The trim as the push left it (the flick's bump falls back to it). */
  let trimNow = 1;
  let pushNow = 0;
  return (cmd: SynthCmd) => {
    if (!a.live()) return;
    const now = ctx.currentTime;
    if (cmd.kind === "flick") {
      if (kind === "switchedOn" && spit) {
        spit.offset.setValueAtTime(SWITCHED.spitCents, now);
        spit.offset.setTargetAtTime(0, now + 0.006, SWITCHED.spitTau);
        a.trim.gain.cancelScheduledValues(now);
        a.trim.gain.setValueAtTime(trimNow * db(SWITCHED.spitDb), now);
        a.trim.gain.setTargetAtTime(trimNow, now + 0.01, SWITCHED.spitTau);
        // The zap: a resonant bandpass sweeping down through the raw oscillators (the spit a low cutoff would swallow).
        const z = a.bag.add(ctx.createBiquadFilter());
        z.type = "bandpass";
        z.Q.value = SWITCHED.zapQ;
        z.frequency.setValueAtTime(Math.min(9000, a.f0 * SWITCHED.zapFrom), now);
        z.frequency.exponentialRampToValueAtTime(Math.max(300, a.f0 * SWITCHED.zapTo), now + SWITCHED.zapS);
        const zg = a.bag.add(ctx.createGain());
        zg.gain.setValueAtTime(0, now);
        // (a high note has few harmonics for the sweep to catch: more of it, up to three times, from 250 Hz up)
        zg.gain.linearRampToValueAtTime(SWITCHED.zap * Math.max(1, Math.min(3, a.f0 / 250)), now + 0.004);
        zg.gain.setTargetAtTime(0, now + 0.004, SWITCHED.zapS / 3);
        a.mix.connect(z).connect(zg).connect(a.trim);
        // The ladder's resonance rings with it (the first pole pair's Q kicked up, falling back as the cutoff does).
        if (a.fl) {
          const qNow = q0 + SWITCHED.qAdd * Math.max(0, pushNow);
          a.fl.Q.cancelScheduledValues(now);
          a.fl.Q.setValueAtTime(qNow + SWITCHED.spitQ, now);
          a.fl.Q.setTargetAtTime(qNow, now + 0.006, SWITCHED.spitTau);
        }
      } else if (kind === "sid") {
        // The hard restart's click: a frame of noise, bright, over the note's own wave.
        const nz = a.bag.src(self.noise());
        const bp = a.bag.add(ctx.createBiquadFilter());
        bp.type = "bandpass";
        bp.frequency.value = Math.min(9000, Math.max(SID.clickHz, a.f0 * 6));
        bp.Q.value = 1.2;
        const cg = a.bag.add(ctx.createGain());
        cg.gain.setValueAtTime(0, now);
        cg.gain.linearRampToValueAtTime(a.peak * SID.clickLevel * 2, now + 0.002);
        cg.gain.linearRampToValueAtTime(0, now + SID.clickS);
        nz.connect(bp).connect(cg).connect(a.dyn);
        nz.start(now);
        nz.stop(now + SID.clickS + 0.02);
      }
      return;
    }
    if (cmd.kind === "push") {
      const v = Math.max(-1, Math.min(1, cmd.v));
      if (kind === "switchedOn" && knob) {
        pushNow = v;
        trimNow = trims ? db(pushTrimDb(v, trims)) : 1;
        knob.offset.setTargetAtTime(SWITCHED.knobCents * v, now, 0.05);
        // A little more resonance as it opens (the first pole pair's).
        if (a.fl) toward(a.fl.Q, q0 + SWITCHED.qAdd * Math.max(0, v), now, 0.05);
        a.trim.gain.setTargetAtTime(trimNow, now, 0.05);
      } else if (kind === "sid" && a.sidF) {
        // The SID's filter: open and flat at rest; away from it, a lowpass sweeping down onto the harmonics with its resonance.
        const side = v >= 0 ? SID.strong : SID.soft;
        const x = Math.abs(v);
        const aim = Math.max(250, side.mult * a.f0);
        const target = SID.open * (aim / SID.open) ** x;
        a.sidF.frequency.setTargetAtTime(target, now, 0.05);
        a.sidF.Q.setTargetAtTime(0.7 + (side.q - 0.7) * x, now, 0.05);
        a.trim.gain.setTargetAtTime(trims ? db(pushTrimDb(v, trims)) : 1, now, 0.05);
      }
      return;
    }
    // The shake: SWITCHED-ON's mod wheel (vibrato), SID 64's pulse-width modulation (a patch without one the vibrato).
    const e = Math.max(0, Math.min(1, cmd.e));
    if (Math.abs(e - shake) < 0.01 && e !== 0) return;
    shake = e;
    if (kind === "sid" && a.pwm.length) {
      for (const w of a.pwm) {
        w.depth.gain.setTargetAtTime((SID.pwmDepth * Math.min(1, w.max / SID.pwmDepth) * e) / w.f, now, 0.06);
        w.lfo.frequency.setTargetAtTime(SID.pwmHz[0] + (SID.pwmHz[1] - SID.pwmHz[0]) * e, now, 0.1);
      }
    } else if (a.vib && a.vibLfo) {
      const cents = kind === "sid" ? SID.pwmVibCents : SWITCHED.wheelCents;
      const hz = kind === "sid" ? (a.pt.vib?.rate ?? 5.5) : SWITCHED.wheelHz;
      retarget(a.vib.gain, a.vibBase + (cents - a.vibBase) * e, now, 0.06);
      if (e > 0) a.vibLfo.frequency.setTargetAtTime(hz, now, 0.05);
    }
  };
}

/** The parts of the classic chip's plain voice (voiceNote's). */
export interface ChipParts {
  p: Play;
  o: OscillatorNode;
  /** The gain after the oscillator (the duty's loudness kept). */
  dg: GainNode;
  timbre: "pulse12" | "pulse25" | "pulse50" | "triangle";
  vib: GainNode | null;
  vibLfo: OscillatorNode | null;
  vibBase: number;
  t: number;
  lfos: AudioScheduledSourceNode[];
  bag: Bag;
  live: () => boolean;
}

/** CLASSIC CHIP (voiceNote's pulse and triangle). */
export function handsChip(self: Chip, a: ChipParts): (cmd: SynthCmd) => void {
  const ctx = self.ctx;
  const blip = offsetNode(self, a.bag, a.t, a.lfos);
  blip?.connect(a.o.detune);
  const pulse = a.timbre !== "triangle";
  const start: Duty | null = pulse ? (a.timbre as Duty) : null;
  const w0 = start ? (widthOf(start) ?? 0.25) : 0.25;
  let wave: Duty | null = start;
  return (cmd: SynthCmd) => {
    if (!a.live()) return;
    const now = ctx.currentTime;
    if (cmd.kind === "flick") {
      // A quick note slide into the pitch: a semitone below, rising over a frame or two.
      if (blip) {
        blip.offset.setValueAtTime(-CLASSIC.blipCents, now);
        blip.offset.linearRampToValueAtTime(0, now + CLASSIC.blipS);
      }
    } else if (cmd.kind === "push") {
      // The duty register written by hand: a step at each third of the bar (D1015's), the loudness kept. The triangle has none.
      if (!start || !wave) return;
      const w = dutyWaveAt(start, a.p.touch ?? TOUCH_NEUTRAL, cmd.v);
      if (w === wave) return;
      wave = w;
      a.o.setPeriodicWave(self.wave(w) as PeriodicWave);
      const tt = CLASSIC_DUTY_TRIM[self.phone ? "phone" : "full"];
      a.dg.gain.setValueAtTime(dutyGain(w0, w, start) * db(tt[w] - tt[start]), now);
    } else if (a.vib && a.vibLfo) {
      // Effect 4xy: speed and depth together from the shake.
      const e = Math.max(0, Math.min(1, cmd.e));
      retarget(a.vib.gain, a.vibBase + (CLASSIC.vibCents - a.vibBase) * e, now, 0.05);
      a.vibLfo.frequency.setTargetAtTime(CLASSIC.vibHz[0] + (CLASSIC.vibHz[1] - CLASSIC.vibHz[0]) * e, now, 0.05);
    }
  };
}

/** The parts of a sung note (singNote's). */
export interface SingParts {
  p: Play;
  pt: Patch;
  t: number;
  /** The formant band-passes, their strengths, with the first formants' base frequencies (Hz, as set at rest) and widths. */
  formants: { bp: BiquadFilterNode; g: GainNode; f: number; db: number; bw: number; dbUpper: number; fc: number }[];
  /** The pitch (Hz) and the singer's own top lowpass (Hz), for the loudness the vowel morph is matched by (vocalTrimDb). */
  f0: number;
  top: number;
  /** The source before the formants (a burst is added here). */
  src: GainNode;
  /** The loudness kept as the vowel moves. */
  trim: GainNode;
  /** The bloom vibrato's depth (the thumb's still-held vibrato) and the cents it reaches still. */
  bloom: GainNode | null;
  bloomCents: number;
  /** Tells the game's sideways reading that the thumb moved (the stillness over). */
  moved: () => void;
  size: number;
  type: keyof typeof VOWELS;
  vowel: keyof (typeof VOWELS)["soprano"];
  peak: number;
  bag: Bag;
  live: () => boolean;
}

/** The three vowels a push passes through, from the note's own vowel: [-1] the closed way (o, then u), [+1] the open (e, then i). */
export const MORPH: { soft: readonly ["o", "u"]; strong: readonly ["e", "i"] } = { soft: ["o", "u"], strong: ["e", "i"] };
/** The formant [f, db, bw] of a vowel's i-th place at push v (piecewise: the own vowel, the half-way vowel at |v| 0.5, the end vowel at 1), interpolated in log frequency and dB. */
export function vowelAt(type: keyof typeof VOWELS, vowel: keyof (typeof VOWELS)["soprano"], i: number, v: number): [number, number, number] {
  const tab = VOWELS[type];
  const own = tab[vowel][i];
  if (!own || v === 0) return own ?? [0, 0, 1];
  const way = v > 0 ? MORPH.strong : MORPH.soft;
  const stops = [own, tab[way[0]][i] ?? own, tab[way[1]][i] ?? own];
  const x = Math.min(1, Math.abs(v)) * 2;
  const k = Math.min(1, Math.floor(x));
  const u = x - k;
  const [f0, d0, b0] = stops[k];
  const [f1, d1, b1] = stops[Math.min(2, k + 1)];
  return [f0 * (f1 / f0) ** u, d0 + (d1 - d0) * u, b0 + (b1 - b0) * u];
}

/**
 * VOCAL SYNTH's push, levelled by the note itself (D508): how loud a vowel is depends on where the note's harmonics fall against the
 * vowel's formants (a soprano's high notes have few harmonics: a formant between two of them is quiet, one on a harmonic loud), so a
 * table of dB by push, fitted over a handful of notes, was 5 dB out on single notes (the game's C5, measured). Here the response is
 * summed at each harmonic of the pitch (1/k in amplitude, as a glottal source's) through the formants as they stand at push v (the
 * five bandpasses in parallel, complex), the singer's top lowpass and, for a phone, the phone model's two 600 Hz high-passes; the trim
 * is the loudness at push 0 over the loudness at v (dB), CAP either way at most, KAPPA of it applied (fitted: calib-synth.cjs).
 */
export const VOCAL_TRIM = { kappa: { phone: 1, full: 0.8 }, cap: 14, hpHz: 600, slope: 1.5 } as const;
export function vocalTrimDb(a: SingParts, v: number, phone: boolean): number {
  if (v === 0) return 0;
  const energy = (vv: number) => {
    const fm = a.formants.map((f, i) => {
      const [fv, dv, bv] = vowelAt(a.type, a.vowel, i, vv);
      const own = VOWELS[a.type][a.vowel][i];
      return { c: f.fc * (fv / own[0]), q: (fv * a.size) / (bv * a.size * (a.pt.sing?.bw ?? 1)), g: db(dv + f.dbUpper) };
    });
    let e = 0;
    for (let k = 1; k * a.f0 < 9000; k++) {
      const f = k * a.f0;
      let re = 0;
      let im = 0;
      for (const m of fm) {
        // a bandpass of constant peak gain: j·d / (r + j·d), r = 1 - x², d = x / Q
        const x = f / m.c;
        const r = 1 - x * x;
        const d = x / m.q;
        const den = r * r + d * d;
        re += (m.g * d * d) / den;
        im += (m.g * d * r) / den;
      }
      const lp = 1 / (1 + (f / a.top) ** 4);
      const hx = (f / VOCAL_TRIM.hpHz) ** 4;
      const hp = phone ? (hx / (1 + hx)) ** 2 : 1;
      e += ((re * re + im * im) * lp * hp) / k ** VOCAL_TRIM.slope;
    }
    return 10 * Math.log10(e + 1e-30);
  };
  const t = VOCAL_TRIM.kappa[phone ? "phone" : "full"] * (energy(0) - energy(v));
  return Math.max(-VOCAL_TRIM.cap, Math.min(VOCAL_TRIM.cap, t));
}

/** VOCAL SYNTH (singNote). */
export function handsSing(self: Chip, a: SingParts): (cmd: SynthCmd) => void {
  const ctx = self.ctx;
  const nowOf = () => ctx.currentTime;
  let shaking = false;
  let lastPush = 0;
  return (cmd: SynthCmd) => {
    if (!a.live()) return;
    const now = nowOf();
    if (cmd.kind === "flick") {
      // A firmer consonant: a "d"'s burst through the formants (a sung accent).
      const nz = a.bag.src(self.noise());
      const cg = a.bag.add(ctx.createGain());
      cg.gain.setValueAtTime(0, now);
      cg.gain.linearRampToValueAtTime(VOCAL.burstLevel * Math.max(CONSONANTS.d.burst, 0.16) * 2, now + 0.002);
      cg.gain.linearRampToValueAtTime(0, now + VOCAL.burstS);
      nz.connect(cg).connect(a.src);
      nz.start(now);
      nz.stop(now + VOCAL.burstS + 0.02);
    } else if (cmd.kind === "push") {
      const v = Math.max(-1, Math.min(1, cmd.v));
      if (Math.abs(v - lastPush) >= BLOOM_MOVE) (lastPush = v), a.moved();
      for (const [i, f] of a.formants.entries()) {
        const [fv, dv, bv] = vowelAt(a.type, a.vowel, i, v);
        const own = VOWELS[a.type][a.vowel][i];
        // The formant moved by its ratio (the filter's detune, in cents), its strength and width by what the vowel has.
        f.bp.detune.setTargetAtTime(1200 * Math.log2(fv / own[0]), now, 0.05);
        f.bp.Q.setTargetAtTime((fv * a.size) / (bv * a.size * (a.pt.sing?.bw ?? 1)), now, 0.05);
        f.g.gain.setTargetAtTime(db(dv + (i >= 2 ? (a.pt.sing?.upper ?? 0) : 0)), now, 0.05);
      }
      a.trim.gain.setTargetAtTime(db(vocalTrimDb(a, v, self.phone)), now, 0.05);
    } else {
      // The singer's vibrato follows the shake (held still, the bloom as before).
      const e = Math.max(0, Math.min(1, cmd.e));
      if (!a.bloom) return;
      if (e > 0.05) {
        shaking = true;
        retarget(a.bloom.gain, Math.max(a.bloomCents, VOCAL.shakeCents * e), now, 0.06);
      } else if (shaking) {
        shaking = false;
        retarget(a.bloom.gain, a.bloomCents, now, 0.3);
      }
    }
  };
}

export { pulseWave };
