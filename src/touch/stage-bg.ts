/**
 * Design studio (D462, the owner: "the background of the fugue is a big space which we can be more creative
 * about … background images personalized for each fugue, something that would make the stages have more life
 * and character"; "I like stages as journeys, this is probably the best idea"; "you can do the background for
 * all 48 immediately, just do it"): each fugue's world behind its music box, drawn from its name and picture
 * (fugue-names.ts), as a journey: the scene moves with the bars (the far land slower than the near), its light
 * turns from the opening to the close (afternoon to night, dusk to dawn…), and the piece's own events stand in
 * it: each entry of the subject sets something in the world (a waymark, a lantern, a candle lit, a bell
 * swung) where the entry begins, so it passes the play line as the entry sounds; the cadences, quieter marks.
 *
 * Legibility first (the standing rules: the box shows Bach's music): the worlds are dark and muted, under a
 * veil, darker in the middle band where the notes run; nothing flashes; ambient motion is slow (seconds, not
 * beats). STAGE: FULL, QUIET (a heavier veil, no ambient motion) or OFF (the key's flat tint, as before).
 * Drawing only: nothing here is judged, and nothing follows right or wrong.
 *
 * Everything is drawn in the box canvas's own pixels (PX = 2 CSS px), so the worlds are pixel art like the
 * rest of the game.
 */
