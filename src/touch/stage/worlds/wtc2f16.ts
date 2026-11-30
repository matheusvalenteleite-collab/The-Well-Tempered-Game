/** The world of wtc2f16. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, sprite, sway, texture, type World } from "../draw.ts";
import { panels, PERSON, SEATED } from "../sprites.ts";
import { hash, wrap } from "../kit.ts";

// D660: The Jury. A courtroom in three depths: the panelled far wall with its high window and the light falling from
// it, the evidence board, the jury box near with its twelve. The drama: each entry a juror stands and the evidence
// board fills; at the climax the forewoman reads the verdict, the light from the high window falling on the jury.
export const wtc2f16: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 35);
  const cl = k.climax;
  k.vgrad(0, h, [[0, "#3a2414"], [1, "#2a1a0e"]]);
  fillTex(k, texture(k, "panels", 24, panels), 0, 0, w, h, cam * 0.3);
  // the high window and its light
  const WX = w * 0.6 + cam * 0.3;
  k.R(WX, h * 0.04, 30, h * 0.22, "#d0d8e0");
  k.R(WX + 14, h * 0.04, 2, h * 0.22, "#5a4a3a");
  k.R(WX, h * 0.14, 30, 2, "#5a4a3a");
  k.g.fillStyle = `rgba(255,250,230,${0.08 + 0.14 * cl})`;
  k.g.beginPath();
  k.g.moveTo(WX, h * 0.26);
  k.g.lineTo(WX + 30, h * 0.26);
  k.g.lineTo(w * 0.5, h);
  k.g.lineTo(w * 0.24, h);
  k.g.fill();
  for (let d = 0; d < 8; d++) {
    const u = wrap(k.t * 0.03 + hash(d), 1);
    k.R(WX + (w * 0.36 - WX) * u + 20 * hash(d + 2), h * 0.26 + h * 0.74 * u, 1, 1, "rgba(255,250,230,0.5)");
  }
  // the evidence board, filling per entry
  const EB = w * 0.26 + cam * 0.6;
  k.R(EB, h * 0.12, 50, 40, "#8a6a40");
  k.R(EB + 2, h * 0.12 + 2, 46, 36, "#c0a070");
  for (let i = 0; i < Math.min(10, k.passed); i++) {
    const px = EB + 4 + (i % 5) * 9, py = h * 0.12 + 5 + Math.floor(i / 5) * 16;
    k.R(px, py, 7, 10, i % 3 ? "#f0ece0" : "#e0d8a0");
    k.R(px + 3, py, 1, 1, "#c03030");
    k.R(px + 1, py + 3, 5, 1, "rgba(40,40,40,0.5)");
  }
  // the jury box: twelve; one more standing per entry
  const BY = h * 0.84;
  const standing = Math.min(12, k.passed) + (cl > 0.5 ? 12 : 0);
  for (let i = 0; i < 12; i++) {
    const row = i < 6 ? 0 : 1;
    const x = w * (0.28 + (i % 6) * 0.075) + cam * (0.9 + row * 0.4);
    const y = BY - (1 - row) * 10;
    const up = hash(i * 7) * 12 < standing;
    const fore = i === 8 && cl > 0.5;
    const pal = { h: ["#3a2a1a", "#d8b060", "#6a6a6a", "#2a1a14"][i % 4], s: "#e8c8a8", c: ["#2a2a3a", "#4a3a2a", "#3a4a3a", "#5a2a3a"][i % 4], d: "#1a1a20", b: "#140c0c" };
    if (fore) light(k, x, y - 20, 24, [255, 245, 220], 0.4);
    sprite(k, x, y - (fore ? 4 : 0), up || fore ? PERSON : SEATED, pal, 2);
    if (fore) k.R(x - 8, y - 14, 6, 4, "#f0ece0");
  }
  k.R(w * 0.22 + cam * 1.3, BY, w * 0.56, h - BY, "#4a2e18");
  fillTex(k, texture(k, "panels", 24, panels), w * 0.22 + cam * 1.3, BY, w * 0.56, h - BY);
  k.R(w * 0.22 + cam * 1.3, BY, w * 0.56, 2, "#8a6a40");
  if (cl > 0.01) light(k, w * 0.4, BY - 20, w * 0.3, [255, 245, 220], 0.25 * cl);
};
