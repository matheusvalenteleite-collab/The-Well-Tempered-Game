/** The world of wtc2f01. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { light, lit, sway, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { RUNNER_A, RUNNER_B } from "../sprites.ts";

// ---- BOOK II ----
// D663 (design studio, the pilots polished to D656's bar): The Olympian. A packed stadium at night in three depths:
// the floodlight towers and their cones, the stands with the crowd (filling as the entries pile up) and the flags,
// the track near in perspective with its lanes. The runners as sprites, the subject in gold in front. The drama (D479):
// every entry sends one more runner onto the track and the stands fill; at the climax the crowd rises, arms up, under
// full floodlights.
export const wtc2f01: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 29);
  const rise = k.climax;
  k.vgrad(0, h, [[0, "#070a1c"], [1, "#141a2c"]]);
  k.stars(30, 0, 0.25);
  const fill = Math.min(1, 0.25 + (0.75 * k.passed) / Math.max(1, k.ents.length));
  // the stands: tiers, the crowd as heads and shirts, flags
  k.g.save();
  k.g.translate(cam * 0.5, 0);
  for (let r = 0; r < 6; r++) k.R(-10, h * (0.24 + r * 0.065), w + 20, h * 0.065, r % 2 ? "#1e2232" : "#242838");
  for (let r = 0; r < 6; r++) for (let x = 2; x < w; x += 5) {
    const hx = hash(x * 3 + r * 17);
    if (hx > fill) continue;
    const up = rise > 0.3 && hash(x + r) > 0.4 && !k.still ? Math.round(Math.abs(Math.sin(k.sec * 3 + x)) * 2 * rise) : 0;
    const y = h * (0.25 + r * 0.065) - up;
    k.R(x, y + 2, 3, 3, ["#c03a3a", "#3a6ac0", "#e0c040", "#e8e8e8", "#3a9a5a"][Math.floor(hash(x + r * 7) * 5)]);
    k.R(x + 0.5, y, 2, 2, "#d8b090");
    if (up) k.R(x + 1, y - 3, 1, 3, "#d8b090");
  }
  for (let i = 0; i < 5; i++) {
    const fx = w * (0.18 + i * 0.16);
    const wave = k.still ? 0 : Math.sin(k.sec * 2 + i) * 2;
    k.R(fx, h * 0.12, 1, 14, "#8a8a9a");
    k.R(fx + 1, h * 0.12 + wave * 0.3, 8, 5, ["#c03a3a", "#3a6ac0", "#e0c040", "#3a9a5a", "#e8e8e8"][i]);
  }
  k.g.restore();
  // the floodlights and their cones
  for (const x of [0.12, 0.88]) {
    const fx = w * x + cam * 0.3;
    k.R(fx - 1, h * 0.02, 3, h * 0.3, "#3a3a4a");
    k.R(fx - 7, h * 0.02, 15, 6, "#4a4a5a");
    for (let i = 0; i < 4; i++) k.R(fx - 6 + i * 4, h * 0.03, 2, 3, "#fffbe8");
    light(k, fx, h * 0.04, 30 + 30 * rise, [250, 245, 220], 0.35 + 0.3 * rise);
    k.g.fillStyle = `rgba(250,245,220,${0.04 + 0.05 * rise})`;
    k.g.beginPath();
    k.g.moveTo(fx - 6, h * 0.05);
    k.g.lineTo(fx + 6, h * 0.05);
    k.g.lineTo(w * 0.5 + (x < 0.5 ? 40 : -40), h);
    k.g.lineTo(w * 0.5 + (x < 0.5 ? -80 : 80), h);
    k.g.fill();
  }
  // the track in perspective, its lanes
  k.R(0, h * 0.64, w, 3, "#e8e8e8");
  k.vgrad(h * 0.65, h * 0.35, [[0, "#a84a3a"], [1, "#c05a44"]]);
  for (let i = 1; i < 5; i++) k.R(0, h * (0.65 + i * 0.07 + i * i * 0.004), w, 1, "rgba(250,245,235,0.55)");
  for (let x = -wrap(k.bar * k.pxBar * 1.2, 34); x < w; x += 34) k.R(x, h * 0.65, 1, h * 0.35, "rgba(250,245,235,0.2)");
  // the runners: the subject in gold, one more per entry
  const n = Math.min(10, k.passed);
  for (let i = n - 1; i >= 0; i--) {
    const lane = i % 4;
    const speed = 22 + hash(i) * 8;
    const x = wrap(k.t * speed + hash(i + 9) * w - i * 18, w + 30) - 15;
    const y = h * (0.73 + lane * 0.075);
    const born = i === k.passed - 1 ? Math.min(1, k.since * 2) : 1;
    const stride = !k.still && Math.floor(k.t * 8 + i) % 2 === 0;
    const jer = i === 0 ? "#f0d040" : ["#e04a4a", "#4a8ae0", "#4ac08a", "#e08a3a", "#b04ae0"][i % 5];
    if (born > 0.1) lit(k, x, y, stride ? RUNNER_A : RUNNER_B, { h: "#2a1a10", s: "#d8a880", j: jer, l: "#d8a880" }, 2, false, "rgba(250,245,220,0.9)", 0, -1);
  }
  if (k.rest > 0.1) light(k, w * 0.5, h * 0.3, 40, [255, 215, 100], 0.4 * k.rest);
};
