/** The world of wtc2f19. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { clouds, fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { hash, mix, rgba } from "../kit.ts";
import { grass, PILGRIM, PILGRIM_B } from "../sprites.ts";

// D661: The Wanderer. A walk over the hills toward evening: the far ranges and the sky, the hills in many layers
// (more of them as the view opens), the near crest with its grass; the wanderer with hat and staff on his own clock
// (D464). The drama: each entry the wanderer reaches a new crest and the view opens wider (another range on the
// horizon); at the climax the last hill and a valley at sunset spread out below, a river and a village's lights.
export const wtc2f19: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 37);
  const cl = k.climax;
  k.sky([90, 130, 180], [230, 210, 170], [70, 60, 110], [250, 160, 100]);
  const sunY = h * (0.2 + 0.32 * k.p);
  light(k, w * 0.66, sunY, 70, [255, 220, 160], 0.35);
  k.disc(w * 0.66, sunY, 8, "#fff0c8");
  clouds(k, 4, 0.4, 0.06);
  // the ranges: one more on the horizon per entry
  const ranges = Math.min(7, 2 + k.passed);
  for (let r = ranges - 1; r >= 0; r--) {
    const t = r / 7;
    const base = 0.5 + 0.06 * (6 - r) - 0.08 * cl;
    k.g.save();
    k.g.translate(cam * (0.2 + 0.2 * (6 - r) / 6), 0);
    k.hills(base, 8 + r * 2, 0.01 + 0.01 * (6 - r), r + 1, rgba(mix([60, 80, 70], [170, 170, 200], t)));
    k.g.restore();
  }
  // the valley at the climax: a river, a village's lights
  if (cl > 0.01) {
    k.g.strokeStyle = `rgba(255,220,170,${0.7 * cl})`;
    k.g.lineWidth = 2;
    k.g.beginPath();
    k.g.moveTo(w * 0.3, h * 0.75);
    k.g.bezierCurveTo(w * 0.45, h * 0.62, w * 0.55, h * 0.72, w * 0.72, h * 0.6);
    k.g.stroke();
    for (let i = 0; i < 12; i++) light(k, w * (0.48 + 0.12 * hash(i)), h * (0.64 + 0.06 * hash(i + 3)), 4, [255, 210, 130], 0.6 * cl);
  }
  // the near crest
  k.g.fillStyle = "#3a4a2a";
  k.g.beginPath();
  k.g.moveTo(0, h);
  k.g.lineTo(0, h * 0.86);
  k.g.quadraticCurveTo(w * 0.5 + cam * 1.4, h * 0.78, w, h * 0.88);
  k.g.lineTo(w, h);
  k.g.fill();
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.8, w, h * 0.2, cam * 1.4);
  const wd = k.wander(50, 0.2, 0.26, 0.74);
  const wy = h * 0.82 + Math.abs(wd.x - w * 0.5) / w * 8;
  const walk = !k.still && wd.step === 1;
  lit(k, wd.x, wy, walk ? PILGRIM_B : PILGRIM, { h: "#3a2a1a", s: "#e0b890", c: "#4a5a6a", d: "#2a3440", b: "#1a1210" }, 2, wd.dir < 0, "rgba(255,210,150,0.9)", 1);
  k.line(wd.x + 10 * wd.dir, wy, wd.x + 12 * wd.dir, wy - 34, "#5a4028", 2);
  for (let i = 0; i < 30; i++) {
    const x = (i / 30) * w + cam * 2;
    k.line(x, h, x + (k.still ? 0 : Math.sin(k.sec + i) * 2), h - 6 - hash(i) * 6, "#2a3a1e", 1);
  }
};
