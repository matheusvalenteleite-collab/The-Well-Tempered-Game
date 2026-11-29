/**
 * D1096, THE SEATS BY FAMILY (a big chorus, ten lines or more: TouchFugue.families, src/touch/families.ts): without it every line past a
 * sound's fourth falls on the sound's last instrument (sound.ts slotOf), thirteen lines on one cello. Here each line takes an instrument
 * of its own family on the sound, in the range it needs:
 *   - a sung line the sound's choir seat for its place among the sung lines (the sound's slots, top to bottom: five sung voices, its five slots);
 *   - a woodwind, strings or brass line the entry of its family's list (FAMILY_SEATS: the sound's winds, strings or brass from the highest
 *     range to the lowest, an instrument repeated where two lines share it) at the line's place in its family, in score order (the first
 *     flute, oboe d'amore, … the first entry); where that instrument does not cover the line (the excess within NEAR_TOL, as seats.ts)
 *     the next that does, else any instrument of the sound that does, else the one that misses least. So a bassoon line on a sound with
 *     no bassoon lands on its cello, not on a flute. A sound with no list for the family uses its own upper line-up (`fallbackLists`);
 *   - the continuo the sound's bass instrument.
 * Pans are the sound's own spread (chip.ts voicing). The result is a piece's own line-up (Preset.pieces), written to src/touch/seats/ by
 * seats.ts, which then runs its range checks on it as on every line-up. Pieces of nine lines or fewer never come here.
 */
import type { PatchId } from "../../../src/touch/sound.ts";
import type { Family } from "../../../src/touch/families.ts";

type Lists = Partial<Record<"wood" | "strings" | "brass" | "continuo", readonly PatchId[]>>;

/**
 * Per sound, each family's instruments from the highest to the lowest range. Only sounds with instruments of the family are listed; the
 * others take `fallbackLists`.
 */
export const FAMILY_SEATS: Readonly<Record<string, Lists>> = {
  // ORCHESTRA & ORGAN: strings only (its trumpets are violins, D1092): the woodwinds on the strings above the viola, the bassoon on the cello.
  orchestraOrgan: { wood: ["orViolin1", "orViolin2", "orViola", "orCello"], strings: ["orViolin1", "orViolin2", "orViola", "orCello"], brass: ["orViolin2", "orViolin1"], continuo: ["orCello"] },
  // BAROQUE BAND: its oboe for the winds (it has no flute: D1088), its cello for the bassoon, its violin and viola for the strings.
  baroqueBand: { wood: ["bandOboe", "bandOboe", "bandOboe", "bandCello"], strings: ["bandViolin", "bandViolin", "bandViola", "bandCello"], brass: ["bandOboe", "bandViolin"], continuo: ["bandCello"] },
  stringConsort: { wood: ["consViolin", "consViolin", "consViola", "consCello"], strings: ["consViolin", "consViolin", "consViola", "consCello"], brass: ["consViolin", "consViola"], continuo: ["consCello"] },
  // SUPER 16-BIT: its flute and bassoon for the winds, its violin, strings and cello for the strings (the harpsichord seats no line of a chorus).
  super16: { wood: ["s16Flute", "s16Flute", "s16Flute", "s16Bassoon"], strings: ["s16Violin", "s16Violin", "s16Strings", "s16Cello"], brass: ["s16Strings", "s16Violin"], continuo: ["s16Cello", "s16Bassoon"] },
  // BACH BRASS: trumpets, horn, trombone; the winds and strings on the brass nearest in range, the bass on its bass trombone.
  bachBrass: { wood: ["bachTrumpet", "bachTrumpet", "bachHorn", "bachTrombone"], strings: ["bachTrumpet", "bachTrumpetMute", "bachHorn", "bachTrombone"], brass: ["bachTrumpet", "bachTrumpet", "bachTrumpetMute", "bachHorn", "bachTrombone"], continuo: ["bachBass"] },
  // ZELENKA TRIO: its oboes and bassoon for the winds; the strings on its oboes and cello.
  oboeTrio: { wood: ["trioOboe1", "trioOboe1", "trioOboe2", "trioBassoon"], strings: ["trioOboe1", "trioOboe2", "trioCello"], brass: ["trioOboe1", "trioOboe2"], continuo: ["trioCello"] },
  // WIND QUINTET: the winds on their own; the strings on oboe, clarinet, horn and bassoon.
  trialWinds: { wood: ["trialFlute", "trialOboe", "trialOboe", "trialBassoon"], strings: ["trialOboe", "trialClarinet", "trialHorn", "trialBassoon"], brass: ["trialHorn"], continuo: ["trialBassoon"] },
  // FLUTE & HARP: flute, viola and cello.
  fluteHarp: { wood: ["seaFlute", "seaFlute", "seaFlute", "seaCello"], strings: ["seaViola", "seaViola", "seaViola", "seaCello"], brass: ["seaFlute"], continuo: ["seaCello"] },
  // The brass of SALSA and ABBEY ROAD; the winds of CHORINHO, BOSSA NOVA and VAUDEVILLE.
  salsa: { brass: ["s2Trumpet", "s2Trumpet", "s2Trombone"], wood: ["s2Trumpet", "s2Trumpet", "s2Trombone", "s2Trombone"] },
  abbeyRoad: { brass: ["a2Trumpet"] },
  chorinho: { wood: ["c2Flute", "c2Flute", "c2Clarinet", "c2Clarinet"] },
  bossaNova: { wood: ["b2Flute", "b2Flute", "b2Sax", "b2Sax"] },
  vaudeville: { wood: ["vdClarinet", "vdClarinet", "vdClarinet", "vdBassoon"], brass: ["vdTuba"] },
};

