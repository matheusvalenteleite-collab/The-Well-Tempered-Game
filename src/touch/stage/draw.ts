/** Shared drawing helpers: trees, skylines, clouds, sprites, textures, light. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { type C3, hash, Kit, wrap } from "./kit.ts";

export type World = (k: Kit) => void;

// Shared pieces of scenery.
export const NIGHT: C3 = [10, 12, 28];
export const DUSK_T: C3 = [52, 34, 78];
export const DUSK_L: C3 = [170, 80, 70];

export function cypress(k: Kit, x: number, y: number, hgt: number, c: string) {
  k.tri(x, y, 8, hgt, c);
}
export function pine(k: Kit, x: number, y: number, hgt: number, c: string) {
  k.tri(x, y - hgt * 0.35, 14, hgt * 0.65, c);
  k.tri(x, y, 16, hgt * 0.55, c);
  k.R(x - 1, y - 2, 2, 3, c);
}
export function roundTree(k: Kit, x: number, y: number, r: number, c: string) {
  k.R(x - 1, y - r, 2, r, c);
  k.disc(x, y - r - r * 0.6, r, c);
}
export function skyline(k: Kit, base: number, speed: number, c: string, litFrom = 0.4) {
  k.along(26, speed, (x, i) => {
    const hh = 14 + hash(i) * 26;
    const ww = 14 + hash(i + 3) * 10;
    k.R(x, k.h * base - hh, ww, hh, c);
    if (k.p > litFrom)
      for (let wy = 0; wy < hh - 6; wy += 6) for (let wx = 3; wx < ww - 3; wx += 5) if (hash(i * 31 + wx * 7 + wy) > 0.55) k.R(x + wx, k.h * base - hh + 3 + wy, 2, 2, "rgba(255,206,120,0.55)");
  });
}
export function clouds(k: Kit, n: number, a: number, speed = 0.15) {
  for (let i = 0; i < n; i++) {
    const x = wrap(hash(i) * k.w * 1.5 - k.bar * k.pxBar * speed - k.t * 2, k.w + 80) - 40;
    const y = k.h * (0.08 + 0.3 * hash(i + 4));
    for (let j = 0; j < 4; j++) k.disc(x + j * 7, y + (j % 2) * 2, 6 + (j % 3), `rgba(230,230,240,${a * 0.7})`);
  }
}
export function arches(k: Kit, c: string, n = 5) {
  const { w, h } = k;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (w / n);
    k.R(x - 3, h * 0.15, 6, h * 0.85, c);
    k.g.strokeStyle = c;
    k.g.lineWidth = 3;
    k.g.beginPath();
    k.g.arc(x + w / n / 2, h * 0.28, w / n / 2 - 3, Math.PI, 0);
    k.g.stroke();
  }
}

/**
 * D656 (design studio, the art upgrade; the owner: the old worlds "very bland … PINBALL looks so flat. Compare it with
 * SWITCHBOARD … beautiful, rich, cool, dynamic, involving, personality"): the means of the upgraded worlds. Pixel
 * sprites (characters with a face and a silhouette, rim-lit from the world's own light), cached textures (stone, rock,
 * wood: detail without a draw call per pixel), and the camera's slow sway that moves the near layers more than the far
 * ones (depth without the scene leaving the box). Still (QUIET): no sway.
 */
