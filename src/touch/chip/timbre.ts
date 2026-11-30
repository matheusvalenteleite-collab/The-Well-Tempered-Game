/** Timbre, the tremulant parts, the room of a sound. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import { hasRoom, liveRoom, type RoomId } from "../room.ts";

export type Timbre = "pulse12" | "pulse25" | "pulse50" | "triangle";

/** D1076: the tremulant stage Chip.touchTremulant makes: the chain's end, its LFO, the two depth gains. */
export type TremulantParts = { out: AudioNode; lfo: OscillatorNode; amp: GainNode; pitch: GainNode };

/** D357: the ROOM in force for a preset (room.ts), or null where the preset's reverb is its own. */
export const roomOf = (presetId: string): RoomId | null => (hasRoom(presetId) ? liveRoom() : null);
