/**
 * Dnew-claude-print-articulation-trial-1 (7 Dec; the owner: "the engine reads printed slurs and dots: yes, try it, with a listening page first"):
 * the PRINT READING TRIAL. A concerto movement's printed slurs (the notes under them join) and staccato dots (a dot plays about half its
 * value: ART_HOLD.short) read out of its score (tools/touch/print-trial.ts -> data/touch/print-trial.json), played as a whole reading
 * with lengthsOnly (D1584): lengths only, no note added, no loudness tied to a mark; every unmarked note as before.
 * Behind a per-piece flag in the data (`enabled`, false for every piece until the owner has listened): inert while off. The listening
 * page's renders inject the reading by `printTrialReading(id, true)`.
 */
import type { Reading } from "./readings.ts";
import data from "../../data/touch/print-trial.json" with { type: "json" };

interface TrialPiece {
  enabled: boolean;
  title: string;
  marks: { v: number; on: number; art: string }[];
  slurs: { v: number; from: number; to: number; kind: "slur" }[];
}
const PIECES = (data as unknown as { pieces: Record<string, TrialPiece> }).pieces;

/** The trial's reading of a piece: null unless the piece's flag is on (or `force`, for the listening page's renders). */
export function printTrialReading(id: string, force = false): Reading | null {
  const p = PIECES[id];
  if (!p || (!p.enabled && !force)) return null;
  return {
    id: "print-trial", author: "THE PRINT", work: p.title, year: 0, pages: null, tempo: null, tempoText: null, character: null,
    basis: "explicit", quote: null, notes: [], legato: false, slurs: [], level: null, shape: null, plan: [], restQuote: null, restSummary: null,
    whole: { heading: null, tempo: [], marks: p.marks, slurs: p.slurs, dyn: [], hairpins: [], text: [], breaths: [], rules: [], sections: [], ornaments: [], lengthsOnly: true },
  };
}
/** The pieces the trial covers (ids), flag on or off. */
export const printTrialIds = (): string[] => Object.keys(PIECES);
