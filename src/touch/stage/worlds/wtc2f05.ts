/** The world of wtc2f05. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, stone, sway, texture, type World } from "../draw.ts";
import { hash } from "../kit.ts";

// D663: The Bell Tower. A town at evening in three depths: the sky and the first stars, the roofs of the town, the
// towers in stone with their lit windows and louvred belfries, the bells drawn as bells, swallows wheeling. The drama
// (D479): a tower rises on the skyline for each stretto entry, its bell swinging as it comes in; at the climax a skyline
// of towers, every bell swinging in gold light.
export const wtc2f05: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 35);
  k.sky([60, 50, 90], [220, 140, 100], [14, 14, 34], [60, 40, 70]);
  k.stars(40, 0.5);
  k.g.save();
  k.g.translate(cam * 0.4, 0);
  k.along(30, 0.03, (x, i) => {
    const hh = 10 + hash(i) * 10;
    k.R(x, h * 0.9 - hh, 26, hh, "#2a2230");
    k.tri(x + 13, h * 0.9 - hh, 30, 8, "#3a2a30");
    if (hash(i * 3) > 0.5) k.R(x + 8, h * 0.9 - hh + 4, 3, 3, "#f0c880");
  });
  k.g.restore();
  const begun = k.strettos.filter((on) => on <= k.now());
  const towers = [{ x: 0.5, hgt: 0.62, on: -1 }, ...begun.slice(0, 7).map((on, i) => ({ x: [0.3, 0.7, 0.24, 0.76, 0.38, 0.62, 0.44][i], hgt: 0.4 + hash(i + 2) * 0.18, on }))];
  towers.sort((a, b) => a.hgt - b.hgt);
  for (const [i, t] of towers.entries()) {
    const grow = t.on < 0 ? 1 : Math.min(1, ((k.now() - t.on) / k.barTicks) * 1.5);
    const hgt = h * t.hgt * grow;
    const tx = w * t.x + cam * 0.8;
    const top = h * 0.9 - hgt;
    const tw = 22;
    k.R(tx - tw / 2 - 1, top, tw + 2, hgt, "rgba(255,170,110,0.3)");
    k.R(tx - tw / 2, top, tw, hgt, "#3a3040");
    fillTex(k, texture(k, "stone", 40, stone), tx - tw / 2, top, tw, hgt);
    k.R(tx + tw / 2 - 4, top, 4, hgt, "rgba(0,0,0,0.25)");
    k.tri(tx, top, tw + 6, 18 * grow, "#2a2030");
    k.R(tx - 0.5, top - 18 * grow - 6, 1, 6, "#c0a060");
    for (let wy = top + 26; wy < h * 0.86; wy += 16) k.R(tx - 2, wy, 4, 6, hash(wy + i) > 0.4 ? "#f0c880" : "#1a141e");
    if (grow < 0.6) continue;
    const ringing = k.sounding.some((s) => s.on === t.on) || k.climax > 0.3 || (t.on < 0 && k.sounding.length > 0);
    const swing = ringing && !k.still ? Math.sin(k.sec * 3 + i) * (0.35 + 0.3 * k.climax) : 0;
    k.R(tx - 7, top + 4, 14, 16, "#0e0a12");
    k.g.save();
    k.g.translate(tx, top + 6);
    k.g.rotate(swing);
    k.g.fillStyle = ringing ? "#e8b860" : "#6a5030";
    k.g.beginPath();
    k.g.moveTo(-2, 0);
    k.g.lineTo(2, 0);
    k.g.quadraticCurveTo(4, 6, 6, 11);
    k.g.lineTo(-6, 11);
    k.g.quadraticCurveTo(-4, 6, -2, 0);
    k.g.fill();
    k.R(-1, 10, 2, 2, ringing ? "#8a6030" : "#3a2a1a");
    if (ringing) k.R(-4, 2, 1, 6, "rgba(255,240,200,0.6)");
    k.g.restore();
    if (ringing) light(k, tx, top + 12, 18 + 10 * k.climax, [255, 210, 130], 0.3 + 0.25 * k.climax);
  }
  if (!k.still) for (let i = 0; i < 6; i++) {
    const a = k.sec * 0.6 + i * 1.1;
    const bx2 = w * 0.5 + Math.cos(a) * w * 0.2 + Math.sin(a * 2) * 10;
    const by = h * 0.24 + Math.sin(a) * h * 0.08;
    const fl = Math.floor(k.sec * 6 + i) % 2;
    k.R(bx2 - 2, by - fl, 2, 1, "#1a141e");
    k.R(bx2, by, 1, 1, "#1a141e");
    k.R(bx2 + 1, by - fl, 2, 1, "#1a141e");
  }
  k.R(0, h * 0.9, w, h * 0.1, "#1a141e");
};
