/** The Art of Fugue's constellation. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { type C3, hash, Kit, mix, rgba } from "./kit.ts";
import { entryState, figure } from "./figure.ts";
import { light } from "./draw.ts";

const AOF_ORDER = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12r", "12i", "13r", "13i", "c14", "c15", "c16", "c17", "14"];
/** The Art of Fugue's sky by the piece's place in the cycle: dusk (Contrapunctus 1) to deep night (the canons, XIV). */
const AOF_SKY: [C3, C3][] = [[[60, 70, 120], [236, 176, 130]], [[90, 130, 190], [206, 214, 222]], [[60, 50, 100], [226, 130, 86]], [[12, 16, 40], [36, 42, 80]]];
function aofSky(id: string): [C3, C3] {
  const i = Math.max(0, AOF_ORDER.indexOf(id.replace("bwv1080-", "")));
  const u = (Math.min(19, 8 + i * 0.6) / 19) * 3;
  const a = Math.min(2, Math.floor(u)), t = u - a;
  return [mix(AOF_SKY[a][0], AOF_SKY[a + 1][0], t), mix(AOF_SKY[a][1], AOF_SKY[a + 1][1], t)];
}
/** The subjects' colours (a double or triple fugue's others): pale gold, silver, copper. */
const SUBJECT_C: Record<number, C3> = { 1: [238, 198, 120], 2: [205, 214, 235], 3: [226, 146, 104] };
/**
 * THE CONSTELLATION (the Art of Fugue, all 20). A sky over a dark town of narrow gabled houses and one church tower.
 * Fixed in it, one constellation: the subject's own figure (the piece's first entry), faint at the start and brighter
 * for every entry heard. Each entry, as it sounds, redraws the figure star by star in its own form (inverted, augmented
 * wider, diminished narrower, the other subjects in their colours) about the same centre; a stretto overlaps them. The
 * sky goes from dusk to deep night along the cycle; the mirror fugues (12 and 13 inversus) lower the town and reflect
 * the sky in a river. XIV: the third subject's figure begins B-A-C-H, and stops where the music stops.
 */
export function constellation(k: Kit) {
  const { w, h, g } = k;
  const id = k.pid;
  const [top, low] = aofSky(id);
  k.vgrad(0, h, [[0, rgba(mix(top, [6, 8, 22], 0.5))], [0.8, rgba(low)], [1, rgba(low)]]);
  for (let i = 0; i < 90; i++) {
    const tw = k.still ? 1 : 0.6 + 0.4 * Math.sin(k.sec * 0.7 + i * 1.3);
    k.R(hash(i + 300) * w, hash(i + 500) * h * 0.78, 1, 1, `rgba(230,236,255,${(0.12 + 0.3 * hash(i + 700)) * tw})`);
  }
  const cl = k.climax;
  const mirror = /i$/.test(id);
  const skyH = mirror ? h * 0.52 : h * 0.74;
  const n = Math.max(1, k.ents.length);
  let done = 0;
  for (let i = 0; i < k.ents.length; i++) if (entryState(k, i) === 2) done++;
  const fw = w * 0.56 * 0.62, fh = skyH * 0.46, fy = skyH * 0.16;
  const base = 0.4 + 0.35 * (done / n) + 0.25 * cl;
  if (k.shapes.length) figure(k, 0, w * 0.5 - fw / 2, fy, fw, fh, 1, `rgba(220,226,255,${0.12 + 0.25 * cl})`, `rgba(236,240,255,${base})`);
  for (let i = 0; i < k.ents.length; i++) {
    const st = entryState(k, i);
    if (st === 0 || st === 2) continue;
    const sc = k.scales[i] ?? 1;
    const ww = fw * (sc >= 2 ? 1.25 : sc <= 0.5 ? 0.5 : 1);
    const c = SUBJECT_C[k.themes[i] ?? 1] ?? SUBJECT_C[1];
    const tip = figure(k, i, w * 0.5 - ww / 2, fy, ww, fh, st, rgba(c, 0.75), rgba(mix(c, [255, 255, 255], 0.55)));
    if (tip) light(k, tip[0], tip[1], 12, c, 0.55);
  }
  // the town: narrow houses with stepped and pointed gables, a few lit windows, the church tower
  const ground = mirror ? h * 0.58 : h * 0.84;
  const INK_T = "#0d0d18";
  let x = -4;
  for (let r = 0; x < w + 10; r++) {
    const rw = 12 + Math.floor(hash(r + 40) * 10), wh = 8 + Math.floor(hash(r + 41) * 10), gh = 6 + Math.floor(hash(r + 42) * 6);
    const tp = ground - wh;
    k.R(x, tp, rw, wh + 1, INK_T);
    if (hash(r + 43) > 0.5) k.tri(x + rw / 2, tp, rw, gh, INK_T);
    else for (let s = 0; s < 3; s++) k.R(x + s * 2, tp - s * (gh / 3), rw - s * 4, gh / 3 + 1, INK_T);
    for (let wy = 0; wy < 2; wy++) if (hash(r * 5 + wy + 44) > 0.62) k.R(x + 3 + wy * 4, tp + 3 + wy * 3, 2, 2, "rgba(255,206,120,0.55)");
    x += rw + 1;
  }
  const TX = w * 0.62, TW = 12, TH = h * 0.32;
  k.R(TX, ground - TH, TW, TH, INK_T);
  k.R(TX - 2, ground - TH, TW + 4, 3, INK_T);
  k.R(TX + 2, ground - TH - 8, TW - 4, 8, INK_T);
  k.tri(TX + TW / 2, ground - TH - 8, TW - 2, 16, INK_T);
  k.R(TX + TW / 2 - 1, ground - TH + 6, 3, 4, "rgba(255,206,120,0.45)");
  k.R(0, ground, w, h - ground, "#0c0c16");
  if (mirror) {
    // the river: the sky above it reflected, darker
    g.save();
    g.beginPath();
    g.rect(0, ground + 4, w, h - ground - 4);
    g.clip();
    g.globalAlpha = 0.35;
    g.translate(0, 2 * (ground + 4));
    g.scale(1, -1);
    g.drawImage(g.canvas, 0, 0, g.canvas.width, g.canvas.height * ((ground - 2) / h), 0, 0, w, ground - 2);
    g.restore();
    k.vgrad(ground + 4, h - ground - 4, [[0, "rgba(8,10,24,0.3)"], [1, "rgba(8,10,24,0.7)"]]);
  }
  if (cl > 0.02) light(k, w * 0.5, ground, w * 0.3, [255, 210, 150], 0.15 * cl);
}
