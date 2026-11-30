/** The world of wtc2f20. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, light, skyline, stone, sway, texture, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { cobbles } from "../sprites.ts";

// D661: The Earthquake. A city street at dusk in three depths: the far towers, the houses along the street with
// their windows, the cobbled road near with the crack running along it; a street lamp. The drama: each entry the
// crack lengthens and a building leans (slowly, never a shake); at the climax the street splits wide, dust rising; at
// the last chord stillness, the sun through the dust.
export const wtc2f20: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 33);
  const cl = k.climax;
  k.sky([40, 36, 40], [120, 90, 70], [30, 20, 24], [140, 80, 60]);
  if (k.rest > 0.01) light(k, w * 0.6, h * 0.3, w * 0.5, [255, 210, 150], 0.35 * k.rest);
  skyline(k, 0.56, 0.02, "rgba(50,42,44,1)", 0.5);
  // the houses: one more leaning per entry
  const lean = Math.min(8, k.passed);
  for (let i = 0; i < 6; i++) {
    const x = w * (0.08 + i * 0.15) + cam * 0.7;
    const hh = h * (0.34 + 0.12 * hash(i + 4));
    const a = i < lean ? (i % 2 ? 1 : -1) * (0.02 + 0.02 * Math.min(1, (i === lean - 1 ? k.since : 1) * 2) + 0.04 * cl) : 0;
    k.g.save();
    k.g.translate(x + w * 0.06, h * 0.8);
    k.g.rotate(a);
    k.R(-w * 0.06, -hh, w * 0.12, hh, i % 2 ? "#5a4a44" : "#4a3e3c");
    fillTex(k, texture(k, "stone", 40, stone), -w * 0.06, -hh, w * 0.12, hh);
    k.tri(0, -hh, w * 0.13, 10, "#3a2e2c");
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) k.R(-w * 0.04 + c * 16, -hh + 10 + r * 16, 6, 8, hash(i * 4 + r * 2 + c) > 0.5 ? "#e0b070" : "#2a2224");
    k.g.restore();
  }
  // the road and the crack
  k.R(0, h * 0.8, w, h * 0.2, "#4a4446");
  fillTex(k, texture(k, "cobbles", 24, cobbles), 0, h * 0.8, w, h * 0.2, cam);
  const gap = 2 + 10 * cl;
  k.g.fillStyle = "#0a0808";
  k.g.beginPath();
  let x = w * 0.05;
  const pts: [number, number][] = [];
  for (let i = 0; i <= Math.min(k.passed * 3, 44); i++, x += 8) pts.push([x + cam, h * 0.89 + (hash(i) - 0.5) * 10]);
  if (pts.length > 1) {
    k.g.moveTo(pts[0][0], pts[0][1]);
    pts.forEach(([px, py]) => k.g.lineTo(px, py - gap / 2));
    for (let i = pts.length - 1; i >= 0; i--) k.g.lineTo(pts[i][0], pts[i][1] + gap / 2);
    k.g.fill();
  }
  if (cl > 0.01 && k.rest < 0.5) for (let i = 0; i < 10; i++) {
    const u = wrap(k.t * 0.15 + hash(i), 1);
    k.glow(w * (0.2 + 0.6 * hash(i * 3)), h * (0.88 - 0.4 * u), 10 + 20 * u, [170, 150, 130], 0.25 * cl * (1 - u));
  }
  // the lamp, leaning with the street
  k.g.save();
  k.g.translate(w * 0.72 + cam * 1.2, h * 0.8);
  k.g.rotate(-0.04 * lean);
  k.R(-1, -42, 3, 42, "#1e1a1c");
  light(k, 0, -44, 18, [255, 210, 140], 0.4);
  k.g.restore();
};
