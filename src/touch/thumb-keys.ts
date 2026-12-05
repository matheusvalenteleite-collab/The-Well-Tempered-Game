/**
 * D1453, THE THUMB'S KEYS (the developer view's harpsichord: MECH.thumbKeys, new-mech.ts applyNewMech). The owner asked for a faster
 * ornament response (docs/design/HARPSICHORD-GESTURES.md, step 1; PLAYER-ORNAMENTS-FINDINGS.md Option 1, never built till now).
 * Today the plain note sounds at the strike and an ornament replaces it only once the reader has named it (the first turn-back:
 * D1396), then plays a realisation the thumb does not time. Here, as a harpsichordist's finger: the neighbour note is plucked the
 * moment a quick, steep first leg passes the reach (the thumb's way: up the note above, down the note below; a written trill or
 * mordent fixes which), and each later turn of the thumb plucks the next note of the alternation (back toward home: the main note;
 * away again: the neighbour). The thumb times every note: its speed the trill's speed, its unevenness the trill's. When the thumb
 * stops on the neighbour, the main note after `stopMs`. A first leg that runs on past `slideRows` is a slide, not an ornament: the
 * driver gives up (`abort`) and the slide plays as before. After an ornament, a rest of REARM_MS lets the same note take another.
 * Notes only from the print's own pitch and its neighbours (the game adds none; the player ornaments, D1493).
 * D1455, THE TURN (cadence): back on the main note, a thumb running on past where it struck by `turnRows` (the far side from
 * the first leg) plucks the other neighbour ("other"); its turn back, the main note again. Up, down past, back: upper, main,
 * lower, main.
 */

export type KeyEvent = "aux" | "main" | "other" | "abort" | null;

export interface KeyThresholds {
  /** px the thumb must travel along the bar for a leg (the shake's reach). */
  reach: number;
  /** A first leg at least this fast: the reach covered within quickMs (a slower drift is no ornament). */
  quickMs: number;
  /** Steepness: travel along the bar at least this many times the sideways travel. */
  steep: number;
  /** The landing's own roll: no start within this of the strike (ms). */
  settleMs: number;
  /** A row's height (px). */
  rowPx: number;
  /** A first leg running on past this many rows is a slide. */
  slideRows: number;
  /** Stopped on the neighbour this long: the main note (ms). */
  stopMs: number;
  /** D1455: back on the main note, running on past where it struck by this many rows (the far side): the other neighbour. */
  turnRows: number;
}

const REARM_MS = 60;
const JITTER_PX = 2;

interface P {
  x: number;
  y: number;
  t: number;
}

export class ThumbKeys {
  /** Under way: the first leg has started an ornament. */
  started = false;
  /** Gave up (a slide): nothing more on this note. */
  dead = false;
  /** The first leg's way: 1 up (y decreasing), -1 down. */
  dir: 1 | -1 = 1;
  /** Which note sounds now. */
  sounding: "main" | "aux" | "other" = "main";
  /** Notes plucked in the ornament under way (the neighbour and the main notes after the strike). */
  notes = 0;
  /** Ornaments begun on this note. */
  ornaments = 0;
  /** The last ornament ended: how many notes it plucked (the neighbour and the main notes). */
  finished = 0;
  private th: KeyThresholds;
  private strikeT: number;
  private still: P;
  private ext: P;
  private legDir: 1 | -1 = 1;
  private origin: P;
  private lastMove: number;
  /** The thumb's recent places (the last quickMs, and the one before: the thumb stayed there till the next). */
  private hist: P[] = [];

  constructor(start: P, th: KeyThresholds) {
    this.th = th;
    this.strikeT = start.t;
    this.still = start;
    this.ext = start;
    this.origin = start;
    this.lastMove = start.t;
    this.hist = [start];
  }

  /** The thumb at (x, y) at t (ms): the note to pluck now, or null. */
  feed(x: number, y: number, t: number): KeyEvent {
    if (this.dead) return null;
    const p = { x, y, t };
    const th = this.th;
    if (!this.started) {
      const h = this.hist;
      h.push(p);
      while (h.length > 1 && h[1].t <= t - th.quickMs) h.shift();
      const o = h[0];
      const dy = o.y - y;
      if (Math.abs(dy) < th.reach || t - this.strikeT < th.settleMs) return null;
      // Steep: along the bar, not sideways (a sway is not an ornament).
      if (Math.abs(dy) < th.steep * Math.max(JITTER_PX, Math.abs(x - o.x))) return null;
      this.still = o;
      this.started = true;
      this.ornaments++;
      this.dir = this.legDir = dy > 0 ? 1 : -1;
      this.origin = this.still;
      this.ext = p;
      this.lastMove = t;
      this.sounding = "aux";
      this.notes = 1;
      return "aux";
    }
    const along = this.legDir === 1 ? this.ext.y - y : y - this.ext.y;
    if (along >= 0) {
      if (along > 0.75) (this.ext = p), (this.lastMove = t);
      // The first leg running on: a slide.
      if (this.notes === 1 && Math.abs(this.origin.y - y) > th.slideRows * th.rowPx) {
        // Given up: no longer under way, so the slide's own moves reach the slide.
        this.dead = true;
        this.started = false;
        return "abort";
      }
      // D1455: back on the main note and running on past where it struck, the far side: the other neighbour (a turn).
      if (this.sounding === "main" && this.legDir !== this.dir && (y - this.origin.y) * this.dir > th.turnRows * th.rowPx) {
        this.notes++;
        this.lastMove = t;
        this.sounding = "other";
        return "other";
      }
      return null;
    }
    if (-along < th.reach) return null;
    // Turned back by the reach: the next leg, the next note.
    this.legDir = this.legDir === 1 ? -1 : 1;
    this.ext = p;
    this.lastMove = t;
    this.notes++;
    // From a neighbour: the main note; from the main note: the neighbour on the leg's side (D1455: the far side's, after a turn).
    this.sounding = this.sounding !== "main" ? "main" : this.legDir === this.dir ? "aux" : "other";
    return this.sounding;
  }

  /** Each frame: stopped on the neighbour, the main note; at rest after an ornament, ready for another. */
  tick(t: number): KeyEvent {
    if (this.dead || !this.started) return null;
    if (t - this.lastMove < (this.sounding !== "main" ? this.th.stopMs : REARM_MS)) return null;
    const was = this.sounding;
    this.finished = this.notes + (was !== "main" ? 1 : 0);
    this.started = false;
    this.sounding = "main";
    this.still = { ...this.ext, t };
    this.hist = [this.still];
    this.strikeT = -Infinity;
    return was !== "main" ? "main" : null;
  }
}
