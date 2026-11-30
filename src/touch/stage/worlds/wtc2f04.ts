/** The world of wtc2f04. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { fillTex, light, skyline, specks, sway, texture, type World } from "../draw.ts";
import { rgba, wrap } from "../kit.ts";

// D663: The Chase. A night road through the city in three depths: the skyline with its lit windows, the street lamps
// passing, the road near with its lanes; the cars drawn as cars (body, windows, wheels, headlights and their beams).
// The drama (D479): the bandits' car is the subject's first statement, every answer a police car joining the pursuit;
// the sirens glow slowly (never a strobe); at the climax the road is blocked and the bandits caught in the
// searchlights.
export const wtc2f04: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 23);
  k.vgrad(0, h, [[0, "#060818"], [1, "#141a30"]]);
  k.stars(30, 0, 0.3);
  k.g.save();
  k.g.translate(cam * 0.4, 0);
  skyline(k, 0.62, 0.15, "rgba(18,20,36,1)", 0.0);
  k.g.restore();
  k.along(60, 0.9, (x) => {
    k.R(x, h * 0.36, 2, h * 0.28, "#2a2a34");
    k.R(x, h * 0.36, 10, 2, "#2a2a34");
    light(k, x + 9, h * 0.38, 18, [255, 210, 140], 0.3);
    k.g.fillStyle = "rgba(255,210,140,0.05)";
    k.g.beginPath();
    k.g.moveTo(x + 7, h * 0.38);
    k.g.lineTo(x + 11, h * 0.38);
    k.g.lineTo(x + 24, h * 0.66);
    k.g.lineTo(x - 6, h * 0.66);
    k.g.fill();
  });
  k.R(0, h * 0.62, w, h * 0.38, "#24242a");
  fillTex(k, texture(k, "rock", 48, specks(["rgba(0,0,0,0.35)", "rgba(120,60,50,0.25)", "rgba(60,24,24,0.4)"], 260, 3, 2, 1)), 0, h * 0.62, w, h * 0.38, k.bar * k.pxBar * 2);
  k.R(0, h * 0.62, w, 2, "#5a5a64");
  for (let x = -wrap(k.bar * k.pxBar * 2, 40); x < w; x += 40) k.R(x, h * 0.8, 18, 2, "rgba(230,210,120,0.85)");
  const car = (x: number, y: number, body: string, roof: string, glass: string, police: boolean) => {
    k.g.fillStyle = "rgba(255,240,190,0.08)";
    k.g.beginPath();
    k.g.moveTo(x + 32, y + 2);
    k.g.lineTo(x + 90, y - 6);
    k.g.lineTo(x + 90, y + 14);
    k.g.fill();
    k.R(x + 2, y + 8, 30, 3, "rgba(0,0,0,0.4)");
    k.R(x, y, 34, 8, body);
    k.R(x + 7, y - 6, 18, 6, roof);
    k.R(x + 9, y - 5, 6, 4, glass);
    k.R(x + 17, y - 5, 6, 4, glass);
    k.R(x, y, 34, 1, "rgba(255,255,255,0.35)");
    k.R(x + 31, y + 2, 3, 2, "#fff4c0");
    k.R(x, y + 2, 2, 2, "#c02020");
    for (const wx of [6, 26]) {
      k.disc(x + wx, y + 8, 3.5, "#0a0a0a");
      k.disc(x + wx, y + 8, 1.5, "#8a8a8a");
    }
    if (police) {
      k.R(x + 1, y + 3, 32, 2, "#1a1a1a");
      k.R(x + 13, y - 8, 6, 2, "#202040");
    }
  };
  const caught = k.climax;
  const bx = w * (0.82 - 0.22 * caught) + (k.still ? 0 : Math.sin(k.sec * 1.3) * 4 * (1 - caught)) + cam;
  car(bx, h * 0.72, "#5a4a5a", "#3a2e3a", "#8ab0d0", false);
  light(k, bx + 36, h * 0.74, 12, [255, 240, 180], 0.5);
  const cops = Math.min(6, Math.max(0, k.passed - 1));
  for (let i = 0; i < cops; i++) {
    const lane = i % 2;
    const target = w * (0.62 - i * 0.12) + caught * (i % 2 ? 1 : -1) * w * 0.08;
    const born = i === k.passed - 2 ? Math.min(1, k.since * 1.5) : 1;
    const x = -40 + (target + 40) * born + (k.still ? 0 : Math.sin(k.sec * 1.7 + i) * 3) + cam;
    const y = h * (0.72 + lane * 0.12);
    car(x, y, "#e8e8f0", "#e8e8f0", "#6a8ab0", true);
    // the siren: red and blue in turn, once a second, soft
    const phase = k.still ? 0 : (Math.sin(k.sec * Math.PI + i) + 1) / 2;
    light(k, x + 16, y - 8, 14, [255, 60, 60], 0.35 * phase);
    light(k, x + 16, y - 8, 14, [60, 90, 255], 0.35 * (1 - phase));
    k.R(x + 13, y - 8, 3, 2, rgba([255, 80, 80], 0.5 + 0.5 * phase));
    k.R(x + 16, y - 8, 3, 2, rgba([80, 110, 255], 1 - 0.5 * phase));
  }
  if (caught > 0.05) {
    for (let i = 0; i < 4; i++) {
      k.R(w * 0.5 + i * 4 + cam, h * 0.66 + (i % 2) * 6, 3, h * 0.24, `rgba(${i % 2 ? 240 : 200},${i % 2 ? 240 : 60},${i % 2 ? 240 : 40},${caught})`);
    }
    for (const sx of [0.3, 0.85]) {
      k.g.fillStyle = `rgba(255,255,220,${0.16 * caught})`;
      k.g.beginPath();
      k.g.moveTo(w * sx, 0);
      k.g.lineTo(w * sx + 8, 0);
      k.g.lineTo(bx + 36, h * 0.8);
      k.g.lineTo(bx - 6, h * 0.8);
      k.g.closePath();
      k.g.fill();
    }
    light(k, bx + 17, h * 0.72, 30, [255, 255, 220], 0.35 * caught);
  }
};
