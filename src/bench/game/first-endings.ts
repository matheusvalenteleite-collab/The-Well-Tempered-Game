/**
 * D2099, FIRST ENDINGS: a repeated section whose end is written twice, once for going round and once for going on. The piece's own lines
 * hold the ending that goes on, so that without a repeat the game is as it always was; the other ending (`FirstEnding`, fugue.ts) takes its
 * place while the repeat is pressed and the first pass runs, gives it back at the repeat sign, and is laid in again when the run is over, so
 * that the score sheet reads the pass that counts (the first, D1079).
 *
 * The notes of the first ending are made ready by a game of their own (the piece with that ending written in), so they are divided, phrased
 * and ornamented by the same rules as every other note. A change never touches a list in place: the engine keeps what it has worked out by the
 * list itself, and a held thumb by its note's place. So it comes only before the thumbs or the scheduler can have reached the ending
 * (ProtoGame.repeatClosesAt), or at the sign, where the thumbs have let go.
 */
import type { LaneNote } from "../../touch/lanes.ts";
import type { FirstEnding, TouchFugue, TouchNote } from "../../touch/fugue.ts";
import type { ProtoGame } from "../proto-game.ts";

/** A game's lists that hold the notes. */
type Lists = Pick<ProtoGame, "others" | "shapes" | "ornaments" | "harpRing"> & { tracks: Pick<ProtoGame["tracks"][number], "notes" | "moves" | "fresh" | "sweeps" | "traces">[] };
export interface Ending {
  /** The section's start, the first ending's, and the section's end (ticks). */
  from: number;
  at: number;
  to: number;
  first: Lists;
  /** The first ending in place now; `round`: the section was played twice, so its first ending is what counts. */
  in: boolean;
  round: boolean;
}

/** The piece with a section's first ending written where the second stands. */
export function withFirstEnding(f: TouchFugue, first: FirstEnding, to: number): TouchFugue {
  const out = (on: number) => on < first.from || on >= to;
  const lay = (own: TouchNote[], theirs: TouchNote[] | undefined) => [...own.filter(([on]) => on < first.from), ...(theirs ?? []), ...own.filter(([on]) => on >= to)];
  const orn = f.ornaments || first.ornaments ? { ornaments: [...(f.ornaments ?? []).filter(([, on]) => out(on)), ...(first.ornaments ?? [])].sort((a, b) => a[1] - b[1]) } : {};
  return {
    ...f,
    voices: f.voices.map((v, i) => lay(v, first.voices[i])),
    ...(f.bandVoices ? { bandVoices: f.bandVoices.map((b, i) => ({ ...b, notes: lay(b.notes, first.bandVoices?.[i]?.notes) })) } : {}),
    ...orn,
  };
}

const listsOf = (g: ProtoGame): Lists => ({
  tracks: g.tracks.map(({ notes, moves, fresh, sweeps, traces }) => ({ notes, moves, fresh, sweeps, traces })),
  others: g.others,
  shapes: g.shapes,
  ornaments: g.ornaments,
  harpRing: g.harpRing,
});

export function endingOf(g: ProtoGame, s: { from: number; to: number }, at: number): Ending {
  return { from: s.from, at, to: s.to, first: listsOf(g), in: false, round: false };
}

const keyOn = (k: string) => Number(k.slice(k.indexOf(":") + 1));

/** `own` with each ending that is in laid over its stretch. */
function compose(own: Lists, ends: Ending[]): Lists {
  return ends.reduce<Lists>((l, e) => {
    const here = (on: number) => on >= e.at && on < e.to;
    // The places in `a`, then those in `b`, that a list with the stretch taken from `b` holds in order.
    const pick = <A extends { on: number }>(a: readonly A[], b: readonly A[]) => {
      const cut = a.findIndex((n) => n.on >= e.at);
      const k = cut < 0 ? a.length : cut;
      const is = a.map((_, i) => i);
      return { before: is.slice(0, k), of: b.map((_, i) => i).filter((i) => here(b[i].on)), after: is.slice(k).filter((i) => a[i].on >= e.to) };
    };
    const lay = <T>(p: ReturnType<typeof pick>, a: readonly T[], b: readonly T[]) => [...p.before.map((i) => a[i]), ...p.of.map((i) => b[i]), ...p.after.map((i) => a[i])];
    const map = <V>(a: Map<string, V>, b: Map<string, V>) => new Map([...[...a].filter(([k]) => !here(keyOn(k))), ...[...b].filter(([k]) => here(keyOn(k)))]);
    const set = (a?: Set<number>, b?: Set<number>) => (a || b ? new Set([...[...(a ?? [])].filter((on) => !here(on)), ...[...(b ?? [])].filter(here)]) : undefined);
    const po = pick(l.others, e.first.others);
    return {
      tracks: l.tracks.map((t, k) => {
        const u = e.first.tracks[k];
        const p = pick(t.notes, u.notes);
        const traces = t.traces || u.traces ? new Map([...[...(t.traces ?? [])].filter(([on]) => !here(on)), ...[...(u.traces ?? [])].filter(([on]) => here(on))]) : undefined;
        return { notes: lay(p, t.notes, u.notes), moves: lay(p, t.moves, u.moves), fresh: set(t.fresh, u.fresh), sweeps: set(t.sweeps, u.sweeps), traces };
      }),
      others: lay(po, l.others, e.first.others),
      shapes: lay(po, l.shapes, e.first.shapes),
      ornaments: map(l.ornaments, e.first.ornaments),
      harpRing: map(l.harpRing, e.first.harpRing),
    };
  }, own);
}

/** Each game's own lists, kept from its first change on. */
const owns = new WeakMap<ProtoGame, Lists>();

function lay(self: ProtoGame) {
  if (!owns.has(self)) owns.set(self, listsOf(self));
  const own = owns.get(self)!;
  const ins = self.endings.filter((e) => e.in);
  // None in: the game's own lists again, the same ones (what was worked out for them holds).
  const l = ins.length ? compose(own, ins) : own;
  self.tracks.forEach((t, k) => Object.assign(t, l.tracks[k]));
  self.notes = self.tracks[0].notes;
  self.moves = self.tracks[0].moves;
  self.others = l.others;
  self.shapes = l.shapes;
  self.ornaments = l.ornaments;
  self.harpRing = l.harpRing;
  self.forgetLists();
}

/** The section in hand's first ending, or undefined. */
export function endingNow(self: ProtoGame): Ending | undefined {
  const r = self.rep;
  return r ? self.endings.find((e) => e.from === r.from && e.to === r.to) : undefined;
}

/** The section in hand's first ending put in place, or its second given back. */
export function setEnding(self: ProtoGame, first: boolean) {
  const e = endingNow(self);
  if (!e || e.in === first) return;
  e.in = first;
  lay(self);
}

/** The run over: the first endings of the sections that were played twice in place again, as the first pass left their notes. */
export function endingsBack(self: ProtoGame) {
  const back = self.endings.filter((e) => e.round && !e.in);
  if (!back.length) return;
  for (const e of back) e.in = true;
  lay(self);
}

/** For the box: is this note of the section's first ending? */
export const inEnding = (e: Ending | undefined, n: Pick<LaneNote, "on">) => !!e && n.on >= e.at && n.on < e.to;
