import { DEVELOPER_ONLY_SOUNDS } from "../touch/sound.ts";
import { unlocked } from "./unlock.ts";

/** D1373: the sounds a player's picker shows: those of the developer view (SID 64, the DDSP pair) only where the device is unlocked. */
export const visibleSounds = <T extends readonly (readonly [string, string])[]>(sounds: T): T => (unlocked() ? sounds : (sounds.filter(([id]) => !DEVELOPER_ONLY_SOUNDS.has(id)) as unknown as T));