import { worldOf } from "./prelude-plan.ts";
import type { TouchFugue } from "./fugue.ts";
import { formAt, formOf } from "./form-points.ts";
import type { World } from "./stage/draw.ts";
import { wtc1f01 } from "./stage/worlds/wtc1f01.ts";
import { wtc1f02 } from "./stage/worlds/wtc1f02.ts";
import { wtc1f03 } from "./stage/worlds/wtc1f03.ts";
import { wtc1f04 } from "./stage/worlds/wtc1f04.ts";
import { wtc1f05 } from "./stage/worlds/wtc1f05.ts";
import { wtc1f06 } from "./stage/worlds/wtc1f06.ts";
import { wtc1f07 } from "./stage/worlds/wtc1f07.ts";
import { wtc1f08 } from "./stage/worlds/wtc1f08.ts";
import { wtc1f09 } from "./stage/worlds/wtc1f09.ts";
import { wtc1f10 } from "./stage/worlds/wtc1f10.ts";
import { wtc1f11 } from "./stage/worlds/wtc1f11.ts";
import { wtc1f12 } from "./stage/worlds/wtc1f12.ts";
import { wtc1f13 } from "./stage/worlds/wtc1f13.ts";
import { wtc1f14 } from "./stage/worlds/wtc1f14.ts";
import { wtc1f15 } from "./stage/worlds/wtc1f15.ts";
import { wtc1f16 } from "./stage/worlds/wtc1f16.ts";
import { wtc1f17 } from "./stage/worlds/wtc1f17.ts";
import { wtc1f18 } from "./stage/worlds/wtc1f18.ts";
import { wtc1f19 } from "./stage/worlds/wtc1f19.ts";
import { wtc1f20 } from "./stage/worlds/wtc1f20.ts";
import { wtc1f21 } from "./stage/worlds/wtc1f21.ts";
import { wtc1f22 } from "./stage/worlds/wtc1f22.ts";
import { wtc1f23 } from "./stage/worlds/wtc1f23.ts";
import { wtc1f24 } from "./stage/worlds/wtc1f24.ts";
import { wtc2f01 } from "./stage/worlds/wtc2f01.ts";
import { wtc2f02 } from "./stage/worlds/wtc2f02.ts";
import { wtc2f03 } from "./stage/worlds/wtc2f03.ts";
import { wtc2f04 } from "./stage/worlds/wtc2f04.ts";
import { wtc2f05 } from "./stage/worlds/wtc2f05.ts";
import { wtc2f06 } from "./stage/worlds/wtc2f06.ts";
import { wtc2f07 } from "./stage/worlds/wtc2f07.ts";
import { wtc2f08 } from "./stage/worlds/wtc2f08.ts";
import { wtc2f09 } from "./stage/worlds/wtc2f09.ts";
import { wtc2f10 } from "./stage/worlds/wtc2f10.ts";
import { wtc2f11 } from "./stage/worlds/wtc2f11.ts";
import { wtc2f12 } from "./stage/worlds/wtc2f12.ts";
import { wtc2f13 } from "./stage/worlds/wtc2f13.ts";
import { wtc2f14 } from "./stage/worlds/wtc2f14.ts";
import { wtc2f15 } from "./stage/worlds/wtc2f15.ts";
import { wtc2f16 } from "./stage/worlds/wtc2f16.ts";
import { wtc2f17 } from "./stage/worlds/wtc2f17.ts";
import { wtc2f18 } from "./stage/worlds/wtc2f18.ts";
import { wtc2f19 } from "./stage/worlds/wtc2f19.ts";
import { wtc2f20 } from "./stage/worlds/wtc2f20.ts";
import { wtc2f21 } from "./stage/worlds/wtc2f21.ts";
import { wtc2f22 } from "./stage/worlds/wtc2f22.ts";
import { wtc2f23 } from "./stage/worlds/wtc2f23.ts";
import { wtc2f24 } from "./stage/worlds/wtc2f24.ts";
import { blend, bloom, COOL, DUSK_GOLD, DUSK_NIGHT, GOLD, type Script, SCRIPTS, SILVER, sk, VIOLET, WARM, weather } from "./stage/scripts.ts";
import { constellation } from "./stage/constellation.ts";
import { INV_ID, songbirds } from "./stage/songbirds.ts";
import { DUET_ID, gallery } from "./stage/gallery.ts";
import { CHROMATIC_ID, lighthouse } from "./stage/lighthouse.ts";
import { ALBINONI_ID, lagoon } from "./stage/lagoon.ts";
import { C_MINOR_906_ID, scaffold } from "./stage/scaffold.ts";
import { LUTE_998_ID, workshop } from "./stage/workshop.ts";
import { GOLDBERG_ID, nightWatch } from "./stage/night-watch.ts";
import { Kit, rgba, type StageClock } from "./stage/kit.ts";
import { BRIGHT, WORLD_LIFT } from "./stage/figure.ts";
export { type StageClock } from "./stage/kit.ts";
import "./stage/draw.ts";
import "./stage/sprites.ts";
import "./stage/worlds/wtc1f01.ts";
import "./stage/worlds/wtc1f02.ts";
import "./stage/worlds/wtc1f03.ts";
import "./stage/worlds/wtc1f04.ts";
import "./stage/worlds/wtc1f05.ts";
import "./stage/worlds/wtc1f06.ts";
import "./stage/worlds/wtc1f07.ts";
import "./stage/worlds/wtc1f08.ts";
import "./stage/worlds/wtc1f09.ts";
import "./stage/worlds/wtc1f10.ts";
import "./stage/worlds/wtc1f11.ts";
import "./stage/worlds/wtc1f12.ts";
import "./stage/worlds/wtc1f13.ts";
import "./stage/worlds/wtc1f14.ts";
import "./stage/worlds/wtc1f15.ts";
import "./stage/worlds/wtc1f16.ts";
import "./stage/worlds/wtc1f17.ts";
import "./stage/worlds/wtc1f18.ts";
import "./stage/worlds/wtc1f19.ts";
import "./stage/worlds/wtc1f20.ts";
import "./stage/worlds/wtc1f21.ts";
import "./stage/worlds/wtc1f22.ts";
import "./stage/worlds/wtc1f23.ts";
import "./stage/worlds/wtc1f24.ts";
import "./stage/worlds/wtc2f01.ts";
import "./stage/worlds/wtc2f02.ts";
import "./stage/worlds/wtc2f03.ts";
import "./stage/worlds/wtc2f04.ts";
import "./stage/worlds/wtc2f05.ts";
import "./stage/worlds/wtc2f06.ts";
import "./stage/worlds/wtc2f07.ts";
import "./stage/worlds/wtc2f08.ts";
import "./stage/worlds/wtc2f09.ts";
import "./stage/worlds/wtc2f10.ts";
import "./stage/worlds/wtc2f11.ts";
import "./stage/worlds/wtc2f12.ts";
import "./stage/worlds/wtc2f13.ts";
import "./stage/worlds/wtc2f14.ts";
import "./stage/worlds/wtc2f15.ts";
import "./stage/worlds/wtc2f16.ts";
import "./stage/worlds/wtc2f17.ts";
import "./stage/worlds/wtc2f18.ts";
import "./stage/worlds/wtc2f19.ts";
import "./stage/worlds/wtc2f20.ts";
import "./stage/worlds/wtc2f21.ts";
import "./stage/worlds/wtc2f22.ts";
import "./stage/worlds/wtc2f23.ts";
import "./stage/worlds/wtc2f24.ts";
import "./stage/scripts.ts";
import "./stage/figure.ts";
import "./stage/constellation.ts";
import "./stage/songbirds.ts";
import "./stage/gallery.ts";
import "./stage/lighthouse.ts";
import "./stage/lagoon.ts";
import "./stage/scaffold.ts";
import "./stage/workshop.ts";
import "./stage/night-watch.ts";


