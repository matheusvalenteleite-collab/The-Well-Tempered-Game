/** The world of wtc2f02. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { fillTex, light, lit, roundTree, sway, texture, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { grass, PERSON } from "../sprites.ts";

// D663: The Shadows. A field at sunset in three depths: the sky and its low sun, the far hills and the trees in
// silhouette, the grass near; the figures as sprites rim-lit by the sun, their shadows long behind them. The drama
// (D479): the subject is light, the other voices the figures' long shadows; each entry sounding is a beam crossing the
// ground; in a stretto the beams cross and the crossing glows; at the climax the beams fill the field and the shadows
// dissolve.
export const wtc2f02: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 31);
  k.sky([90, 60, 90], [240, 150, 90], [40, 30, 60], [190, 80, 70], 0.7);
  k.orb(0.85, 0.55, 0.72, 7, [255, 190, 120], 0.4);
  k.hills(0.66, 10, 0.02, 2, "rgba(110,70,80,1)");
  k.g.save();
  k.g.translate(cam * 0.6, 0);
  for (let i = 0; i < 7; i++) roundTree(k, w * (0.06 + i * 0.15), h * 0.7, 8 + hash(i) * 6, "#3a2228");
  k.g.restore();
  k.R(0, h * 0.7, w, h * 0.3, "#8a5a40");
  fillTex(k, texture(k, "grass", 32, grass), 0, h * 0.7, w, h * 0.3, cam);
  k.vgrad(h * 0.7, h * 0.3, [[0, "rgba(255,190,120,0.25)"], [1, "rgba(255,190,120,0)"]]);
  const shade = 0.5 * (1 - 0.8 * k.climax);
  k.atEntries((x, i) => {
    const y = h * (0.78 + (i % 3) * 0.06);
    k.g.fillStyle = `rgba(30,14,20,${shade})`;
    k.g.beginPath();
    k.g.moveTo(x - 1, y);
    k.g.lineTo(x - 54, y + 3);
    k.g.lineTo(x - 54, y + 7);
    k.g.lineTo(x + 3, y + 1);
    k.g.fill();
    const step = Math.floor(k.bar * 2 + i) % 2 === 0;
    lit(k, x, y, PERSON, { h: "#1a1014", s: "#3a2228", c: "#24161c", d: "#1a1014", b: "#100a0c" }, 2, true, "rgba(255,190,120,0.9)", 1);
    void step;
  });
  const beams: number[] = [];
  for (const s of k.sounding) {
    const x0 = k.xOf(s.on);
    const tilt = s.voice % 2 ? -1 : 1;
    const grow = Math.min(1, ((k.now() - s.on) / k.barTicks) * 2);
    const a = (0.16 + 0.1 * k.climax) * grow;
    k.g.fillStyle = `rgba(255,232,180,${a})`;
    k.g.beginPath();
    k.g.moveTo(x0, 0);
    k.g.lineTo(x0 + 16, 0);
    k.g.lineTo(x0 + tilt * w * 0.3 + 16, h);
    k.g.lineTo(x0 + tilt * w * 0.3, h);
    k.g.closePath();
    k.g.fill();
    for (let d = 0; d < 4; d++) {
      const u = wrap(k.t * 0.1 + hash(d + s.on), 1);
      k.R(x0 + 8 + tilt * w * 0.3 * u, h * u, 1, 1, `rgba(255,240,210,${0.6 * grow})`);
    }
    beams.push(x0, tilt);
  }
  for (let i = 0; i < beams.length; i += 2) for (let j = i + 2; j < beams.length; j += 2) {
    if (beams[i + 1] === beams[j + 1]) continue;
    const t = (beams[j] - beams[i]) / ((beams[i + 1] - beams[j + 1]) * w * 0.3);
    if (t < 0 || t > 1) continue;
    light(k, beams[i] + 8 + beams[i + 1] * w * 0.3 * t, h * t, 24, [255, 240, 200], 0.45);
  }
};