/**
 * A sound with no list for a family (or none at all): the family's instruments are the sound's own upper line-up (its slots, top to bottom):
 * the woodwinds its top two, the strings its upper four, the brass its top one (its brightest instrument), the continuo its bass.
 */
export function fallbackLists(slots: readonly PatchId[]): Required<Lists> {
  return { wood: slots.slice(0, 2), strings: slots.slice(0, 4), brass: slots.slice(0, 1), continuo: [slots[slots.length - 1]] };
}

/**
 * The instrument of each line of a big chorus on a sound. `slots` the sound's five slots (top to bottom), `lines` each line's pitches,
 * `excess(id, line)` how far the line leaves the instrument's reach (0 covered; seats.ts), `near` the tolerance within which an
 * instrument covers (seats.ts NEAR_TOL).
 */
export function familyPatches(sound: string, families: readonly Family[], slots: readonly PatchId[], lines: readonly (readonly number[])[], excess: (id: PatchId, line: readonly number[]) => number, near: number): PatchId[] {
  const own = FAMILY_SEATS[sound] ?? {};
  const fb = fallbackLists(slots);
  const lists = { wood: own.wood ?? fb.wood, strings: own.strings ?? fb.strings, brass: own.brass ?? fb.brass, continuo: own.continuo ?? fb.continuo };
  const every = [...new Set([...lists.wood, ...lists.strings, ...lists.brass, ...lists.continuo, ...slots])];
  const sung = families.filter((f) => f === "voice").length;
  const rank = { voice: 0, wood: 0, strings: 0, brass: 0, continuo: 0 };
  return families.map((fam, v) => {
    const k = rank[fam]++;
    // The choir: the sound's choir seats, top to bottom (five sung voices: its five slots, one each).
    if (fam === "voice") return slots[sung <= 1 ? 0 : Math.round((k * (slots.length - 1)) / (sung - 1))];
    const list = lists[fam];
    const line = lines[v];
    const covers = (id: PatchId) => !line.length || Math.abs(excess(id, line)) <= near;
    // The family's list from the line's place in it (then back to the top), then every instrument of the sound, else the one missing least.
    const at = Math.min(k, list.length - 1);
    return [...list.slice(at), ...list.slice(0, at)].find(covers) ?? every.find(covers) ?? [...list, ...every].reduce((best, id) => (Math.abs(excess(id, line)) < Math.abs(excess(best, line)) ? id : best));
  });
}
