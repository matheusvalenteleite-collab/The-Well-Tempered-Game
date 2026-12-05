/**
 * D1480 (the full-tempo build, D1460's audit): the tempo the piece is being PLAYED at, quarter notes a minute.
 * Every module that turns ticks into seconds for the sound or the stage (the drummer, the chip texture, the canon
 * ribbon, the fugue morph, the world's sfx, the choro style) reads it instead of `tempoOf(id)`, the piece's
 * default, so that a slower or faster run (the card's TEMPO slider) keeps them in step with the notes. BenchApp
 * sets it whenever the tempo of the piece shown is known; where nothing is set it is `tempoOf`, so every caller
 * behaves exactly as before at the default. (Memoised plans key on the value they were built at.)
 */
import { tempoOf } from "./tempi.ts";

const played = new Map<string, number>();

/** The tempo the piece plays at now: the run's, or its default where none was set. */
export const playedTempo = (id: string): number => played.get(id) ?? tempoOf(id);

/** Set the tempo a piece is played at (null: back to its default). Only the piece shown is ever set. */
export function setPlayedTempo(id: string, bpm: number | null): void {
  if (bpm === null || !(bpm > 0) || bpm === tempoOf(id)) played.delete(id);
  else played.set(id, bpm);
}
