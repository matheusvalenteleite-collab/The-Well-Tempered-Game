/** Band echo, hall, the chip envelopes and sweeps. Moved from chip.ts (code audit, Phase 2, D1135); move only. */
import { REVERBS } from "./rooms.ts";

/**
 * D525, KRAUTROCK's guitar echo (Patch.echo, its send): a tape echo (its own band, saturation, wow and flutter: D509's
 * tape's values) of `beats` of the beat as it sounds (three sixteenths of a crotchet beat: 0.75, the dotted eighth),
 * fed back `feedback`, a little to the other side (`pan`), its return `wet`: the repeats heard behind the line, never
 * over it. An effect on the guitar's own notes: nothing added to Bach's.
 */
export const BAND_ECHO = { beats: 0.75, feedback: 0.32, wet: 1, pan: 0.18, fallback: 0.36, min: 0.12, max: 0.7, hp: 320, lp: 2600, drive: 2.2, wow: { rate: 0.55, depth: 0.0011 }, flutter: { rate: 6.3, depth: 0.00004 } } as const;
export const HALL = REVERBS.hall;

/**
 * D294, CLASSIC CHIP less harsh (the owner: "perhaps too harsh. Maybe it's the fact that all voices have
 * no decay?"): a pulse note rises in 6 ms to its peak (`lift` above the old one), falls to `fall` of it
 * (time constant `fallTau`), and from `slowFrom` s sinks toward `floor` (`floorTau`), as a console's
 * volume envelope would (it held at 0.72 of its peak); its lowpass opens at `open` Hz at the attack and
 * closes over `closeTau` to `tameAt` the note (4.5 times its pitch, within 2.5-4.5 kHz). The triangle
 * (the bass on a computer) is as it was.
 */
export const CHIP_ENV = { lift: 1.06, fall: 0.6, fallTau: 0.08, slowFrom: 0.3, floor: 0.42, floorTau: 1.2, open: 9000, closeTau: 0.09 };
export const tameAt = (f0: number) => Math.max(2500, Math.min(4500, f0 * 4.5));

/** D345: how long past its own schedule's end a sound not reported ended is let go (s), and how often the chip looks (s). */
export const SWEEP_GRACE_S = 1.5;
export const SWEEP_EVERY_S = 0.5;
