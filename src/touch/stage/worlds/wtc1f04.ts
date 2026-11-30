/** The world of wtc1f04. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { clouds, DUSK_L, DUSK_T, fillTex, light, lit, NIGHT, sway, texture, type World } from "../draw.ts";
import { grass, KNEELER } from "../sprites.ts";
import { hash, rgba } from "../kit.ts";

// D658: The Cross. A hill under a darkening sky in three depths (far ridges, the hill, the near grass swaying), the
// cross of rough wood rim-lit by the candles at its foot, clouds passing the moon, a mourner kneeling. The drama (D654):
// each of the five entries lights a candle and the night thickens; in the strettos their light reaches higher up the
// hill; at the climax dawn breaks behind the cross and the five flames stand in a line in the first light.
export const wtc1f04: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 35);
  const cl = k.climax;
  k.sky(DUSK_T, DUSK_L, NIGHT, [40, 24, 50]);
  k.stars(60 * (1 - cl), 0.4);
  k.orb(0.28, 0.2, 0.14, 5, [235, 230, 210], 0.2 * (1 - cl), true);
  clouds(k, 4, 0.25, 0.06);
  const cx = w * 0.55 + cam * 0.6;
  const base = h * 0.7;
  if (cl > 0.01) {
    k.vgrad(h * 0.3, h * 0.45, [[0, "rgba(255,190,130,0)"], [1, `rgba(255,190,130,${0.55 * cl})`]]);
    light(k, cx, base - 6, w * 0.45, [255, 200, 140], 0.4 * cl);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i * Math.PI) / 8;
      k.line(cx, base - 4, cx + Math.cos(a) * w * 0.5, base - 4 + Math.sin(a) * h * 0.6, `rgba(255,220,170,${0.12 * cl})`, 3);
    }
  }
  k.g.save();
  k.g.translate(cam * 0.3, 0);
  k.hills(0.66, 10, 0.01, 3, "rgba(34,24,40,1)");
  k.g.restore();
  // the hill
  k.g.fillStyle = "#1c1420";
  k.g.beginPath();
  k.g.moveTo(-10, h);
  k.g.quadraticCurveTo(cx - w * 0.2, base - 4, cx, base - 2);
  k.g.quadraticCurveTo(cx + w * 0.25, base, w + 10, h * 0.9);
  k.g.lineTo(w + 10, h);
  k.g.fill();
  fillTex(k, texture(k, "grass", 32, grass), 0, base, w, h - base, cam * 0.6);
  // the candles' light, higher in the strettos
  const lit5 = Math.min(5, k.passed);
  if (lit5) light(k, cx, base, 26 + 10 * lit5 + 40 * k.stretto, [255, 180, 100], 0.12 + 0.06 * lit5);
  // the cross: rough wood, rim-lit from below
  const rim = `rgba(255,190,120,${0.15 + 0.1 * lit5 + 0.4 * cl})`;
  k.R(cx - 4, base - 72, 8, 72, rim);
  k.R(cx - 22, base - 56, 44, 8, rim);
  k.R(cx - 3, base - 71, 6, 71, "#2a1c16");
  k.R(cx - 21, base - 55, 42, 6, "#2a1c16");
  for (let y = base - 70; y < base; y += 5) k.R(cx - 2 + (y % 3), y, 1, 3, "rgba(0,0,0,0.35)");
  for (let i = 0; i < 5; i++) {
    const x = cx - 16 + i * 8;
    k.R(x - 1, base - 5, 3, 6, "rgba(230,220,200,0.9)");
    if (k.passed > i || cl > 0.5) {
      const fl = k.still ? 0 : Math.sin(k.sec * 8 + i) * 0.5;
      light(k, x, base - 8, 10, [255, 190, 100], 0.4);
      k.R(x + fl, base - 9, 2, 3, "rgba(255,226,140,0.95)");
    }
  }
  // a mourner kneeling, rim-lit by the candles
  lit(k, cx - 34, base + 2, KNEELER, { h: "#2a2232", d: "#18121e", f: "#06040a" }, 2, false, rgba([255, 190, 120], 0.25 + 0.1 * lit5), 1);
  // the near grass, swaying
  for (let i = 0; i < 60; i++) {
    const x = (i / 60) * w + cam * 1.6;
    const hh = 5 + hash(i) * 8;
    k.line(x, h, x + (k.still ? 0 : Math.sin(k.sec * 0.9 + i * 0.4) * 2), h - hh, "rgba(14,10,16,1)", 1);
  }
};
