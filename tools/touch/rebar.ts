/**
 * D2129: a dance the source file bars wrongly, barred again as the print has it. Only the bar lines move: every note keeps its time.
 * BWV 813's Courante stands half a bar out in the file, and its Menuet, in 3/4, is written there in bars of four quarters.
 */
import type { XmlScore } from "./musicxml.ts";

export interface Rebar {
  /** The file's measures, from 0: the first, and the one after the last. */
  from: number;
  to: number;
  /** Where the print's first whole bar starts after the first measure's start (ticks). */
  shift: number;
  /** The print's bar (ticks) and metre. */
  bar: number;
  time: string;
  /** What lies before that first bar is the dance's upbeat, a short measure of its own (else silence, and no measure). */
  upbeat?: boolean;
}

export function rebar(x: XmlScore, r: Rebar): XmlScore {
  const a = x.measures[r.from].on, z = x.measures[r.to]?.on ?? x.length;
  const ons: number[] = r.upbeat ? [a] : [];
  for (let on = a + r.shift; on < z; on += r.bar) ons.push(on);
  const made = ons.map((on, i) => ({ on, n: String(i + (r.upbeat ? 0 : 1)), implicit: !!r.upbeat && i === 0, ...(i === 0 ? { time: r.time } : {}) }));
  return { ...x, measures: [...x.measures.slice(0, r.from), ...made, ...x.measures.slice(r.to)] };
}
