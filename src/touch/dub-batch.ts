// DUB (batch branch only; NOT wired into the game, the picker, PRESETS or TONE_SOUNDS): docs/design/DUB-INSTRUMENT-SPEC.md.
// The three studios' patches and presets, and THE DESK: the engineer's mixing desk that the player's thumb plays, built as Web Audio
// nodes on a real Chip (one shared tape echo, a stepped band filter that leaves the bass alone, a drop-out, a spring tank).
// Used by tools/touch/dub/render-dub.cjs through the real engine. Nothing here changes any sound a player hears.
import { PATCHES } from "./sound/patches.ts";
import type { Preset } from "./sound/presets.ts";
import type { Patch } from "./sound/patch-types.ts";
import type { Chip } from "./chip.ts";

const P = (p: Patch) => p;

/** The twelve patches (spec 2), synthesized. Levels are first guesses, then fitted by the page's machine checks (tools/touch/dub). */
export const DUB_PATCHES = {
  // KINGSTON '75
  dkMelodica: P({ osc: [{ wave: "freeReed" as never, gain: 1 }, { wave: "sine", gain: 0.12 }], filter: { freq: 5, q: 0.6 }, amp: { a: 0.03, d: 0.1, s: 0.95, r: 0.07 }, scoop: { cents: -20, time: 0.025 }, breath: 0.05, drift: { cents: 3, rate: 0.09 }, level: 0.46 }),
  dkOrgan: P({ osc: [{ wave: "organ" }, { wave: "sine", octave: 1, gain: 0.4 }], amp: { a: 0.006, d: 0.12, s: 0.45, r: 0.04 }, hp: 120, level: 0.3 }),
  dkChop: P({ osc: [{ wave: "pulse25", gain: 0.7 }, { wave: "triangle", gain: 0.5 }], filter: { freq: 5, q: 1, env: 1.4, envDecay: 0.05 }, amp: { a: 0.002, d: 0.09, s: 0, r: 0.03 }, hp: 160, level: 0.34 }),
  dkBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.55 }], filter: { freq: 1500, hz: true, q: 0.7 }, drive: 3.2, hp: 38, amp: { a: 0.006, d: 0.3, s: 0.75, r: 0.06 }, level: 0.5 }),
  // BLACK ARK
  baHorns: P({ osc: [{ wave: "reed", gain: 0.8 }, { wave: "saw", detune: 5, gain: 0.5 }], filter: { freq: 3, q: 0.8, env: 1.3, envDecay: 0.12 }, amp: { a: 0.03, d: 0.1, s: 0.9, r: 0.08 }, scoop: { cents: -35, time: 0.03 }, drift: { cents: 5, rate: 0.07 }, level: 0.4 }),
  baOrgan: P({ osc: [{ wave: "organ" }, { wave: "sine", octave: 1, gain: 0.4 }], amp: { a: 0.006, d: 0.12, s: 0.45, r: 0.04 }, phaser: { rate: 0.3, lo: 350, hi: 2400 }, hp: 120, level: 0.3 }),
  baChop: P({ osc: [{ wave: "pulse25", gain: 0.7 }, { wave: "triangle", gain: 0.5 }], filter: { freq: 2200, hz: true, q: 1, env: 1.1, envDecay: 0.05 }, amp: { a: 0.002, d: 0.1, s: 0, r: 0.03 }, hp: 140, level: 0.34 }),
  baBass: P({ osc: [{ wave: "sine" }, { wave: "triangle", gain: 0.6 }], filter: { freq: 1100, hz: true, q: 0.8 }, drive: 4, hp: 36, amp: { a: 0.008, d: 0.35, s: 0.75, r: 0.07 }, drift: { cents: 6, rate: 0.05 }, level: 0.5 }),
  // DUB TECHNO
  dtStab: P({ osc: [{ wave: "saw" }, { wave: "saw", detune: 9, gain: 0.8 }], filter: { freq: 2.5, q: 3, poles: 4, env: 1.2, envDecay: 0.08 }, amp: { a: 0.004, d: 0.16, s: 0.1, r: 0.06 }, hp: 140, level: 0.3 }),
  dtPad: P({ osc: [{ wave: "triangle" }, { wave: "triangle", detune: 8, gain: 0.7 }], amp: { a: 0.2, d: 0.3, s: 0.85, r: 0.3 }, hp: 140, level: 0.3 }),
  dtSub: P({ osc: [{ wave: "sine" }, { wave: "sine", octave: 1, gain: 0.12 }], filter: { freq: 800, hz: true, q: 0.5 }, drive: 3.2, hp: 34, amp: { a: 0.008, d: 0.3, s: 0.85, r: 0.07 }, level: 0.52 }),
} satisfies Record<string, Patch>;

