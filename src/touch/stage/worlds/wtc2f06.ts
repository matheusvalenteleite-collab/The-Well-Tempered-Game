/** The world of wtc2f06. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { clouds, fillTex, light, lit, stone, sway, texture, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { grass } from "../sprites.ts";
import { SOLDIER } from "./wtc1f01.ts";

// D663: The Catapult. A siege at evening in three depths: the sky and the far hills, the castle in stone with its
// towers, crenellations and banners, the field near with the siege camp's tents, the catapult in timber on its wheels
// and its crew. The drama (D479): every entry is a shot, a stone arcing from the catapult to the gate over the bar it
// begins; the gate cracks, splinters and burns a little more each time, its smoke rising; at the climax it falls and
// light pours through.
export const wtc2f06: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 33);
  k.sky([90, 110, 150], [200, 190, 170], [60, 50, 80], [200, 120, 90]);
  clouds(k, 4, 0.3);
  k.hills(0.62, 8, 0.05, 1, "rgba(80,90,70,1)");
  const cxl = k.w * 0.52; // D650: the siege in the open box (the bars cover 0–22% and 78–100%)
  const wall = "#968a7c";
  const CW = w * 0.26;
  // the castle: towers, wall, crenellations, banners; stone, rimmed in the evening light
  for (const tx of [cxl - 8, cxl + CW - 10]) {
    k.R(tx - 1, h * 0.2 - 1, 20, h * 0.42 + 1, "rgba(255,200,130,0.5)");
    k.R(tx, h * 0.2, 18, h * 0.42, "#8a7e70");
    fillTex(k, texture(k, "stone", 40, stone), tx, h * 0.2, 18, h * 0.42);
    for (let x = tx; x < tx + 18; x += 6) k.R(x, h * 0.17, 4, 5, "#8a7e70");
    k.R(tx + 8, h * 0.04, 1, h * 0.13, "#3a2a1a");
    k.R(tx + 9, h * 0.04 + (k.still ? 0 : Math.sin(k.sec * 2 + tx) * 0.5), 9, 5, "#a02030");
    k.R(tx + 7, h * 0.3, 3, 6, "#1a1210");
  }
  k.R(cxl, h * 0.34, CW, h * 0.28, wall);
  fillTex(k, texture(k, "stone", 40, stone), cxl, h * 0.34, CW, h * 0.28, cam * 0.5);
  for (let x = cxl; x < cxl + CW; x += 8) k.R(x, h * 0.3, 5, 5, wall);
  k.R(cxl, h * 0.34, CW, 1, "rgba(255,210,150,0.6)");
  const gx = cxl + k.w * 0.09;
  const gw = k.w * 0.08;
  const gy = k.h * 0.42;
  const gh = k.h * 0.2;
  // The gate falls on the climax's peak (the last entry's onset), over half a bar.
  const fall = Math.max(0, Math.min(1, (k.now() - k.peak) / (k.barTicks * 0.5)));
  const dmg = Math.min(1, k.passed / Math.max(1, k.ents.length - 1));
  k.R(gx - 2, gy - 4, gw + 4, gh + 4, "#5a4e44");
  if (fall < 1) {
    k.g.save();
    k.g.translate(gx, gy + gh);
    k.g.rotate((-Math.PI / 2) * fall * fall);
    k.R(-1, -gh - 1, gw + 2, gh + 1, "rgba(255,200,130,0.55)");
    k.R(0, -gh, gw, gh, "#96603a");
    for (let i = 0; i < 5; i++) k.R(i * (gw / 5), -gh, 1, gh, "rgba(40,28,16,0.6)");
    for (let i = 0; i < 3; i++) k.R(0, -gh + 4 + i * (gh / 3), gw, 2, "#2a1c10");
    const cracks = Math.round(dmg * 12);
    for (let i = 0; i < cracks; i++) k.line(hash(i) * gw, -gh + hash(i + 1) * gh, hash(i + 2) * gw, -gh + hash(i + 3) * gh, "rgba(20,10,4,0.9)", 1);
    k.g.restore();
  }
  if (fall > 0) {
    light(k, gx + gw / 2, gy + gh / 2, 30 + 40 * fall, [255, 240, 200], 0.6 * fall);
    k.R(gx, gy, gw, gh, `rgba(255,236,190,${0.5 * fall})`);
  } else if (dmg > 0.3) {
    light(k, gx + gw / 2, gy + gh * 0.8, 10 + 14 * dmg, [255, 140, 50], 0.25 + 0.35 * dmg);
    for (let i = 0; i < 4; i++) {
      const u = wrap(k.t * 0.2 + i / 4, 1);
      k.glow(gx + gw / 2 + Math.sin(u * 6 + i) * 4, gy - u * h * 0.3, 4 + u * 10, [120, 110, 110], 0.3 * dmg * (1 - u));
    }
  }
  // the field, the camp's tents
  k.R(0, h * 0.8, w, h * 0.2, "#4a5a34");
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.8, w, h * 0.2, cam);
  for (const [tx, c] of [[0.24, "#d8c8a0"], [0.4, "#c0a070"]] as const) {
    const x = w * tx + cam * 1.2;
    k.tri(x, h * 0.8, 22, 14, c);
    k.R(x - 1, h * 0.8 - 14, 2, 14, "#3a2a1a");
    k.tri(x, h * 0.8, 6, 8, "#2a1e14");
  }
  const fx = k.w * 0.31;
  const fy = k.h * 0.8;
  // the catapult: frame, wheels, the arm; the crew
  k.R(fx - 21, fy - 10, 42, 11, "rgba(255,200,130,0.45)");
  k.R(fx - 20, fy - 9, 40, 6, "#8a603a");
  k.R(fx - 20, fy - 9, 40, 1, "rgba(255,220,170,0.6)");
  k.tri(fx, fy - 9, 20, 20, "#8a603a");
  for (const wx of [-14, 14]) {
    k.disc(fx + wx, fy - 2, 4, "#3a2818");
    k.disc(fx + wx, fy - 2, 1.5, "#8a6a40");
  }
  // The shot: flung 0.7 bar before each entry, the stone landing on the entry's onset (the sound's thud there,
  // Instruments' table); the splinters fly over the 0.3 bar after it.
  const next = k.passed < k.ents.length ? k.ents[k.passed] : Infinity;
  const toNext = (next - k.now()) / k.barTicks;
  const flying = toNext <= 0.7 && fall < 1;
  const u = flying ? 1 - toNext / 0.7 : 0;
  const cock = (flying ? 0.3 + 0.7 * Math.min(1, u * 4) : 0.3) * Math.PI * 0.45;
  k.line(fx, fy - 26, fx - Math.cos(cock) * 36, fy - 26 - Math.sin(cock) * 36 + 14, "#a87a48", 4);
  for (const [sx2, flip] of [[fx - 30, false], [fx + 28, true]] as const) lit(k, sx2, fy, SOLDIER, { h: "#5a5a64", s: "#d8b090", c: "#6a3a2a", b: "#1a1210" }, 2, flip, "rgba(255,200,140,0.8)", flip ? -1 : 1);
  if (flying) {
    const sx = fx + (gx + gw / 2 - fx) * u;
    const sy = fy - 30 - Math.sin(u * Math.PI) * k.h * 0.35 + (gy + gh / 2 - fy + 30) * u;
    light(k, sx, sy, 8, [255, 160, 70], 0.8);
    k.R(sx - 2, sy - 2, 4, 4, "#ffe1a0");
  }
  if (k.since < 0.3 && fall < 1) for (let i = 0; i < 8; i++) k.R(gx + gw / 2 + Math.cos(i) * k.since * 120, gy + gh / 2 + Math.sin(i) * k.since * 60, 2, 2, "rgba(120,90,60,0.9)");
};
