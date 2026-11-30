/** The world of wtc2f07. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, lit, stone, sway, texture, type World } from "../draw.ts";
import { wrap } from "../kit.ts";
import { ORGANIST, panels } from "../sprites.ts";

// D660 (design studio, the art upgrade, batch 3): The Organist. A cathedral organ in three depths: the dark vault and
// its rose of glass, the organ case with its gilt towers of pipes (each rank its own flat), the console near with the
// organist seen from behind, the music desk's candles. The drama: each entry another rank of pipes lights; in the
// strettos the organist's hands move to another manual; at the climax every pipe lit at once in a wave from the
// centre outward.
export const wtc2f07: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 37);
  const cl = k.climax;
  k.vgrad(0, h, [[0, "#0e0a14"], [1, "#1e1620"]]);
  fillTex(k, texture(k, "stone", 40, stone), 0, 0, w, h, cam * 0.3);
  light(k, w * 0.5, h * 0.06, 30, [200, 160, 255], 0.25);
  // the case and its ranks of pipes: 9 flats, lit one per entry from the centre
  const ranks = 9;
  const nLit = Math.min(ranks, k.passed);
  const order = [4, 3, 5, 2, 6, 1, 7, 0, 8];
  const wave = cl > 0.01 ? (k.still ? 1 : wrap(k.t * 0.4, 1)) : -1;
  k.R(w * 0.2 + cam * 0.6, h * 0.12, w * 0.6, h * 0.62, "#3a2414");
  fillTex(k, texture(k, "panels", 24, panels), w * 0.2 + cam * 0.6, h * 0.12, w * 0.6, h * 0.62, cam * 0.6);
  for (let r = 0; r < ranks; r++) {
    const on = order.indexOf(r) < nLit || cl > 0.5;
    const centre = Math.abs(r - 4);
    const x0 = w * (0.22 + r * 0.063) + cam * 0.6;
    const top = h * (0.14 + centre * 0.025);
    const glowA = on ? 0.18 + (wave >= 0 && Math.abs(wave * 5 - centre) < 0.8 ? 0.3 : 0) : 0;
    for (let p2 = 0; p2 < 5; p2++) {
      const px = x0 + p2 * 5;
      const ph = h * 0.5 - centre * 6 - Math.abs(p2 - 2) * 4;
      k.R(px, top + (h * 0.5 - ph), 4, ph, on ? "#a89060" : "#4a4438");
      k.R(px, top + (h * 0.5 - ph), 1, ph, on ? "rgba(255,240,200,0.55)" : "rgba(200,200,190,0.15)");
      k.R(px + 3, top + (h * 0.5 - ph), 1, ph, "rgba(0,0,0,0.3)");
      k.tri(px + 2, top + h * 0.5 + 6, 4, -5, on ? "#a89060" : "#4a4238");
    }
    if (glowA) light(k, x0 + 12, top + h * 0.25, 30, [255, 220, 150], glowA);
    k.R(x0 - 1, top - 3, 26, 3, "#c09040");
  }
  // the console, its candles, the organist from behind
  const CY = h * 0.86;
  k.R(w * 0.3 + cam * 1.2, CY - 14, w * 0.4, 14, "#2a180e");
  for (let m2 = 0; m2 < 3; m2++) k.R(w * 0.32 + cam * 1.2, CY - 12 + m2 * 4, w * 0.36, 2, m2 === 1 ? "#e8e0d0" : "#d8d0c0");
  for (const cx of [0.33, 0.67]) {
    const x = w * cx + cam * 1.2;
    k.R(x - 1, CY - 22, 3, 8, "rgba(230,220,200,0.9)");
    const fl = k.still ? 0 : Math.sin(k.sec * 8 + cx * 9) * 0.5;
    light(k, x, CY - 24, 14, [255, 190, 100], 0.4);
    k.R(x + fl, CY - 25, 2, 3, "#ffe08a");
  }
  const manual = k.stretto > 0.5 ? 1 : 0;
  const hand = k.still ? 0 : Math.sin(k.sec * 6) * 2;
  k.R(w * 0.44 + cam * 1.2 + hand, CY - 11 + manual * 4, 4, 2, "#f0c8a0");
  k.R(w * 0.54 + cam * 1.2 - hand, CY - 11 + manual * 4, 4, 2, "#f0c8a0");
  lit(k, w * 0.5 + cam * 1.2, h, ORGANIST, { h: "#4a3a3a", c: "#2a2030", b: "#140c10" }, 2, false, "rgba(255,210,150,0.7)", 0, -1);
  if (cl > 0.01) light(k, w * 0.5, h * 0.4, w * 0.4, [255, 220, 160], 0.25 * cl);
};