export type StageMode = "full" | "quiet" | "off";
const STAGE_KEY = "tb-stage-v1";
let cached: StageMode | null = null;
/** The setting (read once, then kept: the box asks every frame). */
export function stageMode(): StageMode {
  if (cached) return cached;
  try {
    const v = localStorage.getItem(STAGE_KEY);
    cached = v === "quiet" || v === "off" ? v : "full";
  } catch {
    cached = "full";
  }
  return cached;
}
export function saveStageMode(m: StageMode) {
  cached = m;
  try {
    localStorage.setItem(STAGE_KEY, m);
  } catch {
    /* not kept: the default next time */
  }
}

const WORLDS: Record<string, World> = {
  wtc1f01,
  wtc1f02,
  wtc1f03,
  wtc1f04,
  wtc1f05,
  wtc1f06,
  wtc1f07,
  wtc1f08,
  wtc1f09,
  wtc1f10,
  wtc1f11,
  wtc1f12,
  wtc1f13,
  wtc1f14,
  wtc1f15,
  wtc1f16,
  wtc1f17,
  wtc1f18,
  wtc1f19,
  wtc1f20,
  wtc1f21,
  wtc1f22,
  wtc1f23,
  wtc1f24,
  wtc2f01,
  wtc2f02,
  wtc2f03,
  wtc2f04,
  wtc2f05,
  wtc2f06,
  wtc2f07,
  wtc2f08,
  wtc2f09,
  wtc2f10,
  wtc2f11,
  wtc2f12,
  wtc2f13,
  wtc2f14,
  wtc2f15,
  wtc2f16,
  wtc2f17,
  wtc2f18,
  wtc2f19,
  wtc2f20,
  wtc2f21,
  wtc2f22,
  wtc2f23,
  wtc2f24,
};

