/** The world of wtc1f07. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { clouds, fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { grass, RIDER } from "../sprites.ts";
import { wrap } from "../kit.ts";

// D662: The Bicycle. A summer road through the country in three depths: the far hills and the poplars, the hedges
// and the fence posts flying past (faster as the texture grows), the road near with its dust; the riders as sprites
// pedalling. The drama: each entry another rider joins the road, a peloton forming; at the climax the sprint to a
// finish line, a banner across the road, the sun dead ahead.
export const wtc1f07: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 23);
  const cl = k.climax;
  k.sky([110, 160, 220], [240, 230, 190], [140, 150, 200], [255, 210, 150]);
  light(k, w * 0.5, h * (0.3 + 0.2 * cl), 60 + 40 * cl, [255, 240, 190], 0.3 + 0.3 * cl);
  k.disc(w * 0.5, h * (0.3 + 0.2 * cl), 8 + 4 * cl, "#fff4d0");
  clouds(k, 4, 0.4, 0.1);
  k.hills(0.58, 12, 0.02, 2, "rgba(110,150,110,1)");
  k.along(30, 0.1, (x, i) => {
    k.R(x, h * 0.6 - 26, 3, 26, "#3a5a2a");
    k.disc(x + 1, h * 0.6 - 26, 5, "#4a7a3a");
    k.disc(x + 1, h * 0.6 - 16, 6, "#3a6a30");
    void i;
  });
  k.R(0, h * 0.6, w, h * 0.1, "#5a9a40");
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.6, w, h * 0.1, k.bar * k.pxBar * 0.3);
  const speed = 0.6 + 0.6 * k.busy + 0.6 * cl;
  k.along(16, speed, (x) => {
    k.R(x, h * 0.64, 2, 12, "#8a6a4a");
    k.R(x - 8, h * 0.66, 16, 1, "#8a6a4a");
  });
  k.R(0, h * 0.74, w, h * 0.26, "#a08a6a");
  for (let x = -wrap(k.bar * k.pxBar * speed * 2, 18); x < w; x += 18) k.R(x, h * 0.86, 8, 1, "rgba(255,255,255,0.4)");
  // the finish banner at the climax
  if (cl > 0.01) {
    const bx = w * (0.95 - 0.25 * cl);
    k.R(bx, h * 0.4, 2, h * 0.45, "#3a2a1a");
    k.R(bx + 40, h * 0.4, 2, h * 0.45, "#3a2a1a");
    k.R(bx, h * 0.4, 42, 8, "#e0e0e0");
    for (let i = 0; i < 10; i++) k.R(bx + 1 + i * 4, h * 0.4 + 1 + (i % 2) * 3, 2, 3, "#1a1a1a");
  }
  // the riders, one per entry, pedalling
  const n = Math.min(10, Math.max(1, k.passed));
  const jerseys = ["#e03030", "#f0d020", "#2060e0", "#20a060", "#f08020", "#a040c0", "#f0f0f0", "#40c0e0"];
  for (let i = n - 1; i >= 0; i--) {
    const born = i === k.passed - 1 ? Math.min(1, k.since * 2) : 1;
    const bunch = cl > 0.5 ? 0.6 : 1;
    const x = w * (0.66 - i * 0.05 * bunch) - (1 - born) * 60 + (k.still ? 0 : Math.sin(k.sec * 0.8 + i * 1.7) * 4) + cam;
    const y = h * (0.92 - (i % 3) * 0.05);
    const pedal = k.still ? 0 : Math.floor(k.sec * 6 + i) % 2;
    k.g.strokeStyle = "#1a1a1a";
    k.g.lineWidth = 2;
    for (const wx of [-11, 11]) {
      k.g.beginPath();
      k.g.arc(x + wx, y - 7, 7, 0, Math.PI * 2);
      k.g.stroke();
    }
    k.line(x - 11, y - 7, x + 2, y - 16, "#6a6a6a", 2);
    k.line(x + 2, y - 16, x + 11, y - 7, "#6a6a6a", 2);
    lit(k, x, y - 10 + pedal, RIDER, { h: jerseys[(i + 3) % 8], s: "#e8c0a0", j: jerseys[i % 8], l: "#2a2a2a" }, 2, false, "rgba(255,240,200,0.9)", 0, -1);
  }
};
