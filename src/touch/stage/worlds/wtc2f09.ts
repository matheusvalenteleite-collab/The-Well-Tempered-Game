/** The world of wtc2f09. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { dots, fillTex, light, sprite, stone, sway, texture, type World } from "../draw.ts";
import { hash } from "../kit.ts";
import { PERSON, SEATED } from "../sprites.ts";

// D660: The Chorale. A Lutheran church in three depths: the far organ loft and the tall windows, the pews with the
// congregation, the hymn board near with its numbers; light from above. The drama: each entry a line of the hymn
// board lights and more of the congregation stand; at the climax everyone standing, the light from above on the
// whole church.
export const wtc2f09: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 35);
  const cl = k.climax;
  k.vgrad(0, h, [[0, "#e8e0d0"], [1, "#c8b8a0"]]);
  fillTex(k, texture(k, "stone", 40, stone), 0, 0, w, h, cam * 0.3);
  // the tall windows and their light
  for (let i = 0; i < 4; i++) {
    const x = w * (0.24 + i * 0.16) + cam * 0.3;
    k.R(x, h * 0.06, 10, h * 0.34, "#c8d8f0");
    k.tri(x + 5, h * 0.06, 10, 6, "#c8d8f0");
    k.R(x + 4, h * 0.06, 2, h * 0.34, "#a0a8b8");
    k.g.fillStyle = `rgba(255,250,230,${0.08 + 0.12 * cl})`;
    k.g.beginPath();
    k.g.moveTo(x, h * 0.4);
    k.g.lineTo(x + 10, h * 0.4);
    k.g.lineTo(x + 30, h);
    k.g.lineTo(x + 10, h);
    k.g.fill();
  }
  // the organ loft
  k.R(w * 0.36 + cam * 0.4, h * 0.42, w * 0.28, 6, "#6a4a30");
  for (let p2 = 0; p2 < 14; p2++) k.R(w * 0.37 + cam * 0.4 + p2 * 8, h * 0.42 - 10 - Math.abs(p2 - 7) * 1.5, 4, 10 + Math.abs(p2 - 7) * 1.5, "#c0b090");
  // the pews and the congregation: more standing per entry
  const standing = Math.min(1, k.passed / Math.max(1, k.ents.length)) + cl;
  let n = 0;
  for (let row = 0; row < 3; row++) {
    const y = h * (0.72 + row * 0.1);
    const sc = row < 2 ? 1 : 2;
    for (let i = 0; i < 9 - row * 2; i++, n++) {
      const x = w * (0.24 + (i + 0.5) * (0.52 / (9 - row * 2))) + cam * (0.6 + row * 0.4);
      const up = hash(n * 3) < standing;
      const pal = { h: ["#3a2a1a", "#d8b060", "#6a4a3a", "#2a1a14"][n % 4], s: "#e8c8a8", c: ["#3a3a5a", "#5a3a3a", "#3a5a4a", "#4a4a4a"][n % 4], d: "#2a2a30", b: "#1a1414" };
      sprite(k, x, y, up ? PERSON : SEATED, pal, sc);
    }
    k.R(w * 0.22 + cam * (0.6 + row * 0.4), y, w * 0.56, 3 * (row < 2 ? 1 : 2), "#5a3a24");
  }
  // the hymn board, near: its lines lit one per entry
  const BX = w * 0.7 + cam * 1.6;
  k.R(BX, h * 0.46, 30, 44, "#4a2e1a");
  k.R(BX + 2, h * 0.46 + 2, 26, 40, "#1a120c");
  for (let i = 0; i < 5; i++) {
    const on = k.passed > i || cl > 0.5;
    dots(k, BX + 4, h * 0.46 + 5 + i * 8, String((i * 137 + 23) % 500), 1, on ? "#f0e8d0" : "rgba(240,232,208,0.2)", null);
  }
  if (cl > 0.01) light(k, w * 0.5, 0, h * 1.2, [255, 250, 230], 0.3 * cl);
};
