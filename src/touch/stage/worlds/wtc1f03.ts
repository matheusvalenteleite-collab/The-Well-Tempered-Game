/** The world of wtc1f03. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { clouds, fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { grass, HOOD, HOOD_THROW, KID } from "../sprites.ts";

// D658: The Stone-Skipper. A pond in an afternoon going gold: the sky and its clouds drifting, the far hills, the
// trees on the far bank rim-lit by the low sun, the water mirroring the sky with its shimmer moving, reeds swaying
// nearest and a dragonfly. The drama (D654, the owner: "Little Red Riding Hood … throwing the stones, jumping
// around"): she wanders the bank, hopping; each entry she throws a stone that skips, its rings staying on the water;
// more children join her; at the climax a stone skips the whole pond and the water is lit gold.
export const wtc1f03: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 27);
  const cl = k.climax;
  const bank = h * 0.56;
  k.sky([110, 160, 210], [230, 210, 170], [120, 90, 140], [250, 170, 100], 0.6);
  const sunX = w * 0.7;
  const sunY = h * (0.12 + 0.3 * k.p);
  light(k, sunX, sunY, 60, [255, 230, 170], 0.35);
  k.disc(sunX, sunY, 7, "rgba(255,246,220,0.95)");
  clouds(k, 5, 0.35, 0.1);
  k.hills(0.48, 8, 0.02, 1, "rgba(90,110,130,1)");
  k.g.save();
  k.g.translate(cam * 0.6, 0);
  k.hills(0.53, 5, 0.04, 2, "rgba(56,80,64,1)");
  for (let i = 0; i < 14; i++) {
    const x = (i + 0.5) * (w / 13) + (hash(i) - 0.5) * 10;
    const r = 6 + hash(i + 3) * 5;
    k.R(x - 1, bank - r, 2, r, "#2a3020");
    k.disc(x + 1, bank - r * 1.6, r, "rgba(255,210,140,0.5)");
    k.disc(x, bank - r * 1.6, r, "#2e4a30");
    k.disc(x - r * 0.3, bank - r * 1.9, r * 0.5, "#3a5a38");
  }
  k.g.restore();
  // the water: the sky mirrored, darker; the shimmer moving; gold at the climax
  k.vgrad(bank, h - bank, [[0, "rgba(150,170,180,1)"], [1, "rgba(40,60,80,1)"]]);
  if (cl > 0.01) k.vgrad(bank, h - bank, [[0, `rgba(255,200,110,${0.45 * cl})`], [1, `rgba(255,160,80,${0.2 * cl})`]]);
  for (let y = bank + 3; y < h; y += 4) k.R(wrap(y * 37 + k.t * 6 * (1 + (y % 3)), w), y, 6 + (y % 7), 1, "rgba(230,240,250,0.22)");
  k.R(sunX - 6, bank + 2, 12, h - bank, "rgba(255,240,200,0.08)");
  // the rings, one stone per entry, staying
  const n = Math.min(14, k.passed);
  for (let i = 0; i < n; i++) {
    const x = w * (0.3 + 0.4 * hash(i + 3));
    const y = h * (0.66 + 0.2 * hash(i + 7));
    const age = i === n - 1 ? Math.min(1, k.since * 2) : 1;
    for (let r = 1; r <= 3; r++) {
      k.g.strokeStyle = `rgba(230,240,250,${(0.45 / r) * age})`;
      k.g.lineWidth = 1;
      k.g.beginPath();
      k.g.ellipse(x, y, (4 + 4 * age) * r, (1.3 + 1.3 * age) * r, 0, 0, Math.PI * 2);
      k.g.stroke();
    }
  }
  if (cl > 0.5) {
    const u = wrap(k.t * 0.3, 1);
    for (let j = 0; j < 6; j++) {
      const x = w * (0.25 + 0.5 * Math.min(u * 1.2, (j + 1) / 6));
      k.g.strokeStyle = `rgba(255,236,190,${0.6 * cl})`;
      k.g.beginPath();
      k.g.ellipse(x, h * 0.72, 5, 1.5, 0, 0, Math.PI * 2);
      k.g.stroke();
    }
  }
  // the near bank: she wanders, hopping, throwing at each entry; the children who join her
  k.g.fillStyle = "#4a5a2a";
  k.g.beginPath();
  k.g.moveTo(0, h);
  k.g.lineTo(0, h * 0.62);
  k.g.quadraticCurveTo(w * 0.3, h * 0.58, w * 0.5, h * 0.62);
  k.g.quadraticCurveTo(w * 0.7, h * 0.66, w, h * 0.6);
  k.g.lineTo(w, h * 0.66);
  k.g.quadraticCurveTo(w * 0.6, h * 0.72, w * 0.2, h * 0.68);
  k.g.lineTo(0, h * 0.7);
  k.g.fill();
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.58, w, h * 0.12, cam);
  const girl = k.wander(16, 0.2, 0.28, 0.72);
  const gy = h * 0.63;
  const hop = k.still ? 0 : Math.abs(Math.sin(k.sec * 3)) * 3;
  const throwing = k.since < 0.6;
  const kids = Math.min(3, Math.floor(k.passed / 3));
  for (let i = 0; i < kids; i++) {
    const kx = w * (0.34 + i * 0.12) + (k.still ? 0 : Math.sin(k.sec * 0.5 + i * 2) * 10);
    const kh = k.still ? 0 : Math.abs(Math.sin(k.sec * 2.6 + i)) * 2;
    lit(k, kx, gy - 1 - kh, KID, { h: ["#5a3a1a", "#d8b060", "#2a1a10"][i], s: "#f0c8a0", k: "#201010", c: ["#3a6ac0", "#e0a020", "#40a060"][i], l: "#3a2a20", b: "#201410" }, 2, girl.x > kx, "rgba(255,230,170,0.85)", 1);
  }
  lit(k, girl.x, gy - hop, throwing ? HOOD_THROW : HOOD, { r: "#d02a2a", d: "#8a1a1a", s: "#f4cca8", k: "#201010", w: "#f0ece0", l: "#f4cca8", b: "#3a2018" }, 2, girl.dir < 0 && !throwing, "rgba(255,230,170,0.9)", 1);
  if (throwing) {
    const u = k.since / 0.6;
    const i = n - 1;
    const tx = w * (0.3 + 0.4 * hash(i + 3));
    const ty = h * (0.66 + 0.2 * hash(i + 7));
    k.R(girl.x + (tx - girl.x) * u, gy - 24 + (ty - gy + 24) * u - Math.sin(u * Math.PI) * 14, 2, 2, "rgba(120,120,130,1)");
  }
  // the dragonfly, and the reeds nearest
  if (!k.still) {
    const dx = w * (0.5 + 0.3 * Math.sin(k.sec * 0.37)) + Math.sin(k.sec * 5) * 3;
    const dy = h * (0.5 + 0.08 * Math.sin(k.sec * 0.53));
    k.R(dx - 3, dy, 7, 1, "rgba(40,120,140,0.9)");
    k.R(dx - 1, dy - 1 - (Math.floor(k.sec * 10) % 2), 3, 1, "rgba(200,230,255,0.6)");
  }
  for (let i = 0; i < 26; i++) {
    const x = (i < 13 ? i * 6 : w - (i - 13) * 6) + cam * 1.8;
    const hh = 14 + hash(i) * 16;
    const sw2 = k.still ? 0 : Math.sin(k.sec * 1.1 + i) * 2;
    k.line(x, h, x + sw2, h - hh, "rgba(40,56,26,1)", 2);
    if (i % 3 === 0) k.R(x + sw2 - 1, h - hh - 5, 3, 6, "rgba(90,60,30,1)");
  }
};
