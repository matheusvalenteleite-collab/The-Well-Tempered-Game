/** The world of wtc1f10. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, lit, sway, texture, type World } from "../draw.ts";
import { grass, HORSE_A, HORSE_B } from "../sprites.ts";
import { wrap } from "../kit.ts";

// D658: The Two Horsemen. A plain under a rising sun: the far mountains, the plain's grass passing at the gallop's
// pace, the dust; the riders as sprites, horse and cloak, galloping in two frames. The drama (D654): each entry a
// rider appears on the plain, the two first racing side by side, dust rising; at the climax they gallop toward the
// viewer, the dust lit gold by the high sun.
export const wtc1f10: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 25);
  const near = k.climax;
  k.sky([60, 70, 110], [230, 150, 100], [120, 150, 190], [240, 210, 170]);
  k.orb(0.5, 0.75, 0.15 - 0.05 * near, 4 + 3 * near, [255, 230, 170], 0.3 + 0.3 * near);
  k.hills(0.62, 14, 0.02, 4, "rgba(110,100,120,1)");
  k.hills(0.7, 8, 0.08, 6, "rgba(90,80,70,1)");
  k.R(0, h * 0.72, w, h * 0.28, "#9a8050");
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.72, w, h * 0.28, k.bar * k.pxBar * 0.9);
  k.along(24, 1, (x) => k.R(x, h * 0.92, 2, 6, "rgba(70,50,36,0.8)"));
  const n = Math.min(6, Math.max(2, k.passed));
  for (let i = n - 1; i >= 0; i--) {
    const sc = (i < 2 ? 2 : 1) + (i < 2 ? Math.round(near * 2) : 0);
    const born = i === k.passed - 1 ? Math.min(1, k.since * 2) : 1;
    const x = w * (0.36 + (i % 3) * 0.14 + (i < 2 ? 0 : 0.04)) + (k.still ? 0 : Math.sin(k.sec * 2 + i) * 4) + cam * (i < 2 ? 1 : 0.5);
    const y = h * (0.84 + 0.08 * near * (i < 2 ? 1 : 0) - (i >= 2 ? 0.07 : 0)) - (i === 1 ? 6 : 0);
    for (let d = 0; d < 5; d++) {
      const u = wrap(k.t * 1.2 + d / 5 + i * 0.3, 1);
      k.glow(x - 8 * sc - u * 26, y - 2 - u * 8, 3 + u * 8, near > 0.3 ? [255, 210, 130] : [210, 180, 130], (0.35 + 0.2 * near) * (1 - u) * born);
    }
    const gal = !k.still && Math.floor(k.sec * 6 + i) % 2 === 0;
    const pal = { r: ["#2a1a2a", "#5a1a1a", "#1a2a3a", "#2a2a1a", "#3a1a2a", "#1a1a1a"][i], h: ["#3a2418", "#6a4428", "#1e1410", "#8a6a48", "#4a3020", "#2a1c14"][i], t: "#1a100c" };
    if (born > 0.05) lit(k, x, y, gal ? HORSE_A : HORSE_B, pal, sc, false, `rgba(255,220,160,${0.7 * born})`, 0, -1);
  }
};
