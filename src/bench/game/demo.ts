/** The demo: its run and its plan. Moved out of ProtoGame (proto-game.ts) as functions of the engine (code audit, Phase 2, D1145): each body as before, `this` written `self`; the method a one-line call. */
import { BAR } from "../protos.ts";
import type { Side } from "../../touch/thumbs.ts";
import { strengthOf } from "../../touch/touch-expr.ts";
import { acrossBar, type Touch } from "../fingering.ts";
import { DEMO_SLIDE_FPS, DEMO_SLIDE_FROM, SLIDE_MIN_PX } from "./constants.ts";
import { MECH } from "../mechanics.ts";
import { strongBeat } from "../intention.ts";
import type { ProtoGame } from "../proto-game.ts";

export function demoRun(self: ProtoGame) {
  if (!self.rows) return;
  if (!self.demoQueue) {
    const W = 1000;
    const H = 400;
    const bw = W * BAR;
    // D315: a loudness's place across follows the strong side (STRONG_SIDE: by the box now), as the bars read it.
    const xOf = (side: Side, d: number) => (side === "left" ? bw * (1 - strengthOf(acrossBar(d))) : W - bw + bw * strengthOf(acrossBar(d)));
    const q: { tick: number; act: () => void }[] = [];
    let parent = -1;
    let y = 0;
    const plan = self.demoPlan();
    const demoNotes = self.tracks[0].notes;
    plan.forEach((t, p) => {
      const id = 90000 + p;
      if (t.slid && parent >= 0) {
        const pid = 90000 + parent;
        const side = plan[parent].side;
        // D426: the slide a visible, gradual move from the departure row to the arrival row over the last
        // part of the time between the notes (from DEMO_SLIDE_FROM of it), a move about every frame
        // (DEMO_SLIDE_FPS: 3 to 24 of them), arriving on the note's time: the gesture seen, D424's
        // portamento heard (it was one jump to the note). D438 (D414, D486): to the next note's block as
        // drawn, in the thumb's own frame (its offset from the note it landed on kept); D486's rule sounds it
        // as the move passes halfway (in its phase, from the note's opening: slide-rule.ts), the move then
        // carried on to the block, never past it (no TOO FAR); the slide's sound by slideSoundFor (slideColour,
        // or D424's portamento along the move).
        const prevOn = plan[p - 1].on;
        const from = prevOn + DEMO_SLIDE_FROM * (t.on - prevOn);
        const steps = Math.max(3, Math.min(24, Math.round(((t.on - from) / (self.tps * self.rate(t.on))) * DEMO_SLIDE_FPS)));
        const way: { y0?: number } = {};
        for (let k = 1; k <= steps; k++)
          q.push({
            tick: k === steps ? t.on : from + ((t.on - from) * k) / steps,
            act: () => {
              // D289: a slide goes to the note's own height (at least SLIDE_MIN_PX), always the way the line goes (D271: one way).
              way.y0 ??= y;
              // D414: to the note's block as drawn (its shift included), the thumb's offset from the block it landed on kept (D486's frame).
              const prev = plan[p - 1];
              const off = way.y0 - self.drawnY({ step: prev.step, midi: demoNotes[prev.i]?.midi ?? 0 });
              const want = self.drawnY({ step: t.step, midi: demoNotes[t.i]?.midi ?? 0 }) + off;
              const dir = t.step > plan[p - 1].step ? -1 : 1;
              const to = way.y0 + dir * Math.max(SLIDE_MIN_PX, dir * (want - way.y0));
              y = way.y0 + ((to - way.y0) * k) / steps;
              self.move(pid, { side, x: xOf(side, t.d), y, w: W, h: H }, performance.now());
            },
          });
        return;
      }
      parent = p;
      // D425: his accents struck hard (a synthetic strength, as a phone would read it), the rest softly.
      // D506: only with the Lab's hard tap on; off (the game's), he lands them in the strong zone, as a player does.
      const strike = !MECH.hardTap ? undefined : self.asksAccent(0, t.i) ? 1 : 0.25;
      q.push({ tick: t.land ?? t.on, act: () => ((y = self.drawnY({ step: t.step, midi: demoNotes[t.i]?.midi ?? 0 })), self.down(id, { side: t.side, x: xOf(t.side, t.d), y, w: W, h: H, strike }, performance.now())) });
      if (t.shake) {
        const sh = t.shake;
        // D353: the legs as quick as the contour reader asks (each within half its mordent leg), from the landing.
        const span = Math.max(self.f.tpq / 8, (t.off - t.on) * 0.6);
        const leg = Math.min(span / (sh.need + 1), self.ticksOf(0.5 * self.shakeTh().Lm, t.on));
        for (let m = 1; m <= sh.need; m++)
          q.push({ tick: t.on + leg * m, act: () => self.move(id, { side: t.side, x: xOf(t.side, t.d), y: self.drawnY({ step: t.step, midi: demoNotes[t.i]?.midi ?? 0 }) - (m % 2 ? sh.first : 0) * self.ladderRow, w: W, h: H }, performance.now()) });
      }
      const offTick = Math.max(...plan.filter((x, j) => j >= p && (j === p || (x.slid && x.side === t.side && plan.slice(p + 1, j + 1).every((z) => z.slid)))).map((x) => x.off));
      q.push({ tick: offTick, act: () => self.up(id, performance.now()) });
    });
    self.demoQueue = q.sort((a, b) => a.tick - b.tick);
  }
  while (self.demoQueue.length && self.demoQueue[0].tick <= self.now) self.demoQueue.shift()!.act();
}

