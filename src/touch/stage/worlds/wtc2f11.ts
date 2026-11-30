/** The world of wtc2f11. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { clouds, fillTex, light, sprite, sway, texture, type World } from "../draw.ts";
import { hash } from "../kit.ts";
import { BFLY_A, BFLY_B, grass } from "../sprites.ts";

// D660: The Butterfly. A bright meadow in three depths: the sky and its sun, the far hills and hedges, the flowering
// grass near, swaying; the butterflies as sprites flapping in their own colours. The drama: each entry another
// butterfly rises from the meadow, the cloud of wings growing; at the climax hundreds in a swirl across the sun.
export const wtc2f11: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 27);
  const cl = k.climax;
  k.sky([110, 170, 230], [220, 235, 240], [130, 180, 230], [240, 230, 200]);
  const sx = w * 0.62, sy = h * 0.2;
  light(k, sx, sy, 70, [255, 250, 210], 0.35 + 0.2 * cl);
  k.disc(sx, sy, 9, "#fffbe0");
  clouds(k, 4, 0.5, 0.1);
  k.hills(0.62, 10, 0.02, 3, "rgba(120,170,120,1)");
  k.g.save();
  k.g.translate(cam * 0.6, 0);
  for (let i = 0; i < 10; i++) k.disc(w * (0.04 + i * 0.11), h * 0.66, 12 + hash(i) * 8, "#4a8a4a");
  k.g.restore();
  k.R(0, h * 0.7, w, h * 0.3, "#5aa04a");
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.7, w, h * 0.3, cam);
  for (let i = 0; i < 60; i++) {
    const x = w * hash(i * 7) + cam * 1.2;
    const y = h * (0.74 + 0.26 * hash(i * 3));
    const sw2 = k.still ? 0 : Math.sin(k.sec * 1.3 + i) * 0.8;
    k.R(x + sw2, y - 4, 1, 4, "#3a7a2a");
    k.R(x - 1 + sw2, y - 6, 3, 2, ["#f05a8a", "#f0d040", "#ffffff", "#a070f0", "#f08a30"][i % 5]);
  }
  // the butterflies: one more per entry; hundreds swirling across the sun at the climax
  const nb = Math.min(24, k.passed * 2) + Math.round(80 * cl);
  const cols = ["#f08a30", "#f0d040", "#60b0f0", "#f05a8a", "#ffffff", "#a070f0"];
  for (let i = 0; i < nb; i++) {
    const born = i >= nb - 2 && cl < 0.1 ? Math.min(1, k.since * 1.5) : 1;
    let x: number, y: number;
    if (cl > 0.3 && i >= Math.min(24, k.passed * 2)) {
      const a = k.t * 0.5 + i * 0.37;
      const r = 20 + (i % 9) * 8;
      x = sx + Math.cos(a) * r * 1.6;
      y = sy + Math.sin(a) * r * 0.7;
    } else {
      x = w * (0.26 + 0.48 * hash(i * 5)) + Math.sin(k.t * 0.7 + i) * 18 + cam * 0.8;
      y = h * (0.72 - 0.5 * born * (0.4 + 0.6 * hash(i * 9))) + Math.sin(k.t * 1.3 + i * 2) * 6;
    }
    const flap = !k.still && Math.floor(k.sec * 7 + i) % 2 === 0;
    sprite(k, x, y, flap ? BFLY_A : BFLY_B, { w: cols[i % 6], b: "#2a1a10" }, i % 3 === 0 ? 2 : 1);
  }
};
