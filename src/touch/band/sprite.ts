/**
 * D1775, THE BAND SPRITE KIT (the band picker's players, and later the band on the stage behind the game, D1774): an ASCII grid
 * of 16 x 18 characters, one character a pixel, drawn as an SVG of crisp rectangles with a one-pixel dark outline added round
 * the figure. Original pixel art: one body for everyone, then hair, headband or shades, and the instrument over the hands.
 * Pure (a string out), so a test can read it and any screen can draw it.
 */
const W = 16;
const H = 18;
const centred = (s: string) => {
  const p = W - s.length;
  const l = p >> 1;
  return ".".repeat(l) + s + ".".repeat(p - l);
};
const c = centred;
/** The body, standing: hair h, skin s, eyes e, mouth m, shirt t, trousers p, boots b. */
const BASE = [c(""), c("hhhhhhhh"), c("hhhhhhhhhh"), c("hssssssssh"), c("hsessssesh"), c("ssssssssss"), c("ssssmmssss"), c("ssssssss"), c("ssss"), c("tttttttttt"), c("tttttttttttt"), c("tttttttttttt"), c("stttttttttts"), c("tttttttttt"), c("pppppppppp"), c("pppp..pppp"), c("pppp..pppp"), c("bbbb..bbbb")];

export type Instrument = "keys" | "tron" | "organ" | "moog" | "piano" | "vibes" | "guitar" | "small" | "bass" | "flute" | "trumpet" | "trombone" | "sax" | "drums";
/** Rows laid over the body (row number: 16 characters), one set per instrument. */
const INSTRUMENT: Readonly<Record<Instrument, Readonly<Record<number, string>>>> = {
  keys: { 11: "..KKKKKKKKKKKK..", 12: "..KwkwwkwkwwkK..", 13: "..KKKKKKKKKKKK..", 14: "..KK........KK..", 15: "..KK........KK.." },
  tron: { 10: "..KKKKKKKKKKKK..", 11: "..KkkKkkKkkKkK..", 12: "..KwkwwkwkwwkK..", 13: "..KKKKKKKKKKKK..", 14: "..KK........KK..", 15: "..KK........KK.." },
  organ: { 10: "..kwkwkwkwkwkk..", 11: "..KKKKKKKKKKKK..", 12: "..KwkwwkwkwwkK..", 13: "..KrKrKrKrKrKK..", 14: "..KK........KK..", 15: "..KK........KK.." },
  moog: { 9: "....c........c..", 10: "..MoMyMoMyMoMM..", 11: "..MMMMMMMMMMMM..", 12: "..KwkwwkwkwwkK..", 13: "..KKKKKKKKKKKK..", 14: "..KK........KK..", 15: "..KK........KK.." },
  piano: { 9: "....wwwwwwww....", 11: "..KKKKKKKKKKKK..", 12: "..KwkwwkwkwwkK..", 13: "..KKKKKKKKKKKK..", 14: "..KK........KK..", 15: "..KK........KK.." },
  vibes: { 10: "...y.........y..", 11: "..MMMMMMMMMMMM..", 12: "..MaMaMaMaMaMM..", 13: "..MkMkMkMkMkMM..", 14: "..MM........MM..", 15: "..MM........MM.." },
  guitar: { 9: "..Nk............", 10: "...N............", 11: "....N...GGGG....", 12: ".....NNGGGGGG...", 13: "......GGDDGGG...", 14: ".......GGGGGG..." },
  small: { 10: "...N............", 11: "....N...GGG.....", 12: ".....NNGGGG.....", 13: "......GGDGG.....", 14: ".......GGG......" },
  bass: { 5: "...........NN...", 6: "...........N....", 7: "...........N....", 8: "...........N....", 9: "...........N....", 10: "...........N....", 11: "..........BBB...", 12: ".........BBBBB..", 13: "..........BBB...", 14: ".........BBkBB..", 15: "........BBBkBBB.", 16: "........BBBBBBB.", 17: ".........BBBBB.." },
  flute: { 7: "........wMkMkMkM" },
  trumpet: { 5: "..............yy", 6: "........yyyyyyyy", 7: "........ykykyyyy", 8: "..............yy" },
  sax: { 5: "............NN..", 6: "............Ny..", 7: "............yy..", 8: "............yy..", 9: "............yy..", 10: "...........yyy..", 11: "...........yyyy." },
  drums: { 10: "...wwwwwwwwww...", 11: "..rwrwrwrwrwrr..", 12: "..rrrrrrrrrrrr..", 13: "...rr......rr..." },
  trombone: { 5: "..............yy", 6: "..............yy", 7: "........yyyyyyyy", 8: "........y.....yy", 9: "........yyyyyyyy" },
};

