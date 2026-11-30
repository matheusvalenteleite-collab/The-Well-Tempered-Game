/** The painter's kit (Kit) and its small helpers. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
export type C3 = readonly [number, number, number];
export const rgba = (c: C3, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
export const mix = (a: C3, b: C3, t: number): C3 => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const wrap = (x: number, m: number) => ((x % m) + m) % m;

/** What a world knows of the music at this frame. */
export interface StageClock {
  now: number;
  /** The canvas's first tick and its span in ticks (the box's whole width, the bars' share included). */
  t0: number;
  span: number;
  /** Wall-clock seconds (ambient motion only). */
  sec: number;
}

/** The kit a world is drawn with: the canvas, the journey's state, and the drawing helpers. */
export class Kit {
  g!: CanvasRenderingContext2D;
  w = 0;
  h = 0;
  /** The journey: 0 at the piece's start, 1 at its end. */
  p = 0;
  /** Bars gone by (fractional), and the canvas px a bar takes. */
  bar = 0;
  pxBar = 1;
  /** The tick → canvas x of the box (the play line's scale). */
  xOf: (tick: number) => number = () => 0;
  sec = 0;
  /** Entries begun so far, and every entry's onset; the cadences' onsets. */
  passed = 0;
  ents: number[] = [];
  /** D660: each entry's subject (1, or 2 and 3 in a double or triple fugue), in the order of `ents`. */
  themes: number[] = [];
  /** D665: each entry inverted, and its scale (2 augmented, 0.5 diminished), in the order of `ents`. */
  invs: boolean[] = [];
  scales: number[] = [];
  /** D667: a canon's statements, "dux" or "comes" ("" elsewhere), in the order of `ents`. */
  roles: string[] = [];
  /** D669: each entry's notes [on, dur, midi], its end and its voice, in the order of `ents`; the voices; the piece. */
  shapes: [number, number, number][][] = [];
  ends: number[] = [];
  voicesOf: number[] = [];
  nVoices = 4;
  pid = "";
  cads: number[] = [];
  /** No ambient motion (QUIET). */
  still = false;
  /**
   * D464 (the owner: "the rain getting stronger during the rain fugue … the sun shining for a bit during the
   * moments of a fugal subject modulated to a major key … each fugue has features that allow for these kinds of
   * scripted variation"): the music's own state, eased so nothing jumps. `turn` 0..1 while an entry stands in the
   * other mode than the piece's (a major entry in a minor fugue: the sun; a minor one in a major fugue: a cloud);
   * `stretto` 0..1 while entries overlap; `busy` 0..1 how many notes sound around now (the piece's own range);
   * `cadence` 1 at a cadence's arrival, fading over two bars.
   */
  turn = 0;
  /**
   * D474: the drama (form-points.ts): `acts` weights, how much of each act's scene stands now (the episode before an
   * act turning from the last to it), `climax` 0..1 into the last entry, `rest` 0..1 after the last chord, `calm`
   * 0..1 in an episode. A world that knows its acts draws its scenes from these; every world gets the look in SCRIPTS.
   */
  /**
   * D479 (design studio; the owner's ratings of II/1–II/6: the worlds "static scenery"; approved "Subjects lit, worlds
   * alive"): the entries as events the world acts on. `sounding` the entries sounding now (onset, end, voice);
   * `strettos` the onsets of the entries that begin while another sounds; `since` bars since the last entry began
   * (Infinity before the first): what an entry sets in the world appears over the bar it begins.
   */
  sounding: { on: number; end: number; voice: number }[] = [];
  /** The climax's peak (tick: the last entry's onset, form-points.ts), where a world's payoff lands. */
  peak = Infinity;
  strettos: number[] = [];
  since = Infinity;
  acts: number[] = [1];
  climax = 0;
  rest = 0;
  calm = 0;
  /** How much of act `a` stands (0..1). */
  act(a: number) {
    return this.acts[a] ?? 0;
  }
  homeMinor = false;
  stretto = 0;
  busy = 0;
  cadence = 0;
  /** The tick the ear is at, a bar's ticks, and the canvas x of the piece's end. */
  nowTick = 0;
  barTicks = 1;
  end = 0;
  now() {
    return this.nowTick;
  }
  /**
   * D464 (the owner: the characters "ought not to be tied to the play line. they ought to be wandering by themselves
   * in the background image, as part of the background. walking along the journey, looking swell"): a character's
   * place on its own clock (wall seconds), strolling across the scene and back in `period` seconds each way, eased
   * at the turns; `step` its stride (0/1), `dir` the way it faces. Still (QUIET): standing where it is.
   */
  wander(period: number, phase = 0, from = 0.14, to = 0.86): { x: number; dir: number; step: number } {
    const u = ((this.sec + phase * period) / period) % 2;
    const leg = u < 1 ? u : 2 - u;
    const eased = 0.5 - 0.5 * Math.cos(Math.PI * leg);
    return { x: this.w * (from + (to - from) * eased), dir: u < 1 ? 1 : -1, step: this.still ? 0 : Math.floor(this.sec * 4) % 2 };
  }
  barTick(b: number) {
    return b * this.barTicks;
  }