export type DubId = keyof typeof DUB_PATCHES;

/** Put the patches where the engine finds them (this batch's render; the real PATCHES file is untouched). */
export function installDubPatches() {
  Object.assign(PATCHES as Record<string, Patch>, DUB_PATCHES);
}

const dbg = (d: number) => Math.pow(10, d / 20);
/** `m`: seat gains in dB (top, inner, bass), fitted by measurement against the spec's balance check */
const mk = (id: string, name: string, top: string, in1: string, in2: string, bass: string, m: { top: number; inn: number; bass: number }): Preset => ({
  id,
  name,
  levels: {},
  gain: 1.3,
  phoneGain: 1.5,
  slots: [top, in1, in2, in1, bass] as never,
  room: 0,
  by: {
    1: [[top, 0]],
    2: [[top, 0.22, dbg(m.top)], [bass, -0.04, dbg(m.bass)]],
    3: [[top, 0.25, dbg(m.top)], [in1, -0.28, dbg(m.inn)], [bass, 0, dbg(m.bass)]],
    4: [[top, 0.25, dbg(m.top)], [in1, -0.28, dbg(m.inn)], [in2, 0.3, dbg(m.inn)], [bass, 0, dbg(m.bass)]],
    5: [[top, 0.25, dbg(m.top)], [in1, -0.28, dbg(m.inn)], [in2, 0.3, dbg(m.inn)], [in1, -0.14, dbg(m.inn)], [bass, 0, dbg(m.bass)]],
  } as never,
});

export const DUB_PRESETS: Record<"dub" | "dubArk" | "dubTechno", Preset> = {
  dub: mk("dub", "DUB · KINGSTON '75", "dkMelodica", "dkOrgan", "dkChop", "dkBass", { top: 3, inn: 7.5, bass: -4 }),
  dubArk: mk("dubArk", "DUB · BLACK ARK", "baHorns", "baOrgan", "baChop", "baBass", { top: 5.5, inn: 11.5, bass: -4 }),
  dubTechno: mk("dubTechno", "DUB · DUB TECHNO", "dtStab", "dtPad", "dtStab", "dtSub", { top: 12.5, inn: 3, bass: -4.5 }),
};

export type Studio = keyof typeof DUB_PRESETS;
const BASS_OF = new Set<unknown>([DUB_PATCHES.dkBass, DUB_PATCHES.baBass, DUB_PATCHES.dtSub]);

/** How each studio sets the desk (the room's character). */
const STUDIO = {
  dub: { bandEcho: 0.1, bandSpring: 0.16, echoWet: 0.85, drive: 1.5, pad: 0, lead: 0.3 },
  dubArk: { bandEcho: 0.16, bandSpring: 0.24, echoWet: 0.9, drive: 3.5, pad: 0, lead: 0.34 },
  dubTechno: { bandEcho: 0.3, bandSpring: 0.3, echoWet: 1.0, drive: 1.8, pad: 0.8, lead: 0.4 },
} as const;

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** The knob's eleven steps (Altec 9069B): high-pass 70 Hz → 7.5 kHz, low-pass 8 kHz → 300 Hz, both in equal ratios. */
export const KNOB_STEPS = 11;
export const hpStep = (i: number) => 70 * Math.pow(7500 / 70, (i - 1) / (KNOB_STEPS - 1));
export const lpStep = (i: number) => 8000 * Math.pow(300 / 8000, (i - 1) / (KNOB_STEPS - 1));

/** A dispersive spring tank: a train of downward chirps every 37 ms, each darker and quieter (a made impulse, not a recording). */
function springImpulse(ctx: BaseAudioContext, seconds = 1.6) {
  const sr = ctx.sampleRate, n = Math.floor(sr * seconds);
  const b = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let seed = 7 + c * 13;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
    for (let k = 0; ; k++) {
      const t0 = k * (0.037 + c * 0.003);
      if (t0 >= seconds - 0.02) break;
      const amp = Math.pow(0.78, k) * 0.9;
      const len = Math.floor(sr * 0.014);
      for (let i = 0; i < len; i++) {
        const u = i / len, f = 3800 - 3300 * u, ph = (2 * Math.PI * f * i) / sr;
        const j = Math.floor(t0 * sr) + i;
        if (j < n) d[j] += amp * Math.sin(ph) * Math.sin(Math.PI * u) * (1 - 0.3 * u);
      }
    }
    for (let i = 0; i < n; i++) d[i] += 0.02 * rnd() * Math.exp((-3 * i) / n);
  }
  return b;
}

