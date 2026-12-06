/** Bag. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import { SWEEP_GRACE_S } from "./envelopes.ts";

const OPEN = new Set<Bag>();

/**
 * D210: one sound's nodes, all disconnected once the last of its sources has ended. Nothing in chip.ts
 * was ever disconnected: Safari keeps a finished note's gains, filters and panner wired to the mix until
 * its garbage collector happens to run, and its audio thread goes on pulling them all (tens of thousands
 * over a fugue), until the sound breaks up into hiss and the page is killed.
 */
export class Bag {
  /** D-seek: what the sound being built is (set around the drummer's strokes), so a jump can cut those still on the clock. */
  static tag: string | null = null;
  readonly kind: string | null = Bag.tag;
  /** D-seek: a bag of this kind (cut together by `Bag.cut`). */
  static of(kind: string): Bag {
    const was = Bag.tag;
    Bag.tag = kind;
    try {
      return new Bag();
    } finally {
      Bag.tag = was;
    }
  }
  private nodes: AudioNode[] = [];
  private live = 0;
  done = false;
  onDone: (() => void) | null = null;
  /** D345: each source's start and stop as asked (s; null: not started), for the deadline (`Bag.sweep`). */
  private srcs: { s: AudioScheduledSourceNode; start: number | null; offset: number; stop: number }[] = [];
  private ctx: BaseAudioContext | null = null;
  add<T extends AudioNode>(n: T): T {
    this.nodes.push(n);
    return n;
  }
  /** A source of the sound: register it before starting it. */
  src<T extends AudioScheduledSourceNode>(s: T): T {
    this.add(s);
    this.live++;
    s.onended = () => {
      if (--this.live <= 0) this.free();
    };
    // D345: its start and stop noted (the browser's own calls, unchanged), so the sound can be let go by
    // its own schedule where the browser's `ended` comes late or never (Bag.sweep).
    const e = { s, start: null as number | null, offset: 0, stop: Infinity };
    this.srcs.push(e);
    if (!this.ctx) {
      this.ctx = s.context;
      OPEN.add(this);
    }
    const start = s.start;
    const stop = s.stop;
    const at = () => s.context.currentTime;
    s.start = ((when = 0, offset?: number, ...rest: number[]) => {
      (start as (...a: unknown[]) => void).call(s, when, offset, ...rest);
      e.start = Math.max(when, at());
      e.offset = offset ?? 0;
      if (rest[0] !== undefined) e.stop = Math.min(e.stop, e.start + rest[0]);
    }) as T["start"];
    s.stop = ((when = 0) => {
      stop.call(s, when);
      // As the spec: the last stop() asked is the one that holds.
      e.stop = Math.max(when, at());
    }) as T["stop"];
    return s;
  }
  /**
   * D345: when this sound is surely over (context time, s): its last source's stop, or a recording's own
   * end (at its slowest rate); Infinity while a source has no end yet (not started, or held without a stop).
   */
  deadline(): number {
    let end = -Infinity;
    for (const e of this.srcs) {
      if (e.start === null) return Infinity;
      let own = e.stop;
      const b = e.s as Partial<AudioBufferSourceNode>;
      if (b.buffer && !b.loop) own = Math.min(own, e.start + Math.max(0, b.buffer.duration - e.offset) / Math.max(0.25, Math.min(1, b.playbackRate?.value ?? 1)));
      end = Math.max(end, own);
    }
    return end;
  }
  /** D345: let go now (a note that failed to build: its sources may never start, so never end). */
  release() {
    this.free();
  }
  private free() {
    if (this.done) return;
    this.done = true;
    OPEN.delete(this);
    for (const n of this.nodes)
      try {
        n.disconnect();
      } catch {
        /* already */
      }
    this.nodes = [];
    this.srcs = [];
    this.onDone?.();
  }
  /**
   * D345, the safeguard behind D210 (the owner: an iPhone "jittering at a long concerto piece, by the
   * end"): a sound's nodes were let go only when the browser reported its sources' end (`ended`). Where
   * that report comes late or never (D211 saw it on the phone), every such note stayed wired and Safari's
   * audio thread went on pulling it: over BWV 1043 III (150 nodes a second, six voices) 36,000 nodes by
   * the end on the fake context with the reports silenced, D210's hiss and slowdown growing with the
   * piece. Now any sound whose own schedule is over (its last source's stop, a recording's end) by
   * SWEEP_GRACE_S is let go whether reported or not; a reported end still lets it go at once. Never
   * earlier than the report would (the report comes at the stop), so nothing heard changes.
   */
  static sweep(ctx: BaseAudioContext) {
    const now = ctx.currentTime;
    for (const b of OPEN) if (b.ctx === ctx && now > b.deadline() + SWEEP_GRACE_S) b.free();
  }
  /**
   * D-seek: every sound of this kind on this context stopped now, started or not (a jump of LISTEN: the strokes the old game had
   * already scheduled up to a look-ahead ahead must not sound on the new place's beat grid). The caller has the output closed.
   */
  static cut(ctx: BaseAudioContext, kind: string): number {
    let n = 0;
    for (const b of OPEN)
      if (b.ctx === ctx && b.kind === kind)
        for (const e of b.srcs)
          try {
            e.s.stop(0);
            n++;
          } catch {
            /* never started */
          }
    return n;
  }
  /** D345: sounds not yet let go (for the tests and the measurements). */
  static open(ctx?: BaseAudioContext): number {
    let n = 0;
    for (const b of OPEN) if (!ctx || b.ctx === ctx) n++;
    return n;
  }
  /** D249: how many notes it counts as against a phone's cap (ORGANO PLENO's extra pipes, one each). */
  weight = 1;
}
