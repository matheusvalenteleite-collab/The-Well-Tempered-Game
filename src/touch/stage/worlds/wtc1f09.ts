/** The world of wtc1f09. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { clouds, fillTex, light, lit, skyline, sprite, sway, texture, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { SPARROW, SPARROW_FLY, tiles } from "../sprites.ts";

// D658: The Sparrow. Rooftops under a clearing sky in three depths: the far city, the mid roofs with their tiles and
// chimneys smoking, the near ridge where the birds land; the sun's rim light on the roofs' edges. The drama (D654):
// the first sparrow wanders the ridge on its own clock (D464); each entry another lands beside it, the flock growing;
// at the climax the whole flock takes off together across the clearing sky.
export const wtc1f09: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 29);
  const cl = k.climax;
  k.sky([110, 150, 190], [200, 210, 220], [150, 170, 210], [240, 220, 190]);
  if (cl > 0.01) light(k, w * 0.6, h * 0.1, w * 0.5, [255, 240, 200], 0.3 * cl);
  clouds(k, Math.round(6 * (1 - 0.7 * cl)), 0.45, 0.2);
  skyline(k, 0.62, 0.05, "rgba(120,130,160,1)", 2);
  k.g.save();
  k.g.translate(cam * 0.6, 0);
  k.along(46, 0.15, (x, i) => {
    const hh = 26 + hash(i) * 16;
    k.R(x, h * 0.86 - hh, 40, hh + 10, "#a06a58");
    k.tri(x + 20, h * 0.86 - hh, 48, 16, "#7a3a30");
    fillTex(k, texture(k, "tiles", 24, tiles), x - 4, h * 0.86 - hh - 16, 48, 16);
    k.R(x - 4, h * 0.86 - hh, 48, 1, "rgba(255,230,190,0.6)");
    if (hash(i + 2) > 0.4) {
      const cx2 = x + 30;
      k.R(cx2, h * 0.86 - hh - 20, 6, 12, "#6a3a30");
      if (!k.still) for (let s2 = 0; s2 < 4; s2++) {
        const u = wrap(k.t * 0.15 + s2 / 4 + hash(i), 1);
        k.glow(cx2 + 3 + u * 16, h * 0.86 - hh - 22 - u * 26, 4 + u * 6, [230, 230, 235], 0.25 * (1 - u));
      }
    }
    for (let j = 0; j < 3; j++) k.R(x + 6 + j * 11, h * 0.86 - hh + 8, 5, 6, hash(i * 3 + j) > 0.5 ? "#f0d890" : "#3a2a30");
  });
  k.g.restore();
  // the near ridge
  const ry = h * 0.8;
  k.R(0, ry, w, h - ry, "#7a3a30");
  fillTex(k, texture(k, "tiles", 24, tiles), 0, ry, w, h - ry, cam * 1.2);
  k.R(0, ry - 2, w, 3, "#5a2a24");
  k.R(0, ry - 2, w, 1, "rgba(255,230,190,0.7)");
  const pal = { b: "#7a5030", k: "#101010", y: "#e0b040", w: "#e8d8c0", l: "#3a2a20" };
  const lead = k.wander(18, 0.6, 0.26, 0.74);
  const fly = cl > 0.3 ? (cl - 0.3) / 0.7 : 0;
  const lhop = k.still ? 0 : Math.abs(Math.sin(k.sec * Math.PI * 2.5)) * 4;
  lit(k, lead.x, ry - 2 - lhop - fly * h * 0.5, fly ? SPARROW_FLY : SPARROW, pal, 2, lead.dir < 0, "rgba(255,240,200,0.8)", 0, -1);
  const n = Math.min(16, k.passed);
  for (let i = 0; i < n; i++) {
    const bx = w * (0.26 + 0.48 * (i / 16)) + (hash(i) - 0.5) * 8 + cam * 1.2;
    const born = i === n - 1 ? Math.min(1, k.since * 2) : 1;
    const x = bx + fly * (w * 0.3 + hash(i + 5) * 40);
    const y = ry - 2 - (1 - born) * 30 - fly * h * (0.4 + 0.2 * hash(i + 2)) - (k.still ? 0 : Math.abs(Math.sin(k.sec * 3 + i)) * (fly ? 3 : 1));
    const flap = born < 1 || fly > 0 ? !k.still && Math.floor(k.sec * 8 + i) % 2 === 0 : false;
    sprite(k, x, y, flap ? SPARROW_FLY : SPARROW, pal, 2, hash(i + 9) > 0.5);
  }
};
