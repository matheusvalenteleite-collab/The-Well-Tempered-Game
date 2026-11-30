/** The world of wtc1f24. Moved from stage-bg.ts (code audit, Phase 2, D1128); move only. */
import { fillTex, light, lit, sprite, stone, sway, texture, type World } from "../draw.ts";
import { type C3, hash, mix, rgba, wrap } from "../kit.ts";
import { BOOK_A, BOOK_B, CROC, FAUST, FAUST_PAL, FAUST_UP } from "../sprites.ts";

// D656 (design studio, the art upgrade): Faust. The study at night in three depths: the stone wall with its Gothic
// window (the moon, the clouds running; the storm on the panes in act II), the bookcase's spines and the stuffed
// crocodile hung from the vault, the desk near (the open grimoire, the skull, the hourglass running, the alembic
// bubbling green). Faust himself, robed and bearded, lit from the sign. The drama (D654): each entry a candle lights
// and a book flies open to circle the sign, which brightens; at the climax the sign blazes, Faust's arms raised before
// it, and the room's walls fall away to the night sky.
export const wtc1f24: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 29);
  const away = k.climax;
  const sx = w * 0.6;
  const sy = h * 0.34;
  const storm = k.act(1);
  const red = k.act(2);
  // the night beyond (seen when the walls fall away)
  k.vgrad(0, h, [[0, "#06061a"], [1, "#141038"]]);
  k.stars(70, 0, 1);
  k.g.fillStyle = "rgba(160,140,220,0.06)";
  k.g.beginPath();
  k.g.moveTo(0, h * 0.8);
  k.g.lineTo(w, h * 0.05);
  k.g.lineTo(w, h * 0.3);
  k.g.lineTo(0, h);
  k.g.fill();
  const room = 1 - 0.9 * away;
  k.g.save();
  k.g.globalAlpha = room;
  // the wall
  k.vgrad(0, h * 0.84, [[0, "#1c1622"], [1, "#2a2026"]]);
  fillTex(k, texture(k, "stone", 40, stone), 0, 0, w, h * 0.84, cam * 0.3);
  // the window: moon and running cloud; rain in the storm
  const WX = w * 0.44 + cam * 0.3, WY = h * 0.08, WW = w * 0.15, WH = h * 0.46;
  k.R(WX - 3, WY - 3, WW + 6, WH + 6, "#120e14");
  k.vgrad(WY, WH, [[0, rgba(mix([20, 30, 70], [16, 18, 30], storm))], [1, rgba(mix([48, 48, 80], [26, 28, 40], storm))]], WX, WW);
  k.disc(WX + WW * 0.7, WY + 14, 6, `rgba(235,230,210,${0.9 - 0.6 * storm})`);
  light(k, WX + WW * 0.7, WY + 14, 30, [200, 210, 255], 0.2 * (1 - storm));
  for (let i = 0; i < 3; i++) k.R(WX + wrap(k.t * (4 + 6 * storm) + i * 22, WW + 24) - 24, WY + 8 + i * 12, 24, 5, `rgba(70,70,100,${0.6 + 0.3 * storm})`);
  if (storm > 0.01) for (let i = 0; i < 18; i++) k.R(WX + hash(i) * WW, WY + wrap(k.t * 60 + hash(i + 3) * WH, WH), 1, 4, `rgba(170,190,230,${0.5 * storm})`);
  k.R(WX + WW / 2 - 1, WY, 2, WH, "#120e14");
  k.R(WX, WY + WH * 0.55, WW, 2, "#120e14");
  k.g.strokeStyle = "#120e14";
  k.g.lineWidth = 3;
  k.g.beginPath();
  k.g.moveTo(WX, WY + 10);
  k.g.quadraticCurveTo(WX, WY - 12, WX + WW / 2, WY - 14);
  k.g.quadraticCurveTo(WX + WW, WY - 12, WX + WW, WY + 10);
  k.g.stroke();
  // the bookcase: spines of many colours
  const BX = w * 0.2 + cam * 0.6;
  k.R(BX, h * 0.1, w * 0.18, h * 0.74, "#2a1a12");
  for (let s = 0; s < 4; s++) {
    const y = h * (0.12 + s * 0.18);
    let x = BX + 3;
    for (let b = 0; x < BX + w * 0.18 - 6; b++) {
      const bw = 3 + Math.floor(hash(b * 3 + s) * 3);
      const bh = h * 0.14 - hash(b + s * 11) * 8;
      const c = ["#7a2a2a", "#2a4a7a", "#8a7030", "#3a6a40", "#5a3a6a", "#a07a5a"][Math.floor(hash(b * 5 + s * 7) * 6)];
      k.R(x, y + h * 0.15 - bh, bw, bh, c);
      k.R(x, y + h * 0.15 - bh + 3, bw, 1, "rgba(230,200,120,0.5)");
      x += bw + (hash(b + 2) > 0.85 ? 3 : 0);
    }
    k.R(BX, y + h * 0.15, w * 0.18, 3, "#1a100a");
  }
  // the crocodile hung from the vault, swinging a little
  sprite(k, w * 0.66 + cam * 0.5 + (k.still ? 0 : Math.sin(k.sec * 0.7) * 2), h * 0.1, CROC, { g: "#2a3a26", G: "#4a6a3a", w: "#d8d0b0" }, 2);
  k.line(w * 0.6 + cam * 0.5, 0, w * 0.6 + cam * 0.5, h * 0.06, "rgba(60,50,40,1)");
  k.line(w * 0.72 + cam * 0.5, 0, w * 0.72 + cam * 0.5, h * 0.06, "rgba(60,50,40,1)");
  // the floor
  k.R(0, h * 0.84, w, h * 0.16, "#2a1c16");
  for (let x = -wrap(cam, 18); x < w; x += 18) k.R(x, h * 0.84, 1, h * 0.16, "rgba(0,0,0,0.3)");
  k.g.restore();
  // the sign in the air: brighter over the piece; red in act III; blazing at the climax
  const a = 0.25 + 0.5 * k.p + 0.03 * k.passed + 0.4 * away;
  const sc: C3 = red > 0.5 ? [255, 110, 90] : [190, 230, 255];
  light(k, sx, sy, 40 + 50 * away, sc, Math.min(0.7, a * 0.45));
  if (red > 0.01) light(k, sx, sy, 90, [220, 50, 40], 0.3 * red);
  if (away > 0.01) for (let i = 0; i < 12; i++) {
    const an = (i * Math.PI) / 6 + (k.still ? 0 : k.sec * 0.05);
    k.line(sx, sy, sx + Math.cos(an) * 80 * away, sy + Math.sin(an) * 80 * away, `rgba(255,240,200,${0.18 * away})`, 2);
  }
  k.g.strokeStyle = rgba(sc, Math.min(1, a + 0.2));
  k.g.lineWidth = 1;
  k.g.beginPath();
  k.g.arc(sx, sy, 15, 0, Math.PI * 2);
  k.g.arc(sx, sy, 17, 0, Math.PI * 2);
  for (let i = 0; i < 5; i++) {
    const t0 = (i * 4 * Math.PI) / 5 - Math.PI / 2 + (k.still ? 0 : k.sec * 0.1);
    const t1 = ((i + 1) * 4 * Math.PI) / 5 - Math.PI / 2 + (k.still ? 0 : k.sec * 0.1);
    k.g.moveTo(sx + Math.cos(t0) * 15, sy + Math.sin(t0) * 15);
    k.g.lineTo(sx + Math.cos(t1) * 15, sy + Math.sin(t1) * 15);
  }
  k.g.stroke();
  // the books flown open, circling the sign
  const nb = Math.min(8, k.passed);
  for (let i = 0; i < nb; i++) {
    const an = k.t * 0.35 + (i * Math.PI * 2) / Math.max(1, nb);
    const bx = sx + Math.cos(an) * (34 + 6 * away);
    const by = sy + Math.sin(an) * (16 + 4 * away);
    const flap = !k.still && Math.floor(k.sec * 3 + i) % 2 === 0;
    sprite(k, bx, by, flap ? BOOK_A : BOOK_B, { p: "#ece4cc", c: ["#7a2a2a", "#2a4a7a", "#8a7030"][i % 3] }, 2);
  }
  k.g.save();
  k.g.globalAlpha = room;
  // the desk and its things
  const DY = h * 0.72;
  k.R(w * 0.46, DY, w * 0.32, 4, "#4a3020");
  k.R(w * 0.46, DY + 4, w * 0.32, 2, "#2a1a10");
  k.R(w * 0.48, DY + 6, 3, h * 0.84 - DY - 6, "#2a1a10");
  k.R(w * 0.75, DY + 6, 3, h * 0.84 - DY - 6, "#2a1a10");
  k.R(w * 0.54, DY - 3, 22, 3, "#ece4cc");
  k.R(w * 0.54 + 10, DY - 4, 2, 4, "#8a7a60");
  for (let i = 0; i < 4; i++) k.R(w * 0.54 + 2 + (i % 2) * 12, DY - 2 + 0, 6, 1, "rgba(60,40,40,0.6)");
  sprite(k, w * 0.68, DY, ["..ww..", ".wwww.", "wkwwkw", ".wwww.", "..ww.."], { w: "#e0d8c0", k: "#201814" }, 1);
  const sand = k.still ? 0.5 : wrap(k.sec / 60, 1);
  k.R(w * 0.735, DY - 12, 7, 1, "#8a6a3a");
  k.R(w * 0.735, DY - 1, 7, 1, "#8a6a3a");
  k.R(w * 0.735 + 1, DY - 11 + 5 * sand, 5, 5 - 5 * sand, "#e0c070");
  k.R(w * 0.735 + 1, DY - 1 - 5 * sand, 5, 5 * sand, "#e0c070");
  if (!k.still) k.R(w * 0.735 + 3, DY - 6, 1, 5, "#e0c070");
  // the alembic, bubbling green
  const AX = w * 0.3, AY = h * 0.84;
  k.R(AX - 12, AY - 18, 24, 18, "#3a2618");
  k.disc(AX, AY - 26, 7, "rgba(80,220,140,0.75)");
  k.R(AX - 1, AY - 40, 3, 10, "rgba(160,200,180,0.6)");
  k.line(AX + 1, AY - 40, AX + 16, AY - 34, "rgba(160,200,180,0.6)", 1);
  light(k, AX, AY - 26, 22, [80, 255, 150], 0.3);
  for (let i = 0; i < 4; i++) {
    const u = wrap(k.t * 0.5 + hash(i), 1);
    k.R(AX - 3 + i * 2, AY - 26 - u * 8, 1, 1, `rgba(200,255,220,${1 - u})`);
  }
  // the candles, one per entry: on the desk, the shelves, the floor
  const spots: [number, number][] = [[0.5, 0.72], [0.62, 0.72], [0.24, 0.3], [0.33, 0.48], [0.27, 0.66], [0.42, 0.84], [0.72, 0.72], [0.36, 0.3], [0.58, 0.84], [0.47, 0.84]];
  spots.forEach(([cx2, cy2], i) => {
    const x = w * cx2;
    const y = h * cy2;
    k.R(x - 1, y - 7, 3, 7, "rgba(230,220,200,0.9)");
    if (k.passed > i) {
      const fl = k.still ? 0 : Math.sin(k.sec * 8 + i) * 0.5;
      light(k, x, y - 9, 16, [255, 180, 90], 0.35);
      k.R(x + fl, y - 11, 2, 3, "rgba(255,226,140,0.95)");
    }
  });
  k.g.restore();
  // Faust, before the sign: rim-lit from it; arms raised at the climax
  const up = away > 0.5;
  lit(k, w * 0.4, h * 0.85, up ? FAUST_UP : FAUST, FAUST_PAL, 2, false, rgba(sc, 0.8), 1);
};
