/**
 * Dnew-capella-voice-1 (trial), CAPELLA's singers: the air the recordings lost. The sung sets are kept at 16 kHz and low-passed at 7 kHz
 * (D1273, the memory ceiling), so nothing of a voice above 7 kHz is left: measured on Kyrie I's soprano alone, 5-8 kHz 10-15 dB under
 * VocalSet's own singers and 8-11 kHz 17 dB under (docs/reviews/capella-voice.md). A harmonic exciter puts it back without a byte of
 * memory: the note's voice above 4 kHz, rectified (no linear part: only the octaves and sum tones of its upper partials, so nothing of the
 * voice itself is lifted; homogeneous, the same share at every loudness), only what lands above
 * 7.5 kHz kept (48 dB an octave), mixed at `amount` of the note's level. Eight nodes a sung note, no source (the phone's note cap untouched).
 */
import type { Bag } from "./bag.ts";

const DRIVE = 3;
/** Where the air begins: the recordings' own low-pass (7 kHz) four filters steep so nothing lands in the voice's own range. */
const CUT = 7500;
let curve: Float32Array | null = null;
function shape(): Float32Array {
  if (curve) return curve;
  const n = 2048;
  curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.abs(x);
  }
  return curve;
}

/** The air of one sung note: from `from` (the note's level gain, after its envelope) into `to` (its panner or bus), `top` its peak gain. */
export function voxAir(ctx: BaseAudioContext, bag: Bag, from: AudioNode, to: AudioNode, top: number, amount: number) {
  const hp = bag.add(ctx.createBiquadFilter());
  hp.type = "highpass";
  hp.frequency.value = 4000;
  hp.Q.value = 0.7;
  const pre = bag.add(ctx.createGain());
  pre.gain.value = DRIVE / Math.max(1e-4, top);
  const ws = bag.add(ctx.createWaveShaper());
  ws.curve = shape() as Float32Array<ArrayBuffer>;
  // four high-passes (48 dB an octave): the curve's products below the cut stay out of the voice's own range
  let tail: AudioNode = ws;
  for (let i = 0; i < 4; i++) {
    const h = bag.add(ctx.createBiquadFilter());
    h.type = "highpass";
    h.frequency.value = CUT;
    h.Q.value = 0.7;
    tail = tail.connect(h);
  }
  const post = bag.add(ctx.createGain());
  post.gain.value = (amount * Math.max(1e-4, top)) / DRIVE;
  from.connect(hp).connect(pre).connect(ws);
  tail.connect(post).connect(to);
}
