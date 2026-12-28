/**
 * D2094 (the owner, 6 Dec: thin choices for the tenor and the bass): guests for the Atlas mixer, from the game's other bands, of the sound's own
 * world and all recorded, offered after the sound's own instruments where the line lies in their compass. Choices only: no line-up of the game's
 * changes. The number is the guest's trim in dB in that band (each band has its own levels): measured on I/1's voices, so that a guest sits by the
 * instrument whose place it takes.
 */
import type { PatchId } from "./patches.ts";

export const GUESTS: Readonly<Record<string, Readonly<Partial<Record<PatchId, number>>>>> = {
  chorinho: { b2Sax: 0, b2Guitar: 0, b2Bass: 0 },
  salsa: { jqPiano: 6, b2Sax: 5 },
  jazzQuartet: { s2Trombone: 2, b2Guitar: 0 },
  stringConsort: { trioHarpsi: 0, trioBassoon: -4 },
  baroqueBand: { trioHarpsi: 0, trioBassoon: -4 },
  soloVoices: { trioHarpsi: 0, trioBassoon: -4 },
  bachBrass: { trioBassoon: -7 },
  fluteHarp: { trioOboe1: -5, trioCello: -6 },
  orchestraOrgan: { bandOboe: -3, bachHorn: 0, trioBassoon: -5, bachTrombone: 2 },
};
export const guestsOf = (presetId: string): PatchId[] => Object.keys(GUESTS[presetId] ?? {}) as PatchId[];
/** The guest's gain in that band (1: at home, or no trim). */
export const guestGain = (presetId: string, id: PatchId): number => 10 ** ((GUESTS[presetId]?.[id] ?? 0) / 20);