function satCurve(k: number) {
  const n = 1024, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(k * x) / k; } // small-signal gain 1: the loop never grows
  return c;
}

/** THE DESK on one Chip (built once, before the first note). `spb`: seconds per quarter-note beat. */
export class Desk {
  ctx: BaseAudioContext;
  spb: number;
  studio: Studio;
  /** band lines' dry level, the knob's filters, the throw's send, the held send, the band's echo send, spring send, the bass */
  dry: GainNode;
  hp: BiquadFilterNode;
  lp: BiquadFilterNode;
  throwSend: GainNode;
  bandEcho: GainNode;
  springSend: GainNode;
  bassG: GainNode;
  echoIn: GainNode;
  dL: DelayNode;
  dR: DelayNode;
  fb: GainNode;
  lfoG: GainNode;
  springIn: GainNode;
  /** drums come in here (dry) and here (to the echo) */
  drumDry: GainNode;
  drumEcho: GainNode;
  /** a log of every desk action, for the page's plain-words list */
  log: { at: number; what: string }[] = [];
  private lfo: OscillatorNode;

  constructor(ch: Chip, studio: Studio, spb: number) {
    const ctx = (this.ctx = ch.ctx);
    this.spb = spb;
    this.studio = studio;
    const S = STUDIO[studio];
    const master = ch.master;
    // the way in: the band (not the bass, not the player) through the knob to the master
    ch.bandIn.disconnect();
    this.hp = ctx.createBiquadFilter(); this.hp.type = "highpass"; this.hp.frequency.value = 20; this.hp.Q.value = 1.1;
    this.lp = ctx.createBiquadFilter(); this.lp.type = "lowpass"; this.lp.frequency.value = 20000; this.lp.Q.value = 1.1;
    this.dry = ctx.createGain();
    ch.bandIn.connect(this.hp).connect(this.lp).connect(this.dry).connect(master);
    // the player's own line straight to the master (the knob never touches it)
    ch.mine.disconnect();
    ch.mine.connect(master);
    // the bass, apart: never filtered, never dropped
    this.bassG = ctx.createGain();
    this.bassG.connect(master);
    const busOf0 = ch.busOf.bind(ch);
    ch.busOf = (p, pt) => (pt && BASS_OF.has(pt) && !p.into ? this.bassG : busOf0(p, pt));
    // the tape echo: ping-pong (0.75 and 1 beat), each pass band-limited (350 Hz to 2.6 kHz) and lightly saturated
    this.echoIn = ctx.createGain();
    this.dL = ctx.createDelay(4); this.dR = ctx.createDelay(4);
    this.dL.delayTime.value = 0.75 * spb; this.dR.delayTime.value = 1 * spb;
    const f1 = ctx.createBiquadFilter(); f1.type = "highpass"; f1.frequency.value = 350;
    const f2 = ctx.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.value = 2600;
    const sat = ctx.createWaveShaper(); sat.curve = satCurve(S.drive) as never;
    this.fb = ctx.createGain(); this.fb.gain.value = 0.5;
    this.echoIn.connect(this.dL);
    this.dL.connect(f1).connect(f2).connect(sat).connect(this.dR);
    this.dR.connect(this.fb).connect(this.dL);
    const oL = ctx.createStereoPanner(), oR = ctx.createStereoPanner();
    oL.pan.value = -0.6; oR.pan.value = 0.6;
    const wet = ctx.createGain(); wet.gain.value = S.echoWet;
    this.dL.connect(oL).connect(wet); this.dR.connect(oR).connect(wet);
    wet.connect(master);
    // the echo's spin: a slow oscillator on both delay times (depth 0 until a shake)
    this.lfo = ctx.createOscillator(); this.lfo.frequency.value = 4.5;
    this.lfoG = ctx.createGain(); this.lfoG.gain.value = 0;
    this.lfo.connect(this.lfoG); this.lfoG.connect(this.dL.delayTime); this.lfoG.connect(this.dR.delayTime);
    this.lfo.start();
    // sends: the player's throw, the band's own small echo send, the spring
    this.throwSend = ctx.createGain(); this.throwSend.gain.value = 0;
    ch.mine.connect(this.throwSend).connect(this.echoIn);
    this.bandEcho = ctx.createGain(); this.bandEcho.gain.value = S.bandEcho;
    ch.bandIn.connect(this.bandEcho).connect(this.echoIn);
    this.springIn = ctx.createGain();
    const spr = ctx.createConvolver(); spr.buffer = springImpulse(ctx);
    const springOut = ctx.createGain(); springOut.gain.value = 0.9;
    this.springSend = ctx.createGain(); this.springSend.gain.value = S.bandSpring;
    ch.bandIn.connect(this.springSend).connect(this.springIn);
    ch.mine.connect(this.springIn);
    this.springIn.connect(spr).connect(springOut).connect(master);
    // drums: dry (they drop with the band in KINGSTON and BLACK ARK, so through the band's way) and to the echo
    this.drumDry = ctx.createGain();
    this.drumEcho = ctx.createGain(); this.drumEcho.gain.value = 0.5;
    this.drumEcho.connect(this.echoIn);
    if (studio === "dubTechno") this.drumDry.connect(master); else this.drumDry.connect(ch.bandIn);
  }

