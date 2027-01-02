/** Resume, repeats and stopping. Moved out of ProtoGame (proto-game.ts) as functions of the engine (code audit, Phase 2, D1145): each body as before, `this` written `self`; the method a one-line call. */
import { END_RING_S } from "./recorded-band.ts";
import { endingNow, inEnding, setEnding } from "./first-endings.ts";
import { RESUME_COUNT_MIN_S, RESUME_COUNTS } from "./constants.ts";
import type { LaneNote } from "../../touch/lanes.ts";
import type { ProtoGame } from "../proto-game.ts";

/**
 * D308: on again after a pause. D491 (the owner: "Pausing and then playing again should not lead to a
 * moving countdown. The countdown should happen statically, with the music stopped exactly where the
 * player paused."): the box stands still at the pause point while 3-2-1 is counted (clicked, a beat
 * each, or more beats where a beat is quick), then the music goes on from exactly there: no rewind,
 * nothing scrolls during the count. The clock runs behind the still box, so a touch just before the
 * "go" is early for the first note, as at the start; a note already due at the pause keeps a whole late
 * window from the pause point. D413: his demonstration after its short silent lead (no count).
 */
export function resume(self: ProtoGame) {
  const at = self.pausedAt;
  if (at === null) return;
  self.pausedAt = null;
  const beatS = (self.rit.warp(at + self.beat) - self.rit.warp(at)) / self.tps;
  const per = Math.max(1, Math.ceil(RESUME_COUNT_MIN_S / Math.max(1e-3, beatS) - 1e-6)) * self.beat;
  const lead = self.o.demo ? self.demoLead() : RESUME_COUNTS * per;
  const from = at - lead;
  self.resumeAt = at;
  self.holdTick = at;
  self.snapBeat = at;
  self.anchorTick = from;
  self.anchorAt = self.chip.ctx.currentTime + 0.15;
  self.bandT?.reset(self.anchorAt, from);
  self.goAt = self.timeAt(at);
  self.countEach = (self.rit.warp(at) - self.rit.warp(at - per)) / self.tps;
  self.nextBeat = from;
  self.overdue = { at, until: at + self.lateAt(at) };
  self.now = self.tickAt(self.chip.heard());
  const firstAt = <T extends { on: number }>(xs: T[]) => {
    const i = xs.findIndex((n) => n.on >= at);
    return i < 0 ? xs.length : i;
  };
  self.nextOther = firstAt(self.others);
}

/**
 * Stage two, when the section's end is heard: the thumbs let go (at the end), the first pass finished and judged (its entries, its
 * strettos, the notes not yet struck missed), its score kept, and the section's notes made ready to be played again.
 */
export function repeatLand(self: ProtoGame) {
  const r = self.rep!;
  const sm = r.seam!;
  self.now = r.to;
  const ts = self.wall() - (self.chip.heard() - sm.te) * 1000 - 1;
  for (const id of [...self.held.keys()]) self.up(id, ts);
  self.sweepMisses(Infinity, r.to);
  self.judgeEntries();
  self.judgeStrettos();
  self.judgeCadences();
  r.s1 = self.gradeCounters();
  r.perf = new Map(self.performed);
  r.levels = self.levels.length;
  r.notes = [];
  for (const t of self.tracks)
    for (const n of t.notes)
      if (n.on >= r.from && n.on < r.to) {
        r.notes.push({ n, was: { ...n } });
        for (const k of ["at", "via", "off", "up", "joinedIn", "slideFrom", "held", "wrong"] as const) delete n[k];
        n.state = "pending";
      }
  for (const [k, p] of [...self.performed]) if (p.on >= r.from && p.on < r.to) self.performed.delete(k);
  // D2099: the first pass over with its first ending: the second time the section ends as it goes on.
  const e = endingNow(self);
  if (e) {
    e.round = true;
    // A doubling still waiting on a note of the first ending goes with it (the list it counts in is given back).
    self.doublingsDue = self.doublingsDue.filter((d) => !inEnding(e, self.others[d.k]));
  }
  setEnding(self, false);
  self.slLifted = [];
  self.runDue = [];
  // D2097: what the box shows of the first pass's end stays behind the thumbs as the music goes round (repeat-view.ts).
  const span = r.to - r.from;
  for (const m of self.marks) m.tick -= span;
  for (const p of self.pops) {
    p.tick -= span;
    if (p.from) p.from.tick -= span;
  }
  for (const b of self.bursts) for (const p of b.points) p.tick -= span;
  r.seam = null;
  r.pass = 2;
  self.now = self.tickAt(self.chip.heard());
}

