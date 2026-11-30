/** The world of wtc1f13. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { fillTex, light, specks, sprite, sway, texture, type World } from "../draw.ts";
import { caustic, FISH } from "../sprites.ts";
import { hash, wrap } from "../kit.ts";

// D659: The Aquarium. A tank in three depths: the back glass's blue, the light from the surface rippling down in
// caustics and shafts, rocks and weed swaying, the gravel; the glass's reflection nearest. The drama: each entry a
// new fish swims in, the tank filling; bubbles rise thicker in the strettos; at the climax a great school turns as
// one in a shaft of light from the surface.
export const wtc1f13: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 27);
  const cl = k.climax;
  k.vgrad(0, h, [[0, "#1a6a7a"], [0.5, "#0e4058"], [1, "#081e30"]]);
  fillTex(k, texture(k, "caustic", 48, caustic), 0, 0, w, h * 0.7, k.t * 4, k.t * 2);
  for (let i = 0; i < 5; i++) {
    const x = w * (0.15 + i * 0.18) + Math.sin(k.t * 0.2 + i) * 10;
    k.g.fillStyle = `rgba(200,250,240,${0.05 + 0.08 * (i === 2 ? cl : 0)})`;
    k.g.beginPath();
    k.g.moveTo(x - 6, 0);
    k.g.lineTo(x + 6, 0);
    k.g.lineTo(x + 30, h);
    k.g.lineTo(x + 6, h);
    k.g.fill();
  }
  k.R(0, 0, w, 3, "rgba(220,255,250,0.35)");
  // the far rocks and weed
  k.g.save();
  k.g.translate(cam * 0.4, 0);
  for (let i = 0; i < 8; i++) k.disc(w * (0.05 + i * 0.13), h * 0.96, 14 + hash(i) * 12, "#0a2a34");
  k.g.restore();
  for (let i = 0; i < 16; i++) {
    const x = w * (0.04 + i * 0.062) + cam * 0.8;
    const hh = h * (0.2 + 0.25 * hash(i + 3));
    for (let s2 = 0; s2 < hh; s2 += 3) k.R(x + (k.still ? 0 : Math.sin(k.sec * 1.2 + s2 * 0.08 + i) * (s2 / hh) * 5), h - s2, 2, 3, i % 3 ? "#2a7a4a" : "#4a8a3a");
  }
  // the fish: one per entry; at the climax the school turning in the light
  const school = cl;
  if (school > 0.01) light(k, w * 0.5, h * 0.3, h * 0.7, [190, 250, 240], 0.25 * school);
  const nf = Math.min(18, k.passed * 2) + Math.round(14 * school);
  const cols = ["#f08a30", "#f0d040", "#e04a60", "#60c0f0", "#c0a0f0"];
  for (let i = 0; i < nf; i++) {
    const dir = school > 0.5 ? 1 : i % 2 ? -1 : 1;
    const cx = school > 0.5 ? w * 0.5 + Math.cos(k.t * 0.6 + i * 0.2) * w * 0.18 : w * 0.22 + wrap(dir * k.t * (8 + (i % 5) * 2) + hash(i) * w, w * 0.56);
    const cy = school > 0.5 ? h * 0.42 + Math.sin(k.t * 0.6 + i * 0.2) * h * 0.18 : h * (0.2 + 0.55 * hash(i + 9)) + Math.sin(k.t + i) * 3;
    const flip = school > 0.5 ? Math.sin(k.t * 0.6 + i * 0.2) > 0 : dir < 0;
    sprite(k, cx + cam * 0.8, cy, FISH, { f: cols[i % 5], k: "#101010", t: cols[(i + 2) % 5] }, 2, flip);
  }
  // the bubbles, thicker in the strettos
  for (let i = 0; i < 8 + 20 * k.stretto; i++) {
    const u = wrap(k.t * 0.25 + hash(i), 1);
    k.disc(w * (0.3 + 0.4 * hash(i + 4)) + Math.sin(u * 12 + i) * 2, h * (1 - u), 1 + hash(i) * 1.5, "rgba(220,250,255,0.5)");
  }
  // the gravel and the glass
  k.R(0, h * 0.94, w, h * 0.06, "#c0a070");
  fillTex(k, texture(k, "rock", 48, specks(["rgba(0,0,0,0.35)", "rgba(120,60,50,0.25)", "rgba(60,24,24,0.4)"], 260, 3, 2, 1)), 0, h * 0.94, w, h * 0.06);
  k.g.fillStyle = "rgba(255,255,255,0.04)";
  k.g.beginPath();
  k.g.moveTo(w * 0.7 + cam * 2, 0);
  k.g.lineTo(w * 0.78 + cam * 2, 0);
  k.g.lineTo(w * 0.62 + cam * 2, h);
  k.g.lineTo(w * 0.54 + cam * 2, h);
  k.g.fill();
};