/**
 * D342, THE MANUAL's demonstrations (Options.demoStyle): the plan as Herr Bach plays it. "one-thumb":
 * every note by the right thumb, each let go a moment before the next; "prepared": where a note is
 * joined to the one before and taken by the other thumb, that thumb lands early, a third of the way
 * from the note before (resting PREPARED on it, D334), and the thumb holding the note before lifts
 * exactly at the note's time: the pull-off sounds it; "held": every note before a rest held to its end.
 */
export function demoPlan(self: ProtoGame): (Touch & { land?: number })[] {
  const plan = self.plan.map((t) => ({ ...t })) as (Touch & { land?: number })[];
  const style = self.o.demoStyle;
  if (style === "one-thumb")
    plan.forEach((t, p) => {
      t.side = "right";
      const next = plan[p + 1];
      if (next && !next.slid) t.off = Math.min(t.off, next.on - Math.max(self.f.tpq / 16, self.secT(0.07, next.on)));
    });
  // D364, "appoggiatura": prepared throughout (as "prepared"), and where a note takes the hold-over
  // (holdOverAt) the thumb on the note before holds it past the beat to the textbook half of the note
  // (C. P. E. Bach, I.2.2 §11) before it lifts: the appoggiatura, resolved by the pull-off.
  if (style === "appoggiatura") {
    const notes = self.tracks[0].notes;
    plan.forEach((t, p) => {
      const prev = plan[p - 1];
      if (!prev || t.slid || prev.slid || prev.side === t.side || prev.off < t.on || t.shake) return;
      // Down once this thumb has let go of its own last note (held over, it lifts late).
      const mine = plan.slice(0, p - 1).filter((x) => x.side === t.side && !x.slid).at(-1);
      t.land = Math.max(prev.on + (t.on - prev.on) / 20, mine ? mine.off + self.f.tpq / 16 : -Infinity);
      if (t.land >= t.on) t.land = undefined;
      prev.off = self.holdOverAt(0, t.i) && t.land !== undefined ? t.on + 0.5 * notes[t.i].dur : t.on;
      if (prev.off > t.on) t.off = Math.max(t.off, prev.off + self.f.tpq / 8);
    });
  }
  if (style === "prepared")
    plan.forEach((t, p) => {
      const prev = plan[p - 1];
      if (!prev || t.slid || prev.slid || prev.side === t.side || prev.off < t.on || t.shake) return;
      // As the owner's hands do (D334): down a moment after the other thumb's strike, resting till its lift.
      t.land = prev.on + (t.on - prev.on) / 20;
      prev.off = t.on;
    });
  if (style === "held") {
    const notes = self.tracks[0].notes;
    plan.forEach((t, p) => {
      const next = plan[p + 1];
      const end = t.on + notes[t.i].dur;
      if (!t.slid && (!next || next.on >= end)) t.off = Math.max(t.off, end - self.f.tpq / 32);
    });
  }
  // D359: the three touches at set holds, each note joined in the score let go at its share of the time to the next.
  const HOLD = { legato: 1.06, ordinary: 0.76, detached: 0.42 } as const;
  if (style === "legato" || style === "ordinary" || style === "detached") {
    const notes = self.tracks[0].notes;
    plan.forEach((t, p) => {
      const next = plan[p + 1];
      if (!next || t.slid || next.slid || next.on > t.on + notes[t.i].dur) return;
      t.off = style === "legato" ? Math.max(next.on + self.f.tpq / 32, t.on + HOLD.legato * (next.on - t.on)) : t.on + HOLD[style] * (next.on - t.on);
    });
  }
  // D359: the reading's accents made as they are judged. D385: weight on time: landed in the strong zone
  // (accent.ts accentWeighted), on the beat; no silence before, no lean (D338's way only under CLASSIC).
  if (style === "accent" && self.o.reading) {
    const idx = self.readingIndex();
    const rd = self.o.reading;
    const notes = self.tracks[0].notes;
    const gapAt = (on: number) => (0.04 * self.tps * self.rate(on)) | 0;
    plan.forEach((t, p) => {
      const gap = gapAt(t.on);
      const place = idx.get(`0:${notes[t.i].on}`);
      if (place === undefined || !rd.notes[place]?.accent || t.slid) return;
      if (MECH.glenn) {
        t.d = 0.9;
        return;
      }
      const prev = plan[p - 1];
      if (prev && prev.off > t.on - gap) prev.off = Math.max(prev.on + (t.on - prev.on) * 0.5, t.on - gap);
      const next = plan[p + 1];
      t.off = Math.max(t.off, Math.min(t.on + 0.92 * notes[t.i].dur, next ? next.on - gap : Infinity));
    });
  }
  // D359: expressive time as Herr Bach shows it: a strike late by the middle of what D325b allows
  // (PERFECT's reach to the grace's bound), where the grace is the manner's: a strong beat leaned on, a
  // breath after a rest or a cadence, the close broadened; the next note back on the pulse.
  if (style === "lean" || style === "breath" || style === "broaden") {
    const want = style === "lean" ? "agogic" : style;
    const tickPerMs = self.tps / 1000;
    const perMsAt = (on: number) => tickPerMs * self.rate(on);
    plan.forEach((t, p) => {
      if (t.slid || p === 0) return;
      const gr = self.graceFor(0, t.i);
      if (gr.why !== want || (style === "lean" && !strongBeat(self.f, t.on))) return;
      const perf = self.relAt(MECH.perfectMs, 0, t.i);
      if (gr.ms < perf + 20) return;
      const late = (perf + gr.ms) / 2;
      t.land = t.on + late * perMsAt(t.on);
      t.off = Math.max(t.off, t.land + self.f.tpq / 8);
      // The note before held on to the late strike where it was joined (the lean is in time, not a gap).
      const prev = plan[p - 1];
      if (style === "lean" && prev.off >= t.on) prev.off = t.land;
    });
  }
  return plan;
}
