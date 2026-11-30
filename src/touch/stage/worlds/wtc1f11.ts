/** The world of wtc1f11. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { clouds, fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { grass, LAMB, SHEPHERDESS } from "../sprites.ts";
import { hash, wrap } from "../kit.ts";

// D659 (design studio, the art upgrade, batch 2): The Shepherdess. A meadow after rain in three depths: the sky
// clearing (a rainbow's ghost), the far hills, the meadow's grass and flowers, a fence and a tree near; the sun's rim
// on everything. She stands with her crook, her bonnet yellow. The drama: each entry a flower opens and a lamb joins
// the flock round her; at the climax the meadow in full bloom, the flock gathered, the light after the rain.
export const wtc1f11: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 31);
  const cl = k.climax;
  k.sky([120, 150, 190], [210, 220, 210], [150, 180, 220], [250, 230, 190]);
  light(k, w * 0.3, h * 0.08, w * 0.4, [255, 240, 200], 0.25 + 0.25 * cl);
  if (k.p > 0.3) for (let b = 0; b < 5; b++) {
    k.g.strokeStyle = `rgba(${["255,120,120", "255,200,120", "250,250,140", "140,220,160", "140,170,255"][b]},${0.08 + 0.12 * cl})`;
    k.g.lineWidth = 2;
    k.g.beginPath();
    k.g.arc(w * 0.62, h * 0.9, w * 0.34 - b * 2, Math.PI * 1.1, Math.PI * 1.9);
    k.g.stroke();
  }
  clouds(k, 4, 0.4, 0.08);
  k.hills(0.56, 12, 0.02, 1, "rgba(110,140,130,1)");
  k.g.save();
  k.g.translate(cam * 0.5, 0);
  k.hills(0.64, 8, 0.04, 4, "rgba(80,130,80,1)");
  k.g.restore();
  k.R(0, h * 0.7, w, h * 0.3, "#4e8a46");
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.62, w, h * 0.38, cam);
  // the flowers, one more per entry; all of them at the climax
  const nf = Math.min(30, k.passed * 3) + Math.round(40 * cl);
  for (let i = 0; i < nf; i++) {
    const x = w * (0.1 + 0.8 * hash(i * 7)) + cam;
    const y = h * (0.74 + 0.24 * hash(i * 3));
    const sw2 = k.still ? 0 : Math.sin(k.sec * 1.2 + i) * 0.6;
    k.R(x + sw2, y - 3, 1, 3, "#3a6a2a");
    k.R(x - 1 + sw2, y - 5, 3, 2, ["#f0d040", "#f08aa0", "#d0d0ff", "#ffffff"][i % 4]);
  }
  // the tree and the fence, near
  k.R(w * 0.86 + cam * 1.4, h * 0.3, 6, h * 0.5, "#4a3424");
  k.disc(w * 0.86 + cam * 1.4 + 3, h * 0.26, 26, "#3a6a34");
  k.disc(w * 0.86 + cam * 1.4 - 6, h * 0.22, 14, "#4a7a3c");
  light(k, w * 0.84 + cam * 1.4, h * 0.18, 20, [255, 240, 190], 0.15);
  for (let x = -wrap(-cam * 1.6, 20); x < w * 0.24; x += 20) {
    k.R(x, h * 0.8, 3, 18, "#6a4a30");
    k.R(x, h * 0.84, 20, 2, "#6a4a30");
  }
  // the shepherdess and her flock
  const sx = w * 0.42 + (k.still ? 0 : Math.sin(k.sec * 0.25) * 16) + cam * 0.8;
  const gather = cl;
  const nl = Math.min(12, k.passed);
  for (let i = 0; i < nl; i++) {
    const born = i === nl - 1 ? Math.min(1, k.since * 2) : 1;
    const a = (i / 12) * Math.PI * 2;
    const lx = (w * (0.5 + 0.026 * i) + (hash(i) - 0.5) * 8) * (1 - gather) + (sx + Math.cos(a) * 30) * gather + (k.still ? 0 : Math.sin(k.sec * 0.4 + i) * 3) + cam * 0.8;
    const ly = h * (0.86 + 0.06 * hash(i + 3)) * (1 - gather) + (h * 0.88 + Math.sin(a) * 6) * gather;
    if (born > 0.2) lit(k, lx, ly, LAMB, { w: "#f4f0e4", k: "#2a2420", l: "#2a2420" }, 2, hash(i + 5) > 0.5, "rgba(255,240,200,0.9)", 0, -1);
  }
  lit(k, sx, h * 0.88, SHEPHERDESS, { y: "#f0d040", h: "#8a5a2a", s: "#f4cca8", k: "#201010", w: "#f4f0e8", b: "#5a7ac0", l: "#3a2a20" }, 2, false, "rgba(255,240,200,0.9)", -1);
  k.line(sx + 9, h * 0.88, sx + 10, h * 0.88 - 34, "#7a5a3a", 2);
  k.g.strokeStyle = "#7a5a3a";
  k.g.lineWidth = 2;
  k.g.beginPath();
  k.g.arc(sx + 13, h * 0.88 - 34, 3, Math.PI, 0);
  k.g.stroke();
};
