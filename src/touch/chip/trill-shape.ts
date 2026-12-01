/**
 * D1168, A TRILL AS AN INSTRUMENT MAKES ONE (the owner, 1 Dec 2026: the organist's and the brass trills of D1164 "sound awful"; analysis:
 * every trill note restarted its recording from a fixed point, at a random point of the waveform, the two pitches smeared into each other
 * for half the trill (each note's release under the next), and on the organ the two pipes alternated between the case's C and C♯ sides,
 * a left-right swing of 5-6 dB seven times a second on headphones).
 *
 * The organ's trill is two pipes, each speaking whenever its key is down (`gates`): ONE note a pitch, held on its loop for the whole trill,
 * its level opened at each key-down with the pipe's speech (rising with time constant `a`, about 12 ms: a principal settles in some 50 of
 * its periods, Keeler, about 50 ms at A5) and shut at each key-up (`r`, about 8 ms: the pallet closes, the pipe stops). Nothing restarts.
 * The brass lip trill is ONE tone (`steps`): the lips move it between the two notes, a glide of `glide` s at each change, the level dipping
 * a little through it (`dips`), as a lip slur does; the first note tongued, the rest slurred.
 */
import type { Play } from "./play-types.ts";
import type { Bag } from "./bag.ts";

/** The gate between a note's envelope and its dynamics: null where the note has neither gates nor dips. */
export function trillGate(ctx: BaseAudioContext, bag: Bag, p: Play, t: number): GainNode | null {
  if (!p.gates?.length && !p.dips?.length) return null;
  const gt = bag.add(ctx.createGain());
  if (p.gates?.length) {
    const { a, r } = p.gateTau ?? { a: 0.012, r: 0.008 };
    gt.gain.setValueAtTime(0, t);
    for (const gw of p.gates) {
      gt.gain.setTargetAtTime(1, Math.max(t, gw.on), a);
      if (gw.off !== undefined) gt.gain.setTargetAtTime(0, Math.max(t, gw.off), r);
    }
  } else gt.gain.setValueAtTime(1, t);
  if (p.dips?.length) {
    const low = 10 ** (-(p.dipDb ?? 3) / 20);
    for (const d of p.dips) {
      gt.gain.setTargetAtTime(low, Math.max(t, d - 0.01), 0.005);
      gt.gain.setTargetAtTime(1, Math.max(t, d + 0.012), 0.012);
    }
  }
  return gt;
}

/** The lip trill's pitch: each step a glide (time constant glide/3) to its cents from the note written, on every recording's detune. */
export function trillSteps(params: AudioParam[], p: Play, t: number) {
  if (!p.steps?.length) return;
  const tau = (p.stepGlide ?? 0.018) / 3;
  for (const d of params) {
    d.setValueAtTime(p.steps[0].at <= t ? p.steps[0].cents : 0, t);
    for (const s of p.steps) d.setTargetAtTime(s.cents, Math.max(t, s.at), tau);
  }
}