  /** the chip may re-route bandIn/mine when it prepares or sets a chain: call again after the game is built */
  rewire(ch: Chip) {
    ch.bandIn.disconnect();
    ch.bandIn.connect(this.hp);
    ch.bandIn.connect(this.bandEcho);
    ch.bandIn.connect(this.springSend);
    ch.mine.disconnect();
    ch.mine.connect(ch.master);
    ch.mine.connect(this.throwSend);
    ch.mine.connect(this.springIn);
  }

  private note(at: number, what: string) { this.log.push({ at, what }); }

  /** FLICK: this note thrown into the echo for its length. `s`: the flick's strength 0..1. */
  flick(t: number, dur: number, s = 0.8) {
    this.throwSend.gain.setValueAtTime(0, t);
    this.throwSend.gain.linearRampToValueAtTime(1.7 + 0.8 * s, t + 0.02);
    this.throwSend.gain.setValueAtTime(1.7 + 0.8 * s, t + Math.max(0.05, dur));
    this.throwSend.gain.linearRampToValueAtTime(0, t + dur + 0.05);
    const f = 0.55 + 0.25 * s;
    this.fb.gain.setValueAtTime(0.5, t); this.fb.gain.linearRampToValueAtTime(f, t + 0.05);
    this.fb.gain.setValueAtTime(f, t + dur + 4 * this.spb); this.fb.gain.linearRampToValueAtTime(0.5, t + dur + 6 * this.spb);
    this.note(t, "flick: throw");
  }

  /** HOLD (a note of a beat or more): the send rises 0 to 0.6 over 1.5 beats and closes with the note. */
  hold(t: number, dur: number) {
    this.throwSend.gain.setValueAtTime(0, t);
    this.throwSend.gain.linearRampToValueAtTime(1.2, t + Math.min(dur, 1.5 * this.spb));
    this.throwSend.gain.setValueAtTime(1.2, t + dur);
    this.throwSend.gain.linearRampToValueAtTime(0, t + dur + 0.06);
    this.note(t, "hold: send rises");
  }

  /** PUSH: the big knob, `v` -1..1 held from `t` (stepped, 30 ms a click). */
  push(t: number, v: number) {
    const a = Math.abs(v), sign = v >= 0 ? 1 : -1;
    const tgt = Math.round(a * KNOB_STEPS);
    // the clicks from the landing to the target, 30 ms apart
    for (let i = 1; i <= tgt; i++) this.setStep(t + (i - 1) * 0.03, sign, i);
    if (a >= 0.95) {
      const td = t + tgt * 0.03;
      this.dry.gain.setValueAtTime(this.dry.gain.value, td);
      this.dry.gain.linearRampToValueAtTime(0, td + 0.03);
      // the band's lines go on into the echo and the spring (sends held up)
      this.bandEcho.gain.setValueAtTime(STUDIO[this.studio].bandEcho, td);
      this.bandEcho.gain.linearRampToValueAtTime(0.08 + 0.4 * STUDIO[this.studio].bandEcho, td + 0.1);
      this.springSend.gain.linearRampToValueAtTime(0.1 + 0.3 * STUDIO[this.studio].bandSpring, td + 0.1);
      this.bassG.gain.setValueAtTime(1, td); this.bassG.gain.linearRampToValueAtTime(1.26, td + 0.05); // +2 dB
      this.note(t, "push: DROP-OUT");
    } else this.note(t, `push ${(v * 100).toFixed(0)}%`);
  }

  private setStep(t: number, sign: number, i: number) {
    if (sign > 0) { this.hp.frequency.setValueAtTime(hpStep(i), t); this.lp.frequency.setValueAtTime(20000, t); }
    else { this.lp.frequency.setValueAtTime(lpStep(i), t); this.hp.frequency.setValueAtTime(20, t); }
    void sign;
  }

