/**
 * D1310 (the owner, 3 Dec 2026: "I cannot find how to try Capella in the game. Don't make things so complicated. … Add Capella as an
 * instrument already, if that's the end goal"): CAPELLA (soloists) and CAPELLA CHOIR (three singers to a part) are sounds every player
 * may choose on every movement of the Mass in B minor (presets.ts PROTOTYPES' first two; CAPELLA 440, a comparison, stays out), in each
 * picker beside the others (the play page's SOUND grid, the pop-up, ⚙ SOUND). The developer view's CAPELLA (TRIAL) switch (D1273) is gone.
 * The Mass keeps its own sound as its default; a phone loads CAPELLA's recordings only when it is chosen (D1274).
 */
import { capellaPieces } from "../touch/sound/capella-seats.ts";
import { loadCapellaReadings } from "../touch/capella-readings.ts";
import { POP_SOUNDS } from "./PlayPop.tsx";

/** The pieces CAPELLA has line-ups for: every movement of the Mass (capella-seats.ts, D1278). */
export const CAPELLA_PIECES: ReadonlySet<string> = new Set(Object.keys(capellaPieces("capSop", "capAlt", "capTen", "capBas")));
export const CAPELLA_SOUNDS: readonly [id: string, name: string][] = [
  ["capella", "CAPELLA"],
  ["capellaChoir", "CAPELLA CHOIR"],
];
/** The sounds offered on a piece besides the usual: CAPELLA's two on the Mass (its readings fetched as soon as they are offered: D1309). */
export const pieceExtraSounds = (piece: string): readonly [string, string][] => {
  if (!CAPELLA_PIECES.has(piece)) return [];
  void loadCapellaReadings();
  return CAPELLA_SOUNDS;
};
/** Every sound a picker offers on a piece. */
export const soundsFor = (piece: string): readonly [string, string][] => {
  const extra = pieceExtraSounds(piece);
  return extra.length ? [...POP_SOUNDS, ...extra] : POP_SOUNDS;
};
