/** The world of wtc1f20. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { light, sway, type World } from "../draw.ts";
import { mix, wrap } from "../kit.ts";

// D659: The Locomotive. A night line across hills toward dawn in three depths: the far hills under the stars (the
// dawn coming at the climax), the telegraph poles passing on the bar lines, the embankment near with its sleepers;
// the train in silhouette, its windows lit, its steam lit from the firebox. The drama: each entry another carriage
// is coupled, steam puffing; at the climax the train crests the hill at dawn, the long train against the sun.
export const wtc1f20: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 31);
  const cl = k.climax;
  k.sky([20, 16, 40], [80, 40, 60], [60, 40, 80], [255, 170, 110]);
  k.stars(50 * (1 - cl), 0);
  if (cl > 0.01) {
    light(k, w * 0.62, h * 0.62, w * 0.5, [255, 180, 110], 0.45 * cl);
    k.disc(w * 0.62, h * 0.6, 16 * cl, `rgba(255,220,160,${cl})`);
  }
  k.hills(0.66, 16, 0.03, 3, "rgba(40,24,40,1)");
  // the line: the train on the crest, carriages per entry
  const cars = Math.min(14, k.passed);
  const ty = h * 0.66 - 6 * cl + Math.sin(k.t * 0.3) * 1;
  const tx = w * 0.26 + (k.still ? 0 : wrap(k.t * 4, w * 0.12)) * (1 - cl) + cam * 0.5;
  const ink = "#120a10";
  for (let i = 0; i < cars; i++) {
    const born = i === 0 && k.since < 0.5 ? k.since * 2 : 1;
    const cx = tx + (cars - 1 - i) * 13;
    k.R(cx, ty - 9, 12 * born, 8, ink);
    k.R(cx, ty - 10, 12 * born, 1, `rgba(255,200,140,${0.3 + 0.5 * cl})`);
    for (let j = 0; j < 3; j++) k.R(cx + 2 + j * 3, ty - 7, 2, 2, "rgba(255,210,120,0.85)");
    k.disc(cx + 3, ty, 2, ink);
    k.disc(cx + 9, ty, 2, ink);
  }
  const lx = tx + cars * 13;
  k.R(lx, ty - 11, 20, 10, ink);
  k.R(lx + 14, ty - 16, 4, 6, ink);
  k.R(lx + 2, ty - 15, 7, 4, ink);
  k.R(lx, ty - 12, 20, 1, `rgba(255,200,140,${0.3 + 0.5 * cl})`);
  light(k, lx + 10, ty - 4, 8, [255, 140, 60], 0.5);
  k.disc(lx + 4, ty, 3, ink);
  k.disc(lx + 12, ty, 3, ink);
  for (let s2 = 0; s2 < 7; s2++) {
    const u = wrap(k.t * 0.5 + s2 / 7, 1);
    const puff = k.since < 0.3 && s2 === 0 ? 1.6 : 1;
    k.glow(lx + 16 - u * 60, ty - 18 - u * 22, (4 + u * 10) * puff, mix([255, 180, 120], [200, 200, 210], u), 0.35 * (1 - u));
  }
  // the poles on the bar lines, and the near embankment
  for (let b = Math.floor(k.bar) - 2; b < k.bar + 6; b++) {
    const x = k.xOf(k.barTick(b)) + cam * 1.4;
    if (x < -10 || x > w + 10) continue;
    k.R(x, h * 0.42, 2, h * 0.5, "#0e080c");
    k.R(x - 5, h * 0.44, 12, 2, "#0e080c");
  }
  k.line(0, h * 0.46, w, h * 0.47, "rgba(20,14,20,0.8)", 1);
  k.R(0, h * 0.9, w, h * 0.1, "#1a1018");
  for (let x = -wrap(k.bar * k.pxBar * 1.2, 10); x < w; x += 10) k.R(x + cam * 1.4, h * 0.92, 6, 2, "#2e2024");
};
