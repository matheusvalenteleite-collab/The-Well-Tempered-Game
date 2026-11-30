/** Entries' state and the figure drawn for them. Moved from stage-bg.ts (code audit, Phase 2, D1124); move only. */
import { Kit } from "./kit.ts";

/**
 * D650 (design studio; the owner: "some backgrounds are too dark. For example, the catapult one is so dark that one can
 * barely see the catapult attacking the castle"): each dark world lifted, the world itself, never the veil over the note
 * band. Measured (tools: the stage alone, mean luminance over the box between the bars at the exposition, the middle and
 * the climax, with MusicBox's D478 shade): a world whose darkest moment is under 0.17 gets a soft light screened over it,
 * (T - L) / (1 - L), at most 0.13, so night worlds stay night but their objects read.
 */
export const WORLD_LIFT: Readonly<Record<string, number>> = { wtc1f01: 0.111, wtc1f02: 0.13, wtc1f04: 0.036, wtc1f05: 0.11, wtc1f06: 0.088, wtc1f08: 0.02, wtc1f12: 0.13, wtc1f13: 0.064, wtc1f14: 0.089, wtc1f15: 0.13, wtc1f18: 0.115, wtc1f19: 0.029, wtc1f20: 0.078, wtc1f21: 0.088, wtc1f22: 0.107, wtc1f23: 0.081, wtc1f24: 0.118, wtc2f01: 0.058, wtc2f03: 0.112, wtc2f04: 0.116, wtc2f05: 0.026, wtc2f07: 0.081, wtc2f08: 0.099, wtc2f09: 0.095, wtc2f10: 0.103, wtc2f12: 0.109, wtc2f13: 0.052, wtc2f15: 0.046, wtc2f16: 0.079, wtc2f17: 0.07, wtc2f18: 0.067, wtc2f20: 0.041, wtc2f21: 0.105, wtc2f24: 0.113 };
/** The daylight worlds: a heavier veil, so the notes keep their contrast over a bright sky. */
export const BRIGHT = new Set(["wtc1f03", "wtc1f07", "wtc1f09", "wtc1f10", "wtc1f11", "wtc2f06", "wtc2f11", "wtc2f14", "wtc2f19", "wtc2f22", "wtc2f15"]);

// ---- D669 (design studio; the owner: names, pictures and worlds for the WTC 48 only, every other work ONE setting,
// "choose whatever": the studio's recommendations): the works' settings, one world for all the pieces of a work. ----
/** Entry i's state now: 0 not begun, 0..1 sounding (how far into it), 2 done. */
export function entryState(k: Kit, i: number): number {
  const on = k.ents[i];
  const end = k.ends[i] ?? on + 1;
  const now = k.now();
  if (now < on) return 0;
  if (now >= end) return 2;
  return Math.max(0.001, (now - on) / Math.max(1, end - on));
}
/**
 * An entry's own notes as a figure of stars (pitch up, time across) in the box (x, y, w, h): a star at each note's
 * onset, a thin line joining them, up to `prog` of its length; at most `most` notes. The notes carry the entry's
 * form (an inverted entry's figure is upside down by itself). Returns the last star drawn.
 */
export function figure(k: Kit, i: number, x: number, y: number, w: number, h: number, prog: number, line: string, star: string, most = Infinity): [number, number] | null {
  const ns = k.shapes[i]?.slice(0, most);
  if (!ns || !ns.length) return null;
  const on0 = ns[0][0];
  const span = Math.max(1, ns[ns.length - 1][0] + ns[ns.length - 1][1] - on0);
  let lo = Infinity, hi = -Infinity;
  for (const n of ns) (lo = Math.min(lo, n[2])), (hi = Math.max(hi, n[2]));
  const yOf = (m: number) => Math.round(y + ((hi - m) / Math.max(1, hi - lo)) * h);
  const xOf = (on: number) => Math.round(x + ((on - on0) / span) * w);
  const upTo = on0 + span * prog;
  const g = k.g;
  g.strokeStyle = line;
  g.lineWidth = 1;
  g.beginPath();
  let tip: [number, number] | null = null;
  for (let j = 0; j < ns.length && ns[j][0] <= upTo; j++) {
    const px = xOf(ns[j][0]) + 0.5, py = yOf(ns[j][2]) + 0.5;
    if (j === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
    tip = [px, py];
  }
  g.stroke();
  for (let j = 0; j < ns.length && ns[j][0] <= upTo; j++) {
    const sx = xOf(ns[j][0]), sy = yOf(ns[j][2]);
    k.R(sx - 1, sy, 3, 1, star);
    k.R(sx, sy - 1, 1, 3, star);
  }
  return tip;
}