/**
 * Stage three, when the second pass reaches the section's end (or the run is lost in it): its notes judged, then everything it earned
 * taken back (score, points, timing, touch, thumbs, ornaments) and the section's notes given back as the first pass left them, so
 * that the grade is the first pass's alone (D1079). Returns the tick a lost run counts as failed at: the section's end.
 */
export function repeatSettle(self: ProtoGame, failed: boolean): number {
  const r = self.rep!;
  // D2099: a first ending's notes have places of their own.
  const e = endingNow(self);
  if (!failed) {
    self.sweepMisses(Infinity, r.to);
    self.judgeEntries();
    self.judgeStrettos();
  }
  const first = r.s1 ?? new Map<string, number>();
  const groups = self.counterGroups();
  for (const path of new Set([...first.keys(), ...self.gradeCounters().keys()])) {
    const [g, k] = path.split("|");
    (groups[g] as Record<string, number>)[k] = first.get(path) ?? 0;
  }
  for (const { n, was: w } of r.notes) {
    for (const k of Object.keys(n) as (keyof LaneNote)[]) if (!(k in w)) delete (n as Partial<LaneNote>)[k];
    Object.assign(n, w);
  }
  for (const [k, p] of [...self.performed]) if (p.on >= r.from && p.on < r.to) self.performed.delete(k);
  for (const [k, p] of r.perf ?? []) if (p.on >= r.from && p.on < r.to) self.performed.set(inEnding(e, p) ? `${k}:first` : k, p);
  const keep = self.levels.filter((e, i) => i < r.levels || e.on < r.from || e.on >= r.to);
  self.levels.length = 0;
  self.levels.push(...keep);
  r.pass = 3;
  return r.to;
}

export function stopAll(self: ProtoGame) {
  // D1318: the recorded band stopped (a resume starts it again at the pause point); at the piece's end its last chord and the church
  // ring on (END_RING_S), a lost run fades over a second (as KIMIKO's track, D216).
  self.recBand?.stopAll(self.failedAt !== null ? 1 : self.now > self.end ? END_RING_S : 0.05);
  // D1360: and the player's prepared line (its last note lets go as an early lift does).
  self.prepLine?.stopAll(0.25);
  // D457: a take played back stopped with the rest.
  self.listen?.stopAll(self.chip.ctx.currentTime);
  for (const b of self.backing) b.stopAll(self.chip.ctx.currentTime);
  // D262: no line left to play on.
  self.loose = [];
  // D252: no coupling left on for the next game; the pedals' bourdons stopped.
  if (self.chip.coupling) self.chip.coupling = { up: 0, down: 0, split: 48 };
  for (const p of self.pedalList) for (const sd of p.sounds) sd.stop();
  for (const b of self.band) b.sd.stop();
  self.band = [];
  self.doublingsDue = [];
  for (const sd of self.pedalled) sd.stop();
  self.pedalled = [];
  for (const h of self.held.values()) for (const sd of [...h.sounds, ...(h.fx ?? [])]) sd.stop();
  self.held.clear();
  self.rings.clear();
  // D299: the player's notes on the schedule (BLUETOOTH MODE).
  for (const a of self.armed.values()) for (const sd of a.sounds) sd.stop();
  self.armed.clear();
}