export interface SpriteSpec {
  skin: string;
  hair?: "short" | "long" | "afro" | "spiky" | "bald";
  hc: string;
  shirt: string;
  pants: string;
  inst: Instrument;
  /** A headband (red) over the brow. */
  band?: boolean;
  /** Dark glasses. */
  shades?: boolean;
  /** Colours of the instrument and anything else, by character (K keys' wood, G guitar body, N neck, B bass body, D sound hole). */
  pal?: Readonly<Record<string, string>>;
}

const PALETTE: Readonly<Record<string, string>> = { K: "#6a4a34", G: "#8a5a3b", N: "#c89a5a", B: "#a8662d", D: "#1a1008", e: "#1a1420", m: "#b0483c", k: "#1a1420", w: "#f4f1e4", M: "#aeb4c9", y: "#e3b73a", r: "#d23a3a", c: "#4ad0a0", a: "#dbe6f5", o: "#f0902f", b: "#2a1d2a", O: "#0e0a14" };

/** The figure as a grid of characters (hair and instrument laid on the body). */
export function spriteGrid(sp: SpriteSpec): string[][] {
  const g = BASE.map((r) => r.split(""));
  const set = (r: number, col: number, ch: string) => {
    if (g[r] && col >= 0 && col < W) g[r][col] = ch;
  };
  const row = (r: number, s: string) => {
    for (let i = 0; i < W; i++) if (s[i] !== ".") set(r, i, s[i]);
  };
  if (sp.hair === "long") {
    for (let r = 3; r <= 10; r++) (set(r, 3, "h"), set(r, 12, "h"));
    for (let r = 6; r <= 10; r++) (set(r, 2, "h"), set(r, 13, "h"));
  }
  if (sp.hair === "afro") {
    row(0, c("hhhhhh"));
    row(1, c("hhhhhhhhhhhh"));
    row(2, c("hhhhhhhhhhhhhh"));
    for (let r = 3; r <= 5; r++) (set(r, 2, "h"), set(r, 13, "h"));
  }
  if (sp.hair === "spiky") (row(0, c("h.h.h.h.")), row(1, c("hhhhhhhhhh")));
  if (sp.hair === "bald") {
    for (let i = 0; i < W; i++) {
      if (g[1][i] === "h") g[1][i] = "s";
      if (g[2][i] === "h") g[2][i] = "s";
    }
    row(7, c("hhhhhhhh"));
    for (const col of [3, 4, 11, 12]) set(6, col, "h");
  }
  if (sp.band) row(2, c("rrrrrrrrrr"));
  if (sp.shades) row(4, c("hkkksskkkh"));
  for (const [r, s] of Object.entries(INSTRUMENT[sp.inst])) row(+r, s);
  return g;
}

const cache = new Map<string, string>();
/** The figure as an SVG string (viewBox 18 x 20, crispEdges), outline included. */
export function spriteSvg(sp: SpriteSpec): string {
  const key = JSON.stringify(sp);
  const hit = cache.get(key);
  if (hit) return hit;
  const pal: Record<string, string> = { ...PALETTE, h: sp.hc, s: sp.skin, t: sp.shirt, p: sp.pants, ...(sp.pal ?? {}) };
  const g = spriteGrid(sp);
  const pw = W + 2;
  const ph = H + 2;
  const P = Array.from({ length: ph }, () => Array<string>(pw).fill("."));
  g.forEach((r, y) => r.forEach((ch, x) => (P[y + 1][x + 1] = ch)));
  const filled = (y: number, x: number) => !!P[y]?.[x] && P[y][x] !== ".";
  const O = P.map((r) => r.slice());
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) if (P[y][x] === "." && (filled(y - 1, x) || filled(y + 1, x) || filled(y, x - 1) || filled(y, x + 1))) O[y][x] = "O";
  let out = "";
  for (let y = 0; y < ph; y++) {
    let x = 0;
    while (x < pw) {
      const ch = O[y][x];
      if (ch === ".") {
        x++;
        continue;
      }
      let x2 = x;
      while (x2 < pw && O[y][x2] === ch) x2++;
      out += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1" fill="${pal[ch] ?? "#f0f"}"/>`;
      x = x2;
    }
  }
  const svg = `<svg viewBox="0 0 ${pw} ${ph}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${out}</svg>`;
  cache.set(key, svg);
  return svg;
}
