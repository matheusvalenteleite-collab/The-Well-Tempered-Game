/**
 * Atlas LISTEN's mixer (the listener's own setting, never the score's): a level, a pan, a mute and a solo for each voice and
 * for the drums. State is module-global; with every strip at its default (`mixerActive()` false) NOTHING is routed through
 * a strip, so the default sound is the game's own, bit for bit. A strip is gain -> stereo panner -> the node the note would
 * have joined, with an analyser for the meter. No clamping on what the listener asks for beyond the fader's own range.
 */
export const DRUMS = -1;
export interface Strip { level: number; pan: number; mute: boolean; solo: boolean }
export const MIX_LEVEL_MAX = 2; // +6 dB
const DEF: Strip = { level: 1, pan: 0, mute: false, solo: false };
const state = new Map<number, Strip>();
const listeners = new Set<() => void>();

export function stripOf(v: number): Strip {
  return state.get(v) ?? DEF;
}
export function setStrip(v: number, s: Partial<Strip>) {
  const n = { ...stripOf(v), ...s };
  if (n.level === 1 && n.pan === 0 && !n.mute && !n.solo) state.delete(v);
  else state.set(v, n);
  for (const f of listeners) f();
}
export function resetMixer() {
  state.clear();
  for (const f of listeners) f();
}
export function mixerActive(): boolean {
  return state.size > 0;
}
export function onMixer(f: () => void): () => void {
  listeners.add(f);
  return () => void listeners.delete(f);
}
/** The gain a strip really has now: muted, or not soloed while another is, is silent. */
export function effectiveGain(v: number): number {
  const s = stripOf(v);
  let anySolo = false;
  for (const x of state.values()) if (x.solo) anySolo = true;
  if (s.mute || (anySolo && !s.solo)) return 0;
  return s.level;
}

/** One strip's nodes, built by the chip lazily, one per (voice, destination). */
export class StripNode {
  readonly input: GainNode;
  private readonly pan: StereoPannerNode | null;
  readonly meter: AnalyserNode;
  private buf: Float32Array<ArrayBuffer> | null = null;
  readonly voice: number;
  constructor(ctx: BaseAudioContext, voice: number, to: AudioNode) {
    this.voice = voice;
    this.input = ctx.createGain();
    this.pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    this.meter = ctx.createAnalyser();
    this.meter.fftSize = 256;
    if (this.pan) this.input.connect(this.pan).connect(to);
    else this.input.connect(to);
    this.input.connect(this.meter);
    this.sync(ctx.currentTime, 0);
  }
  sync(now: number, tau = 0.01) {
    const g = effectiveGain(this.voice);
    const s = stripOf(this.voice);
    if (tau === 0) {
      this.input.gain.value = g;
      if (this.pan) this.pan.pan.value = s.pan;
    } else {
      this.input.gain.setTargetAtTime(g, now, tau);
      this.pan?.pan.setTargetAtTime(s.pan, now, tau);
    }
  }
  /** Peak 0..1 of the last few ms (the meter). */
  peak(): number {
    if (!this.buf) this.buf = new Float32Array(this.meter.fftSize);
    this.meter.getFloatTimeDomainData(this.buf);
    let m = 0;
    for (const x of this.buf) m = Math.max(m, Math.abs(x));
    return m;
  }
  dispose() {
    try { this.input.disconnect(); this.pan?.disconnect(); this.meter.disconnect(); } catch { /* gone */ }
  }
}
