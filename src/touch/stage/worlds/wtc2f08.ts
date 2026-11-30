/** The world of wtc2f08. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { clouds, fillTex, light, lit, skyline, stone, sway, texture, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { PERSON } from "../sprites.ts";

// D660: The Rain. A street at night in three depths: the far roofs under the cloud, the houses along the street with
// their windows, the wet cobbles near mirroring every light; a street lamp, a passer-by under an umbrella. The drama:
// each entry the rain grows and a new window lights along the street; at the climax the rain stops, the clouds part
// and the street shines under the moon.
export const wtc2f08: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 29);
  const cl = k.climax;
  k.sky([16, 20, 30], [40, 44, 56], [10, 12, 22], [30, 30, 44]);
  if (cl > 0.01) {
    k.orb(0.7, 0.16, 0.16, 7, [235, 235, 220], 0.35 * cl, true);
    light(k, w * 0.7, h * 0.16, 80, [200, 210, 240], 0.25 * cl);
  }
  clouds(k, Math.round(7 * (1 - 0.8 * cl)), 0.5, 0.1);
  skyline(k, 0.5, 0.02, "rgba(22,24,34,1)", 2);
  // the houses and their windows, one more lit per entry
  k.g.save();
  k.g.translate(cam * 0.7, 0);
  const nLit = Math.min(18, k.passed + 1);
  let wi = 0;
  for (let i = 0; i < 7; i++) {
    const x = w * (0.02 + i * 0.14);
    const hh = h * (0.36 + 0.1 * hash(i + 2));
    k.R(x, h * 0.78 - hh, w * 0.13, hh, i % 2 ? "#262a38" : "#2e2a36");
    fillTex(k, texture(k, "stone", 40, stone), x, h * 0.78 - hh, w * 0.13, hh);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++, wi++) {
      const on = hash(wi * 5) * 18 < nLit;
      const wx = x + 6 + c * 22, wy = h * 0.78 - hh + 10 + r * 18;
      k.R(wx, wy, 8, 10, on ? "#ffd890" : "#141620");
      if (on) light(k, wx + 4, wy + 5, 12, [255, 200, 120], 0.3);
    }
  }
  k.g.restore();
  // the street lamp
  const LX = w * 0.3 + cam;
  k.R(LX, h * 0.36, 2, h * 0.5, "#14141c");
  k.R(LX - 4, h * 0.34, 10, 4, "#14141c");
  light(k, LX + 1, h * 0.38, 40, [255, 210, 140], 0.35);
  // the wet street, mirroring
  k.R(0, h * 0.78, w, h * 0.22, "#1a1c26");
  k.vgrad(h * 0.78, h * 0.22, [[0, "rgba(255,210,140,0.12)"], [1, "rgba(255,210,140,0)"]], LX - 6, 14);
  for (let i = 0; i < 7; i++) k.R(w * (0.05 + i * 0.14) + cam * 0.7 + 8, h * 0.82, 6, 10 + hash(i) * 8, "rgba(255,216,144,0.12)");
  // D464: the rain grows over the piece and with the music's density; under a major entry's sun it eases. D660: it stops at the climax.
  if (cl < 0.6) k.rain(Math.round(25 + 120 * (0.2 + 0.8 * k.p) * (0.55 + 0.45 * k.busy) * (1 - 0.7 * k.turn)), 0.26 + 0.16 * k.p);
  k.atEntries((x, i, begun) => {
    if (!begun || cl > 0.6) return;
    const r = 3 + wrap(k.t * 2 + i, 3) * 3;
    k.g.strokeStyle = "rgba(170,190,220,0.35)";
    k.g.beginPath();
    k.g.ellipse(x, h * 0.9, r, r * 0.3, 0, 0, Math.PI * 2);
    k.g.stroke();
  });
  if (cl > 0.01) k.vgrad(h * 0.78, h * 0.22, [[0, `rgba(200,210,240,${0.2 * cl})`], [1, "rgba(200,210,240,0)"]]);
  // the passer-by, under an umbrella
  const pb = k.wander(30, 0.4, 0.3, 0.7);
  lit(k, pb.x + cam, h * 0.92, PERSON, { h: "#2a2020", s: "#d0b090", c: "#3a3a4a", d: "#2a2a34", b: "#141018" }, 2, pb.dir < 0, "rgba(255,210,150,0.6)", -1);
  k.g.fillStyle = "#5a1a2a";
  k.g.beginPath();
  k.g.arc(pb.x + cam, h * 0.92 - 22, 12, Math.PI, 0);
  k.g.fill();
  k.R(pb.x + cam, h * 0.92 - 22, 1, 10, "#14101a");
};
