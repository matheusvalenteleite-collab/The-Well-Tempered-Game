/** The world of wtc2f15. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { dots, lit, roundTree, sprite, sway, type World } from "../draw.ts";
import { hash, wrap } from "../kit.ts";
import { HOPPER, HOPPER_UP, PERSON, PIGEON } from "../sprites.ts";

// D660: Hopscotch. A pavement on an autumn afternoon in three depths: the park railings and trees beyond, the
// pavement's flags with the chalk court drawn on them, leaves blowing and a pigeon pecking near. The child in her
// pinafore hops the court; a friend wanders by on her own clock (D464). The drama (the owner: "the character playing
// hopscotch"): each entry a chalk square fills and the child hops onto it; at the climax the last square reached,
// chalk dust flying, the whole court drawn.
export const wtc2f15: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 29);
  const cl = k.climax;
  k.sky([150, 170, 200], [230, 210, 180], [120, 110, 150], [240, 170, 120]);
  k.g.save();
  k.g.translate(cam * 0.4, 0);
  for (let i = 0; i < 9; i++) roundTree(k, w * (0.05 + i * 0.12), h * 0.5, 14 + hash(i) * 6, ["#c06a2a", "#d0a040", "#8a6a2a"][i % 3]);
  k.g.restore();
  for (let x = -wrap(-cam * 0.7, 6); x < w; x += 6) k.R(x, h * 0.42, 1, h * 0.14, "#1a1a1a");
  k.R(0, h * 0.42, w, 2, "#1a1a1a");
  k.R(0, h * 0.56, w, h * 0.44, "#7a7a80");
  for (let y = h * 0.56; y < h; y += 16) for (let x = -wrap(-cam, 28); x < w; x += 28) k.R(x, y, 27, 15, "rgba(255,255,255,0.05)");
  // the court: 1 / 2-3 / 4 / 5-6 / 7 / 8-9 / 10, chalked square by square
  const cells: [number, number][] = [[0, 0], [1, -0.5], [1, 0.5], [2, 0], [3, -0.5], [3, 0.5], [4, 0], [5, -0.5], [5, 0.5], [6, 0]];
  const S = 15;
  const cx0 = w * 0.3 + cam;
  const cy = h * 0.8;
  const n = Math.min(cells.length, k.ents.length);
  const per = cells.length / Math.max(1, n);
  const filled = cl > 0.5 ? cells.length : Math.min(cells.length, Math.round(k.passed * per));
  cells.forEach(([c, r], i) => {
    const x = cx0 + c * S;
    const y = cy + r * S - S / 2;
    if (i < filled) k.R(x + 1, y + 1, S - 2, S - 2, "rgba(240,180,200,0.35)");
    k.g.strokeStyle = i < filled ? "rgba(250,250,240,0.95)" : "rgba(250,250,240,0.35)";
    k.g.lineWidth = 1;
    k.g.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, S, S);
    if (i < filled) dots(k, x + 6, y + 5, String((i + 1) % 10), 1, "rgba(250,250,240,0.8)", null);
  });
  // the child: on the square of the last entry, hopping
  const target = Math.max(0, filled - 1);
  const [tc, tr] = cells[target];
  const prev = cells[Math.max(0, target - 1)];
  const u = k.since < 0.5 ? k.since / 0.5 : 1;
  const hx = cx0 + (prev[0] + (tc - prev[0]) * u) * S + S / 2;
  const hy = cy + (prev[1] + (tr - prev[1]) * u) * S + 4 - Math.sin(u * Math.PI) * 10;
  const up = u < 1 || (!k.still && Math.floor(k.sec * 2) % 2 === 0);
  lit(k, hx, hy, up ? HOPPER_UP : HOPPER, { h: "#5a3a1a", s: "#f4cca8", k: "#201010", c: "#3a8ac0", l: "#f4cca8", b: "#2a1a10" }, 2, false, "rgba(255,230,180,0.85)", -1);
  if (cl > 0.5 && !k.still) for (let i = 0; i < 20; i++) {
    const v = wrap(k.sec * 0.6 + hash(i), 1);
    k.R(hx + (hash(i + 2) - 0.5) * 40 * v, hy - v * 26, 1, 1, `rgba(250,250,240,${1 - v})`);
  }
  // her friend, wandering on her own clock, and the pigeon, the leaves
  const fr = k.wander(16, 0.5, 0.56, 0.74);
  lit(k, fr.x + cam, h * 0.72, PERSON, { h: "#2a1a10", s: "#c09070", c: "#c04a4a", d: "#3a2a2a", b: "#1a1010" }, 2, fr.dir < 0, "rgba(255,230,180,0.7)", 1);
  const pg = w * 0.7 + cam * 1.3 + (k.still ? 0 : Math.sin(k.sec * 0.4) * 10);
  sprite(k, pg, h * 0.95 - (!k.still && Math.floor(k.sec * 3) % 3 === 0 ? 1 : 0), PIGEON, { g: "#8a8a98", k: "#101010", y: "#e0a040", l: "#c06040" }, 2);
  if (!k.still) for (let i = 0; i < 6; i++) {
    const v = wrap(k.sec * 0.05 + hash(i), 1);
    k.R(w * v * 1.2 - 20, h * (0.5 + 0.4 * hash(i + 1)) + Math.sin(k.sec + i) * 6, 2, 1, ["#c06a2a", "#d0a040"][i % 2]);
  }
};
