/** The world of wtc2f10. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { light, lit, sprite, sway, type World } from "../draw.ts";
import { hash } from "../kit.ts";
import { CROOK, PERSON } from "../sprites.ts";

// D662: The Crook. A fair at night in three depths: the Ferris wheel and the striped tents under strings of bulbs,
// the crowd milling, the crook in his bowler near, a hand slipping into a pocket. The drama: each entry the crook
// pockets another wallet (his coat bulging); at the climax the fair's lights all come on, the stolen goods spill from
// his coat, and the crowd turns to look.
export const wtc2f10: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 29);
  const cl = k.climax;
  k.sky([16, 14, 40], [50, 30, 70], [16, 14, 40], [60, 34, 80]);
  k.stars(30);
  // the Ferris wheel, turning
  const FX = w * 0.68 + cam * 0.4, FY = h * 0.36, FR = h * 0.28;
  const rot = k.t * 0.1;
  k.g.strokeStyle = "#5a5a7a";
  k.g.lineWidth = 1;
  k.g.beginPath();
  k.g.arc(FX, FY, FR, 0, Math.PI * 2);
  k.g.stroke();
  const allOn = cl > 0.5;
  for (let i = 0; i < 12; i++) {
    const a = rot + (i * Math.PI) / 6;
    const x = FX + Math.cos(a) * FR, y = FY + Math.sin(a) * FR;
    k.line(FX, FY, x, y, "#3a3a5a");
    k.R(x - 3, y, 6, 5, ["#c03040", "#e0b030", "#3070c0"][i % 3]);
    const on = allOn || (i + Math.floor(k.passed / 2)) % 3 === 0;
    if (on) light(k, x, y, 6, [255, 220, 140], 0.4);
  }
  k.R(FX - 1, FY, 3, h * 0.5, "#3a3a5a");
  // the tents and the strings of bulbs
  k.g.save();
  k.g.translate(cam * 0.7, 0);
  for (let i = 0; i < 4; i++) {
    const tx = w * (0.08 + i * 0.22);
    for (let s2 = 0; s2 < 6; s2++) k.R(tx + 3 + s2 * 6, h * 0.56, 6, h * 0.24, s2 % 2 ? "#a02838" : "#e8d8b8");
    k.tri(tx + 21, h * 0.56, 44, 16, "#c03040");
    k.R(tx + 15, h * 0.66, 12, h * 0.14, "#1a1014");
    light(k, tx + 21, h * 0.72, 12, [255, 200, 120], 0.3);
  }
  for (let i = 0; i < 40; i++) {
    const x = (i / 40) * w;
    const y = h * 0.42 + Math.sin((i / 40) * Math.PI * 4) * 6;
    const on = allOn || hash(i) < 0.5 + 0.03 * k.passed;
    k.R(x, y, 2, 2, on ? ["#ffd890", "#ff8080", "#80c0ff"][i % 3] : "#3a3040");
    if (on) light(k, x + 1, y + 1, 4, [255, 220, 150], 0.3);
  }
  k.g.restore();
  k.R(0, h * 0.8, w, h * 0.2, "#2a2026");
  // the crowd milling; turning to look at the climax
  for (let i = 0; i < 12; i++) {
    const x = w * (0.2 + 0.6 * hash(i * 5)) + (k.still ? 0 : Math.sin(k.sec * 0.3 + i) * 8) + cam * 1.1;
    sprite(k, x, h * 0.9 + hash(i) * 6, PERSON, { h: ["#3a2a1a", "#d8b060", "#6a4a3a"][i % 3], s: "#d8b090", c: ["#4a3a5a", "#5a3a3a", "#3a5a4a"][i % 3], d: "#2a2a30", b: "#141018" }, 1, cl > 0.5 ? x > w * 0.5 : i % 2 === 0);
  }
  // the crook: his coat bulging per wallet; the goods spilling at the climax
  const cx = w * 0.4 + cam * 1.3 + (k.still ? 0 : Math.sin(k.sec * 0.4) * 6);
  const bulge = Math.min(8, k.passed);
  lit(k, cx, h * 0.96, CROOK, { h: "#1a1a1a", s: "#d8b090", k: "#201010", c: "#4a4030", b: "#140c0c" }, 2, false, "rgba(255,210,150,0.8)", 1);
  k.R(cx + 4, h * 0.96 - 14, 2 + bulge * 0.5, 6, "#4a4030");
  if (k.since < 0.5 && !allOn) k.R(cx + 10, h * 0.96 - 12, 4, 3, "#6a3a1a");
  if (cl > 0.01) {
    light(k, w * 0.5, h * 0.5, w * 0.5, [255, 220, 150], 0.25 * cl);
    for (let i = 0; i < bulge * 2; i++) {
      const v = Math.min(1, cl * 1.5);
      k.R(cx + (hash(i) - 0.5) * 30 * v, h * 0.96 - 10 + 10 * v * hash(i + 3), 4, 3, ["#6a3a1a", "#e0c040", "#c0c0c0"][i % 3]);
    }
  }
};
