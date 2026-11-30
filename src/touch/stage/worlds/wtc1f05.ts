/** The world of wtc1f05. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { fillTex, light, sprite, stone, sway, texture, type World } from "../draw.ts";
import { TRUMPETER } from "../sprites.ts";
import { hash, wrap } from "../kit.ts";

// D662: The Coronation. A cathedral nave in three depths: the great window at the east end with its tracery, the
// columns and their banners, the crowd near in their finery; trumpeters in the gallery. The drama: each entry hangs a
// banner in the nave and the crowd grows; at each entry the trumpeters raise their instruments; at the climax the
// crown is lowered, the window blazes and petals fall.
export const wtc1f05: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 37);
  const cl = k.climax;
  k.vgrad(0, h, [[0, "#1e1a2a"], [1, "#3a3040"]]);
  fillTex(k, texture(k, "stone", 40, stone), 0, 0, w, h, cam * 0.3);
  // the east window, blazing at the climax
  const WX = w * 0.5 + cam * 0.3, WY = h * 0.08;
  k.R(WX - 22, WY, 44, h * 0.42, "#141020");
  k.disc(WX, WY, 22, "#141020");
  const glass = ["#c03040", "#3050c0", "#e0b040", "#40a060", "#a040b0"];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) k.R(WX - 18 + i * 9, WY + 4 + j * 9, 8, 8, glass[(i + j * 2) % 5]);
  for (let i = 0; i < 8; i++) {
    const a = Math.PI + (i * Math.PI) / 7;
    k.disc(WX + Math.cos(a) * 12, WY + Math.sin(a) * 12, 3, glass[i % 5]);
  }
  light(k, WX, WY + h * 0.18, 60 + 60 * cl, [255, 230, 180], 0.2 + 0.4 * cl);
  // the columns and the banners, one per entry
  const nb = Math.min(8, k.passed);
  for (let i = 0; i < 8; i++) {
    const sd = i % 2 ? 1 : -1;
    const d = Math.floor(i / 2);
    const x = WX + sd * (40 + d * 26) + cam * (0.5 + d * 0.2);
    const cw = 8 + d * 4;
    k.R(x - cw / 2, 0, cw, h * 0.86, `rgba(${70 - d * 6},${60 - d * 6},${76 - d * 6},1)`);
    k.R(x - cw / 2 + (sd < 0 ? cw - 1 : 0), 0, 1, h * 0.86, "rgba(255,220,170,0.3)");
    if (i < nb) {
      const born = i === nb - 1 ? Math.min(1, k.since * 2) : 1;
      const bh = (20 + d * 8) * born;
      const col = ["#b02030", "#2040a0", "#c09030", "#206040"][i % 4];
      const flut = k.still ? 0 : Math.sin(k.sec * 1.5 + i) * 1;
      k.R(x - cw / 2 - 2, h * 0.2, cw + 4, 2, "#c09040");
      k.R(x - cw / 2 + flut, h * 0.2 + 2, cw, bh, col);
      k.tri(x + flut, h * 0.2 + 2 + bh + 5, cw, -5, col);
      k.R(x - 1 + flut, h * 0.2 + 6, 2, 6, "#f0d070");
    }
  }
  // the trumpeters in the gallery, raising their instruments at each entry
  const raise = k.since < 1 || k.cadence > 0.5 || cl > 0.5;
  k.R(w * 0.22 + cam * 0.6, h * 0.5, w * 0.56, 4, "#5a3a24");
  for (let i = 0; i < 4; i++) {
    const x = w * (0.3 + i * 0.13) + cam * 0.6;
    sprite(k, x, h * 0.5, TRUMPETER, { h: "#2a1a10", s: "#e8c8a8", t: "#a02030", b: "#141010" }, 1);
    if (raise) {
      k.line(x + 2, h * 0.5 - 7, x + 10, h * 0.5 - 14, "#e0c060", 1);
      k.R(x + 9, h * 0.5 - 17, 3, 4, "#e0c060");
      k.R(x + 4, h * 0.5 - 12, 4, 3, "#a02030");
    } else k.line(x + 2, h * 0.5 - 4, x + 8, h * 0.5 - 2, "#e0c060", 1);
  }
  // the crown, lowered at the climax
  const cy = h * (0.3 + 0.3 * Math.min(1, cl * 1.4));
  k.R(WX - 7 + cam * 0.6, cy, 14, 5, "#f0c040");
  for (let i = 0; i < 3; i++) k.tri(WX - 5 + i * 5 + cam * 0.6, cy, 4, 5, "#f0c040");
  k.R(WX - 1 + cam * 0.6, cy + 1, 2, 2, "#c02030");
  light(k, WX + cam * 0.6, cy + 2, 16, [255, 220, 120], 0.3 + 0.3 * cl);
  // the crowd, growing per entry
  const nc = Math.min(30, 6 + k.passed * 2);
  for (let i = 0; i < nc; i++) {
    const x = w * (0.2 + 0.6 * hash(i * 3)) + cam * 1.4;
    const y = h * (0.92 + 0.08 * hash(i * 5));
    k.disc(x, y - 8, 3, ["#3a2a1a", "#d8b060", "#6a4a3a"][i % 3]);
    k.R(x - 4, y - 5, 8, 10, ["#802030", "#203070", "#406030", "#704080", "#a08030"][i % 5]);
  }
  if (cl > 0.01 && !k.still) for (let i = 0; i < 40 * cl; i++) {
    const v = wrap(k.sec * 0.1 + hash(i), 1);
    k.R(w * (0.2 + 0.6 * hash(i * 7)) + Math.sin(k.sec + i) * 6, v * h, 2, 1, ["#f080a0", "#f0f0f0", "#f0d040"][i % 3]);
  }
};