/** A work's setting: its one world and one script for all its pieces. */
interface WorkSetting {
  test: (id: string) => boolean;
  world: World;
  script: Script;
}
const WORKS: WorkSetting[] = [
  { test: (id) => id.startsWith("bwv1080-"), world: constellation, script: sk([GOLD, 0.05, "none", 0, 1.01], [DUSK_NIGHT, 0.08, "none", 0, 1.02], [0.5, 0.2, [200, 186, 160], false], [DUSK_NIGHT, 0.1]) },
  // D670: the Inventions and Sinfonias, the Songbirds.
  { test: (id) => INV_ID.test(id), world: songbirds, script: sk([GOLD, 0.04, "none", 0, 1.01], [COOL, 0.06, "none", 0, 1.02], [0.8, 0.1, WARM, false], [GOLD, 0.06]) },
  // D671: the Four Duets, the Gallery.
  { test: (id) => DUET_ID.test(id), world: gallery, script: sk([DUSK_NIGHT, 0.05, "none", 0, 1.01], [VIOLET, 0.07, "motes", 0, 1.02], [0.5, 0.12, [220, 200, 170], false], [DUSK_NIGHT, 0.08]) },
  // D672: the Chromatic Fugue, the Lighthouse.
  { test: (id) => CHROMATIC_ID.test(id), world: lighthouse, script: sk([DUSK_NIGHT, 0.05, "none", 0, 1.01], [COOL, 0.07, "none", 0, 1.02], [0.34, 0.16, SILVER, false], [DUSK_NIGHT, 0.08]) },
  // D673: the Albinoni fugue, the Lagoon.
  { test: (id) => ALBINONI_ID.test(id), world: lagoon, script: sk([DUSK_GOLD, 0.05, "none", 0, 1.01], [DUSK_NIGHT, 0.08, "none", 0, 1.02], [0.6, 0.5, [255, 200, 150], false], [DUSK_NIGHT, 0.08]) },
  // D674: the Fantasia and Fugue in C minor, the Scaffold.
  { test: (id) => C_MINOR_906_ID.test(id), world: scaffold, script: sk([DUSK_GOLD, 0.05, "none", 0, 1.01], [DUSK_NIGHT, 0.08, "none", 0, 1.02], [0.5, 0.9, [255, 170, 110], false], [DUSK_NIGHT, 0.1]) },
  // D675: the Prelude, Fugue and Allegro in E-flat, the Lute-Maker's Workshop.
  { test: (id) => LUTE_998_ID.test(id), world: workshop, script: sk([GOLD, 0.04, "motes", 0, 1.01], [WARM, 0.05, "motes", 0, 1.02], [0.6, 0.25, WARM, false], [GOLD, 0.06]) },
  // D677: the Goldberg Variations, the Night Watch.
  { test: (id) => GOLDBERG_ID.test(id), world: nightWatch, script: sk([DUSK_NIGHT, 0.04, "none", 0, 1.01], [DUSK_NIGHT, 0.06, "none", 0, 1.01], [0.4, 0.75, WARM, false], [DUSK_NIGHT, 0.06]) },
];
const workOf = (id: string) => WORKS.find((s) => s.test(id)) ?? null;

/** The pieces that have a world. */
export const STAGE_IDS: readonly string[] = Object.keys(WORLDS);
// D980 (the owner): a WTC prelude has its fugue's world (prelude-plan.ts `worldOf`).
export const hasStage = (id: string | undefined) => !!id && (worldOf(id) in WORLDS || !!workOf(id));

