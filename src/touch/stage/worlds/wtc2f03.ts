/** The world of wtc2f03. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import type { World } from "../draw.ts";
import { hash } from "../kit.ts";

// The Switchboard (D479): each entry patches one more cable, in its voice's colour, its jack lighting with a spark;
// the lamps light up jack by jack, synth waves run behind the panel with the music, and at the climax every line is live.
export const wtc2f03: World = (k) => {
  k.vgrad(0, k.h, [[0, "#1c1612"], [1, "#100c0a"]]);
  for (let i = 0; i < 5; i++) {
    const c = ["120,200,255", "255,140,200", "140,255,180"][i % 3];
    const amp = 3 + 6 * k.busy + 6 * k.climax;
    for (let x = 0; x < k.w; x += 2) k.R(x, k.h * (0.1 + i * 0.17) + Math.sin(x / 13 + i * 2 + k.t * (1 + i * 0.3)) * amp, 2, 1, `rgba(${c},${0.1 + 0.15 * k.busy + 0.2 * k.climax})`);
  }
  const lit = Math.min(1, k.passed / Math.max(1, k.ents.length) + k.climax);
  let j = 0;
  for (let y = k.h * 0.14; y < k.h * 0.8; y += 10) for (let x = 10; x < k.w; x += 12, j++) {
    k.disc(x, y, 2, "rgba(10,8,6,1)");
    const on = hash(j) < lit;
    k.R(x - 1, y - 6, 3, 2, on ? ["rgba(255,210,70,0.95)", "rgba(100,240,140,0.95)", "rgba(255,90,90,0.95)"][j % 3] : "rgba(120,100,70,0.35)");
  }
  const cols = ["rgba(92,178,255,0.9)", "rgba(255,140,74,0.9)", "rgba(181,140,255,0.9)", "rgba(95,224,138,0.9)"];
  const n = Math.min(k.passed, 18);
  for (let i = 0; i < n; i++) {
    const x0 = 10 + 12 * Math.floor(hash(i) * (k.w / 12 - 1));
    const y0 = k.h * 0.14 + 10 * Math.floor(hash(i + 3) * 6);
    const x1 = 10 + 12 * Math.floor(hash(i + 11) * (k.w / 12 - 1));
    const y1 = k.h * 0.14 + 10 * Math.floor(hash(i + 13) * 6);
    k.g.strokeStyle = cols[i % 4];
    k.g.lineWidth = 2;
    k.g.beginPath();
    k.g.moveTo(x0, y0);
    k.g.quadraticCurveTo((x0 + x1) / 2, k.h * 0.98, x1, y1);
    k.g.stroke();
    if (i === k.passed - 1 && k.since < 0.5) k.glow(x1, y1, 14, [220, 245, 255], 0.9 * (1 - k.since * 2));
  }
  k.R(0, k.h * 0.88, k.w, k.h * 0.12, "rgba(46,32,22,1)");
};
