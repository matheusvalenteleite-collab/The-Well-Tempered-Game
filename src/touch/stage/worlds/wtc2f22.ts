/** The world of wtc2f22. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { fillTex, light, stone, sway, texture, type World } from "../draw.ts";
import { mix, rgba, wrap } from "../kit.ts";

// D661: The Colossus. A harbour under a giant statue in three depths: the sky and the far headlands, the statue on
// its mole, stone-textured and rim-lit, the beacon in its raised hand; the harbour water near with the ships. The
// drama: each entry a ship enters the harbour and the beacon brightens (D474's acts: afternoon, dusk, the beacon lit);
// at the climax the low sun behind the statue, every ship's sail lit gold.
export const wtc2f22: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 35);
  const cl = k.climax;
  k.sky([90, 120, 160], [220, 200, 170], [50, 60, 100], [230, 150, 110], 0.7);
  const dusk = k.act(2) + k.act(3) * (1 - cl);
  if (k.act(1) > 0.01) k.vgrad(0, h * 0.7, [[0, `rgba(200,140,80,${0.3 * k.act(1)})`], [1, `rgba(255,190,120,${0.45 * k.act(1)})`]]);
  if (dusk > 0.01) k.vgrad(0, h * 0.7, [[0, `rgba(30,20,60,${0.75 * dusk})`], [1, `rgba(150,70,90,${0.6 * dusk})`]]);
  const sx = w * 0.56 + cam * 0.5;
  if (cl > 0.01) {
    light(k, sx, h * 0.5, w * 0.5, [255, 190, 110], 0.45 * cl);
    k.disc(sx + 4, h * 0.56, 18 * cl, `rgba(255,220,150,${cl})`);
  }
  k.hills(0.68, 8, 0.01, 2, "rgba(70,70,90,1)");
  // the statue: legs, robe, head, raised arm, beacon; stone texture, rim light
  const st = "#5a5660";
  const rim = cl > 0.01 ? `rgba(255,200,130,${0.4 + 0.5 * cl})` : "rgba(255,230,190,0.35)";
  const body: [number, number, number, number][] = [[-12, 0.5, 9, 0.22], [3, 0.5, 9, 0.22], [-14, 0.26, 28, 0.25], [-6, 0.17, 12, 0.09], [10, 0.02, 5, 0.26], [-20, 0.3, 6, 0.14]];
  for (const [dx, y0, ww, hh] of body) {
    k.R(sx + dx - 1, h * y0, ww + 1, h * hh, rim);
    k.R(sx + dx, h * y0, ww, h * hh, st);
  }
  fillTex(k, texture(k, "stone", 40, stone), sx - 20, h * 0.02, 40, h * 0.7);
  const fire = Math.max(k.act(2), k.act(3), 0.2) * (0.6 + 0.4 * Math.min(1, k.passed / Math.max(1, k.ents.length)));
  light(k, sx + 12, h * 0.02, 24, [255, 170, 80], 0.6 * fire);
  k.R(sx + 10, h * 0.0, 6, 5, `rgba(255,210,120,${Math.min(1, fire + 0.2)})`);
  k.R(sx - 24, h * 0.72 - 6, 48, 6, "#3a3640");
  // the water and the ships, one per entry
  k.vgrad(h * 0.7, h * 0.3, [[0, "rgba(60,90,120,1)"], [1, "rgba(30,50,70,1)"]]);
  if (cl > 0.01) k.vgrad(h * 0.7, h * 0.3, [[0, `rgba(255,190,110,${0.35 * cl})`], [1, "rgba(255,190,110,0)"]]);
  for (let y = h * 0.74; y < h; y += 6) k.R(wrap(y * 17 + k.t * 5, w), y, 12, 1, "rgba(200,220,240,0.18)");
  const n = Math.min(9, k.passed);
  for (let i = 0; i < n; i++) {
    const born = i === n - 1 ? Math.min(1, k.since * 1.5) : 1;
    const tx = w * (0.24 + 0.06 * i + (i % 2) * 0.03);
    const x = -30 + (tx + 30) * born + cam * (1 + (i % 2) * 0.4) + (k.still ? 0 : Math.sin(k.sec * 0.6 + i) * 2);
    const y = h * (0.8 + (i % 3) * 0.06) + (k.still ? 0 : Math.sin(k.sec * 1.1 + i) * 1);
    const sail = cl > 0.01 ? rgba(mix([230, 222, 205], [255, 200, 110], cl)) : "#e6dccc";
    k.R(x, y, 16, 3, "#3a2618");
    k.R(x + 2, y - 1, 12, 1, "#5a3a24");
    k.R(x + 7, y - 14, 1, 14, "#3a2618");
    k.tri(x + 8, y - 2, 12, 11, sail);
    k.R(x + 2, y + 4, 14, 1, "rgba(0,0,0,0.25)");
  }
};
