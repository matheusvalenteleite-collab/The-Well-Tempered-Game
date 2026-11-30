/** The world of wtc1f22. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, light, sprite, stone, sway, texture, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { BEARER, cobbles } from "../sprites.ts";

// D659: The Procession. A night street climbing to a square in three depths: the far church against the stars, the
// houses with their lit windows, the cobbles near; the bearers hooded, each lantern lighting its own bit of wall. The
// drama: each entry another lantern bearer joins the procession and the line lengthens up the street; at the climax
// the procession reaches the square and every lantern is raised.
export const wtc1f22: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 31);
  const cl = k.climax;
  k.sky([16, 14, 34], [40, 30, 60], [10, 10, 26], [30, 24, 50]);
  k.stars(50);
  // the church on the hill
  const cx = w * 0.62 + cam * 0.3;
  k.R(cx - 14, h * 0.3, 28, h * 0.3, "#1a1626");
  k.tri(cx, h * 0.3, 32, 16, "#1a1626");
  k.R(cx - 3, h * 0.12, 6, h * 0.2, "#1a1626");
  k.tri(cx, h * 0.12, 10, 14, "#1a1626");
  k.R(cx - 2, h * 0.4, 4, 6, `rgba(255,210,130,${0.5 + 0.5 * cl})`);
  if (cl > 0.01) light(k, cx, h * 0.45, 60, [255, 200, 120], 0.3 * cl);
  // the street climbing: houses either side
  k.g.save();
  k.g.translate(cam * 0.7, 0);
  for (let i = 0; i < 8; i++) {
    const x = w * (0.02 + i * 0.13);
    const hh = h * (0.3 + 0.12 * hash(i));
    const base = h * (0.86 - i * 0.02);
    k.R(x, base - hh, w * 0.11, hh, i % 2 ? "#2a2234" : "#241e30");
    fillTex(k, texture(k, "stone", 40, stone), x, base - hh, w * 0.11, hh);
    k.tri(x + w * 0.055, base - hh, w * 0.12, 10, "#1a1424");
    for (let j = 0; j < 2; j++) {
      const on = hash(i * 7 + j) > 0.4;
      k.R(x + 6 + j * 16, base - hh + 10, 5, 7, on ? "#ffd890" : "#141020");
      if (on) light(k, x + 8 + j * 16, base - hh + 13, 8, [255, 200, 120], 0.25);
    }
  }
  k.g.restore();
  k.R(0, h * 0.86, w, h * 0.14, "#2a2428");
  fillTex(k, texture(k, "cobbles", 24, cobbles), 0, h * 0.87, w, h * 0.13, cam);
  // the bearers: one per entry, the line lengthening up the street; lanterns raised at the climax
  const n = Math.min(14, k.passed);
  for (let i = 0; i < n; i++) {
    const born = i === n - 1 ? Math.min(1, k.since * 2) : 1;
    const u = cl > 0.5 ? i / Math.max(1, n - 1) : (i + (k.still ? 0 : wrap(k.t * 0.03, 1))) / 14;
    const x = w * (0.26 + 0.5 * u) + cam * (1.2 - u * 0.6);
    const y = h * (0.92 - 0.12 * u);
    const sc = u < 0.5 ? 2 : 1;
    const step = !k.still && Math.floor(k.sec * 2 + i) % 2 === 0 ? 1 : 0;
    const raise = cl > 0.5 ? 10 * sc : 0;
    light(k, x + 5 * sc, y - 12 * sc - raise, 14 * sc, [255, 190, 100], 0.35 * born);
    sprite(k, x, y - step, BEARER, { d: `rgba(22,18,28,${born})`, s: `rgba(220,180,140,${born})` }, sc);
    k.R(x + 4 * sc, y - 14 * sc - raise, 1, 6 * sc, `rgba(80,60,40,${born})`);
    k.R(x + 3 * sc, y - 16 * sc - raise, 3 * sc, 3 * sc, `rgba(255,214,130,${born})`);
  }
};
