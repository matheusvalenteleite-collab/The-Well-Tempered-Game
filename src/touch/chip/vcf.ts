/**
 * D1168: TWO ANALOG-STYLE FILTERS FOR SWITCHED-ON'S PUSH, AS AN AUDIO WORKLET (synth-lab.ts "ladder", "morph"). The browser's own
 * filters (biquads) are clean second-order sections: no saturation, no self-oscillation, the resonance a thin peak. Here:
 *   mode 0, THE MOOG LADDER: four one-pole stages in series with the output fed back to the input (resonance 0..4, 4 the edge of
 *     oscillation), tanh saturation at the input and in the loop (the drive), run twice per sample (2× oversampled) so a high cutoff
 *     stays stable; the passband's loss at high resonance made up by (1 + res), the ladder's DC loss; the tanh scaled by 1/drive (a small signal
 *     passes at unity, a loud one saturates); the input taken at a quarter of its level inside (the oscillators' sum reaches ±1.5).
 *   mode 1, A MULTIMODE STATE-VARIABLE FILTER (the topology-preserving one, Zavalishin's): lowpass, bandpass and highpass at once,
 *     crossfaded by `morph` (0 LP, 0.5 BP, 1 HP), Q from `res`, a light tanh drive.
 * Parameters: cutoff (Hz), cents (added to the cutoff: the knob, the flick, the sample-and-hold connect here), res, drive, morph.
 * Loaded once per audio context (`vcfLoad`, from Chip.prepare where the preset has hands); a note made before it is ready falls
 * back on the biquads (`vcfReady`).
 */
const SRC = `
class WtgVcf extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'cutoff', defaultValue: 2000, minValue: 10, maxValue: 20000, automationRate: 'k-rate' },
      { name: 'cents', defaultValue: 0, minValue: -9600, maxValue: 9600, automationRate: 'k-rate' },
      { name: 'res', defaultValue: 0.3, minValue: 0, maxValue: 12, automationRate: 'k-rate' },
      { name: 'drive', defaultValue: 1, minValue: 0.1, maxValue: 20, automationRate: 'k-rate' },
      { name: 'morph', defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
    ];
  }
  constructor(o) {
    super();
    this.mode = (o && o.processorOptions && o.processorOptions.mode) || 0;
    this.s = [0, 0, 0, 0]; this.prev = 0; this.seen = false; this.idle = 0; this.ic1 = 0; this.ic2 = 0;
  }
  process(inputs, outputs, P) {
    const inp = inputs[0] && inputs[0][0];
    // ended: the note's nodes let go (no input any more, after some had come): the node stops.
    if (inp) { this.seen = true; this.idle = 0; } else if (this.seen && ++this.idle > 400) return false;
    const out = outputs[0][0];
    if (!out) return true;
    const n = out.length;
    const fc = Math.max(20, Math.min(sampleRate * 0.45, P.cutoff[0] * Math.pow(2, P.cents[0] / 1200)));
    const res = P.res[0], drive = P.drive[0], morph = P.morph[0];
    if (this.mode === 0) {
      // 2x oversampled: the stage coefficient at twice the rate (a matched one-pole), feedback with tanh.
      const sr2 = sampleRate * 2;
      const g = 1 - Math.exp((-2 * Math.PI * Math.min(fc, sr2 * 0.24)) / sr2);
      const s = this.s; const comp = 1 + res; const dn = drive;
      for (let i = 0; i < n; i++) {
        const x = inp ? inp[i] : 0;
        let y = 0;
        for (let k = 0; k < 2; k++) {
          const xi = k === 0 ? (this.prev + x) * 0.5 : x;
          const u = Math.tanh((xi * 0.25 - res * s[3]) * drive) / dn;
          s[0] += g * (u - s[0]);
          s[1] += g * (s[0] - s[1]);
          s[2] += g * (s[1] - s[2]);
          s[3] += g * (s[2] - s[3]);
          y = s[3];
        }
        this.prev = x;
        out[i] = (y * comp) / 0.25;
        if (!(Math.abs(out[i]) < 1e3)) { s[0] = s[1] = s[2] = s[3] = 0; out[i] = 0; }
      }
    } else {
      const g = Math.tan((Math.PI * Math.min(fc, sampleRate * 0.45)) / sampleRate);
      const k = 1 / Math.max(0.5, res);
      const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
      const lp = morph < 0.5 ? 1 - morph * 2 : 0, bp = morph < 0.5 ? morph * 2 : 2 - morph * 2, hp = morph > 0.5 ? morph * 2 - 1 : 0;
      for (let i = 0; i < n; i++) {
        const x = Math.tanh((inp ? inp[i] : 0) * 0.25 * drive) / (drive * 0.25);
        const v3 = x - this.ic2;
        const v1 = a1 * this.ic1 + a2 * v3;
        const v2 = this.ic2 + a2 * this.ic1 + a3 * v3;
        this.ic1 = 2 * v1 - this.ic1;
        this.ic2 = 2 * v2 - this.ic2;
        // the bandpass normalised to unity at its peak (k·v1), so the morph keeps the level
        out[i] = lp * v2 + bp * k * v1 + hp * (x - k * v1 - v2);
        if (!(Math.abs(out[i]) < 1e3)) { this.ic1 = this.ic2 = 0; out[i] = 0; }
      }
    }
    for (let c = 1; c < outputs[0].length; c++) outputs[0][c].set(out);
    return true;
  }
}
registerProcessor('wtg-vcf', WtgVcf);
`;

const loaded = new WeakMap<BaseAudioContext, Promise<boolean>>();
const ready = new WeakSet<BaseAudioContext>();
/** Loads the filters into a context (once); resolves false where the browser has no worklets. */
export function vcfLoad(ctx: BaseAudioContext): Promise<boolean> {
  let p = loaded.get(ctx);
  if (p) return p;
  p = (async () => {
    try {
      if (!ctx.audioWorklet || typeof AudioWorkletNode === "undefined") return false;
      const url = URL.createObjectURL(new Blob([SRC], { type: "application/javascript" }));
      await ctx.audioWorklet.addModule(url);
      ready.add(ctx);
      return true;
    } catch {
      return false;
    }
  })();
  loaded.set(ctx, p);
  return p;
}
export const vcfReady = (ctx: BaseAudioContext): boolean => ready.has(ctx);
/** A filter node (mode 0 the ladder, 1 the multimode), mono; null when not loaded. */
export function vcfNode(ctx: BaseAudioContext, mode: 0 | 1): AudioWorkletNode | null {
  if (!ready.has(ctx)) return null;
  return new AudioWorkletNode(ctx, "wtg-vcf", { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: "explicit", processorOptions: { mode } });
}
export const vcfParam = (n: AudioWorkletNode, name: "cutoff" | "cents" | "res" | "drive" | "morph"): AudioParam => n.parameters.get(name)!;
