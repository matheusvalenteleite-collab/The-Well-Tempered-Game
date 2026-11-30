/** The world of wtc1f06. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { light, lit, pine, sway, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { PILGRIM, RAIDER } from "../sprites.ts";

// D658: The Ambush. A forest road at night in four depths: far pines in moonlight, mid pines rim-lit, mist drifting
// between them, near trunks and ferns; a traveller with a lantern on the road. The drama (D654): each entry a pair of
// eyes opens among the trees (blinking now and then, slowly); at the climax the ambushers break cover with torches
// and the road is lit orange; at the last chord a quiet road again.
export const wtc1f06: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 31);
  const out = k.climax * (1 - k.rest);
  k.vgrad(0, h, [[0, "#0a1418"], [0.6, "#14222a"], [1, "#1a1a16"]]);
  k.orb(0.66, 0.12, 0.1, 6, [220, 230, 240], 0.25, true);
  k.g.save();
  k.g.translate(cam * 0.3, 0);
  k.along(12, 0.05, (x, i) => pine(k, x, h * 0.6, 26 + hash(i) * 14, "rgba(24,40,44,1)"), 6);
  k.g.restore();
  for (let i = 0; i < 3; i++) k.glow(wrap(k.t * (3 + i) + i * 150, w + 160) - 80, h * (0.55 + i * 0.06), 70, [160, 180, 190], 0.1);
  k.g.save();
  k.g.translate(cam * 0.7, 0);
  k.along(20, 0.12, (x, i) => {
    pine(k, x + 1, h * 0.8, 40 + hash(i) * 18, "rgba(120,150,170,0.35)");
    pine(k, x, h * 0.8, 40 + hash(i) * 18, "rgba(12,20,18,1)");
  }, 8);
  k.g.restore();
  // the road
  k.R(0, h * 0.8, w, h * 0.2, "#2a241a");
  for (let x = -wrap(k.bar * k.pxBar * 0.12, 14); x < w; x += 14) k.R(x, h * 0.86, 6, 1, "rgba(120,100,70,0.35)");
  // the eyes, one pair per entry
  const eyes = Math.min(16, k.passed) * (1 - out);
  for (let i = 0; i < eyes; i++) {
    const x = w * (0.24 + 0.52 * hash(i * 3 + 1)) + cam * 0.7;
    const y = h * (0.42 + 0.3 * hash(i * 5 + 2));
    const blink = !k.still && Math.sin(k.sec * 1.3 + i * 2) > 0.95;
    if (!blink) {
      light(k, x, y, 5, [240, 220, 120], 0.25);
      k.R(x - 3, y, 2, 1, "rgba(250,230,130,0.95)");
      k.R(x + 2, y, 2, 1, "rgba(250,230,130,0.95)");
    }
  }
  // the traveller and his lantern
  const tr = k.wander(22, 0.1, 0.3, 0.7);
  const ty = h * 0.86;
  light(k, tr.x + 6 * tr.dir, ty - 12, 26, [255, 200, 110], 0.35);
  lit(k, tr.x, ty, PILGRIM, { h: "#2a2018", s: "#d8b090", c: "#3a3030", d: "#201818", b: "#140c0c" }, 1, tr.dir < 0, "rgba(255,200,120,0.8)", tr.dir);
  k.R(tr.x + 5 * tr.dir, ty - 12, 2, 3, "rgba(255,220,130,1)");
  // the ambushers, out of cover with torches
  if (out > 0.01) {
    k.vgrad(h * 0.6, h * 0.4, [[0, "rgba(255,140,50,0)"], [1, `rgba(255,140,50,${0.35 * out})`]]);
    for (let i = 0; i < 6; i++) {
      const x = w * (0.26 + 0.09 * i) + cam * 0.8;
      const y = h * 0.86;
      const step = k.still ? 0 : Math.abs(Math.sin(k.sec * 3 + i)) * 2;
      light(k, x + 6, y - 28, 20, [255, 150, 60], 0.45 * out);
      lit(k, x, y - step, RAIDER, { d: `rgba(30,20,18,${out})`, k: `rgba(255,200,120,${out})`, s: `rgba(200,150,110,${out})`, b: `rgba(10,6,6,${out})` }, 2, i % 2 === 1, `rgba(255,160,80,${0.8 * out})`, 1);
      k.R(x + 6, y - 30 - step, 1, 8, `rgba(80,50,30,${out})`);
      k.R(x + 5, y - 34 - step + (k.still ? 0 : Math.sin(k.sec * 9 + i)), 3, 4, `rgba(255,200,90,${out})`);
    }
  }
  // the near trunks and ferns, darkest, moving most
  for (const [x0, ww] of [[0.04, 12], [0.9, 16]] as const) k.R(w * x0 + cam * 1.8, 0, ww, h, "#06090a");
  for (let i = 0; i < 18; i++) {
    const x = (i < 9 ? i * 9 : w - (i - 9) * 9) + cam * 1.8;
    k.tri(x, h, 12, 10 + hash(i) * 8, "#0a1210");
  }
};
