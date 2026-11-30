/** Sound effects: the world's sounds, curves, toons and layers. Moved out of Chip (chip.ts) as functions of the engine (code audit, Phase 2, D1135): each body as before, `this` written `self`; the method a one-line call. */
import { LAYER_MIX, type SfxScheduled, SWELL_WARM, SWELL_XF, TOON_LEVEL } from "./kit-mix.ts";
import { CURVE_SOUND, modsAt, SFX_SOUND, shotEnv, shotLen, tpsOf } from "../world-sfx.ts";
import { Bag } from "./bag.ts";
import { halt } from "./basics.ts";
import type { KitPiece } from "../drum-presets.ts";
import { BACKING_LEVEL, backingOn } from "../sound.ts";
import { KIT_DRUMS } from "./drum-kits.ts";
import type { Chip } from "../chip.ts";

/** D624-D627: an effect sounded (world-sfx.ts SFX_SOUND: noise through low-Q filters), into the master as the drums are. */
export function sfxSound(self: Chip, e: SfxScheduled) {
  if (CURVE_SOUND[e.kind]) return self.curveSound(e);
  const ctx = self.ctx;
  const spec = SFX_SOUND[e.kind];
  if (!spec) return;
  const bag = new Bag();
  const out = bag.add(ctx.createGain());
  out.gain.value = spec.gain;
  out.connect(self.master);
  const at = Math.max(e.when, ctx.currentTime);
  const len = self.sfxNoiseBuf ? self.sfxNoiseBuf.duration : 7.3;
  for (const L of spec.layers) {
    const n = bag.src(self.sfxNoise());
    let node: AudioNode = n;
    const fls: BiquadFilterNode[] = [];
    for (const [type, hz, q] of L.filters) {
      const fl = bag.add(ctx.createBiquadFilter());
      fl.type = type;
      fl.frequency.value = hz;
      fl.Q.value = q;
      node.connect(fl);
      node = fl;
      fls.push(fl);
    }
    const g = bag.add(ctx.createGain());
    node.connect(g).connect(out);
    if (e.kind === "swell") {
      // one noise across the swell's beats (the buffer read on from where the last beat's piece was), the filters
      // warmed for SWELL_WARM before the beat (silent), each beat's level ramped to the next's over SWELL_XF.
      const from = at - SWELL_WARM;
      if (!self.swellAnchor || self.swellAnchor.since !== e.since || from < self.swellAnchor.at) self.swellAnchor = { since: e.since, at: from };
      const off = (from - self.swellAnchor.at) % len;
      g.gain.setValueAtTime(0, from);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(L.level * e.vel, at + SWELL_XF);
      g.gain.linearRampToValueAtTime(L.level * e.vel1, Math.max(at + SWELL_XF, e.until));
      g.gain.linearRampToValueAtTime(0, Math.max(at + SWELL_XF, e.until) + SWELL_XF);
      const go = Math.max(ctx.currentTime, from);
      n.start(go, (off + go - from) % len);
      halt(n, Math.max(at + SWELL_XF, e.until) + SWELL_XF + 0.01);
      continue;
    }
    const v = L.level * e.vel;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(v, at + L.attack);
    if (L.hold > 0) g.gain.setValueAtTime(v, at + L.attack + L.hold);
    g.gain.exponentialRampToValueAtTime(Math.max(1e-5, v * 1e-3), at + L.len);
    if (spec.sweep) {
      // the band's centre up and back `cycles` times (exponential ramps), over the sound's length
      const { lo, hi, cycles } = spec.sweep;
      const bp = fls.find((x) => x.type === "bandpass");
      if (bp) {
        bp.frequency.setValueAtTime(lo, at);
        const step = L.len / (2 * cycles);
        for (let i = 1; i <= 2 * cycles; i++) bp.frequency.exponentialRampToValueAtTime(i % 2 ? hi : lo, at + i * step);
      }
    }
    n.start(at, (e.tick * 0.000137) % len);
    halt(n, at + L.len + 0.02);
  }
}

/**
 * D706, D644, D704-D706, THE SECOND BATCH's sounds (world-sfx.ts CURVE_SOUND): per layer the effects' noise through its low-Q filters,
 * its gain the layer's curve (a flowing effect's: the choke point's, warmed SWELL_WARM before the piece; a one-shot's: its
 * envelope times its textures, at the velocity played), into the master as the drums are.
 */
