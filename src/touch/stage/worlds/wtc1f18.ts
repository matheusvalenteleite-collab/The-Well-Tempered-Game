/** The world of wtc1f18. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { fillTex, light, lit, skyline, sway, texture, type World } from "../draw.ts";
import { hash, mix, rgba } from "../kit.ts";
import { CAT_SIT, SLEEPER, tiles } from "../sprites.ts";

// D659: The Sleepwalker. The roofs by night in three depths: the far city under the moon, the mid roofs with their
// chimneys and a few lit windows, the near ridge the walker follows; the moon's rim on the tiles. The walker in a
// nightgown, arms out, wandering on their own clock (D464). The drama: each entry a window lights in the roofs as the
// walker goes on; at the climax dawn on the roofs, the walker safe at the end, a cat beside them.
export const wtc1f18: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 35);
  const cl = k.climax;
  k.sky([16, 20, 44], [40, 40, 80], [80, 70, 120], [240, 170, 150]);
  k.stars(50 * (1 - cl), 0);
  if (cl > 0.01) k.vgrad(h * 0.3, h * 0.5, [[0, "rgba(255,180,160,0)"], [1, `rgba(255,180,160,${0.45 * cl})`]]);
  k.orb(0.8, 0.12, 0.2, 7, [240, 236, 210], 0.25 * (1 - cl), true);
  skyline(k, 0.58, 0.02, "rgba(30,30,56,1)", 0.4);
  k.g.save();
  k.g.translate(cam * 0.6, 0);
  k.along(42, 0.08, (x, i) => {
    const hh = 22 + hash(i) * 14;
    k.R(x, h * 0.8 - hh, 36, hh + 20, "#2a2a44");
    k.tri(x + 18, h * 0.8 - hh, 44, 14, "#1e1e34");
    fillTex(k, texture(k, "tiles", 24, tiles), x - 4, h * 0.8 - hh - 14, 44, 14);
    k.R(x - 4, h * 0.8 - hh, 44, 1, `rgba(200,210,255,${0.35 + 0.3 * cl})`);
    k.R(x + 26, h * 0.8 - hh - 20, 5, 12, "#24243c");
    const on = hash(i * 3) < Math.min(1, 0.15 + k.passed * 0.06);
    k.R(x + 8, h * 0.8 - hh + 8, 5, 6, on ? "#ffd890" : "#141428");
    if (on) light(k, x + 10, h * 0.8 - hh + 11, 8, [255, 200, 120], 0.3);
  });
  k.g.restore();
  // the near ridge
  const ry = h * 0.82;
  k.R(0, ry, w, h - ry, "#24203a");
  fillTex(k, texture(k, "tiles", 24, tiles), 0, ry, w, h - ry, cam * 1.2);
  k.R(0, ry - 2, w, 3, "#1a1828");
  k.R(0, ry - 2, w, 1, `rgba(220,220,255,${0.5 + 0.3 * cl})`);
  const sw = k.wander(40, 0.1);
  const x = cl > 0.5 ? w * 0.7 : sw.x;
  lit(k, x + cam * 1.2, ry - 2, SLEEPER, { s: "#e8c8b0", h: "#5a3a2a", k: "#201010", w: "#e8e4f0" }, 2, (cl > 0.5 ? 1 : sw.dir) < 0, rgba(mix([200, 210, 255], [255, 190, 160], cl), 0.9), 1);
  if (cl > 0.01) {
    lit(k, x + 18 + cam * 1.2, ry - 2, CAT_SIT, { k: `rgba(30,24,30,${cl})`, y: `rgba(240,220,90,${cl})` }, 2, true, `rgba(255,190,160,${0.8 * cl})`, -1);
    light(k, w * 0.2, h * 0.6, w * 0.5, [255, 190, 160], 0.2 * cl);
  }
};
