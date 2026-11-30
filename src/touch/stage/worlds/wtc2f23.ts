/** The world of wtc2f23. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { grass, KNEELER } from "../sprites.ts";
import { hash, mix, rgba } from "../kit.ts";

// D661: The Elegy. A churchyard at dusk in three depths: the far church and the hills, the willow over the grave, its
// strands swaying, the grave near with the mourner kneeling, fireflies. The drama: each entry a flower is laid at the
// grave and the willow stirs; at the climax the moon rises over the grave, the flowers silver, the willow still.
export const wtc2f23: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 41);
  const cl = k.climax;
  k.sky([60, 60, 100], [160, 120, 130], [20, 22, 50], [60, 50, 80]);
  k.stars(40, 0.4);
  const my = h * (0.6 - 0.45 * cl);
  if (cl > 0.01) {
    light(k, w * 0.36, my, 60, [220, 225, 240], 0.35 * cl);
    k.disc(w * 0.36, my, 9, `rgba(240,240,225,${cl})`);
  }
  k.hills(0.66, 10, 0.01, 3, "rgba(40,40,60,1)");
  k.g.save();
  k.g.translate(cam * 0.4, 0);
  k.R(w * 0.16, h * 0.46, 22, h * 0.2, "#2a2a3a");
  k.tri(w * 0.16 + 11, h * 0.46, 26, 12, "#2a2a3a");
  k.R(w * 0.16 + 8, h * 0.3, 6, h * 0.16, "#2a2a3a");
  k.tri(w * 0.16 + 11, h * 0.3, 8, 10, "#2a2a3a");
  k.g.restore();
  k.R(0, h * 0.8, w, h * 0.2, "#2a3424");
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.8, w, h * 0.2, cam);
  // the willow: strands swaying, still at the climax; stirring at each entry
  const TX = w * 0.6 + cam * 0.8;
  k.R(TX - 4, h * 0.34, 8, h * 0.48, "#2a2018");
  k.disc(TX, h * 0.3, 26, "#2a3a26");
  const stir = (k.since < 1 ? 1 - k.since : 0) * 3;
  const swing = (k.still ? 0 : 1) * (1 - cl);
  for (let i = 0; i < 28; i++) {
    const x0 = TX + (i - 14) * 3;
    const len = h * (0.2 + 0.18 * hash(i));
    const dx = swing * (Math.sin(k.sec * 0.6 + i * 0.3) * 3 + Math.sin(k.sec * 3 + i) * stir);
    k.line(x0, h * 0.28, x0 + dx, h * 0.28 + len, i % 3 ? "#3a5a34" : "#4a6a3c", 1);
  }
  // the grave, the flowers laid one per entry, the mourner
  const GX = w * 0.46 + cam * 1.2;
  k.R(GX - 8, h * 0.82 - 22, 16, 22, "#6a6870");
  k.disc(GX, h * 0.82 - 22, 8, "#6a6870");
  k.R(GX - 8, h * 0.82 - 24, 1, 22, "rgba(255,255,255,0.15)");
  k.R(GX - 12, h * 0.82, 24, 3, "#3a3020");
  const nf = Math.min(12, k.passed);
  for (let i = 0; i < nf; i++) {
    const c = cl > 0.3 ? rgba(mix([220, 80, 100], [220, 225, 240], cl)) : ["#d04060", "#f0f0f0", "#e0c040"][i % 3];
    const fx = GX - 10 + (i % 6) * 4, fy = h * 0.82 - (i >= 6 ? 3 : 0);
    k.R(fx, fy - 2, 1, 3, "#3a5a2a");
    k.R(fx - 1, fy - 4, 3, 2, c);
  }
  lit(k, GX - 26, h * 0.86, KNEELER, { h: "#2a2232", d: "#18121e", f: "#06040a" }, 2, false, rgba(cl > 0.01 ? [220, 225, 240] : [255, 190, 150], 0.4), 1);
  if (!k.still) for (let i = 0; i < 8; i++) {
    const fx = w * (0.3 + 0.5 * hash(i)) + Math.sin(k.sec * 0.4 + i) * 16;
    const fy = h * (0.6 + 0.2 * hash(i + 2)) + Math.sin(k.sec * 0.7 + i * 2) * 6;
    light(k, fx, fy, 4, [210, 255, 150], 0.3 * (0.5 + 0.5 * Math.sin(k.sec * 1.1 + i * 2)));
  }
};
