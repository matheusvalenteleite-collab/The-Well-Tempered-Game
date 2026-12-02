/**
 * D1273, D1274: CAPELLA's trial on the owner's phone (the coordinator's route): the developer view's CAPELLA (TRIAL) switch, OFF by
 * default, on an unlocked device only; ON, Kyrie I (bwv232-01) and Cum Sancto (bwv232-12) offer CAPELLA and CAPELLA CHOIR in the
 * sound picker; D1306: every movement of the Mass. Nothing else changes; a player never sees them. The page reloads when it is switched.
 */
import { capellaPieces } from "../touch/sound/capella-seats.ts";
import { loadCapellaReadings } from "../touch/capella-readings.ts";
import { unlocked } from "./unlock.ts";

export const CAPELLA_TRIAL_KEY = "tg-capella-trial-v1";
/** The pieces CAPELLA has line-ups for (presets.ts capellaPreset). D1306: every movement of the Mass (capella-seats.ts, D1278). */
export const CAPELLA_PIECES: ReadonlySet<string> = new Set(Object.keys(capellaPieces("capSop", "capAlt", "capTen", "capBas")));
export const CAPELLA_SOUNDS: readonly [id: string, name: string][] = [
  ["capella", "CAPELLA (TRIAL)"],
  ["capellaChoir", "CAPELLA CHOIR (TRIAL)"],
];

export function capellaTrialStored(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem(CAPELLA_TRIAL_KEY) === "on";
  } catch {
    return false;
  }
}
export function saveCapellaTrial(on: boolean) {
  try {
    if (on) localStorage.setItem(CAPELLA_TRIAL_KEY, "on");
    else localStorage.removeItem(CAPELLA_TRIAL_KEY);
  } catch {
    /* this visit only */
  }
}
/** The extra sounds the picker offers on this piece (none unless the switch is on, on an unlocked device). */
export const capellaTrialSounds = (piece: string): readonly [string, string][] => {
  if (!(unlocked() && capellaTrialStored() && CAPELLA_PIECES.has(piece))) return [];
  // D1309: the Mass's readings fetched as soon as CAPELLA is offered (they are played only on its sounds).
  void loadCapellaReadings();
  return CAPELLA_SOUNDS;
};