  R(x: number, y: number, w: number, h: number, c: string) {
    this.g.fillStyle = c;
    this.g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }
  /** Ambient seconds (0 when still). */
  get t() {
    return this.still ? 0 : this.sec;
  }
  vgrad(y: number, h: number, stops: [number, string][], x = 0, w = this.w) {
    const gr = this.g.createLinearGradient(0, y, 0, y + h);
    for (const [o, c] of stops) gr.addColorStop(o, c);
    this.g.fillStyle = gr;
    this.g.fillRect(x, y, w, h);
  }
  glow(x: number, y: number, r: number, c: C3, a: number) {
    if (a <= 0 || r <= 0) return;
    const gr = this.g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(c, a));
    gr.addColorStop(1, rgba(c, 0));
    this.g.fillStyle = gr;
    this.g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  /** A sky from the opening's colours to the close's (top, horizon), over the journey. */
  sky(top0: C3, low0: C3, top1: C3, low1: C3, horizon = 1) {
    const p = this.p;
    this.vgrad(0, this.h * horizon, [
      [0, rgba(mix(top0, top1, p))],
      [1, rgba(mix(low0, low1, p))],
    ]);
  }
  /** Stars, fading in from `from` of the journey (or always, from 0). */
  stars(n: number, from = 0, upTo = 0.6) {
    const a = from <= 0 ? 1 : Math.max(0, Math.min(1, (this.p - from) * 3));
    if (!a) return;
    for (let i = 0; i < n; i++) {
      const tw = this.still ? 1 : 0.7 + 0.3 * Math.sin(this.sec * 0.8 + i);
      this.R(hash(i) * this.w, hash(i + 50) * this.h * upTo, 1, 1, rgba([255, 244, 220], a * tw * (0.25 + 0.5 * hash(i + 9))));
    }
  }
  /** A sun or moon on a path over the journey (y as a share of the height). */
  orb(x: number, y0: number, y1: number, r: number, c: C3, glowA: number, moon = false) {
    const y = this.h * (y0 + (y1 - y0) * this.p);
    const cx = this.w * x;
    this.glow(cx, y, r * 5, c, glowA);
    this.g.fillStyle = rgba(c);
    this.g.beginPath();
    this.g.arc(cx, y, r, 0, Math.PI * 2);
    this.g.fill();
    if (moon) {
      this.g.fillStyle = "rgba(10,10,24,0.85)";
      this.g.beginPath();
      this.g.arc(cx + r * 0.5, y - r * 0.3, r * 0.9, 0, Math.PI * 2);
      this.g.fill();
    }
  }
  /** Rolling land at `base` (share of h), scrolling at `speed` (share of the bars' pace). */
  hills(base: number, amp: number, speed: number, seed: number, c: string, sharp = false) {
    const { g, w, h } = this;
    const off = this.bar * this.pxBar * speed;
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 2; x += 2) {
      const u = (x + off) / 34;
      const s = sharp
        ? Math.abs(Math.sin(u * 0.7 + seed)) * 0.8 + 0.2 * Math.sin(u * 2.9 + seed)
        : 0.55 * Math.sin(u + seed) + 0.3 * Math.sin(u * 2.3 + seed * 2) + 0.15 * Math.sin(u * 5.1 + seed * 3);
      g.lineTo(x, Math.round(h * base - amp * s));
    }
    g.lineTo(w, h);
    g.closePath();
    g.fill();
  }
  /** Things repeating along the way (trees, posts, lamps), each drawn by `draw` at x, scrolling at `speed`. */
  along(gap: number, speed: number, draw: (x: number, k: number) => void, jitter = 0) {
    const off = this.bar * this.pxBar * speed;
    const first = Math.floor(off / gap) - 1;
    for (let k = first; k * gap - off < this.w + gap; k++) draw(k * gap - off + (jitter ? (hash(k) - 0.5) * jitter : 0), k);
  }
  /** Each entry of the subject as a thing standing where it begins (it reaches the play line as it sounds). */
  atEntries(draw: (x: number, k: number, begun: boolean) => void) {
    for (let k = 0; k < this.ents.length; k++) {
      const x = this.xOf(this.ents[k]);
      if (x < -30 || x > this.w + 30) continue;
      draw(x, k, k < this.passed);
    }
  }
  atCadences(draw: (x: number, k: number) => void) {
    for (let k = 0; k < this.cads.length; k++) {
      const x = this.xOf(this.cads[k]);
      if (x > -30 && x < this.w + 30) draw(x, k);
    }
  }
  /** A flat ground band at `y` (share of h), with marks rushing past at `speed`. */
  ground(y: number, c: string, mark?: string, speed = 1, gap = 9) {
    const top = Math.round(this.h * y);
    this.R(0, top, this.w, this.h - top, c);
    if (mark) for (let x = -wrap(this.bar * this.pxBar * speed, gap); x < this.w; x += gap) this.R(x, top + 3, 3, 1, mark);
  }
  tri(x: number, y: number, w: number, h: number, c: string) {
    this.g.fillStyle = c;
    this.g.beginPath();
    this.g.moveTo(x, y - h);
    this.g.lineTo(x + w / 2, y);
    this.g.lineTo(x - w / 2, y);
    this.g.closePath();
    this.g.fill();
  }
  disc(x: number, y: number, r: number, c: string) {
    this.g.fillStyle = c;
    this.g.beginPath();
    this.g.arc(x, y, r, 0, Math.PI * 2);
    this.g.fill();
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string, lw = 1) {
    const g = this.g;
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  }
  /** A candle at (x, y foot); lit with a small flame. */
  candle(x: number, y: number, hgt: number, lit: boolean) {
    this.R(x - 1, y - hgt, 3, hgt, "rgba(225,214,190,0.75)");
    if (!lit) return;
    const fl = this.still ? 0 : Math.sin(this.sec * 9 + x) * 0.5;
    this.glow(x + 0.5, y - hgt - 3, 9, [255, 190, 100], 0.35);
    this.R(x + fl, y - hgt - 4, 2, 3, "rgba(255,214,130,0.95)");
  }
  /** A walking or standing figure, 2-px pixels, its feet at (x, y). */
  figure(x: number, y: number, c: string, step = 0, s = 1) {
    const P = (dx: number, dy: number, w: number, h: number) => this.R(x + dx * s, y + dy * s, w * s, h * s, c);
    P(-1, -9, 3, 3);
    P(-2, -6, 5, 4);
    P(-1 + step, -2, 1, 2);
    P(1 - step, -2, 1, 2);
  }
  /** Interior walls: a vertical gradient and a floor at `floor` (share of h). */
  room(wallTop: C3, wallLow: C3, floor: number, floorC: string) {
    this.vgrad(0, this.h * floor, [
      [0, rgba(wallTop)],
      [1, rgba(wallLow)],
    ]);
    this.R(0, this.h * floor, this.w, this.h * (1 - floor), floorC);
    for (let x = 0; x < this.w; x += 23) this.R(x, this.h * floor, 1, this.h * (1 - floor), "rgba(0,0,0,0.25)");
  }
  /** A window (x, y, w, h as shares), its own sky over the journey. */
  window(x: number, y: number, ww: number, hh: number, top0: C3, low0: C3, top1: C3, low1: C3) {
    const X = this.w * x;
    const Y = this.h * y;
    const W = this.w * ww;
    const H = this.h * hh;
    this.vgrad(Y, H, [
      [0, rgba(mix(top0, top1, this.p))],
      [1, rgba(mix(low0, low1, this.p))],
    ], X, W);
    this.R(X - 2, Y - 2, W + 4, 2, "rgba(40,28,22,0.95)");
    this.R(X - 2, Y + H, W + 4, 3, "rgba(40,28,22,0.95)");
    this.R(X - 2, Y, 2, H, "rgba(40,28,22,0.95)");
    this.R(X + W, Y, 2, H, "rgba(40,28,22,0.95)");
    this.R(X + W / 2 - 1, Y, 2, H, "rgba(40,28,22,0.9)");
    this.R(X, Y + H / 2 - 1, W, 2, "rgba(40,28,22,0.9)");
  }
  /** Theatre curtains at the sides and a pelmet; footlights at the foot. */
  curtains(c: C3) {
    const { w, h } = this;
    for (const side of [0, 1]) {
      const x0 = side ? w - w * 0.09 : 0;
      for (let k = 0; k < 6; k++) this.R(x0 + (k * w * 0.09) / 6, 0, (w * 0.09) / 6, h, rgba(mix(c, [0, 0, 0], k % 2 ? 0.25 : 0.05)));
    }
    for (let x = 0; x < w; x += 12) this.disc(x + 6, h * 0.06, 6, rgba(mix(c, [0, 0, 0], 0.15)));
    this.R(0, 0, w, h * 0.05, rgba(mix(c, [0, 0, 0], 0.2)));
    for (let x = 8; x < w; x += 22) this.glow(x, h, 14, [255, 210, 140], 0.18);
  }
  /** Light rain streaks. */
  rain(n: number, a: number) {
    for (let i = 0; i < n; i++) {
      const x = hash(i) * this.w;
      const y = wrap(hash(i + 7) * this.h + this.t * (60 + 30 * hash(i + 3)), this.h + 10) - 5;
      this.R(x - y * 0.08, y, 1, 4, `rgba(170,190,220,${a})`);
    }
  }
}
