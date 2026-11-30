/** The world of wtc1f19. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, lit, specks, sway, texture, type World } from "../draw.ts";
import { COMIC, wallpaper } from "../sprites.ts";
import { hash, wrap } from "../kit.ts";

// D662: The Three Stooges. A silent film in sepia in three depths: the painted set of a kitchen (shelves, a stove,
// a window), the three slapstick comedians in bowlers and braces, the film's grain and scratches over all; the
// projector's beam seen in the dust. No flicker (no strobe): the age shows in the scratches running. The drama: each
// entry a pie flies across the film; the reel's scratches run faster as entries pile up; at the climax a full pie
// fight, three faces covered, the projector beam bright.
export const wtc1f19: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 31);
  const cl = k.climax;
  k.vgrad(0, h, [[0, "#6a5a40"], [1, "#4a3e2c"]]);
  fillTex(k, texture(k, "paper", 24, wallpaper), 0, 0, w, h * 0.8, cam * 0.3);
  // the set: shelves with pots, a stove, a window
  k.R(w * 0.24 + cam * 0.4, h * 0.2, w * 0.18, 3, "#3a2e20");
  for (let i = 0; i < 6; i++) k.R(w * 0.25 + cam * 0.4 + i * 12, h * 0.2 - 8, 8, 8, "#2e2418");
  k.R(w * 0.62 + cam * 0.4, h * 0.1, 40, 36, "#3a2e20");
  k.R(w * 0.62 + cam * 0.4 + 3, h * 0.1 + 3, 34, 30, "#a89878");
  k.R(w * 0.62 + cam * 0.4 + 19, h * 0.1 + 3, 2, 30, "#3a2e20");
  k.R(0, h * 0.8, w, h * 0.2, "#3a3020");
  for (let x = 0; x < w; x += 12) k.R(x + wrap(cam, 12), h * 0.8, 1, h * 0.2, "rgba(0,0,0,0.25)");
  // the three comedians; their faces covered as the pies land
  const pies = Math.min(12, k.passed) + (cl > 0.5 ? 12 : 0);
  const xs = [0.36, 0.5, 0.64];
  for (let i = 0; i < 3; i++) {
    const x = w * xs[i] + cam * 0.9 + (k.still ? 0 : Math.sin(k.sec * 1.3 + i * 2) * 3);
    const covered = pies > i * 3 + 2;
    const pal = { h: ["#2a2420", "#4a4038", "#1a1612"][i], s: covered ? "#f4f0e4" : "#d8c8a8", k: covered ? "#f4f0e4" : "#2a2420", w: "#e8e0d0", b: "#1a1612" };
    lit(k, x, h * 0.86, COMIC, pal, 2, i === 2, "rgba(255,248,230,0.8)", 0, -1);
  }
  // the pie in flight at each entry
  if (k.since < 0.6 || cl > 0.5) {
    const nfly = cl > 0.5 ? 3 : 1;
    for (let j = 0; j < nfly; j++) {
      const u = cl > 0.5 ? wrap(k.t * 0.8 + j / 3, 1) : k.since / 0.6;
      const from = w * (j % 2 ? 0.7 : 0.3), to = w * xs[(k.passed + j) % 3];
      const px = from + (to - from) * u, py = h * 0.6 - Math.sin(u * Math.PI) * 30;
      k.disc(px, py, 4, "#f4f0e4");
      k.R(px - 4, py + 1, 8, 2, "#c0a070");
    }
  }
  // the projector's beam, brighter at the climax; the grain and the scratches running
  k.g.fillStyle = `rgba(255,248,220,${0.04 + 0.1 * cl})`;
  k.g.beginPath();
  k.g.moveTo(w * 0.5 - 6, 0);
  k.g.lineTo(w * 0.5 + 6, 0);
  k.g.lineTo(w, h);
  k.g.lineTo(0, h);
  k.g.fill();
  fillTex(k, texture(k, "grain", 48, specks(["rgba(0,0,0,0.3)", "rgba(255,240,210,0.2)"], 300, 61)), 0, 0, w, h, k.still ? 0 : Math.floor(k.sec * 8) * 17, k.still ? 0 : Math.floor(k.sec * 8) * 23);
  const run = 1 + Math.min(2, k.passed * 0.15);
  for (let i = 0; i < 3; i++) k.R(wrap(hash(i) * w + (k.still ? 0 : k.sec * 3 * run * (i + 1)), w), 0, 1, h, "rgba(255,248,230,0.18)");
  k.vgrad(0, h, [[0, "rgba(60,40,20,0.12)"], [0.5, "rgba(60,40,20,0)"], [1, "rgba(60,40,20,0.2)"]]);
};