  /** release of the push: the knob home, the band slams back. */
  release(t: number) {
    const S = STUDIO[this.studio];
    this.hp.frequency.setValueAtTime(20, t); this.lp.frequency.setValueAtTime(20000, t);
    this.dry.gain.setValueAtTime(1, t + 0.002);
    this.bandEcho.gain.setValueAtTime(S.bandEcho, t + 0.002);
    this.springSend.gain.setValueAtTime(S.bandSpring, t + 0.002);
    this.bassG.gain.setValueAtTime(1, t + 0.002);
    this.note(t, "push released");
  }

  /** SHAKE: `secs` of to-and-fro at `rate` Hz; width `e` 0..1: spring kicks each swing, the echo's time spun, the feedback toward 0.92. */
  shake(t: number, secs: number, e = 0.8, rate = 4.5) {
    this.lfo.frequency.setValueAtTime(rate * 0.5, t);
    this.lfoG.gain.setValueAtTime(0, t);
    this.lfoG.gain.linearRampToValueAtTime(0.12 * this.spb * e, t + 0.15);
    this.lfoG.gain.setValueAtTime(0.12 * this.spb * e, t + secs);
    this.lfoG.gain.linearRampToValueAtTime(0, t + secs + 0.4);
    this.fb.gain.setValueAtTime(0.5, t);
    this.fb.gain.linearRampToValueAtTime(0.5 + 0.42 * e, t + 0.4);
    this.fb.gain.setValueAtTime(0.5 + 0.42 * e, t + secs + 1.0);
    this.fb.gain.linearRampToValueAtTime(0.5, t + secs + 3.0);
    this.springSend.gain.setValueAtTime(this.springSend.gain.value, t);
    this.springSend.gain.linearRampToValueAtTime(0.2 + 0.8 * e, t + 0.15);
    this.springSend.gain.setValueAtTime(0.2 + 0.8 * e, t + secs);
    this.springSend.gain.linearRampToValueAtTime(STUDIO[this.studio].bandSpring, t + secs + 1.0);
    // each swing kicks the tank with a click (the note's own transient)
    const n = Math.floor(secs * rate * 2);
    for (let i = 0; i < n; i++) this.kick(t + i / (rate * 2), e);
    this.note(t, "shake: spring + spin");
  }

  private noise(): AudioBuffer {
    const b = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 0.25), this.ctx.sampleRate), d = b.getChannelData(0);
    let s = 3; for (let i = 0; i < d.length; i++) d[i] = (((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1);
    return b;
  }
  private nb?: AudioBuffer;
  private nz(): AudioBuffer { return (this.nb ??= this.noise()); }

  /** a click into the spring tank */
  kick(t: number, amp = 1) {
    const s = this.ctx.createBufferSource(); s.buffer = this.nz();
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.9 * amp, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.012);
    const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 0.8;
    s.connect(bp).connect(g).connect(this.springIn); s.start(t); s.stop(t + 0.03);
  }

  /** the drums: a one-drop (rim on 2 and 4, kick+rim on 3), or a muffled four-on-the-floor with the echoed rim. `q`: the quarter. */
  drum(t: number, q: number, bar4: boolean) {
    const ctx = this.ctx;
    const rim = (g0: number, to: AudioNode) => {
      const s = ctx.createBufferSource(); s.buffer = this.nz();
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1700; bp.Q.value = 2.5;
      const g = ctx.createGain(); g.gain.setValueAtTime(g0, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      s.connect(bp).connect(g).connect(to); s.start(t); s.stop(t + 0.08);
    };
    const kick = (lvl: number, hz: number) => {
      const o = ctx.createOscillator(); o.frequency.setValueAtTime(hz * 2.2, t); o.frequency.exponentialRampToValueAtTime(hz, t + 0.05);
      const g = ctx.createGain(); g.gain.setValueAtTime(lvl, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(this.studio === "dubTechno" ? this.bassG : this.drumDry); o.start(t); o.stop(t + 0.25);
    };
    if (this.studio === "dubTechno") {
      kick(0.5, 52);
      if (q % 2 === 1) { rim(0.11, this.drumEcho); }
    } else {
      const k = q % 4;
      if (bar4) {
        if (k === 1 || k === 3) rim(0.2, this.studio === "dubArk" ? this.drumEcho : this.drumDry);
        if (k === 2) { kick(0.4, 58); rim(0.2, this.studio === "dubArk" ? this.drumEcho : this.drumDry); }
      }
    }
  }
}

export const STUDIOS: Studio[] = ["dub", "dubArk", "dubTechno"];
export { clamp };
