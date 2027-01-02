/**
 * D2097, what the box draws where the music goes round (REPEAT pressed). The game's own notes have one place in time each, but the box
 * shows a stretch of it, so at the repeat sign the section's start has to be seen coming after its end, and just after the jump its end
 * going away before its start. This lays copies of the section's notes, signs and spans there. For the eye alone: the judge, the band
 * and the thumbs read the game's own lists.
 *
 * The lists are built once per state ("ahead" from the press to the jump, "behind" in the repeat), since the painter keeps what it has
 * worked out for a list by the list itself; without a repeat the page's own lists are handed back untouched.
 */
import type { Span } from "../touch/box-fx.ts";
import type { Arrow } from "../touch/MusicBox.tsx";
import type { LaneNote } from "../touch/lanes.ts";
import type { OtherNote } from "../touch/voice-mode.ts";
import type { RepeatRun } from "./game/types.ts";

/** What of the box's frame the repeat changes. */
export interface Drawn {
  notes: LaneNote[];
  others: OtherNote[];
  /** Beside `notes`, one for one. */
  arrows?: (Arrow | null)[];
  subject?: Set<string>;
  entries?: { voice: number; on: number; step: number }[];
  spans?: Span[];
  cadences?: { on: number; text: string }[];
  ornaments?: Map<string, string>;
  readingMarks?: Map<string, unknown>;
}

const moveNote = (n: LaneNote, by: number): LaneNote => {
  const m = { ...n, on: n.on + by };
  for (const k of ["at", "off", "up"] as const) if (m[k] !== undefined) m[k]! += by;
  return m;
};
/** A note still to come, as if never played. */
const fresh = (n: LaneNote): LaneNote => {
  const m: LaneNote = { ...n, state: "pending" };
  for (const k of ["at", "via", "off", "up", "joinedIn", "slideFrom", "held", "wrong"] as const) delete m[k];
  return m;
};
const moveSpan = (s: Span, by: number): Span => ({ ...s, on: s.on + by, end: s.end + by, path: s.path.map((p) => ({ ...p, on: p.on + by })) });

/**
 * `d` with the section [from, to) laid again after its end ("ahead"), or before its start ("behind"; `was`: the player's notes as the
 * first pass left them, by the note). `other` (D2099): the lists the copies are of, where the other time round ends otherwise.
 */
export function goneRound<D extends Drawn>(d: D, from: number, to: number, way: "ahead" | "behind", was?: Map<LaneNote, LaneNote>, other: D = d): D {
  const ahead = way === "ahead";
  const by = ahead ? to - from : from - to;
  const inIt = (on: number) => on >= from && on < to;
  // What stays where it is: up to the sign, the copies after it; from the section's start on, the copies before it.
  const stays = (on: number) => (ahead ? on < to : on >= from);
  const join = <T>(own: T[], again: T[]) => (ahead ? [...own, ...again] : [...again, ...own]);
  const list = <T extends { on: number }>(xs: T[], ys: T[] | undefined, copy: (x: T) => T) => join(xs.filter((x) => stays(x.on)), (ys ?? []).filter((x) => inIt(x.on)).map(copy));
  const keyOn = (k: string) => Number(k.slice(k.indexOf(":") + 1));
  const keyBy = (k: string) => `${k.slice(0, k.indexOf(":"))}:${keyOn(k) + by}`;
  const map = <V>(m: Map<string, V>, o?: Map<string, V>) => new Map(join([...m].filter(([k]) => stays(keyOn(k))), [...(o ?? [])].filter(([k]) => inIt(keyOn(k))).map(([k, v]) => [keyBy(k), v] as [string, V])));
  const own = d.notes.map((_, i) => i).filter((i) => stays(d.notes[i].on));
  const theirs = other.notes;
  const again = theirs.map((_, i) => i).filter((i) => inIt(theirs[i].on));
  const out: D = {
    ...d,
    notes: join(own.map((i) => d.notes[i]), again.map((i) => moveNote(ahead ? fresh(theirs[i]) : (was?.get(theirs[i]) ?? theirs[i]), by))),
    others: list(d.others, other.others, (n) => ({ ...n, on: n.on + by })),
  };
  const arrows = d.arrows;
  if (arrows) out.arrows = join(own.map((i) => arrows[i]), again.map((i) => other.arrows?.[i] ?? null));
  if (d.subject) out.subject = new Set(map(new Map([...d.subject].map((k) => [k, 1])), new Map([...(other.subject ?? [])].map((k) => [k, 1]))).keys());
  if (d.entries) out.entries = list(d.entries, other.entries, (e) => ({ ...e, on: e.on + by }));
  if (d.spans) out.spans = list(d.spans, other.spans, (s) => moveSpan(s, by));
  if (d.cadences) out.cadences = list(d.cadences, other.cadences, (c) => ({ ...c, on: c.on + by }));
  if (d.ornaments) out.ornaments = map(d.ornaments, other.ornaments);
  if (d.readingMarks) out.readingMarks = map(d.readingMarks, other.readingMarks);
  return out;
}

/** The box's lists frame by frame: `d` itself, or as the repeat in hand has it (built once for each state). */
export class RepeatDraw<D extends Drawn> {
  private readonly d: D;
  private rep: RepeatRun | null = null;
  private way: "ahead" | "behind" | null = null;
  private out: D;
  /** D2099: the lists as the first pass has them (a section whose first ending is not its second). */
  private first: D;
  private readonly now: () => Partial<D>;
  /** `now`: what of the lists a first ending changes, as the game has it when asked. */
  constructor(d: D, now: () => Partial<D> = () => ({})) {
    this.d = this.first = d;
    this.now = now;
    this.out = d;
  }
  view(r: RepeatRun | null): D {
    const way = !r ? null : r.pass === 2 ? "behind" : r.pass === 1 && r.latched ? "ahead" : null;
    if (way !== this.way || (way && r !== this.rep)) {
      this.way = way;
      this.rep = r;
      if (way === "ahead") this.first = r?.first ? { ...this.d, ...this.now() } : this.d;
      const [own, other] = way === "ahead" ? [this.first, this.d] : [this.d, r?.first ? this.first : this.d];
      this.out = r && way ? goneRound(own, r.from, r.to, way, new Map(r.notes.map(({ n, was }) => [n, was])), other) : this.d;
    }
    return this.out;
  }
}
/** An entry's state as the box asks for it ("voice:onset"), the copies' too: ahead still open, behind as the first pass left them. */
export function entriesRound<S extends string>(m: Map<string, S>, r: RepeatRun | null, open: S): Map<string, S> {
  if (!r || !(r.pass === 2 || (r.pass === 1 && r.latched))) return m;
  const by = (r.to - r.from) * (r.pass === 2 ? -1 : 1);
  for (const [k, s] of [...m]) {
    const i = k.indexOf(":");
    const on = Number(k.slice(i + 1));
    if (on >= r.from && on < r.to) m.set(`${k.slice(0, i)}:${on + by}`, r.pass === 2 ? s : open);
  }
  return m;
}