const KIT = new Kit();
type Piece = { shapes: [number, number, number][][]; ends: number[]; voicesOf: number[]; ents: number[]; themes: number[]; invs: boolean[]; scales: number[]; roles: string[]; cads: number[]; end: number; spans: { on: number; end: number; other: boolean; voice: number }[]; dens: number[]; dLo: number; dHi: number; strettos: number[] };
const memo = new Map<string, Piece>();
const isMinor = (key: string) => key.charAt(0) === key.charAt(0).toLowerCase();
function piece(f: TouchFugue): Piece {
  let m = memo.get(f.id);
  if (m) return m;
  const home = isMinor(f.key);
  // D464: the notes struck in each bar (all voices), and the piece's own quiet and busy bars (10th and 90th centiles).
  const nb = Math.max(1, Math.ceil(f.length / f.barTicks));
  const dens = new Array<number>(nb).fill(0);
  for (const v of f.voices) for (const n of v) dens[Math.min(nb - 1, Math.floor(n[0] / f.barTicks))]++;
  const sorted = [...dens].sort((a, b) => a - b);
  m = {
    ents: f.entries.map((e) => e.on).sort((a, b) => a - b),
    themes: [...f.entries].sort((a, b) => a.on - b.on).map((e) => e.theme ?? 1),
    invs: [...f.entries].sort((a, b) => a.on - b.on).map((e) => !!e.inverted),
    scales: [...f.entries].sort((a, b) => a.on - b.on).map((e) => e.scale ?? 1),
    roles: [...f.entries].sort((a, b) => a.on - b.on).map((e) => e.canon ?? ""),
    shapes: [...f.entries].sort((a, b) => a.on - b.on).map((e) => e.notes.map(([on, dur, m]) => [on, dur, m] as [number, number, number])),
    ends: [...f.entries].sort((a, b) => a.on - b.on).map((e) => e.end),
    voicesOf: [...f.entries].sort((a, b) => a.on - b.on).map((e) => e.voice),
    cads: f.cadences.map((c) => c.on),
    end: f.length,
    spans: f.entries.map((e) => ({ on: e.on, end: e.end, other: isMinor(e.key) !== home, voice: e.voice })),
    strettos: f.entries.filter((e) => f.entries.some((o) => o !== e && o.on < e.on && o.end > e.on)).map((e) => e.on).sort((a, b) => a - b),
    dens,
    dLo: sorted[Math.floor(nb * 0.1)] ?? 0,
    dHi: Math.max((sorted[Math.floor(nb * 0.9)] ?? 1), (sorted[Math.floor(nb * 0.1)] ?? 0) + 1),
  };
  memo.set(f.id, m);
  return m;
}
/** D980: THE EARLIER HOUR's grade: about 12 % dimmer, the blues lowered most; a faint amber wash over it. */
export const EARLIER_HOUR = { multiply: [236, 212, 182], wash: [255, 170, 90, 0.05] } as const;
function earlierHour(g: CanvasRenderingContext2D, w: number, h: number) {
  const [r, gr, b] = EARLIER_HOUR.multiply;
  const prev = g.globalCompositeOperation;
  g.globalCompositeOperation = "multiply";
  g.fillStyle = `rgb(${r},${gr},${b})`;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = prev;
  const [wr, wg, wb, wa] = EARLIER_HOUR.wash;
  g.fillStyle = `rgba(${wr},${wg},${wb},${wa})`;
  g.fillRect(0, 0, w, h);
}
/** D464: the eased states, kept per piece between frames (and the wall clock of the last frame). */
const eased = new Map<string, { turn: number; stretto: number; busy: number; at: number }>();
const ease = (from: number, to: number, dt: number, s: number) => from + (to - from) * Math.min(1, dt / s);
/** D474: an episode's calm, eased per piece. */
const calm = new Map<string, { calm: number; at: number }>();


/**
 * Draws the piece's world over the whole box canvas (w × h canvas px), then the veil that keeps the notes
 * readable. True where it drew (the classic box then skips its flat key tint).
 */
