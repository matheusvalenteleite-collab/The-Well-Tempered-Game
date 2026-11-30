/** The world of wtc1f15. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { dots, fillTex, light, specks, sway, texture, type World } from "../draw.ts";
import { type C3, mix, rgba } from "../kit.ts";

// D656 (design studio, the art upgrade): The Pinball. A cosmic table under glass: the playfield's print (a sunburst,
// a ringed planet, a field of stars), the arrow inserts up three lanes, chrome ramps, pop bumpers as mushrooms lit from
// above with their skirts and shadows, slingshots and flippers, the chrome ball always in play; the dot-matrix display
// at the head; the glass's reflections drifting over it all. The drama (D654): each entry lights a bumper and fills an
// arrow, the display's points climb; while voices pile up, multiball; at the climax JACKPOT: every light lit and held.
export const wtc1f15: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 37);
  const fill = Math.min(1, k.passed / Math.max(1, k.ents.length));
  const jack = k.climax;
  const cx = w * 0.5;
  const cy = h * 0.5;
  k.vgrad(0, h, [[0, "#22093e"], [0.5, "#2c0c4c"], [1, "#14052a"]]);
  for (let i = 0; i < 16; i++) {
    const a0 = (i * Math.PI) / 8;
    k.g.fillStyle = i % 2 ? "rgba(255,120,200,0.05)" : "rgba(120,200,255,0.04)";
    k.g.beginPath();
    k.g.moveTo(cx, cy);
    k.g.arc(cx, cy, w, a0, a0 + Math.PI / 8);
    k.g.fill();
  }
  fillTex(k, texture(k, "pin-stars", 64, specks(["rgba(255,255,255,0.5)", "rgba(140,220,255,0.4)", "rgba(255,180,240,0.35)"], 40, 5)), 0, 0, w, h);
  // the ringed planet, lit from above left
  {
    const gr = k.g.createRadialGradient(cx - 10, cy - 12, 2, cx, cy, 30);
    gr.addColorStop(0, "#5fd8d0");
    gr.addColorStop(0.6, "#2a6a9a");
    gr.addColorStop(1, "#162a5a");
    k.g.fillStyle = gr;
    k.g.beginPath();
    k.g.arc(cx, cy, 28, 0, Math.PI * 2);
    k.g.fill();
    k.g.strokeStyle = "rgba(255,170,80,0.55)";
    k.g.lineWidth = 3;
    k.g.beginPath();
    k.g.ellipse(cx, cy, 52, 12, -0.25, 0, Math.PI * 2);
    k.g.stroke();
  }
  light(k, cx, -20, h * 1.1, [255, 200, 150], 0.16 + 0.2 * jack);
  // the arrow inserts up three lanes, lit as the entries pass; a slow chase in each when idle
  const lanes: [number, C3][] = [[0.3, [255, 190, 60]], [0.5, [90, 230, 255]], [0.7, [255, 90, 200]]];
  let ai = 0;
  for (const [lx, c] of lanes) for (let j = 0; j < 5; j++, ai++) {
    const x = w * lx;
    const y = h * (0.86 - j * 0.11);
    const on = jack > 0.5 || ai < Math.round(fill * 15);
    const chase = !k.still && Math.floor(k.sec * 2.2) % 5 === j;
    k.tri(x, y, 10, 7, on ? rgba(c, 0.95) : chase ? rgba(c, 0.5) : rgba(mix(c, [30, 10, 50], 0.75), 0.9));
    if (on) light(k, x, y - 3, 12, c, 0.3);
  }
  // the ramps: chrome rails sweeping round
  for (const sd of [-1, 1]) {
    const x0 = cx + sd * w * 0.27;
    for (const [lw, c] of [[5, "rgba(20,20,30,0.9)"], [3, "rgba(150,160,180,1)"], [1, "rgba(250,250,255,0.95)"]] as const) {
      k.g.strokeStyle = c;
      k.g.lineWidth = lw;
      k.g.beginPath();
      k.g.moveTo(x0, h + 4);
      k.g.quadraticCurveTo(x0 + sd * 26, h * 0.1, cx + sd * 20, h * 0.08);
      k.g.stroke();
    }
  }
  // the pop bumpers, one lit per entry
  const bumps: [number, number, C3][] = [[0.42, 0.3, [255, 80, 160]], [0.58, 0.3, [255, 80, 160]], [0.5, 0.17, [255, 200, 70]], [0.37, 0.56, [90, 220, 255]], [0.63, 0.56, [90, 220, 255]]];
  bumps.forEach(([bx, by, c], i) => {
    const x = w * bx;
    const y = h * by;
    const on = jack > 0.5 || k.passed > i;
    const kick = k.passed % bumps.length === (i + 1) % bumps.length && k.since < 0.4 ? 1 - k.since / 0.4 : 0;
    k.disc(x + 2, y + 3, 10, "rgba(0,0,0,0.4)");
    k.disc(x, y, 10, "rgba(235,235,245,1)");
    k.disc(x, y, 8, on ? rgba(c) : rgba(mix(c, [30, 10, 40], 0.65)));
    k.disc(x - 1, y - 2, 6, on ? rgba(mix(c, [255, 255, 255], 0.45)) : rgba(mix(c, [30, 10, 40], 0.5)));
    k.R(x - 4, y - 6, 3, 1, "rgba(255,255,255,0.85)");
    if (on) light(k, x, y, 26 + 10 * kick, c, 0.3 + 0.2 * kick);
  });
  // the slingshots and the flippers
  for (const sd of [-1, 1]) {
    const x = cx + sd * w * 0.17;
    k.g.fillStyle = "rgba(240,240,250,1)";
    k.g.beginPath();
    k.g.moveTo(x, h * 0.66);
    k.g.lineTo(x + sd * 14, h * 0.86);
    k.g.lineTo(x, h * 0.86);
    k.g.fill();
    k.g.fillStyle = k.since < 0.25 ? "rgba(255,90,90,1)" : "rgba(200,40,60,1)";
    k.g.beginPath();
    k.g.moveTo(x + sd * 2, h * 0.7);
    k.g.lineTo(x + sd * 11, h * 0.84);
    k.g.lineTo(x + sd * 2, h * 0.84);
    k.g.fill();
  }
  const balls = 1 + Math.min(2, Math.max(0, k.sounding.length - 1));
  const pos = (i: number) => {
    const t = k.t * 0.8 + i * 2.1;
    return [cx + Math.sin(t) * w * 0.2 + Math.sin(t * 2.3) * w * 0.05, h * (0.52 + 0.36 * Math.sin(t * 1.3 + 1))] as const;
  };
  const flip = k.since < 0.15 || [0, 1, 2].slice(0, balls).some((i) => pos(i)[1] > h * 0.84);
  for (const sd of [-1, 1]) {
    const px = cx + sd * 26;
    const a = flip ? -0.35 : 0.45;
    k.g.save();
    k.g.translate(px, h * 0.93);
    k.g.rotate(sd < 0 ? a : Math.PI - a);
    k.g.fillStyle = "rgba(240,240,250,1)";
    k.g.fillRect(0, -3, 22, 6);
    k.g.fillStyle = "rgba(220,40,60,1)";
    k.g.fillRect(2, -2, 18, 4);
    k.g.restore();
  }
  for (let i = 0; i < balls; i++) {
    const [x, y] = pos(i);
    k.disc(x + 2, y + 3, 4, "rgba(0,0,0,0.45)");
    const gr = k.g.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 4.5);
    gr.addColorStop(0, "#ffffff");
    gr.addColorStop(0.5, "#b8c0cc");
    gr.addColorStop(1, "#4a5060");
    k.g.fillStyle = gr;
    k.g.beginPath();
    k.g.arc(x, y, 4.5, 0, Math.PI * 2);
    k.g.fill();
  }
  // the display at the head: the points climb per entry; JACKPOT at the climax
  {
    const text = jack > 0.5 ? "JACKPOT" : (k.passed * 125000).toLocaleString("en-US");
    const tw = text.length * 8;
    k.R(cx - 56, 1, 112, 14, "rgba(8,4,4,1)");
    k.R(cx - 56, 15, 112, 1, "rgba(255,140,40,0.5)");
    dots(k, cx - tw / 2, 3, text, 2, "rgba(255,160,50,0.95)", "rgba(70,30,10,0.55)");
    if (jack > 0.5) light(k, cx, 8, 60, [255, 160, 60], 0.35 * jack);
  }
  if (jack > 0.01) light(k, cx, cy, w * 0.5, [255, 210, 140], 0.22 * jack);
  // the glass: reflections drifting with the camera; the chrome rails at the sides
  for (const [x0, ww, a] of [[0.62, 36, 0.05], [0.72, 10, 0.07]] as const) {
    const x = w * x0 + cam * 3;
    k.g.fillStyle = `rgba(255,255,255,${a})`;
    k.g.beginPath();
    k.g.moveTo(x, 0);
    k.g.lineTo(x + ww, 0);
    k.g.lineTo(x + ww - 70, h);
    k.g.lineTo(x - 70, h);
    k.g.fill();
  }
  k.vgrad(0, h, [[0, "#c0c8d8"], [0.5, "#5a6070"], [1, "#a0a8b8"]], 0, 5);
  k.vgrad(0, h, [[0, "#c0c8d8"], [0.5, "#5a6070"], [1, "#a0a8b8"]], w - 5, 5);
};