export function curveSound(self: Chip, e: SfxScheduled) {
  const ctx = self.ctx;
  const spec = CURVE_SOUND[e.kind]!;
  const f = self.world?.f;
  if (!f) return;
  const bag = new Bag();
  const out = bag.add(ctx.createGain());
  out.gain.value = spec.gain;
  out.connect(self.master);
  const now = ctx.currentTime;
  const flow = !!e.curves;
  const from = flow ? e.when : Math.max(e.when, now);
  const key = `${e.kind}:${e.since}`;
  if (flow) {
    const an = self.flowAnchor.get(key);
    if (an === undefined || from - SWELL_WARM < an) self.flowAnchor.set(key, from - SWELL_WARM);
  }
  const nom = tpsOf(f);
  spec.layers.forEach((L, li) => {
    let c: Float32Array;
    if (e.curves) c = e.curves[li];
    else {
      // a one-shot: its envelope times its textures, at the velocity played
      const n = Math.max(2, Math.ceil((L.len ?? shotLen(e.kind)) / L.res) + 1);
      c = new Float32Array(n);
      const sd = e.seed ?? 0;
      for (let i = 0; i < n; i++) {
        const s = i * L.res;
        c[i] = e.vel * shotEnv(L, s) * modsAt(f, L, e.tick + s * nom, s, sd);
      }
      c[n - 1] = 0;
    }
    const res = flow ? e.res![li] : L.res;
    // the curve from now where the piece is late (its start cut)
    let skip = 0;
    while (from + skip * res < now && skip < c.length - 2) skip++;
    const cv = new Float32Array(c.length - skip);
    for (let i = 0; i < cv.length; i++) cv[i] = c[i + skip] * L.level;
    const t0 = from + skip * res;
    const dur = (cv.length - 1) * res;
    if (!(cv.some((x) => x > 1e-6))) return;
    const nsrc = bag.src(self.sfxNoise());
    const len = self.sfxNoiseBuf ? self.sfxNoiseBuf.duration : 7.3;
    let node: AudioNode = nsrc;
    for (const [type, hz, q] of L.filters) {
      const fl = bag.add(ctx.createBiquadFilter());
      fl.type = type;
      fl.frequency.value = hz;
      fl.Q.value = q;
      node.connect(fl);
      node = fl;
    }
    const g = bag.add(ctx.createGain());
    node.connect(g).connect(out);
    const warm = Math.max(now, t0 - SWELL_WARM);
    // silent while the filters warm (no event at the curve's own start: a curve may not overlap one)
    g.gain.value = 0;
    if (warm < t0 - 1e-3) g.gain.setValueAtTime(0, warm);
    g.gain.setValueCurveAtTime(cv, t0, Math.max(1e-3, dur));
    const off = flow ? (warm - self.flowAnchor.get(key)! + li * 1.37) % len : ((e.tick * 0.000137) + (e.seed ?? 0) * 0.61 + li * 1.37) % len;
    nsrc.start(warm, off);
    halt(nsrc, t0 + dur + 0.02);
  });
}

/**
 * D567-D572: the synthesized pieces of STOOGES (the temple blocks' wooden knock, the ratchet's click, the slapstick's
 * two boards, the whistle-like noise sweeps, the cartoon bonk) and of SWELL (mallets on the toms, a cymbal swelled with
 * mallets, a brush). All noise through filters or a membrane's thump: unpitched (the owner: "Percussion is unpitched").
 * `len` a swell's or a whistle's length (s).
 */
