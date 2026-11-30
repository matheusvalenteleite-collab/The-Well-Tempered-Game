/** The world of wtc1f01. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, light, lit, sprite, sway, texture, type World } from "../draw.ts";
import { SINGER, velvet } from "../sprites.ts";
import { hash, wrap } from "../kit.ts";

export const SOLDIER = ["..hhh..", ".hhhhh.", "..sss..", ".ccccc.", "sccccc.", ".ccccc.", ".cc.cc.", ".b...b."] as const;

// D658 (design studio, the art upgrade, batch 1): The Canon. A concert stage in three depths: the velvet back wall
// and the proscenium's gilt arch, the curtains in their folds with the gold fringe, the boards in perspective, the
// footlights, and the audience's heads in silhouette nearest. The drama (D654): each entry a singer steps into a
// spotlight and stays lit; from the fifth entry the chorus comes in from the wings; at the climax the whole stage lit,
// the fringe glowing, the lead centre.
export const wtc1f01: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 33);
  const cl = k.climax;
  const floorY = h * 0.72;
  k.vgrad(0, floorY, [[0, "#2a0c14"], [1, "#4a1620"]]);
  fillTex(k, texture(k, "velvet", 24, velvet), 0, 0, w, floorY, cam * 0.3);
  light(k, w * 0.5, floorY - 30, w * 0.4, [255, 200, 150], 0.12 + 0.3 * cl);
  // the boards in perspective
  k.vgrad(floorY, h - floorY, [[0, "#5a3a26"], [1, "#2a1a12"]]);
  for (let i = -8; i <= 8; i++) k.line(w * 0.5 + i * 18 + cam * 0.5, floorY, w * 0.5 + i * 40 + cam * 1.2, h, "rgba(0,0,0,0.25)", 1);
  // the chorus from the wings, one per entry after the fourth
  const chorus = Math.min(8, Math.max(0, k.passed - 4)) + (cl > 0.5 ? 8 : 0);
  for (let i = 0; i < Math.min(8, chorus); i++) {
    const born = i === chorus - 1 && cl <= 0.5 ? Math.min(1, k.since * 2) : 1;
    const side = i % 2 ? 1 : -1;
    const x = w * (0.5 + side * (0.08 + 0.05 * Math.floor(i / 2))) + side * (1 - born) * 60 + cam * 0.5;
    sprite(k, x, floorY - 2, SINGER, { h: "#2a1a14", s: "#c8a080", m: "#c8a080", w: "#c8c0b0", r: "#4a3040", d: "#2a1a24", b: "#140c0c" }, 1);
  }
  // the spotlights and their singers: one per entry, lit and staying lit
  const lead = Math.min(4, k.passed);
  for (let i = 0; i < 4; i++) {
    const x = w * (0.32 + i * 0.12) + cam * 0.6;
    const on = k.passed > i || cl > 0.5;
    const step = on ? Math.min(1, (i === k.passed - 1 ? k.since : 1) * 2) : 0;
    if (on) {
      k.g.fillStyle = `rgba(255,236,190,${0.07 + 0.05 * cl})`;
      k.g.beginPath();
      k.g.moveTo(x - 4, 0);
      k.g.lineTo(x + 4, 0);
      k.g.lineTo(x + 20, floorY + 10);
      k.g.lineTo(x - 20, floorY + 10);
      k.g.fill();
      k.g.fillStyle = `rgba(255,236,190,${0.18 + 0.1 * cl})`;
      k.g.beginPath();
      k.g.ellipse(x, floorY + 10, 20, 4, 0, 0, Math.PI * 2);
      k.g.fill();
      for (let d = 0; d < 4; d++) {
        const u = wrap(k.t * 0.05 + hash(d + i * 7), 1);
        k.R(x - 10 + 20 * hash(d * 3 + i), u * floorY, 1, 1, "rgba(255,240,210,0.5)");
      }
    }
    const sing = on && !k.still && Math.sin(k.sec * 2.2 + i * 1.3) > 0;
    const centre = cl > 0.5 && i === 0;
    const sx = centre ? w * 0.5 + cam * 0.6 : x;
    const robe = ["#8a2a3a", "#2a4a8a", "#6a5a2a", "#3a6a4a"][i];
    const pal = { h: "#2a1a14", s: on ? "#f0c8a0" : "#3a2a24", m: sing ? "#3a0a10" : on ? "#f0c8a0" : "#3a2a24", w: on ? "#f0ece0" : "#2a2424", r: on ? robe : "#241a20", d: on ? "#20141c" : "#140c12", b: "#140c0c" };
    if (on) lit(k, sx, floorY + 10 + 6 * step, SINGER, pal, 2, false, "rgba(255,240,210,0.8)", 0, -1);
    else sprite(k, sx, floorY + 8, SINGER, pal, 2);
  }
  // the curtains, the proscenium's gilt arch, the fringe
  const fr = 0.35 + 0.15 * Math.min(1, lead / 4) + 0.5 * cl;
  for (const sd of [-1, 1]) {
    const cx = sd < 0 ? cam * 0.9 : w - w * 0.2 + cam * 0.9;
    k.vgrad(0, h, [[0, "#6a0e1a"], [1, "#3a0610"]], cx, w * 0.2);
    fillTex(k, texture(k, "velvet", 24, velvet), cx, 0, w * 0.2, h, (k.still ? 0 : Math.sin(k.sec * 0.6) * 2) + cam * 0.9);
    k.R(sd < 0 ? cx + w * 0.2 - 2 : cx, 0, 2, h, "rgba(255,200,120,0.25)");
  }
  k.vgrad(0, h * 0.12, [[0, "#5a0a16"], [1, "#3a0610"]]);
  fillTex(k, texture(k, "velvet", 24, velvet), 0, 0, w, h * 0.12, cam * 0.9);
  for (let x = 0; x < w; x += 4) k.R(x + wrap(cam, 4), h * 0.12, 2, 3 + (x % 8 ? 0 : 2), `rgba(240,190,90,${fr})`);
  if (cl > 0.01) light(k, w * 0.5, h * 0.12, w * 0.5, [255, 200, 110], 0.2 * cl);
  // the footlights and the audience's heads, nearest
  for (let x = w * 0.08; x < w * 0.95; x += 18) {
    light(k, x + cam * 1.4, h * 0.97, 16, [255, 210, 140], 0.25 + 0.05 * Math.sin(k.t * 3 + x));
  }
  for (let i = 0; i < 16; i++) {
    const x = (i + 0.5) * (w / 16) + cam * 2;
    const bob = k.still ? 0 : Math.sin(k.sec * 0.8 + i * 1.7) * 0.8;
    k.disc(x, h + 2 + bob, 9, "#0a0608");
    k.disc(x, h - 9 + bob, 5, "#0a0608");
  }
};
