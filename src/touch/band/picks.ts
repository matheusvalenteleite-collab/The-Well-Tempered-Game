/**
 * D1775, THE BAND PICKER'S CHOICES (D1772-D1773): which of a band's players take the voices of a two- to four-part piece.
 *   - The band's roster is its largest seating (`by[5]`, high voice first): each distinct player there, in that order, is a rank.
 *   - The picker is for a band with more distinct players than the piece has voices, and no line-up of its own for the piece
 *     (Preset.pieces); otherwise `by[n]` stands as it always did (JAZZ QUARTET, SALSA, CHORINHO, and PSYCH's five-part pieces).
 *   - The voices go by register: the highest pick (lowest rank) takes the high voice, the lowest the low.
 *   - Picking when the band is full replaces the oldest pick (FIFO).
 *   - The last picks are kept per band and number of voices (BAND'S CHOICE forgets them).
 * Pure but for the browser's storage (guarded): the game's sound reads `bandBy`, the picker reads and writes the rest.
 */
import type { Preset } from "../sound/presets.ts";
import type { PatchId } from "../sound/patches.ts";
import { BAND_PLAYERS } from "./roster.ts";

export type Seat = readonly [patch: PatchId, pan: number, level?: number];
type PresetBy = Pick<Preset, "id" | "by" | "pieces">;

/** Bands with a picker (D1773): every distinct player has a figure (roster.ts). */
export const PICKABLE_BANDS: readonly string[] = ["krautrock", "bossaNova", "abbeyRoad", "beatles", "berlinSchool"];

/** The band's players, high to low: the distinct patches of its largest seating. */
export function rosterOf(pr: PresetBy): string[] {
  const by = pr.by;
  if (!by) return [];
  const top = Math.max(...Object.keys(by).map(Number));
  return [...new Set((by[top] ?? []).map(([id]) => id))];
}

/** Does the band have a picker for a piece of `count` voices, which has `pieceId`'s own line-up or not (D1773)? */
export function needsPicker(pr: PresetBy, count: number, pieceId?: string): boolean {
  if (!PICKABLE_BANDS.includes(pr.id) || count < 2) return false;
  if (pieceId && pr.pieces?.[pieceId]?.[count]) return false;
  const r = rosterOf(pr);
  return r.length > count && r.every((id) => BAND_PLAYERS[id]);
}

const KEY = "wtc.bandPicks";
let picks: Record<string, string[]> | null = null;
const slot = (pr: { id: string }, count: number) => `${pr.id}:${count}`;
function load(): Record<string, string[]> {
  if (picks) return picks;
  let o: Record<string, string[]> = {};
  try {
    const s = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    if (s) o = JSON.parse(s) as Record<string, string[]>;
  } catch {
    o = {};
  }
  return (picks = o && typeof o === "object" ? o : {});
}
function save() {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(KEY, JSON.stringify(picks ?? {}));
  } catch {
    /* no storage: the picks last for the visit */
  }
}

/** The players sorted by rank (the band's seating order), the high voice's first. */
export function byRegister(pr: PresetBy, ids: readonly string[]): string[] {
  const r = rosterOf(pr);
  return [...ids].sort((a, b) => r.indexOf(a) - r.indexOf(b));
}

/** The picks now for a band and a number of voices (pick order, oldest first), only while they are whole and valid. */
export function picksOf(pr: PresetBy, count: number): string[] {
  const got = load()[slot(pr, count)];
  const r = rosterOf(pr);
  if (!Array.isArray(got) || got.length !== count || new Set(got).size !== count || got.some((id) => !r.includes(id))) return [];
  return got;
}

/** A tap on a player: unpick if picked, else pick (the oldest pick leaves when the band is full). Returns the picks (oldest first). */
export function togglePick(current: readonly string[], id: string, count: number): string[] {
  if (current.includes(id)) return current.filter((x) => x !== id);
  const next = [...current, id];
  return next.length > count ? next.slice(next.length - count) : next;
}

/** Keep the picks (whole picks only: `count` players); a partial or empty list forgets them (BAND'S CHOICE). */
export function setPicks(pr: PresetBy, count: number, ids: readonly string[]): void {
  const o = load();
  if (ids.length === count) o[slot(pr, count)] = [...ids];
  else delete o[slot(pr, count)];
  save();
}
/** Test only: forget everything kept. */
export function resetPicks(): void {
  picks = {};
  save();
}

/** The seating a voice count has on a band: the picks' (by register, each with its pan and level from the band's own seating) or null. */
export function pickedBy(pr: PresetBy, count: number): Seat[] | null {
  if (!pr.by) return null;
  const got = picksOf(pr, count);
  if (!got.length) return null;
  const top = Math.max(...Object.keys(pr.by).map(Number));
  const own = pr.by[count] ?? [];
  return byRegister(pr, got).map((id) => (own.find(([x]) => x === id) ?? (pr.by![top] ?? []).find(([x]) => x === id)) as Seat);
}

/** A band's seating for `count` voices as the game plays it: the picks' where there are any, else its own `by[count]`. */
export function bandBy(pr: PresetBy, count: number): readonly Seat[] | undefined {
  return pickedBy(pr, count) ?? pr.by?.[count];
}
