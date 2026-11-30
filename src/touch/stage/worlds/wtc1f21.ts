/** The world of wtc1f21. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { light, lit, sway, type World } from "../draw.ts";
import { PUPPET_A, PUPPET_B } from "../sprites.ts";

// D659: The Marionettes. A puppet theatre in three depths: the painted backdrop (a village), the little stage and
// its gilt frame, the strings running up into the dark; the puppets as jointed sprites dancing on the beat. The
// drama: each entry a puppet joins the dance, its strings lit; at the climax all the puppets in a line, bowing, the
// spotlight full.
export const wtc1f21: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 33);
  const cl = k.climax;
  k.vgrad(0, h, [[0, "#20101a"], [1, "#100810"]]);
  // the backdrop: a painted village
  const BX = w * 0.24 + cam * 0.4, BY = h * 0.2, BW = w * 0.52, BH = h * 0.6;
  k.vgrad(BY, BH, [[0, "#6a8ac0"], [1, "#c0d0a0"]], BX, BW);
  for (let i = 0; i < 6; i++) {
    const hx = BX + 8 + i * (BW / 6);
    k.R(hx, BY + BH * 0.55, 18, BH * 0.3, ["#d0a080", "#e0c090", "#c08070"][i % 3]);
    k.tri(hx + 9, BY + BH * 0.55, 22, 10, "#8a3a30");
  }
  k.R(BX, BY + BH * 0.85, BW, BH * 0.15, "#7a9a5a");
  // the stage floor and the spotlight
  k.R(BX - 10, h * 0.8, BW + 20, h * 0.06, "#5a3a24");
  light(k, w * 0.5, h * 0.7, w * (0.2 + 0.2 * cl), [255, 230, 180], 0.2 + 0.25 * cl);
  // the puppets, one per entry, dancing on the beat; bowing in a line at the climax
  const n = Math.min(6, Math.max(1, k.passed));
  const beat = k.still ? 0 : Math.floor(k.bar * 2) % 2;
  const robes = ["#c03a3a", "#3a5ac0", "#c0a03a", "#3a9a5a", "#9a3ac0", "#e07030"];
  for (let i = 0; i < n; i++) {
    const born = i === k.passed - 1 ? Math.min(1, k.since * 2) : 1;
    const x = cl > 0.5 ? w * (0.3 + i * 0.08) : w * (0.32 + (i % 3) * 0.16 + (i >= 3 ? 0.08 : 0)) + Math.sin(k.bar * Math.PI + i) * 4;
    const lift = cl > 0.5 ? 0 : Math.abs(Math.sin(k.bar * Math.PI + i)) * 6;
    const y = h * 0.82 - lift - (1 - born) * 30;
    const strings = `rgba(240,240,220,${0.25 + 0.35 * born})`;
    k.line(x + cam * 0.8, 0, x + cam * 0.8, y - 22, strings);
    k.line(x - 8 + cam * 0.8, 0, x - 8 + cam * 0.8, y - 16, strings);
    k.line(x + 8 + cam * 0.8, 0, x + 8 + cam * 0.8, y - 16, strings);
    k.R(x - 10 + cam * 0.8, h * 0.04, 20, 2, "#6a4a2a");
    const bow = cl > 0.5 && !k.still && Math.sin(k.sec * 1.2) > 0;
    lit(k, x + cam * 0.8, y + (bow ? 3 : 0), (beat + i) % 2 && !cl ? PUPPET_B : PUPPET_A, { h: ["#3a2a1a", "#d8b060", "#1a1010"][i % 3], s: "#f0d0b0", k: "#201010", c: robes[i], d: "#2a1a10", b: "#1a1010" }, 2, i % 2 === 1, "rgba(255,240,200,0.9)", 0, -1);
  }
  // the gilt frame and the dark around it
  k.g.strokeStyle = "#c09040";
  k.g.lineWidth = 4;
  k.g.strokeRect(BX - 12, BY - 12, BW + 24, h * 0.86 - BY + 12);
  k.g.strokeStyle = "rgba(255,230,160,0.5)";
  k.g.lineWidth = 1;
  k.g.strokeRect(BX - 14, BY - 14, BW + 28, h * 0.86 - BY + 16);
  k.vgrad(h * 0.86, h * 0.14, [[0, "#3a1a10"], [1, "#1a0a08"]]);
};
