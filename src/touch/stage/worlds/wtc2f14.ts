/** The world of wtc2f14. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { light, lit, sway, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { SISTER } from "../sprites.ts";

// D660: The Three Sisters. A great tree on a hill in three depths: the sky turning, the far fields, the tree itself
// near; three sisters under it, one per subject, each with her season: autumn (her leaves falling red), winter (snow on
// her side), spring (blossom). The drama: each sister's entries light her figure and her season; at the climax the
// three subjects together, the tree in every season at once.
export const wtc2f14: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 33);
  const cl = k.climax;
  k.sky([90, 130, 170], [220, 200, 170], [60, 50, 90], [220, 140, 110]);
  k.hills(0.7, 10, 0.02, 2, "rgba(110,130,90,1)");
  const by = [0, 0, 0, 0];
  for (let i = 0; i < k.passed; i++) by[k.themes[i] ?? 1]++;
  const tot = [0, 0, 0, 0];
  for (const t of k.themes) tot[t]++;
  const season = [0, 1, 2, 3].map((t) => (tot[t] ? Math.min(1, by[t] / tot[t] + cl) : 0));
  const sounding = new Set<number>();
  k.sounding.forEach((sp) => {
    const j = k.ents.indexOf(sp.on);
    if (j >= 0) sounding.add(k.themes[j] ?? 1);
  });
  k.g.save();
  k.g.translate(cam * 0.6, 0);
  k.hills(0.82, 14, 0.03, 2, "rgba(70,100,60,1)");
  const tx = w * 0.5;
  k.R(tx - 5, h * 0.36, 10, h * 0.46, "#4a3222");
  k.line(tx, h * 0.5, tx - 30, h * 0.32, "#4a3222", 4);
  k.line(tx, h * 0.46, tx + 34, h * 0.3, "#4a3222", 4);
  // the canopy: autumn left, winter middle, spring right, each by its sister's entries
  const sectors: [number, string, string][] = [[-1, "#c05a2a", "#e08a3a"], [0, "#dce4ec", "#ffffff"], [1, "#f0a0c0", "#ffd0e0"]];
  sectors.forEach(([sd, c0, c1], t) => {
    const a = season[t + 1];
    for (let i = 0; i < 14; i++) {
      const x = tx + sd * 30 + (hash(i + t * 20) - 0.5) * 50;
      const y = h * (0.22 + hash(i + t * 20 + 3) * 0.16);
      k.disc(x, y, 9, a > 0.05 ? (i % 2 ? c0 : c1) : "#2a4a2a");
      if (a < 1) k.disc(x, y, 9, `rgba(42,74,42,${1 - a})`);
    }
  });
  // the seasons falling: leaves, snow, petals
  if (!k.still) sectors.forEach(([sd, c0], t) => {
    const a = season[t + 1];
    for (let i = 0; i < 8 * a; i++) {
      const u = wrap(k.sec * 0.08 + hash(i + t * 9), 1);
      k.R(tx + sd * 40 + (hash(i * 3 + t) - 0.5) * 60 + Math.sin(u * 8 + i) * 4, h * (0.3 + 0.55 * u), 2, 2, c0);
    }
  });
  k.g.restore();
  // the three sisters, lit while their subject sounds
  const robes = ["#a04a2a", "#5a7ab0", "#d070a0"];
  for (let t = 0; t < 3; t++) {
    const x = w * (0.36 + t * 0.14) + cam * 1.1;
    const on = sounding.has(t + 1) || cl > 0.5;
    const a = 0.4 + 0.6 * season[t + 1];
    if (on) light(k, x, h * 0.78, 24, [255, 230, 190], 0.35);
    lit(k, x, h * 0.88, SISTER, { h: ["#6a2a14", "#e8e0d0", "#3a2a1a"][t], s: `rgba(240,204,168,${a})`, k: "#201010", d: robes[t], b: "#1a1010" }, 2 + (t === 2 ? 0 : 0), t === 2, on ? "rgba(255,240,210,0.95)" : "rgba(255,240,210,0.3)", 0, -1);
  }
};