export type Pal = Record<string, string>;
/** A sprite of one-char pixels (`.` empty) at `s` canvas px a pixel, centred on x, its foot at y; runs drawn as one rect. */
export function sprite(k: Kit, x: number, y: number, rows: readonly string[], pal: Pal, s = 1, flip = false) {
  const W = rows[0].length;
  const x0 = Math.round(x - (W * s) / 2);
  const y0 = Math.round(y - rows.length * s);
  for (let r = 0; r < rows.length; r++) {
    const row = flip ? [...rows[r]].reverse().join("") : rows[r];
    let c0 = 0;
    for (let c = 1; c <= W; c++) {
      if (c < W && row[c] === row[c0]) continue;
      const col = pal[row[c0]];
      if (col) {
        k.g.fillStyle = col;
        k.g.fillRect(x0 + c0 * s, y0 + r * s, (c - c0) * s, s);
      }
      c0 = c;
    }
  }
}
/** The same sprite in one colour (a silhouette, a shadow, a rim). */
export function solid(rows: readonly string[], c: string): [readonly string[], Pal] {
  const pal: Pal = {};
  for (const row of rows) for (const ch of row) if (ch !== ".") pal[ch] = c;
  return [rows, pal];
}
/** A sprite rim-lit from one side: its silhouette in the light's colour a pixel toward the light, then the sprite. */
export function lit(k: Kit, x: number, y: number, rows: readonly string[], pal: Pal, s: number, flip: boolean, rim: string, dx: number, dy = 0) {
  const [r, p] = solid(rows, rim);
  sprite(k, x + dx * s, y + dy * s, r, p, s, flip);
  sprite(k, x, y, rows, pal, s, flip);
}
const TEX = new Map<string, CanvasPattern | null>();
/** A repeating texture painted once (`size` px square) and cached; null where there is no document (tests). */
export function texture(k: Kit, key: string, size: number, paint: (g: CanvasRenderingContext2D, size: number) => void): CanvasPattern | null {
  if (!TEX.has(key)) {
    let p: CanvasPattern | null = null;
    if (typeof document !== "undefined") {
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d");
      if (g) {
        paint(g, size);
        p = k.g.createPattern(c, "repeat");
      }
    }
    TEX.set(key, p);
  }
  return TEX.get(key) ?? null;
}
/** Specks: `n` deterministic pixels of the given colours, for stone, rock and grain. */
export function specks(cols: string[], n: number, seed: number, w = 1, h = 1) {
  return (g: CanvasRenderingContext2D, size: number) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = cols[i % cols.length];
      g.fillRect(Math.floor(hash(i * 7 + seed) * size), Math.floor(hash(i * 13 + seed + 1) * size), w, h);
    }
  };
}
/** Ashlar: courses of stone with their joints, a little grain. */
export function stone(g: CanvasRenderingContext2D, s: number) {
  specks(["rgba(255,255,255,0.05)", "rgba(0,0,0,0.25)"], 120, 11)(g, s);
  g.fillStyle = "rgba(0,0,0,0.3)";
  for (let y = 0; y < s; y += 8) g.fillRect(0, y, s, 1);
  for (let y = 0; y < s; y += 8) g.fillRect((y / 8) % 2 ? 6 : 26, y, 1, 8);
}
/** Fill a rect with a cached texture, shifted by `off` px (parallax). */
export function fillTex(k: Kit, pat: CanvasPattern | null, x: number, y: number, w: number, h: number, off = 0, offY = 0) {
  if (!pat) return;
  const g = k.g;
  g.save();
  g.translate(Math.round(off), Math.round(offY));
  g.fillStyle = pat;
  g.fillRect(x - Math.round(off), y - Math.round(offY), w, h);
  g.restore();
}
/** The camera's slow sway in px (near layers multiply it more): depth without the scene leaving the box. */
export function sway(k: Kit, period = 23) {
  return k.still ? 0 : Math.sin((k.sec * Math.PI * 2) / period) * 6;
}
/** Additive light (a key, a rim, a local glow) that warms what it falls on. */
export function light(k: Kit, x: number, y: number, r: number, c: C3, a: number) {
  if (a <= 0) return;
  const g = k.g;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = "lighter";
  k.glow(x, y, r, c, a);
  g.globalCompositeOperation = op;
}
/** A 3×5 pixel glyph set (digits and the jackpot's letters), drawn in dots `d` px apart. */
const GLYPH: Record<string, string> = {
  "0": "111101101101111", "1": "010110010010111", "2": "111001111100111", "3": "111001111001111", "4": "101101111001001",
  "5": "111100111001111", "6": "111100111101111", "7": "111001010010010", "8": "111101111101111", "9": "111101111001111",
  ",": "000000000010100", B: "110101110101110", H: "101101111101101", J: "001001001101111", A: "111101111101101", C: "111100100100111", K: "101101110101101",
  P: "111101111100100", O: "111101101101111", T: "111010010010010", " ": "000000000000000",
};
export function dots(k: Kit, x: number, y: number, text: string, d: number, on: string, off: string | null) {
  for (let i = 0; i < text.length; i++) {
    const gl = GLYPH[text[i]] ?? GLYPH[" "];
    for (let j = 0; j < 15; j++) {
      const c = gl[j] === "1" ? on : off;
      if (c) k.R(x + (i * 4 + (j % 3)) * d, y + Math.floor(j / 3) * d, d - 1 || 1, d - 1 || 1, c);
    }
  }
}
