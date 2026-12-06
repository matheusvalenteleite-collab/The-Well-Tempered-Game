/**
 * D1750, THE BAND MAKES ROOM (MECH.bandRoom): the game's automatic balance under the player's free loudness (D1383). When the
 * player's held line rises above its normal level (THE FREE BOW's level, D1470; THE FREE BREATH's swell, D1751), the band's
 * lines near it in pitch are lifted toward audibility (the ones it would cover: full within ROOM_MAKE.nearSemis, none past
 * farSemis), the bass always somewhat (its floor kept, never ducked), and the player's own line is kept out of their way in its
 * presence band (a dip near 2.8 kHz, deeper as it rises). Nothing follows the score; no note is added; the player's own level
 * is never capped. Off (the default): no node is made, every note joins as before.
 */
export const ROOM_MAKE = {
  /** dB above the player's normal level before the band answers (a mezzo swell is the music's own). */
  startDb: 2,
  /** dB of lift per dB of rise, at full nearness. */
  k: 0.6,
  /** The most a band line is lifted, dB. */
  capDb: 6,
  /** Semitones within which a band line is fully near; none past farSemis. */
  nearSemis: 7,
  farSemis: 19,
  /** At or below this (D3), a line is the bass: lifted by bassK of the rise whatever the distance. */
  bassMidi: 50,
  bassK: 0.5,
  /** Register buckets, semitones wide (one gain per lane and bucket). */
  bucket: 3,
  /** The player's presence dip: centre, Q, depth per dB of rise, deepest. */
  dipHz: 2800,
  dipQ: 1,
  dipK: 0.4,
  dipMaxDb: 6,
  /** How quickly the band yields (s, a time constant): a player's hand, not a pumping compressor. */
  tau: 0.25,
};

/** The lift, dB, of a band line at `midi` while the player's line is `rise` dB above its normal level at `playerMidi`. */
export function roomLiftDb(rise: number, midi: number, playerMidi: number): number {
  const R = ROOM_MAKE;
  const r = Math.max(0, rise - R.startDb);
  if (r <= 0) return 0;
  const d = Math.abs(midi - playerMidi);
  const near = d <= R.nearSemis ? 1 : d >= R.farSemis ? 0 : (R.farSemis - d) / (R.farSemis - R.nearSemis);
  const lift = R.k * r * near;
  const bass = midi <= R.bassMidi ? R.bassK * r : 0;
  return Math.min(R.capDb, Math.max(lift, bass));
}
/** The player's presence dip, dB (negative), at `rise`. */
export function roomDipDb(rise: number): number {
  const r = Math.max(0, rise - ROOM_MAKE.startDb);
  return -Math.min(ROOM_MAKE.dipMaxDb, ROOM_MAKE.dipK * r);
}

type Source = { db: number; midi: number; until: number };

/** One chip's room: the player's sounding loud notes (sources), the band's register buckets, the player's dips. */
export class BandRoom {
  private sources = new Map<object, Source>();
  private buckets = new Map<AudioNode, Map<number, GainNode>>();
  private dips = new Map<AudioNode, BiquadFilterNode>();
  private ctx: BaseAudioContext;
  constructor(ctx: BaseAudioContext) {
    this.ctx = ctx;
  }
  /** Persistent nodes held (bucket gains plus dips): infrastructure, not leaks (D1750). */
  get size(): number {
    let n = this.dips.size;
    for (const m of this.buckets.values()) n += m.size;
    return n;
  }

  /** The player's line now: the loudest live source's rise and pitch (0 dB when none). */
  now(): { rise: number; midi: number } {
    const t = this.ctx.currentTime;
    let best: { rise: number; midi: number } = { rise: 0, midi: 60 };
    for (const [k, s] of this.sources) {
      if (s.until < t) {
        this.sources.delete(k);
        continue;
      }
      if (s.db > best.rise) best = { rise: s.db, midi: s.midi };
    }
    return best;
  }
  /** A player's note reports its level, dB against its normal one (the bow's, the breath's), until `until` at the latest. */
  report(key: object, db: number, midi: number, until: number) {
    const was = this.sources.get(key);
    if (was && Math.abs(was.db - db) < 0.25 && was.midi === midi) return void (was.until = until);
    this.sources.set(key, { db, midi, until });
    this.update();
  }
  /** The note let go: its level no longer counts. */
  clear(key: object) {
    if (this.sources.delete(key)) this.update();
  }
  /** Where a band note at `midi` joins `dest`: its register bucket's gain (made at its first note). */
  band(dest: AudioNode, midi: number): AudioNode {
    const b = Math.round(midi / ROOM_MAKE.bucket);
    let m = this.buckets.get(dest);
    if (!m) this.buckets.set(dest, (m = new Map()));
    let g = m.get(b);
    if (!g) {
      g = this.ctx.createGain();
      const p = this.now();
      g.gain.value = 10 ** (roomLiftDb(p.rise, b * ROOM_MAKE.bucket, p.midi) / 20);
      g.connect(dest);
      m.set(b, g);
    } else this.update();
    return g;
  }
  /** Whether `n` is one of the room's own persistent nodes (D1750). */
  owns(n: object): boolean {
    for (const m of this.buckets.values()) for (const g of m.values()) if (g === n) return true;
    for (const f of this.dips.values()) if (f === n) return true;
    return false;
  }
  /** Where the player's note joins `dest`: through the presence dip. */
  lead(dest: AudioNode): AudioNode {
    let f = this.dips.get(dest);
    if (!f) {
      f = this.ctx.createBiquadFilter();
      f.type = "peaking";
      f.frequency.value = ROOM_MAKE.dipHz;
      f.Q.value = ROOM_MAKE.dipQ;
      f.gain.value = roomDipDb(this.now().rise);
      f.connect(dest);
      this.dips.set(dest, f);
    }
    return f;
  }
  /** Every bucket and dip retargeted to the player's line now. */
  update() {
    const p = this.now(), t = this.ctx.currentTime, tau = ROOM_MAKE.tau;
    for (const m of this.buckets.values()) for (const [b, g] of m) g.gain.setTargetAtTime(10 ** (roomLiftDb(p.rise, b * ROOM_MAKE.bucket, p.midi) / 20), t, tau);
    for (const f of this.dips.values()) f.gain.setTargetAtTime(roomDipDb(p.rise), t, tau * 0.5);
  }
}
