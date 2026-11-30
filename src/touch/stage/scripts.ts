/** The worlds' scripts: weather, light and look by piece. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { type C3, hash, Kit, mix, rgba, wrap } from "./kit.ts";

/**
 * D474 (design studio; the owner: "visual changes, background variety during the fugue, climactic changes"; "Don't
 * meddle with the MUSIC. Make the music shine"): the world as a drama in the fugue's form (form-points.ts). Each act
 * (the exposition, the middle entries in one or two acts, the final group) has its own look: the light (a tint over
 * the world), the weather, the camera (a tilt and a slight zoom about the play line, so what the world sets for an
 * entry still passes the line as it sounds); an episode is the way from one act's look to the next, and dimmer,
 * sparser, slower; an entry is charged. The climax builds into the last entry and holds to the last cadence: the
 * world lit, a light breaking where the world keeps it; at the last chord the image is held still.
 */
type Weather = "none" | "rain" | "snow" | "mist" | "motes" | "stars" | "embers" | "shafts";
interface Look {
  /** The light over the world: a colour and how much of it. */
  tint?: [C3, number];
  weather?: Weather;
  /** The camera: a slight zoom (1 to 1.08: zoom subtly) and a tilt (a share of the height, + down). */
  zoom?: number;
  tilt?: number;
}
export interface Script {
  acts: Look[];
  /** Where the climax's light breaks (shares of the canvas) and its colour. */
  climax: { x: number; y: number; c: C3; rays?: boolean };
  /** The held image at the last chord. */
  rest: [C3, number];
}
const NIGHT_BLUE: C3 = [40, 60, 120];
export const DUSK_GOLD: C3 = [230, 150, 80];
export const SCRIPTS: Record<string, Script> = {
  // The Requiem: the dark nave; moonlight through the windows; the vaults, incense in the air; dawn through the rose window.
  wtc1f12: {
    acts: [{}, { tint: [NIGHT_BLUE, 0.2], weather: "shafts", tilt: 0.03, zoom: 1.03 }, { tint: [[150, 110, 60], 0.14], weather: "motes", tilt: -0.05, zoom: 1.06 }, { tint: [[255, 220, 170], 0.1], zoom: 1 }],
    climax: { x: 0.5, y: 0.1, c: [255, 226, 180], rays: true },
    rest: [[220, 210, 190], 0.1],
  },
  // Faust: the study at night; the storm at the window; the sign's red hour, embers; the sign blazes, the room revealed.
  wtc1f24: {
    acts: [{}, { tint: [NIGHT_BLUE, 0.22], weather: "rain", tilt: 0.02, zoom: 1.03 }, { tint: [[150, 40, 40], 0.16], weather: "embers", tilt: -0.04, zoom: 1.07 }, { tint: [[200, 230, 255], 0.08], zoom: 1 }],
    climax: { x: 0.68, y: 0.36, c: [200, 235, 255], rays: true },
    rest: [[150, 160, 180], 0.14],
  },
  // The Colossus: the harbour by day; the afternoon; dusk and the sea mist; the low sun breaking behind the statue.
  wtc2f22: {
    acts: [{}, { tint: [DUSK_GOLD, 0.14], weather: "motes", tilt: 0.02, zoom: 1.03 }, { tint: [[90, 60, 120], 0.24], weather: "mist", tilt: -0.03, zoom: 1.06 }, { tint: [[255, 180, 100], 0.1], zoom: 1 }],
    climax: { x: 0.65, y: 0.3, c: [255, 200, 120], rays: true },
    rest: [[30, 40, 90], 0.22],
  },
};
/** A script in short: acts II and III as [colour, amount, weather, tilt, zoom]; the climax's light [x, y, colour, rays]; the rest. */
type Act = [C3, number, Weather?, number?, number?];
export const sk = (ii: Act, iii: Act, climax: [number, number, C3, boolean?], rest: [C3, number]): Script => {
  const L = (a: Act): Look => ({ tint: [a[0], a[1]], weather: a[2] ?? "none", tilt: a[3] ?? 0, zoom: a[4] ?? 1 });
  return { acts: [{}, L(ii), L(iii), { tint: [climax[2], 0.08], zoom: 1 }], climax: { x: climax[0], y: climax[1], c: climax[2], rays: climax[3] ?? true }, rest };
};
export const GOLD: C3 = [240, 190, 110];
export const WARM: C3 = [255, 220, 170];
export const COOL: C3 = [80, 110, 180];
export const DUSK_NIGHT: C3 = [30, 40, 100];
export const VIOLET: C3 = [100, 60, 130];
export const SILVER: C3 = [210, 225, 255];
const EMBER: C3 = [230, 110, 50];
const GREY: C3 = [120, 120, 130];
const SEPIA: C3 = [150, 110, 60];
Object.assign(SCRIPTS, {
  // The Canon: the footlights warm; a cold spot from above; the whole stage lit.
  wtc1f01: sk([GOLD, 0.12, "motes", 0.02, 1.03], [COOL, 0.16, "shafts", -0.03, 1.05], [0.5, 0.05, WARM], [WARM, 0.08]),
  // The Imp: the fire lower, embers; the cave's blue depths; the fire flaring up.
  wtc1f02: sk([EMBER, 0.12, "embers", 0.02, 1.03], [DUSK_NIGHT, 0.2, "mist", 0.03, 1.06], [0.5, 0.8, [255, 160, 80], false], [EMBER, 0.1]),
  // The Stone-Skipper: the golden hour; dusk on the pond; the sunset on the water.
  wtc1f03: sk([GOLD, 0.14, "motes", 0.02, 1.03], [VIOLET, 0.2, "mist", -0.02, 1.05], [0.7, 0.45, [255, 200, 120]], [DUSK_NIGHT, 0.2]),
  // The Cross: night comes, the stars; the dark and the mist; dawn behind the cross.
  wtc1f04: sk([DUSK_NIGHT, 0.2, "stars", -0.03, 1.03], [DUSK_NIGHT, 0.26, "mist", 0.02, 1.06], [0.55, 0.2, [255, 210, 150]], [[230, 210, 200], 0.1]),
  // The Coronation: the window's light in shafts; the banners' red; the window ablaze.
  wtc1f05: sk([GOLD, 0.12, "shafts", -0.03, 1.03], [[170, 50, 50], 0.12, "motes", 0.02, 1.06], [0.5, 0.15, WARM], [WARM, 0.08]),
  // The Ambush: dusk and mist in the trees; night and rain; the moon rising over the road.
  wtc1f06: sk([COOL, 0.18, "mist", 0.02, 1.03], [DUSK_NIGHT, 0.24, "rain", 0.03, 1.06], [0.8, 0.15, SILVER], [GREY, 0.14]),
  // The Bicycle: the noon heat; the late afternoon; the sun at the road's end.
  wtc1f07: sk([GOLD, 0.1, "motes", 0.02, 1.03], [EMBER, 0.14, "none", -0.02, 1.05], [0.85, 0.4, [255, 210, 130]], [VIOLET, 0.16]),
  // The Pilgrim: evening; night, the stars; the shrine's light at the road's end.
  wtc1f08: sk([EMBER, 0.14, "none", 0.02, 1.03], [DUSK_NIGHT, 0.2, "stars", -0.03, 1.05], [0.9, 0.6, GOLD], [DUSK_NIGHT, 0.2]),
  // The Sparrow: the clouds gathering; a shower over the roofs; the sun breaking through.
  wtc1f09: sk([GREY, 0.14, "none", -0.02, 1.03], [COOL, 0.16, "rain", 0.02, 1.05], [0.7, 0.1, WARM], [GOLD, 0.08]),
  // The Two Horsemen: the full day, dust; a dust storm; the sun high over the plain.
  wtc1f10: sk([GOLD, 0.08, "motes", 0.02, 1.03], [[170, 130, 70], 0.16, "mist", 0.03, 1.06], [0.5, 0.05, WARM], [EMBER, 0.12]),
  // The Shepherdess: midday; an afternoon shower; the light after the rain.
  wtc1f11: sk([GOLD, 0.08, "motes", 0.02, 1.03], [COOL, 0.12, "rain", -0.02, 1.05], [0.3, 0.1, WARM], [GOLD, 0.1]),
  // The Aquarium: deeper, plankton drifting; the light from the surface in shafts; the sun on the water above.
  wtc1f13: sk([DUSK_NIGHT, 0.14, "motes", 0.03, 1.03], [[20, 80, 70], 0.16, "shafts", -0.03, 1.05], [0.5, 0, [170, 240, 230]], [DUSK_NIGHT, 0.14]),
  // Pierrot: the moon brighter, the stars; clouds over it; the moon full.
  wtc1f14: sk([SILVER, 0.08, "stars", -0.02, 1.03], [VIOLET, 0.16, "mist", 0.02, 1.05], [0.7, 0.2, SILVER], [DUSK_NIGHT, 0.12]),
  // The Pinball: the neon turns magenta; blue, sparks; the jackpot's glow.
  wtc1f15: sk([[200, 60, 160], 0.1, "none", 0.02, 1.03], [COOL, 0.14, "motes", -0.02, 1.05], [0.5, 0.15, [255, 220, 120]], [DUSK_NIGHT, 0.12]),
  // The Knight: candlelight on the board; the cold of the endgame; the mate's light.
  wtc1f16: sk([GOLD, 0.1, "none", 0.02, 1.03], [COOL, 0.16, "mist", -0.02, 1.05], [0.5, 0.1, SILVER], [GREY, 0.12]),
  // The Diary: the afternoon sun; evening rain at the window; the sunset through it.
  wtc1f17: sk([GOLD, 0.1, "motes", 0.02, 1.03], [COOL, 0.16, "rain", -0.02, 1.05], [0.8, 0.3, [255, 200, 130]], [VIOLET, 0.14]),
  // The Sleepwalker: mist over the roofs; the deep night, stars; dawn on the roofs.
  wtc1f18: sk([GREY, 0.14, "mist", 0.02, 1.03], [DUSK_NIGHT, 0.18, "stars", -0.03, 1.05], [0.2, 0.3, [255, 190, 170]], [[230, 200, 200], 0.1]),
  // The Three Stooges: the sepia warmer; dust in the projector's light; the projector's beam.
  wtc1f19: sk([SEPIA, 0.1, "none", 0.02, 1.03], [GREY, 0.14, "motes", -0.02, 1.05], [0.5, 0, [250, 240, 210]], [SEPIA, 0.14]),
  // The Locomotive: the moonlit country, stars; rain on the line; dawn ahead.
  wtc1f20: sk([DUSK_NIGHT, 0.14, "stars", -0.02, 1.03], [COOL, 0.16, "rain", 0.02, 1.05], [0.9, 0.5, GOLD], [[230, 210, 190], 0.1]),
  // The Marionettes: the stage warm; a cold light in shafts; the spotlight.
  wtc1f21: sk([GOLD, 0.1, "motes", 0.02, 1.03], [COOL, 0.14, "shafts", -0.02, 1.05], [0.5, 0.05, WARM], [DUSK_NIGHT, 0.12]),
  // The Procession: the mist in the street; snow; every lantern lit.
  wtc1f22: sk([GREY, 0.14, "mist", 0.02, 1.03], [COOL, 0.14, "snow", -0.02, 1.05], [0.6, 0.85, GOLD, false], [DUSK_NIGHT, 0.12]),
  // The Gramophone: the lamp's warmth; moonlight in shafts; the lamp blooming.
  wtc1f23: sk([GOLD, 0.1, "motes", 0.02, 1.03], [COOL, 0.14, "shafts", -0.02, 1.05], [0.25, 0.4, WARM, false], [DUSK_NIGHT, 0.12]),
  // The Olympian: the floodlights whiter; rain on the track; the floodlights full.
  wtc2f01: sk([SILVER, 0.08, "motes", -0.02, 1.03], [COOL, 0.14, "rain", 0.02, 1.05], [0.5, 0.05, SILVER], [GOLD, 0.1]),
  // The Shadows: the sunset deeper; dusk; the last of the sun.
  wtc2f02: sk([EMBER, 0.14, "none", 0.02, 1.03], [VIOLET, 0.18, "none", -0.02, 1.05], [0.85, 0.55, [255, 190, 110]], [DUSK_NIGHT, 0.2]),
  // The Switchboard: amber; green, sparks; every jack lit.
  wtc2f03: sk([GOLD, 0.1, "none", 0.02, 1.03], [[60, 160, 90], 0.1, "motes", -0.02, 1.05], [0.5, 0.2, [255, 200, 110]], [DUSK_NIGHT, 0.1]),
  // The Chase: rain on the road; the mist; the searchlights from above.
  wtc2f04: sk([COOL, 0.12, "rain", 0.02, 1.03], [GREY, 0.14, "mist", -0.02, 1.05], [0.5, 0, SILVER], [DUSK_NIGHT, 0.14]),
  // The Bell Tower: dusk; night, the stars; the tower lit gold.
  wtc2f05: sk([EMBER, 0.14, "none", -0.02, 1.03], [DUSK_NIGHT, 0.2, "stars", -0.03, 1.05], [0.5, 0.2, GOLD], [DUSK_NIGHT, 0.18]),
  // The Catapult: the afternoon; the storm; the sun breaking.
  wtc2f06: sk([GOLD, 0.1, "motes", 0.02, 1.03], [DUSK_NIGHT, 0.18, "rain", 0.02, 1.05], [0.7, 0.1, WARM], [EMBER, 0.1]),
  // The Organist: candlelight; a cool light in shafts; the pipes ablaze.
  wtc2f07: sk([GOLD, 0.1, "motes", -0.02, 1.03], [COOL, 0.12, "shafts", -0.03, 1.05], [0.5, 0.1, WARM], [WARM, 0.08]),
  // The Rain: harder; the storm; the rain gone, the window lit.
  wtc2f08: sk([COOL, 0.1, "rain", 0.02, 1.03], [DUSK_NIGHT, 0.16, "rain", 0.03, 1.06], [0.7, 0.3, WARM, false], [DUSK_NIGHT, 0.1]),
  // The Chorale: the window's light in shafts; candles; the light from above.
  wtc2f09: sk([GOLD, 0.1, "shafts", -0.02, 1.03], [EMBER, 0.1, "motes", 0.02, 1.05], [0.5, 0, WARM], [WARM, 0.08]),
  // The Crook: the string lights; rain on the fair; the whole fair aglow.
  wtc2f10: sk([GOLD, 0.1, "motes", 0.02, 1.03], [COOL, 0.14, "rain", 0.02, 1.05], [0.5, 0.1, [255, 170, 200]], [DUSK_NIGHT, 0.12]),
  // The Butterfly: midday; a shower; the sun.
  wtc2f11: sk([GOLD, 0.08, "motes", 0.02, 1.03], [COOL, 0.12, "rain", -0.02, 1.05], [0.6, 0.05, WARM], [GOLD, 0.1]),
  // The Masquerade: the red deeper; blue and smoke; the chandeliers ablaze.
  wtc2f12: sk([[160, 40, 60], 0.12, "motes", 0.02, 1.03], [COOL, 0.14, "mist", -0.02, 1.05], [0.5, 0.1, GOLD], [EMBER, 0.1]),
  // The Telephone: the evening lamp; the night in shafts; the lamp blooming.
  wtc2f13: sk([GOLD, 0.1, "none", 0.02, 1.03], [DUSK_NIGHT, 0.14, "shafts", -0.02, 1.05], [0.3, 0.3, WARM, false], [DUSK_NIGHT, 0.12]),
  // The Three Sisters: autumn, the leaves; winter, snow; the spring light.
  wtc2f14: sk([EMBER, 0.12, "motes", 0.02, 1.03], [COOL, 0.14, "snow", -0.02, 1.05], [0.5, 0.1, [230, 255, 200]], [GOLD, 0.08]),
  // Hopscotch: the afternoon; a shower; the sun.
  wtc2f15: sk([GOLD, 0.1, "none", 0.02, 1.03], [COOL, 0.12, "rain", 0.02, 1.05], [0.7, 0.1, WARM], [EMBER, 0.1]),
  // The Jury: evening; the lamps, dust in the air; the light from the high window.
  wtc2f16: sk([EMBER, 0.12, "none", 0.02, 1.03], [GOLD, 0.1, "motes", -0.02, 1.05], [0.3, 0.05, SILVER], [GREY, 0.12]),
  // The Mirror: candlelight; a cold mist; the mirror shining.
  wtc2f17: sk([GOLD, 0.1, "motes", 0.02, 1.03], [COOL, 0.14, "mist", -0.02, 1.05], [0.5, 0.35, SILVER], [DUSK_NIGHT, 0.12]),
  // The Gigue: the lanterns; the late night, embers; the hearth blooming.
  wtc2f18: sk([GOLD, 0.1, "motes", 0.02, 1.03], [DUSK_NIGHT, 0.14, "embers", 0.02, 1.05], [0.2, 0.7, [255, 170, 90], false], [EMBER, 0.12]),
  // The Wanderer: the afternoon; evening mist; the sunset.
  wtc2f19: sk([GOLD, 0.1, "none", 0.02, 1.03], [VIOLET, 0.16, "mist", -0.02, 1.05], [0.8, 0.45, [255, 190, 120]], [DUSK_NIGHT, 0.2]),
  // The Earthquake: dust; the dark, the dust thick; the sun through it.
  wtc2f20: sk([SEPIA, 0.12, "motes", 0.02, 1.03], [DUSK_NIGHT, 0.18, "mist", 0.03, 1.06], [0.6, 0.1, WARM], [GREY, 0.14]),
  // The Cradle: the fire, embers; the night; the fire blooming.
  wtc2f21: sk([EMBER, 0.1, "embers", 0.02, 1.03], [DUSK_NIGHT, 0.12, "none", -0.02, 1.05], [0.3, 0.7, [255, 180, 100], false], [EMBER, 0.1]),
  // The Elegy: night, the stars; the mist; the moon rising.
  wtc2f23: sk([DUSK_NIGHT, 0.16, "stars", -0.02, 1.03], [GREY, 0.16, "mist", 0.02, 1.05], [0.75, 0.2, SILVER], [[200, 200, 220], 0.12]),
  // The Last Dance: the hall deeper; blue; the last candle blooming.
  wtc2f24: sk([EMBER, 0.12, "motes", 0.02, 1.03], [COOL, 0.14, "none", -0.02, 1.05], [0.5, 0.35, GOLD, false], [EMBER, 0.12]),
});
/** The look between two (the episode's way from one act to the next). */
export function blend(a: Look, b: Look, t: number): Required<Omit<Look, "weather">> & { wa: Weather; wb: Weather; t: number } {
  const ga = a.tint ?? [b.tint?.[0] ?? [0, 0, 0], 0];
  const gb = b.tint ?? [a.tint?.[0] ?? [0, 0, 0], 0];
  return {
    tint: [mix(ga[0], gb[0], t), ga[1] + (gb[1] - ga[1]) * t],
    zoom: (a.zoom ?? 1) + ((b.zoom ?? 1) - (a.zoom ?? 1)) * t,
    tilt: (a.tilt ?? 0) + ((b.tilt ?? 0) - (a.tilt ?? 0)) * t,
    wa: a.weather ?? "none",
    wb: b.weather ?? "none",
    t,
  };
}
/** The weather over the world: `amt` 0..1 (an episode's sparser). Slow and soft: nothing flashes. */
export function weather(k: Kit, kind: Weather, amt: number) {
  if (kind === "none" || amt <= 0.01) return;
  const { g, w, h } = k;
  const t = k.t;
  if (kind === "rain") {
    const n = Math.round(70 * amt);
    for (let i = 0; i < n; i++) {
      const x = wrap(hash(i) * w * 1.2 - t * 60 * (0.8 + hash(i + 7) * 0.4), w * 1.2) - w * 0.1;
      const y = wrap(hash(i + 3) * h + t * 160 * (0.8 + hash(i + 9) * 0.4), h + 10) - 10;
      k.R(x, y, 1, 4, `rgba(170,190,230,${0.32 * amt})`);
    }
  } else if (kind === "snow") {
    for (let i = 0; i < 50 * amt; i++) k.R(wrap(hash(i) * w + Math.sin(t * 0.6 + i) * 6, w), wrap(hash(i + 3) * h + t * 14, h), 1, 1, `rgba(240,240,255,${0.5 * amt})`);
  } else if (kind === "mist") {
    for (let i = 0; i < 4; i++) {
      const y = h * (0.55 + i * 0.1);
      const x = wrap(t * (3 + i) + i * 90, w * 1.5) - w * 0.25;
      k.glow(x, y, w * 0.4, [200, 190, 220], 0.14 * amt);
      k.glow(x - w * 0.55, y, w * 0.4, [200, 190, 220], 0.14 * amt);
    }
  } else if (kind === "motes" || kind === "embers") {
    const c = kind === "embers" ? "255,140,70" : "255,230,170";
    for (let i = 0; i < 40 * amt; i++) {
      const x = wrap(hash(i) * w + Math.sin(t * 0.3 + i) * 10, w);
      const y = wrap(hash(i + 5) * h - t * (kind === "embers" ? 10 : 3) * (0.5 + hash(i + 2)), h);
      k.R(x, y, 1, 1, `rgba(${c},${(0.35 + 0.35 * Math.sin(t + i)) * amt})`);
    }
  } else if (kind === "stars") {
    for (let i = 0; i < 60 * amt; i++) k.R(hash(i) * w, hash(i + 11) * h * 0.5, 1, 1, `rgba(255,255,240,${(0.3 + 0.3 * Math.sin(t * 0.7 + i * 3)) * amt})`);
  } else if (kind === "shafts") {
    g.fillStyle = `rgba(150,170,230,${0.12 * amt})`;
    for (let r = 0; r < 3; r++) {
      const x0 = w * (0.2 + r * 0.25);
      g.beginPath();
      g.moveTo(x0, 0);
      g.lineTo(x0 + 14, 0);
      g.lineTo(x0 + w * 0.12 + 22, h);
      g.lineTo(x0 + w * 0.12, h);
      g.closePath();
      g.fill();
    }
  }
}
/** The climax's light: a slow bloom where the world keeps it, and soft rays; `a` 0..1. */
export function bloom(k: Kit, s: Script["climax"], a: number) {
  if (a <= 0.01) return;
  const { g, w, h } = k;
  const x = w * s.x;
  const y = h * s.y;
  k.glow(x, y, h * (0.6 + 0.9 * a), s.c, 0.5 * a);
  g.fillStyle = rgba(s.c, 0.05 * a);
  g.fillRect(0, 0, w, h);
  if (!s.rays) return;
  g.fillStyle = rgba(s.c, 0.06 * a);
  const turn = k.t * 0.02;
  for (let r = 0; r < 7; r++) {
    const th = turn + (r * Math.PI * 2) / 7;
    const th2 = th + 0.12;
    const L = w * 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(th) * L, y + Math.sin(th) * L);
    g.lineTo(x + Math.cos(th2) * L, y + Math.sin(th2) * L);
    g.closePath();
    g.fill();
  }
}
