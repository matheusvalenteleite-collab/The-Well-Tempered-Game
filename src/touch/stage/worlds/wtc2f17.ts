/** The world of wtc2f17. Moved from stage-bg.ts (code audit, Phase 2, D1126); move only. */
import { fillTex, light, lit, sway, texture, type World } from "../draw.ts";
import { DANCER, parquet, wallpaper } from "../sprites.ts";

// D662: The Mirror. A dressing room in three depths: the wall and its lamps, the tall gilt mirror with the room
// reflected in it, the figure before it near. The drama: each entry the reflection moves a beat behind (the
// imitation as a mirror's delay); at the climax the reflection steps out of the mirror and both figures stand side by
// side, the mirror shining.
export const wtc2f17: World = (k) => {
  const { w, h } = k;
  const cam = sway(k, 37);
  const cl = k.climax;
  k.vgrad(0, h * 0.84, [[0, "#3a2a3a"], [1, "#4a3444"]]);
  fillTex(k, texture(k, "paper", 24, wallpaper), 0, 0, w, h * 0.84, cam * 0.3);
  k.R(0, h * 0.84, w, h * 0.16, "#3a2414");
  fillTex(k, texture(k, "parquet", 16, parquet), 0, h * 0.84, w, h * 0.16, cam);
  // the dressing lamps
  for (const lx of [0.3, 0.7]) {
    k.R(w * lx + cam * 0.4 - 2, h * 0.2, 4, 10, "#c09040");
    light(k, w * lx + cam * 0.4, h * 0.18, 26, [255, 220, 160], 0.35);
  }
  // the mirror: its glass shows the room, the reflection a beat behind
  const MX = w * 0.56 + cam * 0.6, MY = h * 0.12, MW = w * 0.2, MH = h * 0.72;
  k.R(MX - 4, MY - 4, MW + 8, MH + 8, "#c09040");
  k.R(MX - 3, MY - 3, MW + 6, 1, "rgba(255,240,190,0.7)");
  k.vgrad(MY, MH, [[0, "#4a4a5a"], [1, "#2a2a36"]], MX, MW);
  k.R(MX, MY + MH * 0.86, MW, MH * 0.14, "#2a1c14");
  if (cl > 0.01) light(k, MX + MW / 2, MY + MH / 2, MW, [230, 240, 255], 0.35 * cl);
  k.line(MX + 6, MY + 4, MX + 20, MY + MH * 0.5, "rgba(255,255,255,0.18)", 3);
  const beat = k.barTicks / 4;
  const delay = Math.min(beat, k.passed * beat * 0.25);
  const pose = (t: number) => (k.still ? 0 : Math.sin((t / k.barTicks) * Math.PI));
  const me = pose(k.now());
  const echo = pose(k.now() - delay);
  const px = w * 0.38 + cam * 1.2;
  const pal = { h: "#3a2010", s: "#f0c8a0", m: "#f0c8a0", g: "#8a3a6a" };
  // the reflection: inside the glass (clipped), or stepped out beside at the climax
  const out = Math.min(1, Math.max(0, (cl - 0.4) * 2.5));
  const rx = MX + MW / 2 + (px - (MX + MW / 2)) * 0 - out * (MX + MW / 2 - px - 26);
  k.g.save();
  if (out < 1) {
    k.g.beginPath();
    k.g.rect(MX, MY, MW, MH);
    k.g.clip();
  }
  lit(k, rx + echo * 3, MY + MH * 0.94 - Math.abs(echo) * 2, DANCER, pal, 2, true, "rgba(220,230,255,0.8)", 0, -1);
  k.g.restore();
  lit(k, px + me * 3, h * 0.94 - Math.abs(me) * 2, DANCER, pal, 2, false, "rgba(255,220,170,0.9)", 1);
};
