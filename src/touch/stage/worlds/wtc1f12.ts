/** The world of wtc1f12. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, lit, stone, sway, texture, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { KNEELER, MOURNER } from "../sprites.ts";

// D656 (design studio, the art upgrade): The Requiem. A Gothic nave in one-point perspective: the apse with its
// lancets and the rose window far, five bays of columns and pointed arches receding, the tiled floor, the clerestory's
// stained glass throwing moonlight down in shafts where the dust drifts; the bier under its pall. The drama (D654):
// each entry lights a candle on the stands along the aisle (near to far), and the mourners arrive, hooded, by twos;
// at the climax the rose window at dawn floods the nave and every flame leans toward the light.
export const wtc1f12: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 31);
  const vx = w * 0.5 + cam * 0.2;
  const vy = h * 0.4;
  const X = w * 0.44;
  const P = (x: number, y: number, z: number) => [vx + x / z, vy + y / z] as const;
  const floorY = h * 1.04 - vy;
  const roofY = -h * 0.55 - vy;
  const moon = Math.min(1, 0.35 + k.act(1) + 0.4 * k.act(2));
  const rose = Math.max(k.act(3), k.climax);
  // the walls and vault: stone, darker high up
  k.vgrad(0, h, [[0, "#121020"], [0.5, "#24202c"], [1, "#2c2428"]]);
  fillTex(k, texture(k, "stone", 40, stone), 0, 0, w, h, cam * 0.4);
  // the apse (z = 5): the lancets in moonlight, the rose window above, the altar
  const az = 5;
  const [ax0, ay1] = P(-X, floorY, az);
  const [ax1] = P(X, floorY, az);
  const [, ay0] = P(0, roofY, az);
  k.R(ax0, ay0, ax1 - ax0, ay1 - ay0, "rgba(16,14,22,1)");
  for (let i = 0; i < 3; i++) {
    const lx = ax0 + (ax1 - ax0) * (0.25 + i * 0.25) - 3;
    k.R(lx, ay0 + (ay1 - ay0) * 0.35, 6, (ay1 - ay0) * 0.45, `rgba(${70 + 120 * rose},${90 + 90 * rose},${170 - 40 * rose},${0.35 + 0.4 * moon})`);
    k.R(lx + 2, ay0 + (ay1 - ay0) * 0.35, 1, (ay1 - ay0) * 0.45, "rgba(10,8,14,0.8)");
  }
  const rx = vx;
  const ry = ay0 + (ay1 - ay0) * 0.18;
  k.disc(rx, ry, 11, "rgba(10,8,14,1)");
  const rc = ["rgba(200,60,80,", "rgba(60,90,200,", "rgba(230,180,60,", "rgba(80,160,110,"];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + (k.still ? 0 : k.sec * 0.01);
    k.disc(rx + Math.cos(a) * 6.5, ry + Math.sin(a) * 6.5, 2.4, rc[i % 4] + (0.25 + 0.7 * rose) + ")");
  }
  k.disc(rx, ry, 3, `rgba(255,230,170,${0.3 + 0.7 * rose})`);
  k.R(vx - 10, ay1 - 8, 20, 8, "rgba(40,30,30,1)");
  k.R(vx - 10, ay1 - 9, 20, 1, "rgba(200,160,90,0.7)");
  // the floor: tiles in perspective, a checker of two stones
  for (let j = -6; j < 6; j++) for (let zi = 0; zi < 7; zi++) {
    const z0 = 1 + zi * 0.6;
    const z1 = z0 + 0.6;
    const [x00, y0] = P((j * X) / 6, floorY, z0);
    const [x01] = P(((j + 1) * X) / 6, floorY, z0);
    const [x10, y1] = P((j * X) / 6, floorY, z1);
    const [x11] = P(((j + 1) * X) / 6, floorY, z1);
    k.g.fillStyle = (j + zi) % 2 ? "rgba(70,58,58,1)" : "rgba(36,30,34,1)";
    k.g.beginPath();
    k.g.moveTo(x00, y0);
    k.g.lineTo(x01, y0);
    k.g.lineTo(x11, y1);
    k.g.lineTo(x10, y1);
    k.g.fill();
  }
  // the clerestory's glass and its shafts of moonlight, the dust drifting in them
  for (let i = 0; i < 4; i++) {
    const z = 1.4 + i * 0.9;
    for (const sd of [-1, 1]) {
      const [wx, wy] = P(sd * X, roofY * 0.55, z);
      const ww = 12 / z;
      const wh = 56 / z;
      k.R(wx - ww / 2, wy, ww, wh, `rgba(${sd < 0 ? 70 : 190},${sd < 0 ? 110 : 50},${sd < 0 ? 230 : 110},${0.4 + 0.5 * moon})`);
      if (sd < 0 && moon > 0.05) {
        const [fx0, fy0] = P(-X * 0.1, floorY, z + 0.4);
        k.g.fillStyle = `rgba(150,170,230,${0.05 * moon})`;
        k.g.beginPath();
        k.g.moveTo(wx, wy);
        k.g.lineTo(wx + ww, wy);
        k.g.lineTo(fx0 + 10 / z, fy0);
        k.g.lineTo(fx0 - 6 / z, fy0);
        k.g.fill();
        for (let d = 0; d < 6; d++) {
          const u = wrap(k.t * 0.03 + hash(d + i * 9), 1);
          k.R(wx + (fx0 - wx) * u + Math.sin(k.t * 0.5 + d) * 3, wy + (fy0 - wy) * u, 1, 1, `rgba(220,230,255,${0.5 * moon})`);
        }
      }
    }
  }
  // the columns and their arches, far to near (rim-lit warm on the aisle's side by the candles)
  for (let zi = 4; zi >= 0; zi--) {
    const z = 1 + zi * 0.9;
    const near = cam * (1.2 / z);
    for (const sd of [-1, 1]) {
      const [cx, cy1] = P(sd * X, floorY, z);
      const [, cy0] = P(sd * X, roofY * 0.5, z);
      const cw = 30 / z;
      k.R(cx - cw / 2 + near, cy0, cw, cy1 - cy0, `rgba(${62 - zi * 6},${54 - zi * 5},${64 - zi * 6},1)`);
      k.R(cx - sd * cw / 2 + near - (sd > 0 ? 0 : 2), cy0, 2, cy1 - cy0, `rgba(255,180,110,${0.25 + 0.04 * Math.min(k.passed, 12) + 0.3 * rose})`);
      k.R(cx + sd * cw / 2 + near - (sd > 0 ? 3 : 0), cy0, 3, cy1 - cy0, "rgba(0,0,0,0.3)");
      k.R(cx - cw / 2 - 2 / z + near, cy1 - 6 / z, cw + 4 / z, 6 / z, "rgba(20,16,22,1)");
    }
    // the arch across the nave, pointed
    const [lx, ly] = P(-X, roofY * 0.5, z);
    const [rx2] = P(X, roofY * 0.5, z);
    const [, apex] = P(0, roofY, z);
    k.g.strokeStyle = `rgba(${58 - zi * 6},${50 - zi * 5},${60 - zi * 6},1)`;
    k.g.lineWidth = Math.max(2, 14 / z);
    k.g.beginPath();
    k.g.moveTo(lx + near, ly);
    k.g.quadraticCurveTo(lx + near, apex, vx + near, apex);
    k.g.quadraticCurveTo(rx2 + near, apex, rx2 + near, ly);
    k.g.stroke();
  }
  // the bier: the pall, its gold border, the lilies
  {
    const z = 2.2;
    const [bx0, by] = P(-X * 0.22, floorY, z);
    const [bx1] = P(X * 0.22, floorY, z);
    const bh = 22 / z;
    k.R(bx0 + 2, by - bh, 2, bh, "rgba(14,10,12,1)");
    k.R(bx1 - 4, by - bh, 2, bh, "rgba(14,10,12,1)");
    k.R(bx0 - 3, by - bh - 8, bx1 - bx0 + 6, 10, "rgba(12,10,14,1)");
    k.R(bx0 - 3, by - bh + 1, bx1 - bx0 + 6, 1, "rgba(210,170,90,0.85)");
    k.R(vx - 1, by - bh - 7, 2, 7, "rgba(210,170,90,0.7)");
    k.R(vx - 3, by - bh - 5, 6, 2, "rgba(210,170,90,0.7)");
    for (let i = 0; i < 5; i++) k.R(vx - 10 + i * 5, by - bh - 10, 2, 2, "rgba(240,240,230,0.85)");
  }
  // the candles on their stands down the aisle, one per entry near to far; flames leaning to the rose's light
  const n = Math.min(12, Math.max(2, k.ents.length));
  for (let i = n - 1; i >= 0; i--) {
    const z = 1.25 + Math.floor(i / 2) * 0.55;
    const sd = i % 2 ? 1 : -1;
    const [cx, cy] = P(sd * X * 0.55, floorY, z);
    const sh = 30 / z;
    k.R(cx, cy - sh, Math.max(1, 2 / z), sh, "rgba(70,56,44,1)");
    k.R(cx - 3 / z, cy - sh, 8 / z, 1.5, "rgba(120,100,70,1)");
    k.R(cx, cy - sh - 8 / z, Math.max(1, 3 / z), 8 / z, "rgba(230,220,200,0.9)");
    if (k.passed > i) {
      const lean = rose * (vx - cx) * 0.04;
      const fl = k.still ? 0 : Math.sin(k.sec * 8 + i) * 0.5;
      light(k, cx + 1, cy - sh - 10 / z, 22 / z + 6, [255, 170, 80], 0.35);
      k.R(cx + fl + lean, cy - sh - 13 / z, Math.max(1, 3 / z), 5 / z + 1, "rgba(255,226,140,0.95)");
    }
  }
  // the mourners, by twos, rim-lit on the bier's side
  const m = Math.min(8, Math.floor(k.passed / 2));
  for (let i = m - 1; i >= 0; i--) {
    const z = 1.6 + (i % 4) * 0.25;
    const sd = i < 4 ? -1 : 1;
    const [mx, my] = P(sd * X * (0.34 + (i % 4) * 0.05), floorY, z);
    const born = i === m - 1 && k.passed % 2 === 0 ? Math.min(1, k.since * 2) : 1;
    const rows = i % 3 === 2 ? KNEELER : MOURNER;
    lit(k, mx, my, rows, { h: `rgba(44,36,54,${born})`, d: `rgba(26,22,34,${born})`, f: `rgba(6,4,8,${born})` }, z < 1.8 ? 2 : 1, sd > 0, `rgba(255,190,120,${0.55 * born})`, -sd);
  }
  // the rose window at dawn: its light down the nave onto the bier
  if (rose > 0.01) {
    k.g.fillStyle = `rgba(255,214,160,${0.09 * rose})`;
    k.g.beginPath();
    k.g.moveTo(rx - 9, ry);
    k.g.lineTo(rx + 9, ry);
    k.g.lineTo(vx + X * 0.4, h);
    k.g.lineTo(vx - X * 0.4, h);
    k.g.fill();
    light(k, rx, ry, 70, [255, 220, 170], 0.5 * rose);
    light(k, vx, h * 0.8, w * 0.3, [255, 200, 150], 0.1 * rose);
  }
  // the censer's smoke (act III)
  if (k.act(2) > 0.01) for (let j = 0; j < 5; j++) k.glow(vx + Math.sin(k.t * 0.2 + j) * 30, h * (0.6 - j * 0.1) - wrap(k.t * 3, 20), 26, [200, 190, 170], 0.08 * k.act(2));
};
