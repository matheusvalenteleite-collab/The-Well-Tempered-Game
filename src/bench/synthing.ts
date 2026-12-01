/**
 * D1158-D1159, THE SYNTHESIZERS' AND CHIPS' HANDS FROM THE THUMBS (MECH.synth, the developer view's SYNTH & CHIP HANDS switch, OFF
 * for every player): the glue between a held thumb and the notes it sounds, as guitaring.ts is the guitars' and bowing.ts the bow's.
 * Each held thumb on a Batch 3 sound has a SynthHand: a synth-hands.ts HandsTracker reads its flick (once, in the note's first
 * 40 ms), its push (the average place against where it landed) and its shake (the to-and-fro about it), and the three are sent to the
 * notes it sounds (Sounding.synth). A flick read before the thumb's note has begun to sound waits for it (150 ms at most). Nothing is
 * judged or scored by it; every other sound, and the flag off, exactly as before.
 */
import type { Sounding } from "../touch/chip.ts";
import { preset } from "../touch/sound.ts";
import { type HandsKind, HandsTracker, handsOf, type HandsPlay } from "../touch/synth-hands.ts";
import { MECH } from "./mechanics.ts";

/** The design the player's notes have now (MECH.synth on, a built Batch 3 sound), or undefined. */
export const handsNow = (): HandsKind | undefined => (MECH.synth ? handsOf(preset().id) : undefined);
/** Play.hands for the player's note now. */
export const handsPlay = (): HandsPlay | undefined => {
  const kind = handsNow();
  return kind ? { kind } : undefined;
};

/** One held thumb's hands on the synthesizer or chip notes it sounds. */
export class SynthHand {
  readonly tr: HandsTracker;
  private push = 0;
  private shake = 0;
  private flickAt = -1;
  private flickDir = 1;
  private last: Sounding | undefined;
  constructor(tMs: number, x: number, barPx: number) {
    this.tr = new HandsTracker(tMs, x, barPx);
  }
  /** The thumb at strength `x` (0..1 across its bar) at tMs. */
  move(tMs: number, x: number, sounds: readonly Sounding[]) {
    const r = this.tr.move(tMs, x);
    if (r.flick) (this.flickAt = tMs), (this.flickDir = r.dir ?? 1);
    this.send(tMs, r, sounds);
  }
  /** Each frame: a thumb still, the shake falling away, the push settling. */
  tick(tMs: number, sounds: readonly Sounding[]) {
    this.send(tMs, this.tr.tick(tMs), sounds);
  }
  private send(tMs: number, r: { push: number; shake: number }, sounds: readonly Sounding[]) {
    const some = sounds.some((s) => s.synth);
    if (this.flickAt >= 0 && some) {
      if (tMs - this.flickAt <= 150) for (const s of sounds) s.synth?.({ kind: "flick", dir: this.flickDir });
      this.flickAt = -1;
    }
    if (!some) return;
    // A note struck anew under this thumb (a slide, a join) takes the push and the shake as they stand.
    if (sounds[0] !== this.last) {
      const fresh = this.last !== undefined;
      this.last = sounds[0];
      if (fresh) for (const s of sounds) (s.synth?.({ kind: "push", v: this.push }), s.synth?.({ kind: "shake", e: this.shake }));
    }
    if (Math.abs(r.push - this.push) >= 0.01 || (r.push === 0 && this.push !== 0)) {
      this.push = r.push;
      for (const s of sounds) s.synth?.({ kind: "push", v: r.push });
    }
    if (Math.abs(r.shake - this.shake) >= 0.02 || (r.shake === 0 && this.shake !== 0)) {
      this.shake = r.shake;
      for (const s of sounds) s.synth?.({ kind: "shake", e: r.shake });
    }
  }
  /** Lifted: nothing left to answer (the notes end as they do). */
  lift() {
    this.push = this.shake = 0;
  }
}
