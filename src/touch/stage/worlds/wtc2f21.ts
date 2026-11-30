/** The world of wtc2f21. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, sprite, sway, texture, type World } from "../draw.ts";
import { BABY, BABY_SLEEP, wallpaper } from "../sprites.ts";
import { hash } from "../kit.ts";

// D661: The Cradle. A nursery at night in three depths: the window and its sky, the wall with its paper and a moon
// mobile turning slowly, the cradle near and the hearth's low fire. The drama: each entry the cradle rocks and a star
// appears in the window; at the climax the child asleep, the window full of stars, the fire low and warm.
export const wtc2f21: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 39);
  const cl = k.climax;
  k.vgrad(0, h * 0.82, [[0, "#2a2438"], [1, "#3a3048"]]);
  fillTex(k, texture(k, "paper", 24, wallpaper), 0, 0, w, h * 0.82, cam * 0.4);
  // the window, a star per entry
  const WX = w * 0.32 + cam * 0.4, WY = h * 0.1, WW = w * 0.2, WH = h * 0.42;
  k.R(WX - 3, WY - 3, WW + 6, WH + 6, "#e0d8c8");
  k.vgrad(WY, WH, [[0, "#0c0c2a"], [1, "#24244a"]], WX, WW);
  const ns = Math.min(30, k.passed * 2) + Math.round(30 * cl);
  for (let i = 0; i < ns; i++) {
    const sx = WX + 2 + (WW - 4) * hash(i * 7), sy = WY + 2 + (WH - 4) * hash(i * 11);
    const tw = k.still ? 1 : 0.6 + 0.4 * Math.sin(k.sec * 0.7 + i);
    light(k, sx, sy, 3, [255, 250, 220], 0.4 * tw);
    k.R(sx, sy, 1, 1, "#fffbe8");
  }
  k.R(WX + WW / 2 - 1, WY, 2, WH, "#e0d8c8");
  k.R(WX, WY + WH * 0.5, WW, 2, "#e0d8c8");
  // the mobile turning
  const MX = w * 0.6 + cam * 0.7;
  k.line(MX, 0, MX, h * 0.12, "rgba(220,220,220,0.5)");
  for (let i = 0; i < 4; i++) {
    const a = (k.still ? 0 : k.sec * 0.3) + (i * Math.PI) / 2;
    const ox = Math.cos(a) * 14;
    k.line(MX, h * 0.12, MX + ox, h * 0.18, "rgba(220,220,220,0.4)");
    if (i % 2) k.disc(MX + ox, h * 0.21, 3, "#f0e090");
    else k.tri(MX + ox, h * 0.23, 6, 6, "#f0e090");
  }
  // the hearth, low
  const HX = w * 0.82 + cam * 0.9;
  k.R(HX - 20, h * 0.5, 40, h * 0.32, "#4a3a34");
  k.R(HX - 14, h * 0.6, 28, h * 0.22, "#140a08");
  for (let i = 0; i < 4; i++) k.tri(HX + (i - 1.5) * 6, h * 0.82, 7, 6 + (k.still ? 3 : 3 * Math.sin(k.sec * 4 + i)), i % 2 ? "rgba(255,150,60,0.9)" : "rgba(255,200,90,0.9)");
  light(k, HX, h * 0.78, 50, [255, 150, 70], 0.3);
  // the floor, the rug and the cradle, rocking per entry
  k.R(0, h * 0.82, w, h * 0.18, "#4a3024");
  k.g.fillStyle = "#6a3a4a";
  k.g.beginPath();
  k.g.ellipse(w * 0.5 + cam * 1.2, h * 0.92, w * 0.16, h * 0.05, 0, 0, Math.PI * 2);
  k.g.fill();
  const rock = k.still ? 0 : Math.sin(k.sec * 2.2) * 0.12 * Math.max(0.15, Math.exp(-k.since * 1.5)) * (1 - cl);
  const CX = w * 0.5 + cam * 1.2, CY = h * 0.9;
  k.g.save();
  k.g.translate(CX, CY);
  k.g.rotate(rock);
  k.g.fillStyle = "#8a5a34";
  k.g.beginPath();
  k.g.arc(0, 0, 18, 0, Math.PI);
  k.g.fill();
  k.R(-20, -14, 40, 12, "#7a4a2a");
  k.R(-20, -14, 40, 1, "rgba(255,200,140,0.5)");
  sprite(k, 0, -12, cl > 0.5 ? BABY_SLEEP : BABY, { s: "#f4d0b0", k: "#3a2020", w: "#e8e0f0" }, 2);
  k.R(-16, -12, 32, 4, "#d0c0e0");
  k.g.restore();
  if (cl > 0.01) light(k, CX, CY - 14, 30, [255, 190, 120], 0.25 * cl);
};
