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
import { visibleSounds } from "./visible-sounds.ts";
export { visibleSounds };
import { POP_CHOIR_INDEX } from "./game/pop-choir-pieces.ts";

/** The pieces CAPELLA has line-ups for: every movement of the Mass (capella-seats.ts, D1278). */
export const CAPELLA_PIECES: ReadonlySet<string> = new Set(Object.keys(capellaPieces("capSop", "capAlt", "capTen", "capBas")));
export const CAPELLA_SOUNDS: readonly [id: string, name: string][] = [
  ["capella", "CAPELLA"],
  ["capellaChoir", "CAPELLA CHOIR"],
];
/** D1318: the pieces whose band is recorded (recorded-band.ts), and the sound that plays it (CAPELLA · RECORDED: the Gloria, the pilot of D1312). */
export const RECORDED_PIECES: ReadonlySet<string> = new Set(["bwv232-04"]);
export const RECORDED_SOUND: [id: string, name: string] = ["capellaRec", "CAPELLA · RECORDED"];
/** D1360, D1364: the pieces POP CHOIR sings (every line recorded in advance, the player's too: recorded-band.ts `prepared`; pop-choir-pieces.ts). */
export const POP_CHOIR_PIECES: ReadonlySet<string> = new Set(Object.keys(POP_CHOIR_INDEX));
export const POP_CHOIR_SOUND: [id: string, name: string] = ["popChoir", "POP CHOIR"];
/** D1376: the pieces DDSP STRINGS plays (every line rendered in advance by MIDI-DDSP, the player's too) and DDSP STRINGS + YOU (the band so, the player's line live). */
export const DDSP_PIECES: ReadonlySet<string> = new Set(["wtc1f02"]);
export const DDSP_SOUNDS: readonly [id: string, name: string][] = [["ddspStrings", "DDSP STRINGS"], ["ddspYou", "DDSP STRINGS + YOU"]];
/** The sounds offered on a piece besides the usual: CAPELLA's two on the Mass (its readings fetched as soon as they are offered: D1309), and on a recorded piece CAPELLA · RECORDED (D1318). */
export const pieceExtraSounds = (piece: string): readonly [string, string][] => {
  // D1360, D1364: POP CHOIR on each piece it sings (its recorded singers), beside CAPELLA's on the Mass.
  const pop: readonly [string, string][] = POP_CHOIR_PIECES.has(piece) ? [POP_CHOIR_SOUND] : [];
  // D1376: DDSP STRINGS and DDSP STRINGS + YOU on Fugue I/2.
  if (DDSP_PIECES.has(piece)) return visibleSounds([...pop, ...DDSP_SOUNDS]);
  if (!CAPELLA_PIECES.has(piece)) return pop;
  void loadCapellaReadings();
  return [...CAPELLA_SOUNDS, ...(RECORDED_PIECES.has(piece) ? [RECORDED_SOUND] : []), ...pop];
};
/** Every sound a picker offers on a piece. */
export const soundsFor = (piece: string): readonly [string, string][] => {
  const extra = pieceExtraSounds(piece);
  return visibleSounds(extra.length ? [...POP_SOUNDS, ...extra] : POP_SOUNDS);
};