export function paintStage(g: CanvasRenderingContext2D, w: number, h: number, f: TouchFugue, clock: StageClock, mode: StageMode = stageMode()): boolean {
  if (mode === "off") return false;
  const work = workOf(f.id);
  // D980: a prelude drawn in its fugue's world (its script, the fugue's acts, stays the fugue's: a prelude has none).
  const world = work ? work.world : WORLDS[worldOf(f.id)];
  if (!world) return false;
  const m = piece(f);
  const k = KIT;
  k.g = g;
  k.w = w;
  k.h = h;
  k.p = Math.max(0, Math.min(1, clock.now / Math.max(1, m.end)));
  k.bar = clock.now / f.barTicks;
  k.pxBar = (w * f.barTicks) / clock.span;
  const t0 = clock.t0;
  const span = clock.span;
  k.xOf = (tick: number) => ((tick - t0) / span) * w;
  k.sec = clock.sec;
  k.still = mode === "quiet";
  k.ents = m.ents;
  k.themes = m.themes;
  k.invs = m.invs;
  k.scales = m.scales;
  k.roles = m.roles;
  k.shapes = m.shapes;
  k.ends = m.ends;
  k.voicesOf = m.voicesOf;
  k.nVoices = f.voices.length;
  k.pid = worldOf(f.id);
  k.cads = m.cads;
  let passed = 0;
  while (passed < m.ents.length && m.ents[passed] <= clock.now) passed++;
  k.passed = passed;
  k.since = passed ? (clock.now - m.ents[passed - 1]) / f.barTicks : Infinity;
  k.strettos = m.strettos;
  k.sounding.length = 0;
  for (const sp of m.spans) if (sp.on <= clock.now && clock.now < sp.end) k.sounding.push(sp);
  // D464: the music's state, eased (a second or so), so the world turns with it and never jumps.
  const now = clock.now;
  let other = 0;
  let sounding = 0;
  for (const sp of m.spans) if (sp.on <= now && now < sp.end) (sounding++, sp.other && (other = 1));
  const bi = Math.min(m.dens.length - 1, Math.max(0, Math.floor(now / f.barTicks)));
  const busyNow = Math.max(0, Math.min(1, (m.dens[bi] - m.dLo) / (m.dHi - m.dLo)));
  const e = eased.get(f.id) ?? { turn: other, stretto: 0, busy: busyNow, at: clock.sec };
  const dt = Math.max(0, Math.min(0.25, clock.sec - e.at));
  e.turn = ease(e.turn, other, dt, 1.2);
  e.stretto = ease(e.stretto, sounding >= 2 ? 1 : 0, dt, 0.8);
  e.busy = ease(e.busy, busyNow, dt, 2);
  e.at = clock.sec;
  eased.set(f.id, e);
  k.turn = mode === "quiet" ? other : e.turn;
  k.stretto = e.stretto;
  k.busy = e.busy;
  k.homeMinor = isMinor(f.key);
  let lastCad = -Infinity;
  for (const c of m.cads) if (c <= now) lastCad = c;
  k.cadence = Math.max(0, 1 - (now - lastCad) / (2 * f.barTicks));
  k.nowTick = clock.now;
  k.barTicks = f.barTicks;
  k.end = k.xOf(m.end);
  // D474: the act's look (the episode before an act turning to it), the climax and the last chord.
  const sc = work ? work.script : SCRIPTS[f.id];
  const fm = sc ? formOf(f) : null;
  const fa = fm ? formAt(fm, now) : null;
  // A script's four looks are I, II, III and the final act; a form of two or three acts skips to the final look for its last.
  const li = (a: number) => (fm && a === fm.acts - 1 ? 3 : a);
  const look = sc && fa ? blend(sc.acts[li(Math.max(0, fa.mix < 1 ? fa.act - 1 : fa.act))] ?? {}, sc.acts[li(fa.act)] ?? {}, fa.mix < 1 ? fa.mix : 1) : null;
  const calmNow = fa && fa.episode && fa.climax < 0.5 ? 1 : 0;
  const ce = calm.get(f.id) ?? { calm: calmNow, at: clock.sec };
  ce.calm = ease(ce.calm, calmNow, Math.max(0, Math.min(0.25, clock.sec - ce.at)), 1.5);
  ce.at = clock.sec;
  calm.set(f.id, ce);
  const climax = fa ? fa.climax * (1 - 0.4 * fa.resolved) : 0;
  if (fa && fa.resolved > 0.5) k.still = true;
  const weights = k.acts;
  weights.length = 0;
  if (fa) {
    for (let i = 0; i < 4; i++) weights.push(0);
    weights[li(fa.act)] = fa.mix;
    if (fa.mix < 1 && fa.act > 0) weights[li(fa.act - 1)] = 1 - fa.mix;
  } else weights.push(1);
  k.climax = climax;
  k.peak = fm ? fm.climax.peak : Infinity;
  k.rest = fa ? fa.resolved : 0;
  k.calm = ce.calm;
  g.save();
  if (look && (look.zoom !== 1 || look.tilt !== 0)) {
    // About the play line (a quarter of the box between the bars): what the world sets for an entry keeps its place.
    const px = k.xOf(now);
    g.translate(px, h * (0.5 + look.tilt));
    g.scale(look.zoom, look.zoom);
    g.translate(-px, -h * 0.5);
  }
  world(k);
  g.restore();
  g.globalAlpha = 1;
  // D980 (the owner, Q3: "yes"): THE EARLIER HOUR. A prelude's world is its fugue's, a little before: the same backdrop graded
  // dimmer and warmer (a multiply of a warm tone, then a faint amber wash). Constant over the piece: nothing flickers.
  if (f.kind === "prelude" && worldOf(f.id) !== f.id) earlierHour(g, w, h);
  if (look && sc && fa) {
    if (look.tint[1] > 0.005) {
      g.fillStyle = rgba(look.tint[0], look.tint[1]);
      g.fillRect(0, 0, w, h);
    }
    const amt = 1 - 0.55 * ce.calm;
    weather(k, look.wa, (1 - look.t) * amt);
    weather(k, look.wb, look.t * amt);
    bloom(k, sc.climax, climax);
    if (fa.resolved > 0.01) {
      g.fillStyle = rgba(sc.rest[0], sc.rest[1] * fa.resolved);
      g.fillRect(0, 0, w, h);
    }
  }
  // D464: the subject in the other mode lights the world for its length: in a minor fugue a major entry, the sun
  // breaking through (warm light from above, a few rays); in a major fugue a minor entry, a cloud passing (cool shade).
  if (k.turn > 0.01) {
    if (k.homeMinor) {
      const sun = k.turn;
      k.glow(w * 0.8, -h * 0.1, h * 1.3, [255, 214, 140], 0.28 * sun);
      g.fillStyle = `rgba(255,226,170,${0.05 * sun})`;
      for (let r = 0; r < 4; r++) {
        const x0 = w * (0.55 + r * 0.12);
        g.beginPath();
        g.moveTo(x0, 0);
        g.lineTo(x0 + 10, 0);
        g.lineTo(x0 - w * 0.25 + 18, h);
        g.lineTo(x0 - w * 0.25, h);
        g.closePath();
        g.fill();
      }
    } else {
      g.fillStyle = `rgba(30,40,80,${0.22 * k.turn})`;
      g.fillRect(0, 0, w, h);
    }
  }
  // D650: the dark worlds lifted (a light screened over the world, before the veil).
  const worldLift = WORLD_LIFT[f.id] ?? 0;
  if (worldLift > 0) {
    g.globalCompositeOperation = "screen";
    g.fillStyle = `rgba(255,248,236,${worldLift})`;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
  }
  // The veil: the world kept under the music (QUIET heavier), darkest in the middle band where the notes run.
  // D474: an episode's world dimmer (calm), an entry's a shade brighter, the climax's lifted at the edges only (the middle band kept).
  const a = (mode === "quiet" ? 0.62 : 0.4) + (BRIGHT.has(f.id) ? 0.14 : 0) + (sc ? 0.12 * ce.calm - 0.04 * (1 - ce.calm) : 0);
  const lift = (mode === "quiet" ? 0.15 : 0.35) * climax * (BRIGHT.has(f.id) ? 0.5 : 1);
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, `rgba(8,8,16,${a * 0.75 * (1 - lift)})`);
  gr.addColorStop(0.5, `rgba(8,8,16,${a * (1 - 0.3 * lift)})`);
  gr.addColorStop(1, `rgba(8,8,16,${a * 0.75 * (1 - lift)})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  return true;
}
