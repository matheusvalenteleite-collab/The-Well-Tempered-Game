/** The world of wtc1f17. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { DIARIST, wallpaper } from "../sprites.ts";
import { hash, mix, rgba, wrap } from "../kit.ts";

// D659: The Diary. A girl's room on a summer afternoon in three depths: the window with the garden's leaves (more
// with the summer) and the sky beyond, the papered wall and its shelf, the desk near with the diary and the inkpot;
// the diarist at her desk, writing. The drama: each entry a page turns and a line of writing appears; at the climax
// the sunset through the window lights the whole page gold.
export const wtc1f17: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 29);
  const cl = k.climax;
  k.vgrad(0, h * 0.8, [[0, "#4a3a3a"], [1, "#5a4440"]]);
  fillTex(k, texture(k, "paper", 24, wallpaper), 0, 0, w, h * 0.8, cam * 0.4);
  // the window and the garden beyond
  const WX = w * 0.52 + cam * 0.4, WY = h * 0.1, WW = w * 0.24, WH = h * 0.46;
  k.R(WX - 3, WY - 3, WW + 6, WH + 6, "#e8dccc");
  k.vgrad(WY, WH, [[0, rgba(mix([130, 180, 230], [240, 150, 90], Math.max(k.p * 0.6, cl)))], [1, rgba(mix([200, 220, 220], [255, 200, 120], Math.max(k.p * 0.6, cl)))]], WX, WW);
  const leaves = 10 + Math.min(30, k.passed * 2);
  for (let i = 0; i < leaves; i++) {
    const lx = WX + WW * hash(i * 11) + (k.still ? 0 : Math.sin(k.sec * 0.8 + i) * 1.5);
    const ly = WY + WH * (0.2 + 0.8 * hash(i * 13));
    k.disc(lx, ly, 3 + hash(i) * 2, i % 3 ? "#3a7a3a" : "#5a9a44");
  }
  k.R(WX + WW / 2 - 1, WY, 2, WH, "#e8dccc");
  k.R(WX, WY + WH / 2 - 1, WW, 2, "#e8dccc");
  light(k, WX + WW / 2, WY + WH / 2, WW, cl > 0.1 ? [255, 180, 110] : [255, 240, 210], 0.18 + 0.3 * cl);
  // the shaft of light onto the desk
  k.g.fillStyle = `rgba(255,${Math.round(230 - 60 * cl)},${Math.round(180 - 80 * cl)},${0.08 + 0.12 * cl})`;
  k.g.beginPath();
  k.g.moveTo(WX, WY + WH);
  k.g.lineTo(WX + WW, WY + WH);
  k.g.lineTo(w * 0.5, h * 0.74);
  k.g.lineTo(w * 0.24, h * 0.74);
  k.g.fill();
  for (let d = 0; d < 6; d++) {
    const u = wrap(k.t * 0.04 + hash(d), 1);
    k.R(WX + (w * 0.3 - WX) * u + WW * hash(d + 3), WY + WH + (h * 0.74 - WY - WH) * u, 1, 1, "rgba(255,240,210,0.5)");
  }
  // the shelf
  k.R(w * 0.24 + cam * 0.6, h * 0.24, w * 0.18, 3, "#5a3a24");
  for (let i = 0; i < 9; i++) k.R(w * 0.25 + cam * 0.6 + i * 6, h * 0.24 - 10 - hash(i) * 4, 4, 10 + hash(i) * 4, ["#8a3a3a", "#3a5a8a", "#8a7a3a", "#4a7a4a"][i % 4]);
  // the desk, the diary, the diarist
  const DY = h * 0.74;
  k.R(0, DY, w, h - DY, "#6a4a30");
  k.R(0, DY, w, 2, "#8a6a48");
  k.vgrad(DY + 2, h - DY, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.4)"]]);
  const bx = w * 0.36 + cam * 1.2;
  k.R(bx - 18, DY - 3, 36, 4, "#f4ecd8");
  k.R(bx - 1, DY - 3, 2, 4, "#c0b090");
  for (let i = 0; i < Math.min(8, k.passed); i++) k.R(bx - 16 + (i >= 4 ? 18 : 0), DY - 2 + 0 * i, 6 + ((i * 5) % 9), 1, "rgba(60,40,60,0.7)");
  if (k.since < 0.4) {
    const u = k.since / 0.4;
    k.R(bx + 16 - 32 * u, DY - 3 - Math.sin(u * Math.PI) * 6, 16 * (1 - Math.abs(0.5 - u)), 2, "#fffaf0");
  }
  if (cl > 0.01) light(k, bx, DY - 2, 30, [255, 200, 110], 0.5 * cl);
  k.R(bx + 26, DY - 6, 5, 6, "#1a1a2a");
  k.line(bx + 28, DY - 6, bx + 34, DY - 16, "#f0f0f0", 1);
  const write = !k.still && Math.floor(k.sec * 2) % 2 === 0;
  lit(k, bx - 30, DY + 1 - (write ? 1 : 0), DIARIST, { h: "#6a3a1a", s: "#f4cca8", k: "#201010", c: "#b04a6a" }, 2, false, rgba(cl > 0.1 ? [255, 190, 110] : [255, 240, 210], 0.85), 1);
};
