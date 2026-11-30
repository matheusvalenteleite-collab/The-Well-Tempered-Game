/** The world of wtc2f18. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, lit, stone, sway, texture, type World } from "../draw.ts";
import { DANCER, FIDDLER, panels, PERSON } from "../sprites.ts";

// D661 (design studio, the art upgrade, batch 4): The Gigue. A tavern in three depths: the beams and the plastered
// wall, the hearth with its fire, the barrels; lanterns swinging from the beams; the fiddler on his barrel, bowing on
// the beat, the dancers hopping round him. The drama: each entry another dancer joins the floor and the lanterns
// swing wider; at the climax the whole tavern dancing round the fiddler, the hearth blazing.
export const wtc2f18: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 27);
  const cl = k.climax;
  const grow = Math.min(1, k.passed / Math.max(1, k.ents.length));
  k.vgrad(0, h, [[0, "#3a2418"], [1, "#4a3020"]]);
  fillTex(k, texture(k, "stone", 40, stone), 0, 0, w, h * 0.8, cam * 0.3);
  // the hearth and its fire
  const HX = w * 0.68 + cam * 0.5, HY = h * 0.78;
  k.R(HX - 26, HY - 46, 52, 46, "#2a1a14");
  k.R(HX - 20, HY - 34, 40, 34, "#120806");
  const fh = 12 + 10 * grow + 18 * cl;
  for (const [sw2, sh2, c] of [[1, 1, "rgba(200,50,30,0.8)"], [0.7, 0.75, "rgba(255,130,40,0.9)"], [0.4, 0.5, "rgba(255,220,100,0.95)"]] as [number, number, string][])
    for (let i = 0; i < 5; i++) k.tri(HX + (i - 2) * 6, HY - 2, 10 * sw2, fh * sh2 * (k.still ? 0.9 : 0.75 + 0.25 * Math.sin(k.sec * 6 + i * 2)), c);
  light(k, HX, HY - 10, 60 + 40 * grow + 60 * cl, [255, 140, 60], 0.25 + 0.1 * grow + 0.2 * cl);
  // the beams and the swinging lanterns
  for (let i = 0; i < 4; i++) k.R(0, h * (0.04 + i * 0.0), w, 0, "#000");
  k.R(0, h * 0.06, w, 6, "#2a180e");
  const amp = 0.08 + 0.25 * grow + 0.15 * cl;
  for (let i = 0; i < 4; i++) {
    const lx = w * (0.26 + i * 0.16) + cam * 0.8;
    const a = k.still ? 0 : Math.sin(k.sec * 1.6 + i) * amp;
    const ex = lx + Math.sin(a) * 26, ey = h * 0.08 + Math.cos(a) * 26;
    k.line(lx, h * 0.08, ex, ey, "#1a1008", 1);
    k.R(ex - 3, ey, 6, 7, "#3a2a1a");
    k.R(ex - 2, ey + 1, 4, 5, "#ffd890");
    light(k, ex, ey + 4, 22, [255, 200, 110], 0.3);
  }
  // the floor and the barrels
  k.R(0, h * 0.8, w, h * 0.2, "#5a3a24");
  fillTex(k, texture(k, "panels", 24, panels), 0, h * 0.8, w, h * 0.2, cam);
  for (const bx of [0.24, 0.8]) {
    const x = w * bx + cam * 1.2;
    k.R(x - 9, h * 0.8 - 18, 18, 18, "#6a4228");
    k.R(x - 9, h * 0.8 - 14, 18, 2, "#2a1a10");
    k.R(x - 9, h * 0.8 - 6, 18, 2, "#2a1a10");
  }
  // the fiddler on his barrel, bowing on the beat
  const FX = w * 0.5 + cam;
  k.R(FX - 9, h * 0.86 - 16, 18, 16, "#7a4a2a");
  k.R(FX - 9, h * 0.86 - 12, 18, 2, "#2a1a10");
  const bow = Math.floor(k.bar * 6) % 2;
  lit(k, FX, h * 0.86 - 16, FIDDLER, { h: "#3a2010", s: "#f0c8a0", k: "#201010", c: "#3a6a3a", d: "#2a2a20", b: "#140c08", w: "#8a5a2a", f: "#6a3a1a" }, 2, false, "rgba(255,180,100,0.85)", 1);
  k.line(FX + 6, h * 0.86 - 34 + bow * 2, FX + 18, h * 0.86 - 40 - bow * 2, "#e0d0b0", 1);
  // the dancers, one more per entry, hopping on the beat round the fiddler
  const n = Math.min(10, k.passed) + (cl > 0.5 ? 4 : 0);
  const cols = ["#c03a3a", "#3a5ac0", "#c0a03a", "#3a9a5a", "#9a3ac0", "#e07030", "#6a6a8a"];
  for (let i = 0; i < n; i++) {
    const born = i === n - 1 && cl < 0.5 ? Math.min(1, k.since * 2) : 1;
    const a = k.t * 0.6 + (i * Math.PI * 2) / Math.max(1, n);
    const x = FX + Math.cos(a) * w * (0.22 + 0.04 * (i % 2)) * born;
    const y = h * 0.92 + Math.sin(a) * h * 0.05;
    const hop = k.still ? 0 : Math.abs(Math.sin(k.bar * Math.PI * 2 + i)) * 4;
    lit(k, x, y - hop, i % 2 ? PERSON : DANCER, { h: "#3a2010", s: "#f0c8a0", m: "#f0c8a0", c: cols[i % 7], g: cols[i % 7], d: "#2a2020", b: "#140c08" }, 2, Math.cos(a) > 0, "rgba(255,180,100,0.8)", Math.sign(HX - x) || 1);
  }
};
