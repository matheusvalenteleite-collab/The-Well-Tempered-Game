/** The world of wtc2f24. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { arches, fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { DANCER, parquet, PARTNER, wallpaper } from "../sprites.ts";

// D661: The Last Dance. A ballroom emptying in three depths: the arches and the tall dark windows, the candles in
// their sconces going out, the floor with the couples; the light gathering as it fades. The drama: each entry a
// couple leaves the ballroom and a candle goes out; at the climax the last couple dances alone in one candle's pool
// of light; at the last chord darkness, and the image held.
export const wtc2f24: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 41);
  const cl = k.climax;
  const n = 9;
  const left = Math.max(1, n - k.passed);
  k.vgrad(0, h * 0.84, [[0, "#241828"], [1, "#342438"]]);
  fillTex(k, texture(k, "paper", 24, wallpaper), 0, 0, w, h * 0.84, cam * 0.3);
  arches(k, "rgba(14,8,14,0.85)", 4);
  for (let i = 0; i < 3; i++) {
    const x = w * (0.3 + i * 0.2) + cam * 0.3;
    k.R(x - 8, h * 0.14, 16, h * 0.4, "#141228");
    k.disc(x, h * 0.14, 8, "#141228");
    for (let s2 = 0; s2 < 3; s2++) k.R(x - 6 + s2 * 5, h * 0.2 + s2 * 9, 1, 1, "rgba(255,250,220,0.6)");
  }
  // the sconces, one going out per entry
  for (let i = 0; i < n; i++) {
    const x = w * (0.1 + (0.8 * i) / (n - 1)) + cam * 0.5;
    const on = i < left || (cl > 0.5 && i === 4);
    k.R(x - 3, h * 0.42, 7, 2, "#8a7040");
    k.R(x - 1, h * 0.42 - 6, 3, 6, "rgba(230,220,200,0.85)");
    if (on) {
      const fl = k.still ? 0 : Math.sin(k.sec * 8 + i) * 0.5;
      light(k, x, h * 0.42 - 8, 16, [255, 190, 100], 0.35 * (1 - k.rest));
      k.R(x + fl, h * 0.42 - 9, 2, 3, "#ffe08a");
    } else if (!k.still && i === left && k.since < 1.5) k.glow(x, h * 0.42 - 12 - k.since * 8, 4, [200, 200, 210], 0.3 * (1 - k.since / 1.5));
  }
  k.R(0, h * 0.84, w, h * 0.16, "#3a2414");
  fillTex(k, texture(k, "parquet", 16, parquet), 0, h * 0.84, w, h * 0.16, cam);
  // the couples, one leaving per entry; the last alone in one pool of light
  const couples = cl > 0.5 ? 1 : Math.max(1, 6 - k.passed);
  const gowns = ["#c03a5a", "#3a6ac0", "#e0b040", "#5aa070", "#a050c0", "#e07030"];
  if (cl > 0.01) {
    k.R(0, 0, w, h, `rgba(0,0,0,${0.35 * cl})`);
    light(k, w * 0.5, h * 0.84, 50, [255, 200, 120], 0.45 * cl * (1 - k.rest));
  }
  for (let i = 0; i < couples; i++) {
    const a = k.t * 0.5 + (i * Math.PI * 2) / couples;
    const r = couples === 1 ? 6 : w * 0.18;
    const x = w * 0.5 + Math.cos(a) * r + cam * 1.1;
    const y = h * 0.92 + Math.sin(a) * (couples === 1 ? 2 : h * 0.04);
    lit(k, x - 7, y, DANCER, { h: "#3a2010", m: "#f0c8a0", s: "#f0c8a0", g: gowns[i] }, 2, false, "rgba(255,210,150,0.8)", 0, -1);
    lit(k, x + 7, y, PARTNER, { h: "#1a1010", m: "#f0c8a0", s: "#f0c8a0", k: "#141018", w: "#f0f0f0", b: "#0a0808" }, 2, true, "rgba(255,210,150,0.8)", 0, -1);
  }
  if (k.rest > 0.01) k.R(0, 0, w, h, `rgba(0,0,0,${0.6 * k.rest})`);
};