export function toon(self: Chip, piece: KitPiece, at: number, vel: number, gain: number, len?: number) {
  const ctx = self.ctx;
  const bag = new Bag();
  const g = bag.add(ctx.createGain());
  const back = backingOn();
  g.gain.value = (back ? BACKING_LEVEL : 1) * 0.22 * vel * gain * (TOON_LEVEL[piece] ?? 1);
  let out: AudioNode = g;
  if (ctx.createStereoPanner) {
    const p = bag.add(ctx.createStereoPanner());
    p.pan.value = KIT_DRUMS.pan[piece];
    out = g.connect(p);
  }
  out.connect(self.master);
  self.fxSend(out, piece === "cymSwell" ? 0.18 : 0.08, bag);
  const env = (node: AudioNode, peak: number, dur: number, attack = 0.001, from = at) => {
    const e = bag.add(ctx.createGain());
    e.gain.setValueAtTime(0, from);
    e.gain.linearRampToValueAtTime(peak, from + attack);
    e.gain.exponentialRampToValueAtTime(0.0001, from + attack + dur);
    node.connect(e).connect(g);
    return e;
  };
  const noise = (type: BiquadFilterType, f: number, q: number, peak: number, dur: number, attack = 0.001, from = at, f1?: number) => {
    const n = bag.src(self.noise());
    const fl = bag.add(ctx.createBiquadFilter());
    fl.type = type;
    fl.frequency.setValueAtTime(f, from);
    if (f1) fl.frequency.exponentialRampToValueAtTime(f1, from + attack + dur * 0.7);
    fl.Q.value = q;
    const e = env(n.connect(fl), peak, dur, attack, from);
    n.start(from, Math.random() * 0.5);
    halt(n, from + attack + dur + 0.02);
    return e;
  };
  const thump = (f0: number, f1: number, peak: number, dur: number, attack = 0.002) => {
    const o = bag.src(ctx.createOscillator());
    o.type = "sine";
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + dur * 0.6);
    const e = env(o, peak, dur, attack);
    o.start(at);
    halt(o, at + attack + dur + 0.02);
    return e;
  };
  switch (piece) {
    case "templeHi":
    case "templeLo": {
      const f = piece === "templeHi" ? 1150 : 720;
      noise("bandpass", f, 7, 3.2, 0.07);
      noise("bandpass", f * 2.6, 4, 0.6, 0.02);
      return;
    }
    case "ratchet":
      noise("bandpass", 2600, 2.2, 1.6, 0.012);
      return noise("highpass", 5000, 0.7, 0.4, 0.006);
    case "slapstick":
      noise("highpass", 1800, 0.7, 1.4, 0.035);
      noise("bandpass", 2600, 1.2, 1.2, 0.03);
      return noise("highpass", 1800, 0.7, 1.1, 0.04, 0.001, at + 0.014);
    case "whistleUp":
    case "whistleDown": {
      const d = Math.max(0.25, Math.min(1.6, len ?? 0.8));
      const up = piece === "whistleUp";
      return noise("bandpass", up ? 700 : 2600, 14, 4, d * 0.65, d * 0.35, at, up ? 2600 : 600);
    }
    case "bonk": {
      noise("bandpass", 380, 4, 3.4, 0.16, 0.002, at, 150);
      noise("lowpass", 500, 0.7, 1.2, 0.09);
      if (self.phone) self.lowHarmonics(bag, g, self.master, 0.6 * gain * vel);
      return noise("bandpass", 1500, 5, 0.6, 0.03);
    }
    case "malletLow":
    case "malletHigh": {
      const hi = piece === "malletHigh";
      const th = thump(hi ? 255 : 165, hi ? 215 : 135, 1.4, hi ? 0.42 : 0.55, 0.008);
      noise("lowpass", hi ? 900 : 650, 0.7, 0.35, 0.12, 0.006);
      if (self.phone) self.lowHarmonics(bag, th, self.master, 0.8 * gain * vel);
      return;
    }
    case "cymSwell": {
      const d = Math.max(0.4, Math.min(4, len ?? 1.5));
      noise("bandpass", 6200, 0.6, 1, 1.6, d);
      return noise("highpass", 9000, 0.7, 0.45, 1.2, d);
    }
    case "brush":
      return noise("lowpass", 3800, 0.5, 1, 0.2, 0.04);
    default:
      return;
  }
}

/**
 * D565: a synthesized layer under a style's kick or over its snare (drum-grids.ts `layer`): the kick's SUB (a sine from
 * 62 to 40 Hz) and its CLICK (the beater's tick, noise at 3-6 kHz and a 1.8 kHz blip), the snare's BODY (the shell's
 * thump, a triangle at 195 Hz falling) and its CRACK (noise at 3.5 kHz and a hiss over 6 kHz); behind the band as a
 * backing (the bass's room kept clear: BACKING_HIGHPASS_HZ, the sub's harmonics on a phone).
 */
export function layer(self: Chip, what: "kick" | "snare", at: number, vel: number, gain: number) {
  const ctx = self.ctx;
  const bag = new Bag();
  const g = bag.add(ctx.createGain());
  g.gain.value = (backingOn() ? BACKING_LEVEL : 1) * 0.22 * vel * gain;
  g.connect(self.master);
  const env = (node: AudioNode, peak: number, len: number, attack = 0.001) => {
    const e = bag.add(ctx.createGain());
    e.gain.setValueAtTime(0, at);
    e.gain.linearRampToValueAtTime(peak, at + attack);
    e.gain.exponentialRampToValueAtTime(0.0001, at + len);
    node.connect(e).connect(g);
    return e;
  };
  const noise = (type: BiquadFilterType, f: number, q: number, peak: number, len: number) => {
    const n = bag.src(self.noise());
    const fl = bag.add(ctx.createBiquadFilter());
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q;
    env(n.connect(fl), peak, len);
    n.start(at, Math.random() * 0.5);
    halt(n, at + len + 0.02);
  };
  const osc = (type: OscillatorType, f0: number, f1: number, peak: number, len: number) => {
    const o = bag.src(ctx.createOscillator());
    o.type = type;
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + len * 0.5);
    const e = env(o, peak, len);
    o.start(at);
    halt(o, at + len + 0.02);
    return e;
  };
  if (what === "kick") {
    const sub = osc("sine", 62, 40, LAYER_MIX.sub, 0.36);
    if (self.phone) self.lowHarmonics(bag, sub, g, KIT_DRUMS.phoneLow.level * LAYER_MIX.subPhone);
    noise("bandpass", 4200, 0.9, LAYER_MIX.click, 0.012);
    osc("square", 1800, 1700, LAYER_MIX.click * 0.25, 0.006);
  } else {
    osc("triangle", 195, 170, LAYER_MIX.body, 0.09);
    noise("bandpass", 3500, 0.8, LAYER_MIX.crack, 0.14);
    noise("highpass", 6000, 0.7, LAYER_MIX.crack * 0.5, 0.06);
  }
}
