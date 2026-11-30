/** The world of wtc1f23. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { CAT_SIT, CAT_SLEEP, CAT_STRETCH, wallpaper } from "../sprites.ts";
import { hash } from "../kit.ts";

// D659: The Gramophone. A quiet room at night in three depths: the window with the city's lights, the papered wall
// and the standard lamp, the gramophone near with its brass horn and the record turning, the cat asleep on the rug.
// The drama: each entry a record turns and the lamp brightens; the cat stirs; at the climax the cat wakes and
// stretches as the lamp blooms and the record spins on.
export const wtc1f23: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 37);
  const cl = k.climax;
  const lamp = Math.min(1, 0.2 + k.passed * 0.06) + 0.4 * cl;
  k.vgrad(0, h * 0.82, [[0, "#3a2a34"], [1, "#4a3640"]]);
  fillTex(k, texture(k, "paper", 24, wallpaper), 0, 0, w, h * 0.82, cam * 0.4);
  // the window and the city
  const WX = w * 0.26 + cam * 0.4, WY = h * 0.12, WW = w * 0.18, WH = h * 0.42;
  k.R(WX - 3, WY - 3, WW + 6, WH + 6, "#2a1a14");
  k.vgrad(WY, WH, [[0, "#14143a"], [1, "#3a2a50"]], WX, WW);
  for (let i = 0; i < 14; i++) k.R(WX + WW * hash(i * 3), WY + WH * (0.5 + 0.5 * hash(i * 5)), 2, 2, hash(i) > 0.4 ? "#ffd890" : "#8a8ac0");
  k.R(WX + WW / 2 - 1, WY, 2, WH, "#2a1a14");
  // the lamp
  const LX = w * 0.72 + cam * 0.6;
  k.R(LX, h * 0.38, 3, h * 0.44, "#2a1a14");
  k.tri(LX + 1, h * 0.38, 22, 12, "#c09060");
  light(k, LX + 1, h * 0.34, 40 + 40 * lamp, [255, 200, 130], 0.2 + 0.3 * lamp);
  // the floor and the rug
  k.R(0, h * 0.82, w, h * 0.18, "#4a3024");
  k.g.fillStyle = "#7a2a2a";
  k.g.beginPath();
  k.g.ellipse(w * 0.42 + cam * 1.2, h * 0.9, w * 0.18, h * 0.05, 0, 0, Math.PI * 2);
  k.g.fill();
  // the gramophone: cabinet, turntable, record, brass horn
  const gx = w * 0.56 + cam * 1.2;
  const gy = h * 0.82;
  k.R(gx - 14, gy - 12, 28, 12, "#5a3420");
  k.R(gx - 14, gy - 12, 28, 1, "#8a5a34");
  k.g.fillStyle = "#141010";
  k.g.beginPath();
  k.g.ellipse(gx, gy - 13, 11, 2.5, 0, 0, Math.PI * 2);
  k.g.fill();
  const spin = k.bar * Math.PI;
  k.R(gx + Math.cos(spin) * 9, gy - 13 + Math.sin(spin) * 2, 2, 1, "rgba(220,200,180,0.7)");
  k.disc(gx, gy - 13, 2, "#c03030");
  const horn = k.g.createLinearGradient(gx, gy - 50, gx + 26, gy - 14);
  horn.addColorStop(0, "#f0c870");
  horn.addColorStop(1, "#8a5a20");
  k.g.fillStyle = horn;
  k.g.beginPath();
  k.g.moveTo(gx + 2, gy - 16);
  k.g.lineTo(gx + 26, gy - 50);
  k.g.lineTo(gx + 8, gy - 56);
  k.g.closePath();
  k.g.fill();
  light(k, gx + 18, gy - 48, 16, [255, 210, 140], 0.2 + 0.2 * lamp);
  // the records turned, stacked by the cabinet
  for (let i = 0; i < Math.min(8, k.passed); i++) k.R(gx - 26, gy - 2 - i * 2, 10, 1, i % 2 ? "#141010" : "#2a1a1a");
  // the cat: asleep, stirring with the entries, stretching at the climax
  const cx = w * 0.4 + cam * 1.2;
  const stir = k.since < 0.5 && !k.still ? 1 : 0;
  if (cl > 0.5) lit(k, cx, h * 0.9, CAT_STRETCH, { k: "#2a2028", y: "#f0d050" }, 2, false, "rgba(255,200,140,0.8)", 1);
  else lit(k, cx, h * 0.9 - stir, stir ? CAT_SIT : CAT_SLEEP, { k: "#2a2028", y: "#f0d050" }, 2, false, "rgba(255,200,140,0.7)", 1);
};
