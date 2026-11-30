/** The world of wtc2f12. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { DANCER, parquet, PARTNER, wallpaper } from "../sprites.ts";

// D660: The Masquerade. A ballroom in three depths: the mirrored far wall, the chandeliers hung over the floor,
// the parquet in perspective with the dancers waltzing in pairs, masked. The drama: each entry a dancer unmasks; the
// fan opens at each cadence; at the climax the chandeliers blaze and all the masks come off at once.
export const wtc2f12: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 31);
  const cl = k.climax;
  k.vgrad(0, h * 0.62, [[0, "#3a1a30"], [1, "#5a2a40"]]);
  fillTex(k, texture(k, "paper", 24, wallpaper), 0, 0, w, h * 0.62, cam * 0.3);
  // the mirrors on the far wall
  for (let i = 0; i < 5; i++) {
    const x = w * (0.12 + i * 0.18) + cam * 0.3;
    k.R(x, h * 0.16, 30, h * 0.4, "#c09040");
    k.vgrad(h * 0.18, h * 0.36, [[0, "#6a5a7a"], [1, "#3a2a4a"]], x + 2, 26);
    k.line(x + 6, h * 0.2, x + 14, h * 0.5, "rgba(255,255,255,0.15)", 2);
  }
  // the parquet in perspective
  k.vgrad(h * 0.62, h * 0.38, [[0, "#6a4024"], [1, "#3a2414"]]);
  fillTex(k, texture(k, "parquet", 16, parquet), 0, h * 0.62, w, h * 0.38, cam);
  // the chandeliers
  const blaze = 0.3 + 0.7 * cl;
  for (const x0 of [0.3, 0.5, 0.7]) {
    const x = w * x0 + cam * 0.8;
    k.line(x, 0, x, h * 0.1, "rgba(200,170,90,0.8)");
    k.g.strokeStyle = "#c0a050";
    k.g.lineWidth = 2;
    k.g.beginPath();
    k.g.arc(x, h * 0.1, 14, 0, Math.PI);
    k.g.stroke();
    for (let j = -3; j <= 3; j++) {
      const cx = x + j * 4.5;
      const cy = h * 0.1 + Math.sqrt(Math.max(0, 196 - (j * 4.5) ** 2)) - 2;
      k.R(cx, cy - 3, 1, 3, "#f0e8d0");
      k.R(cx, cy - 5, 1, 2, "#ffe08a");
    }
    light(k, x, h * 0.16, 30 + 40 * cl, [255, 220, 150], 0.25 * blaze);
    for (let d = 0; d < 6; d++) k.R(x - 12 + d * 5, h * 0.2 + (d % 2) * 3, 1, 2, "rgba(220,240,255,0.7)");
  }
  // the dancers waltzing in pairs; one unmasks per entry
  const off = Math.min(10, k.passed) + (cl > 0.5 ? 10 : 0);
  const gowns = ["#c03a5a", "#3a6ac0", "#e0b040", "#5aa070", "#a050c0"];
  for (let i = 0; i < 5; i++) {
    const a = k.t * 0.5 + (i * Math.PI * 2) / 5;
    const x = w * 0.5 + Math.cos(a) * w * 0.2 + cam * 1.1;
    const y = h * 0.86 + Math.sin(a) * h * 0.06;
    const sc = y > h * 0.86 ? 2 : 2;
    const maskA = off > i * 2 ? "#f0c8a0" : ["#f0d040", "#e8e8f0", "#c03040"][i % 3];
    const maskB = off > i * 2 + 1 ? "#f0c8a0" : ["#e8e8f0", "#c03040", "#f0d040"][i % 3];
    lit(k, x - 7, y, DANCER, { h: "#3a2010", m: maskA, s: "#f0c8a0", g: gowns[i] }, sc, false, "rgba(255,220,160,0.8)", 0, -1);
    lit(k, x + 7, y, PARTNER, { h: "#1a1010", m: maskB, s: "#f0c8a0", k: "#141018", w: "#f0f0f0", b: "#0a0808" }, sc, true, "rgba(255,220,160,0.8)", 0, -1);
  }
  k.atCadences((x) => {
    for (let j = 0; j < 7; j++) {
      const a = Math.PI + (j * Math.PI) / 6;
      k.line(x, h * 0.62, x + Math.cos(a) * 14, h * 0.62 + Math.sin(a) * 14, "rgba(230,200,120,0.7)", 2);
    }
  });
  if (cl > 0.01) light(k, w * 0.5, h * 0.2, w * 0.5, [255, 220, 150], 0.2 * cl);
};
