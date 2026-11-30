/** The world of wtc2f13. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, light, sway, texture, type World } from "../draw.ts";
import { wallpaper } from "../sprites.ts";
import { hash } from "../kit.ts";

// D662: The Telephone. A wall in the switchboard age in three depths: the wallpaper with its map of lines, the
// telephone table and lamp, the rotary telephone near, its bell shaking when a call comes in. The drama: each entry a
// call comes in: the bell shakes and a cord connects across the wallpaper's map; at the climax every line lit, the
// whole map glowing, the receiver lifted.
export const wtc2f13: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 33);
  const cl = k.climax;
  k.vgrad(0, h, [[0, "#2a3a34"], [1, "#1e2a26"]]);
  fillTex(k, texture(k, "paper", 24, wallpaper), 0, 0, w, h * 0.8, cam * 0.3);
  // the map of lines: towns as nodes, one more cord per entry
  const nodes: [number, number][] = [];
  for (let i = 0; i < 12; i++) nodes.push([w * (0.24 + 0.52 * hash(i * 7)) + cam * 0.4, h * (0.1 + 0.5 * hash(i * 11))]);
  const nc = Math.min(16, k.passed) + (cl > 0.5 ? 16 : 0);
  for (let i = 0; i < Math.min(16, nc); i++) {
    const a = nodes[i % 12], b = nodes[(i * 5 + 3) % 12];
    const lit2 = i === k.passed - 1 && k.since < 1 ? 1 : 0.5 + 0.5 * cl;
    k.g.strokeStyle = `rgba(255,${200 + 40 * lit2},${120 + 60 * lit2},${0.35 + 0.4 * lit2})`;
    k.g.lineWidth = 1;
    k.g.beginPath();
    k.g.moveTo(a[0], a[1]);
    k.g.quadraticCurveTo((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 14, b[0], b[1]);
    k.g.stroke();
  }
  nodes.forEach(([x, y], i) => {
    const on = i < Math.min(12, k.passed + 1) || cl > 0.5;
    k.disc(x, y, 2, on ? "#ffe090" : "#4a5a50");
    if (on) light(k, x, y, 6, [255, 220, 140], 0.3 + 0.3 * cl);
  });
  // the table, the lamp, the telephone
  k.R(0, h * 0.8, w, h * 0.2, "#3a2414");
  const TX = w * 0.5 + cam * 1.2;
  k.R(TX - 40, h * 0.74, 80, 4, "#5a3a20");
  k.R(TX - 36, h * 0.78, 3, h * 0.2, "#3a2414");
  k.R(TX + 33, h * 0.78, 3, h * 0.2, "#3a2414");
  k.R(TX + 26, h * 0.5, 2, h * 0.24, "#2a1a10");
  k.tri(TX + 27, h * 0.5, 18, 10, "#c0a060");
  light(k, TX + 27, h * 0.52, 30, [255, 210, 140], 0.3);
  const ring = k.since < 0.8 && !k.still ? Math.sin(k.sec * 12) * 1.5 * (1 - k.since / 0.8) : 0;
  const PX = TX - 6 + ring;
  k.R(PX - 12, h * 0.74 - 10, 24, 10, "#141414");
  k.R(PX - 12, h * 0.74 - 10, 24, 1, "rgba(255,255,255,0.3)");
  k.disc(PX, h * 0.74 - 6, 5, "#e0d8c0");
  for (let i = 0; i < 8; i++) k.disc(PX + Math.cos(i * 0.8) * 3.5, h * 0.74 - 6 + Math.sin(i * 0.8) * 3.5, 0.8, "#141414");
  const lift = cl > 0.5 ? 10 : 0;
  k.R(PX - 14, h * 0.74 - 14 - lift, 28, 4, "#141414");
  k.R(PX - 14, h * 0.74 - 16 - lift, 5, 4, "#141414");
  k.R(PX + 9, h * 0.74 - 16 - lift, 5, 4, "#141414");
  k.g.strokeStyle = "#141414";
  k.g.beginPath();
  k.g.moveTo(PX + 12, h * 0.74 - 3);
  k.g.bezierCurveTo(PX + 30, h * 0.78, PX + 20, h * 0.86, PX + 34, h * 0.9);
  k.g.stroke();
  if (ring) for (let i = 0; i < 3; i++) k.line(PX - 18 - i * 3, h * 0.74 - 14 - i * 3, PX - 21 - i * 3, h * 0.74 - 17 - i * 3, "rgba(255,240,200,0.6)");
};
