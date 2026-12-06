/**
 * D1273, CAPELLA's singers: a long note's vibrato from a real singer's measured curve (vox-vibrato-data.ts: VocalSet's own four singers,
 * their pitch and level deviations over 3 s, scaled light as Baroque singing asks), in place of a sine. Each curve is played as a signal
 * (an AudioBuffer at 3 kHz, made once a context) into the note's detune (cents) and its level (a gain's offset), its depth brought in
 * over 0.3 s; past 3 s its last 2 s loop. Which of the singer's six curves: varied from note to note.
 */
import type { Bag } from "./bag.ts";
import { VOX_VIBRATO } from "../vox-vibrato-data.ts";

const RATE = 3000;
const cache = new WeakMap<BaseAudioContext, Map<string, { pitch: AudioBuffer; level: AudioBuffer }>>();

function buffers(ctx: BaseAudioContext, part: keyof typeof VOX_VIBRATO, i: number) {
  let m = cache.get(ctx);
  if (!m) cache.set(ctx, (m = new Map()));
  const key = `${part}${i}`;
  let b = m.get(key);
  if (!b) {
    const c = VOX_VIBRATO[part][i];
    const make = (pts: readonly number[], f: (x: number) => number) => {
      const n = Math.round((pts.length / 100) * RATE);
      const buf = ctx.createBuffer(1, n, RATE);
      const d = buf.getChannelData(0);
      for (let k = 0; k < n; k++) {
        const x = (k / RATE) * 100;
        const j = Math.min(pts.length - 2, Math.floor(x));
        d[k] = f(pts[j] + (pts[j + 1] - pts[j]) * (x - j));
      }
      return buf;
    };
    b = { pitch: make(c.pitch, (x) => x), level: make(c.level, (db) => 10 ** (db / 20) - 1) };
    m.set(key, b);
  }
  return b;
}

/**
 * The vibrato on a sung note from `from` (s) to `end`: into every recording's detune (`det`) and the note's level (`level`, a gain param
 * at 1); false where the singer has no curves (the caller's sine stands in).
 */
export function voxVibrato(ctx: BaseAudioContext, bag: Bag, part: string | undefined, seed: number, det: AudioParam[], level: AudioParam | null, from: number, end: number, lfos: AudioScheduledSourceNode[], depthMul = 1): boolean {
  const curves = part ? VOX_VIBRATO[part as keyof typeof VOX_VIBRATO] : undefined;
  if (!curves?.length) return false;
  const i = Math.abs(Math.round(seed)) % curves.length;
  const b = buffers(ctx, part as keyof typeof VOX_VIBRATO, i);
  const depth = bag.add(ctx.createGain());
  depth.gain.setValueAtTime(0, from);
  depth.gain.linearRampToValueAtTime(1, from + 0.3);
  const run = (buf: AudioBuffer, to: AudioParam[]) => {
    const s = bag.src(ctx.createBufferSource());
    s.buffer = buf;
    s.loop = true;
    s.loopStart = 1;
    s.loopEnd = buf.duration;
    const g = bag.add(ctx.createGain());
    g.gain.value = depthMul;
    s.connect(depth);
    depth.connect(g);
    for (const p of to) g.connect(p);
    s.start(from);
    lfos.push(s);
  };
  // (One depth gain for both: pitch and level come in together.)
  run(b.pitch, det);
  if (level) {
    const s = bag.src(ctx.createBufferSource());
    s.buffer = b.level;
    s.loop = true;
    s.loopStart = 1;
    s.loopEnd = b.level.duration;
    const lg = bag.add(ctx.createGain());
    lg.gain.setValueAtTime(0, from);
    lg.gain.linearRampToValueAtTime(1, from + 0.3);
    s.connect(lg).connect(level);
    s.start(from);
    lfos.push(s);
  }
  void end;
  return true;
}
