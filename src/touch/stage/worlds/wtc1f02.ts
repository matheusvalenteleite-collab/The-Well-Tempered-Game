/** The world of wtc1f02. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, lit, solid, specks, sprite, sway, texture, type World } from "../draw.ts";
import { BAT_A, BAT_B, IMP, IMP_PAL, IMP_UP } from "../sprites.ts";
import { hash, wrap } from "../kit.ts";

// D656 (design studio, the art upgrade): The Imp. A cave in three depths (the back wall's rock and strata, the
// stalactites and stalagmites rim-lit by the fire, dark rocks near), water dripping and a bat at all times. The imp a
// sprite with horns, eyes and tail, lit from the fire's side, his shadow thrown up the wall. The drama (D654): each
// entry he throws a log on and the fire grows a step, the sparks higher, his shadow taller; at the climax the fire
// roars up the wall, the cave lit red to its roof, the imp dancing on the rim.
export const wtc1f02: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 27);
  const grow = Math.min(1, k.passed / Math.max(1, k.ents.length));
  const roar = k.climax;
  const fx = w * 0.5;
  const fy = h * 0.9;
  // the back wall: rock and strata, warmed toward the fire
  k.vgrad(0, h, [[0, "#220e16"], [0.6, "#3a181a"], [1, "#4a2214"]]);
  fillTex(k, texture(k, "rock", 48, specks(["rgba(0,0,0,0.35)", "rgba(120,60,50,0.25)", "rgba(60,24,24,0.4)"], 260, 3, 2, 1)), 0, 0, w, h, cam * 0.3);
  for (let i = 0; i < 6; i++) k.line(0, h * (0.2 + i * 0.12) + cam * 0.3, w, h * (0.14 + i * 0.13) + cam * 0.3, "rgba(0,0,0,0.22)", 1);
  light(k, fx, fy - 20, 120 + 70 * grow + 120 * roar, [255, 110, 40], 0.26 + 0.14 * grow + 0.25 * roar + 0.03 * k.busy);
  // the imp's shadow on the wall, taller with every entry
  const imp = k.wander(14, 0.3, 0.3, 0.7);
  const dance = roar > 0.5;
  const ix = dance ? fx + Math.sin(k.t * 1.5) * 18 : imp.x;
  const iy = dance ? fy - 14 : h * 0.93;
  const up = k.since < 0.5 || dance ? Math.floor(k.t * 3) % 2 === 0 : false;
  const body = up ? IMP_UP : IMP;
  const [sr, sp] = solid(body, `rgba(12,2,6,${0.22 + 0.16 * grow})`);
  sprite(k, ix + (ix - fx) * 1.2, h * 0.92, sr, sp, 3 + 2 * grow + 2 * roar, imp.dir < 0);
  // the stalactites, rim-lit on the fire's side, water dripping from some
  for (let i = 0; i < 24; i++) {
    const x = (i + 0.5) * (w / 24) + (hash(i) - 0.5) * 10 + cam * 0.6;
    const len = 8 + hash(i + 40) * 26;
    const side = Math.sign(fx - x) || 1;
    k.tri(x + side * 1.5, 0, 9 + hash(i + 2) * 6, -len - 2, `rgba(255,140,70,${0.3 + 0.3 * grow + 0.4 * roar})`);
    k.tri(x, 0, 8 + hash(i + 2) * 6, -len, "rgba(40,18,18,1)");
    if (i % 4 === 1) {
      const ph = wrap(k.t * 0.22 + hash(i + 7), 1);
      if (!k.still) k.R(x, len + ph * (h * 0.85 - len), 1, 2, `rgba(170,210,255,${0.6 * (1 - ph * 0.5)})`);
    }
  }
  k.R(0, 0, w, 4, "rgba(24,10,12,1)");
  // the stalagmites (mid), rim-lit
  for (const [sx, sh] of [[0.12, 0.5], [0.2, 0.32], [0.8, 0.36], [0.9, 0.55]] as const) {
    const x = w * sx + cam * 0.8;
    const side = Math.sign(fx - x);
    k.tri(x + side * 2, fy + 4, 26, h * sh + 2, `rgba(255,130,60,${0.25 + 0.3 * grow + 0.3 * roar})`);
    k.tri(x, fy + 4, 26, h * sh, "rgba(30,12,14,1)");
  }
  // the floor, lit near the fire
  k.g.fillStyle = "#1e0c0e";
  k.g.beginPath();
  k.g.moveTo(0, h);
  for (let x = 0; x <= w; x += 6) k.g.lineTo(x, fy - 2 + Math.sin(x * 0.07) * 2 + hash(x) * 2);
  k.g.lineTo(w, h);
  k.g.fill();
  light(k, fx, fy, 70 + 30 * grow, [255, 120, 50], 0.25 + 0.15 * grow);
  // the fire: the logs (one more per entry), the tongues layered red to white, the sparks
  for (let i = 0; i < Math.min(k.passed, 12); i++) k.R(fx - 16 + (i % 4) * 8 + (Math.floor(i / 4) % 2) * 4, fy - 3 - Math.floor(i / 4) * 3, 8, 3, i % 2 ? "#5a3020" : "#6e3c24");
  k.R(fx - 18, fy - 2, 36, 3, "#3a1c12");
  const fh = 24 + 26 * grow + 50 * roar + 4 * k.busy;
  const layers: [number, number, string][] = [[1, 1, "rgba(200,40,30,0.75)"], [0.8, 0.78, "rgba(255,120,40,0.85)"], [0.55, 0.55, "rgba(255,210,80,0.9)"], [0.3, 0.3, "rgba(255,250,220,0.95)"]];
  for (const [sw, sh, c] of layers) for (let i = 0; i < 7; i++) {
    const fl = k.still ? 0.9 : 0.75 + 0.25 * Math.sin(k.sec * 6 + i * 1.9);
    k.tri(fx + (i - 3) * (4 + 3 * grow + 3 * roar), fy - 3, (11 + 5 * grow) * sw, fh * sh * fl * (0.6 + 0.4 * hash(i)), c);
  }
  for (let i = 0; i < 10 + 18 * grow + 14 * roar; i++) {
    const tt = wrap(k.t * 0.2 + hash(i), 1);
    k.R(fx + (hash(i + 2) - 0.5) * (30 + 60 * grow) + Math.sin(tt * 9 + i) * 5, fy - 10 - tt * h * (0.3 + 0.4 * grow + 0.3 * roar), 1, 1, `rgba(255,${Math.round(200 - 80 * tt)},80,${0.9 * (1 - tt)})`);
  }
  // the imp, rim-lit from the fire; a log in flight when an entry begins
  const face = dance ? (Math.floor(k.t) % 2 ? 1 : -1) : imp.dir;
  lit(k, ix, iy - (k.still ? 0 : Math.abs(Math.sin(k.sec * Math.PI * (1.4 + roar))) * (4 + 6 * roar)), body, IMP_PAL, 2, face < 0, "rgba(255,190,110,0.95)", Math.sign(fx - ix) || 1);
  if (k.since < 0.5 && !dance) {
    const u = k.since / 0.5;
    k.R(ix + (fx - ix) * u - 4, iy - 24 - Math.sin(u * Math.PI) * 22, 8, 3, "#6e3c24");
  }
  // a bat, now and then
  const bp = wrap(k.sec / 26, 1);
  if (!k.still && bp < 0.4) sprite(k, w * (0.1 + bp * 2.2), h * (0.22 + 0.05 * Math.sin(k.sec * 3)), Math.floor(k.sec * 6) % 2 ? BAT_A : BAT_B, { b: "#0c0408" }, 2);
  // the near rocks, darkest, moving most
  k.g.fillStyle = "#0a0406";
  for (const [x0, ww, hh] of [[-10, 70, 26], [w - 64, 80, 30]] as const) {
    k.g.beginPath();
    k.g.moveTo(x0 + cam * 1.6, h);
    k.g.quadraticCurveTo(x0 + ww * 0.3 + cam * 1.6, h - hh, x0 + ww * 0.6 + cam * 1.6, h - hh * 0.7);
    k.g.quadraticCurveTo(x0 + ww * 0.9 + cam * 1.6, h - hh * 0.4, x0 + ww + cam * 1.6, h);
    k.g.fill();
  }
  if (roar > 0.01) light(k, fx, h * 0.2, w * 0.5, [255, 60, 30], 0.22 * roar);
};
