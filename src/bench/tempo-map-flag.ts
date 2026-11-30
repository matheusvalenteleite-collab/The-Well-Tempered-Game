/**
 * D1083, THE TEMPO MAP's developer switch (OFF by default; the same kind as the REPEAT button's, D1081/D1082): on only on an unlocked
 * device whose SETTINGS > TEMPO MAP (DEV) is on. Off, nothing in the game reads data/tempi/tempo-maps.json and nothing changes.
 */
import { lockMech, MECH } from "./mechanics.ts";
import { tempoMapOf, type TempoMapSpec } from "../touch/tempo-map.ts";
import { unlocked } from "./unlock.ts";

export const TEMPO_MAP_KEY = "tg-tempomap-dev-v1";
export function tempoMapStored(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(TEMPO_MAP_KEY) === "on";
  } catch {
    return false;
  }
}
export function saveTempoMap(on: boolean) {
  try {
    if (on) localStorage.setItem(TEMPO_MAP_KEY, "on");
    else localStorage.removeItem(TEMPO_MAP_KEY);
  } catch {
    /* this visit only */
  }
}
/** At the page's start: MECH.tempoMap on only on an unlocked device whose switch is on. Returns whether it is. */
export function applyTempoMap(): boolean {
  const on = unlocked() && tempoMapStored();
  if (on) lockMech({ tempoMap: true });
  return on;
}
/** The map this piece plays, or undefined: none unless the developer flag is on (MECH.tempoMap), or the map is the piece's own (D1129: its metre changes). */
export function tempoMapSpecOf(id: string): TempoMapSpec | undefined {
  const m = tempoMapOf(id);
  return MECH.tempoMap || m?.own ? m : undefined;
}
