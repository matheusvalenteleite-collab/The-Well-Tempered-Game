/** The world of wtc1f08. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { cypress, fillTex, light, lit, NIGHT, stone, sway, texture, type World } from "../draw.ts";
import { grass, PILGRIM, PILGRIM_B } from "../sprites.ts";
import { hash, mix, rgba, wrap } from "../kit.ts";

// D658: The Pilgrim. A road through afternoon into night: the sky turning, the sun setting and the stars coming, far
// mountains, mid hills with their cypresses passing, the road with its waymarks, fireflies at dusk. The pilgrim is a
// sprite with hat, cloak and staff, walking. The drama (D654): each entry a waymark lights on the road; at the climax
// the shrine's door opens at the road's end and light pours out down the road.
export const wtc1f08: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 37);
  const cl = k.climax;
  k.sky([90, 120, 170], [230, 170, 110], NIGHT, [40, 30, 60]);
  k.stars(70, 0.45);
  k.orb(0.74, 0.3, 0.9, 5, [255, 200, 130], 0.3 * (1 - k.p));
  k.hills(0.56, 18, 0.02, 2, "rgba(70,60,90,1)");
  k.hills(0.66, 12, 0.06, 5, "rgba(46,38,56,1)");
  k.along(54, 0.25, (x, i) => {
    cypress(k, x + 1, h * 0.8, 22 + (i % 3) * 7, `rgba(255,190,130,${0.3 * (1 - k.p)})`);
    cypress(k, x, h * 0.8, 22 + (i % 3) * 7, "rgba(20,22,26,1)");
  });
  k.R(0, h * 0.8, w, h * 0.2, "#4a3a30");
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.8, w, h * 0.2, k.bar * k.pxBar * 0.5);
  k.R(0, h * 0.84, w, h * 0.06, "rgba(200,170,130,0.25)");
  if (cl > 0.01) k.vgrad(h * 0.78, h * 0.22, [[0, `rgba(255,210,130,${0.45 * cl})`], [1, "rgba(255,210,130,0)"]]);
  k.atEntries((x, i, begun) => {
    k.R(x - 2, h * 0.86 - 10, 5, 10, "#8a8078");
    k.R(x - 2, h * 0.86 - 10, 1, 10, "rgba(255,230,180,0.4)");
    if (begun) {
      light(k, x, h * 0.86 - 8, 12, [255, 210, 130], 0.4);
      k.R(x - 1, h * 0.86 - 8, 3, 2, "#ffe6a0");
    }
  });
  if (k.p > 0.4 && !k.still) for (let i = 0; i < 10; i++) {
    const fx = wrap(hash(i) * w + Math.sin(k.sec * 0.3 + i) * 20, w);
    const fy = h * (0.6 + 0.2 * hash(i + 4)) + Math.sin(k.sec * 0.7 + i * 2) * 6;
    const on = 0.5 + 0.5 * Math.sin(k.sec * 1.2 + i * 3);
    light(k, fx, fy, 4, [200, 255, 140], 0.4 * on * Math.min(1, (k.p - 0.4) * 4));
  }
  const sx = Math.min(k.end, w * 0.74);
  if (k.end < w + 30 || cl > 0.01) {
    k.R(sx - 10, h * 0.86 - 22, 20, 22, "#4a3e44");
    k.tri(sx, h * 0.86 - 22, 26, 12, "#3a3036");
    fillTex(k, texture(k, "stone", 40, stone), sx - 10, h * 0.86 - 22, 20, 22);
    const open = 0.3 + 0.7 * cl;
    k.R(sx - 3, h * 0.86 - 14, 6, 14, "#1a1014");
    k.R(sx - 3, h * 0.86 - 14, 6 * open, 14, "#ffd88a");
    light(k, sx, h * 0.86 - 8, 26 + 80 * cl, [255, 200, 110], 0.4 + 0.3 * cl);
    if (cl > 0.01) {
      k.g.fillStyle = `rgba(255,220,150,${0.18 * cl})`;
      k.g.beginPath();
      k.g.moveTo(sx - 3, h * 0.86);
      k.g.lineTo(sx + 3, h * 0.86);
      k.g.lineTo(sx - w * 0.2, h);
      k.g.lineTo(sx - w * 0.5, h);
      k.g.fill();
    }
  }
  const px = w * (0.36 + 0.06 * Math.sin(k.t * 0.15)) + cam * 0.8;
  const walk = !k.still && Math.floor(k.sec * (2 + k.busy)) % 2 === 1;
  lit(k, px, h * 0.87, walk ? PILGRIM_B : PILGRIM, { h: "#3a2a1a", s: "#e0b890", c: "#5a4a3a", d: "#3a2e24", b: "#1a1210" }, 2, false, rgba(mix([255, 190, 120], [150, 160, 220], k.p), 0.85), 1);
  k.line(px + 10, h * 0.87, px + 12, h * 0.87 - 34, "#5a4028", 2);
};
