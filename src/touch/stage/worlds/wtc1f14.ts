/** The world of wtc1f14. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { PIERROT, PIERROT_REACH, velvet } from "../sprites.ts";
import { hash } from "../kit.ts";

// D659: Pierrot. A moonlit stage in three depths: the painted night backdrop with its moon, the stage's boards and
// the footlights' blue, the curtains near; Pierrot white, his ruff red, rim-lit by the moon. The drama: each entry
// Pierrot takes a step in his moonlit dance and a star lights; at the climax the moon full and huge, Pierrot
// reaching for it, the stage filled with stars.
export const wtc1f14: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 33);
  const cl = k.climax;
  k.vgrad(0, h * 0.8, [[0, "#14143a"], [1, "#2a2a5a"]]);
  fillTex(k, texture(k, "velvet", 24, velvet), 0, 0, w, h * 0.8, cam * 0.3);
  const ns = Math.min(24, k.passed) + Math.round(30 * cl);
  for (let i = 0; i < ns; i++) {
    const x = w * (0.2 + 0.6 * hash(i * 5)) + cam * 0.3;
    const y = h * (0.06 + 0.4 * hash(i * 5 + 1));
    const tw = k.still ? 1 : 0.7 + 0.3 * Math.sin(k.sec * 0.9 + i);
    light(k, x, y, 4, [255, 250, 220], 0.5 * tw);
    k.R(x, y, 1, 1, "#fffbe8");
  }
  const mr = 14 + 30 * cl;
  const mx = w * 0.62 + cam * 0.3;
  const my = h * 0.3;
  light(k, mx, my, mr * 3, [235, 230, 210], 0.25 + 0.2 * cl);
  k.disc(mx, my, mr, "#f0ecd8");
  k.disc(mx - mr * 0.3, my - mr * 0.2, mr * 0.2, "rgba(200,195,170,0.6)");
  k.disc(mx + mr * 0.25, my + mr * 0.3, mr * 0.14, "rgba(200,195,170,0.6)");
  if (cl < 0.5) k.disc(mx + mr * 0.45, my - mr * 0.2, mr * 0.9, "#1c1c46");
  // the boards and the footlights' blue
  k.vgrad(h * 0.8, h * 0.2, [[0, "#3a3050"], [1, "#1a1428"]]);
  for (let i = -8; i <= 8; i++) k.line(w * 0.5 + i * 18 + cam * 0.5, h * 0.8, w * 0.5 + i * 40 + cam * 1.2, h, "rgba(0,0,0,0.25)", 1);
  for (let x = w * 0.1; x < w * 0.95; x += 20) light(k, x + cam * 1.4, h * 0.98, 14, [140, 160, 255], 0.3);
  // Pierrot: one step of his dance per entry; reaching for the moon at the climax
  const step = k.passed % 6;
  const px = w * (0.32 + step * 0.04) + cam * 0.8 + (k.still ? 0 : Math.sin(k.sec * 0.8) * 3);
  const lean = k.still ? 0 : Math.sin(k.sec * 1.6) * 1;
  lit(k, px, h * 0.86 - Math.abs(lean), cl > 0.5 ? PIERROT_REACH : PIERROT, { k: "#101018", w: "#f4f2f0", r: "#d03040", s: "#f4f2f0" }, 2, false, "rgba(200,210,255,0.9)", 1);
  k.g.fillStyle = "rgba(0,0,0,0.3)";
  k.g.beginPath();
  k.g.ellipse(px, h * 0.87, 10, 2, 0, 0, Math.PI * 2);
  k.g.fill();
  // the curtains, near
  for (const sd of [-1, 1]) {
    const cx = sd < 0 ? cam * 1.2 : w * 0.84 + cam * 1.2;
    k.vgrad(0, h, [[0, "#3a1a4a"], [1, "#1a0a24"]], cx, w * 0.16);
    fillTex(k, texture(k, "velvet", 24, velvet), cx, 0, w * 0.16, h, cam * 1.2);
  }
};
