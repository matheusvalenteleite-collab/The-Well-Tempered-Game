/** Judging: the run's end, a note's verdict, the entries, the piece's end, the results. Moved out of ProtoGame (proto-game.ts) as functions of the engine (code audit, Phase 2, D1145): each body as before, `this` written `self`; the method a one-line call. */
import { type Run, runTrend } from "../runs.ts";
import { MECH, ownFreshSeconds } from "../mechanics.ts";
import { chordOf, release } from "../../touch/lanes.ts";
import { REVOKED_SPAN_S, STRAY_SPAN_S, WRONG_WORTH } from "../scoring.ts";
import type { Contact, KeyPress } from "./types.ts";
import { PAD_SPLIT, PRELUDE_TAP_MS, type RunResults, type Verdict } from "./scoring.ts";
import { contourOk, keyPlace, laneOk, stepNear, stepPitch } from "../protos.ts";
import type { LadderWhy } from "../run-log/events.ts";
import { ladderMove } from "../ladder-rule.ts";
import { pianoKey } from "../placed.ts";
import { ENTRY_POINTS } from "./constants.ts";
import type { Held } from "./held.ts";
import { accentHeld } from "../accent.ts";
import { type ArtFlash, CLEAN_INK, HELD_INK, holdBonus, releaseVerdict } from "../articulation.ts";
import { heldBounds, valueClass } from "../intention.ts";
import { scoreSheet } from "../score-sheet.ts";
import { barAt } from "../../touch/fugue.ts";
import { freeTally } from "../free-summary.ts";
import type { ProtoGame } from "../proto-game.ts";

/**
 * D332: RUN ✓ / RUN ✗: the landings over the run must travel its way, by the least-squares fit, at
 * least RUN TRAVEL rows (drawn rows, a staff step each) per step of the run's span. On RUN ✗ every note
 * of the run right only by the run rule is re-judged WRONG: its points taken back, a slip, told.
 */
export function runEnd(self: ProtoGame, k: number, run: Run) {
  const key = `${k}:${run.id}`;
  if (self.runTold.has(key)) return;
  self.runTold.add(key);
  const pts = self.runPts.get(key) ?? [];
  const notes = self.tracks[k].notes;
  const span = Math.abs(notes[run.last].step - notes[run.notes[0]].step);
  const row = self.rows?.rowH ?? MECH.ladderRowMin;
  const needPx = MECH.runTravelRows * span * row;
  const maxPx = MECH.runTravelMaxRows * span * row;
  const trend = runTrend(pts, run.dir, needPx, maxPx);
  // D369 (the owner: "we have made the game too easy with respect to fast passages … a little bit more
  // difficult … without simply reverting"): RUN ✓ also asks that at least RUN OWN SHARE of the run's notes
  // struck were right by the ladder's own rule (each thumb from its own last touch), not by the run's
  // leniency alone; otherwise RUN ✗ and the notes passed only by leniency are re-judged wrong.
  const struck = run.notes.filter((j) => notes[j].state === "hit").length;
  const lenient = run.notes.filter((j) => self.runAccepted.has(`${k}:${j}`)).length;
  const ownShare = struck ? (struck - lenient) / struck : 1;
  const tr = { ...trend, ok: trend.ok && ownShare >= MECH.runOwnShare - 1e-9 };
  self.tap?.({ kind: "run", tick: notes[run.last].on, track: k, i: run.last, dir: run.dir, notes: run.notes.length, touches: tr.n, slope: Number.isFinite(tr.slope) ? Math.round(tr.slope) : 0, travelPx: Math.round(tr.travelPx), needPx: Math.round(needPx), maxPx: Math.round(maxPx), ok: tr.ok, ownShare: Math.round(ownShare * 100) / 100 });
  const revoke = run.notes.filter((j) => self.runAccepted.has(`${k}:${j}`));
  for (const j of revoke) {
    const a = self.runAccepted.get(`${k}:${j}`)!;
    self.runAccepted.delete(`${k}:${j}`);
    if (tr.ok || notes[j].state !== "hit") continue;
    for (const q of chordOf(notes, j)) Object.assign(notes[q], { state: "miss", wrong: true });
    self.score -= a.pts + a.art + a.held;
    self.earned.notes -= a.pts;
    self.earned.articulation -= a.art;
    // Its legato counts and its HELD (and CLEAN) credit too.
    self.earned.held -= a.held;
    if (a.legatoOf) self.art.legatoOf--;
    if (a.legato) self.art.legato--;
    self.art.held -= a.heldN;
    self.art.heldOf -= a.heldOfN;
    self.art.clean -= a.clean;
    self.art.cleanOf -= a.cleanOf;
    if (a.perfect) self.perfects--;
    else self.goods--;
    self.hits--;
    self.slip(WRONG_WORTH, REVOKED_SPAN_S);
    // D445: the points taken back shown on the note (a run re-judged wrong).
    const back = Math.round(a.pts + a.art + a.held);
    if (back > 0) self.pops.push({ tick: notes[j].on, step: notes[j].step, text: `−${back}`, at: performance.now(), gold: false });
    self.tap?.({ kind: "revoked", tick: self.now, track: k, i: j, midi: notes[j].midi, side: a.side, pts: a.pts + a.art + a.held });
  }
}

/** Judges a touch or a key on note i: right, or what to sound instead. */
export function verdict(self: ProtoGame, i: number, at: { c?: Contact; key?: KeyPress }, k = 0): Verdict {
  const { notes, moves } = self.tracks[k];
  const n = notes[i];
  const chord = chordOf(notes, i).map((j) => notes[j]);
  const prev = self.before(i, k);
  const m = moves[i];
  const asked = (steps: number) => (prev >= 0 ? stepPitch(notes[prev].step + steps, notes[prev]) : undefined);
  // EASY: the time, or (D187) the way along the keys too.
  if (self.proto.id === "keys") {
    const lvl = self.o.easy ?? "timing";
    const code = at.key?.code;
    // D230, SCALE KEYS: every note its own key (the level ignored but TIMING: any key on time).
    const sk = self.scale;
    if (sk && lvl !== "timing" && code) return self.scaleVerdict(sk, i, code, prev);
    if (lvl === "timing" || !code || self.isFree(i, k)) return { ok: true };
    // D208, EXACT LANES: the planned lane's key (in any row: the rows give the dynamic), or for a repeat the space bar.
    if (lvl === "exact") {
      if (code === "Space") return m.dir === 0 || m.steps === 0 ? { ok: true } : { ok: false, wrong: asked(0), why: "gesture" };
      return keyPlace(code)?.col === self.lanes[i] ? { ok: true } : { ok: false, wrong: asked(m.dir === 0 ? 0 : -m.steps), why: "gesture" };
    }
    // D239: right in the planned lane (SPACE on a repeat), or only the right way from the last key.
    const col = keyPlace(code)?.col;
    const exact = code === "Space" ? m.dir === 0 || m.steps === 0 : col === self.lanesOf(k)[i];
    const graded = (): Verdict => ({ ok: true, lane: exact ? "exact" : "relative", at: col ?? self.lanesOf(k)[i] });
    // D252: with both hands each judged from its own last key.
    const prevKey = self.hands ? self.keyBy[k] : self.lastKey;
    if (!prevKey || exact) return graded();
    return contourOk(m, prevKey, code, lvl === "leaps") ? graded() : { ok: false, wrong: asked(m.dir === 0 ? 0 : -m.steps), why: "gesture" };
  }
  if (at.key?.midi !== undefined) {
    const k = at.key.midi;
    const ok = self.proto.id === "piano" ? chord.some((x) => x.midi === k) : chord.some((x) => Math.abs(stepNear(k, x) - x.step) <= 1);
    return ok ? { ok } : { ok, wrong: k, why: "gesture" };
  }
  if (at.key?.move) {
    const mv = at.key.move;
    if (m.size < 0) return { ok: true };
    // A third takes the step or the leap (D184).
    const ok = mv.dir === m.dir && (m.dir === 0 || m.size === 2 || mv.big === m.size >= 3);
    return ok ? { ok } : { ok, wrong: asked(mv.dir * (mv.big ? 3 : 1)), why: "gesture" };
  }
  const c = at.c!;
  switch (self.proto.id) {
    case "ladder": {
      // D296: relative only (the owner: "the player is not expected to meet the narrow absolute coordinates
      // of the note … we need to allow the whole of the buttons to have more relevance"). Where a note is
      // drawn no longer bounds the touch (D181 had a window of five rows, at least 90 px, round it: under
      // half the bar, following the drawn tune). Each thumb is judged by its own moves:
      //  · from its last touch: a repeat about level; a step not clearly the wrong way (D289's row of
      //    leeway: a landing scatters as far as a step is drawn); a third or more a clear move the right way;
      //  · and the line's travel: from its latest touch a fourth or more away in the tune (within
      //    OWN_FRESH_S), a clear move the right way, so a run of steps must climb or fall with the hand;
      //  · against the bar's end (EDGE_SHARE of its height), a thumb that travelled there and can go no
      //    further may stay there.
      // A thumb's first touch, or its first after a pause or a slide, is free: it sets where it is.
      self.runOnly = false;
      if (!self.rows) return { ok: true };
      // D342, THE MANUAL's first lesson (I.1, the pulse): EASY "timing" on LADDER: the height not judged
      // (a lesson-only lens; the game never sets it: easyOf gives LADDER "direction").
      if (self.o.easy === "timing") {
        self.ladderWhy = { ref: "free", freeWhy: "first touch" };
        return { ok: true };
      }
      const R = self.ladderRow;
      const asked = stepPitch(self.rows.stepAt(c.y), n);
      // D317: the lab's parameters (MECH: by default D286's, D289's and D296's constants), and why (the tap).
      const fresh = (t?: { tick: number; moved?: boolean }) => !!t && !t.moved && self.now - t.tick <= ownFreshSeconds(self.beat / (self.tps * self.rate(t.tick))) * self.tps * self.rate(t.tick);
      const own = self.lastBySide[c.side];
      if (m.size < 0 || !own || !fresh(own)) {
        self.ladderWhy = { ref: "free", freeWhy: m.size < 0 ? "first note" : !own ? "first touch" : own.moved ? "moved since" : "too old" };
        return { ok: true };
      }
      const edge = MECH.edgeShare * c.h;
      const back = (self.trailBySide[c.side] ?? []).filter((t) => fresh(t) && t !== own);
      // At the end it climbed (or fell) to: a thumb that travelled there may stay (one that started there has no further to come from).
      const arrived = (dir: number) => back.some((t) => (dir > 0 ? t.y > edge + 2 * R : t.y < c.h - edge - 2 * R));
      const pinned = (from: number, dir: number) => arrived(dir) && (dir > 0 ? from <= edge && c.y <= edge : from >= c.h - edge && c.y >= c.h - edge);
      let why: LadderWhy = { ref: "own", rowPx: R };
      const clear = (from: { y: number; step: number }, travel = false) => {
        const steps = n.step - from.step;
        const done = (ok: boolean, rule: LadderWhy["rule"], needPx?: number) => {
          if (travel) why.travel = { steps, movedPx: from.y - c.y, needPx: needPx ?? 0, ok };
          else why = { ref: "own", steps, movedPx: from.y - c.y, rowPx: R, rule, needPx };
          return ok;
        };
        // D414: the rows as drawn (ladder-rule.ts): the same row, stay; a row or two, not clearly the wrong way.
        if (steps !== 0 && pinned(from.y, Math.sign(steps))) return done(true, "edge");
        // From the last touch a fourth or more, a clear move (half a row); the line's travel over a fourth
        // or more, a move the right way (a quarter row: drawn steps are 8 px apart and a landing scatters
        // about as much, so a third's travel cannot be told from the scatter).
        const r = ladderMove(steps, from.y - c.y, R, travel);
        return done(r.ok, r.rule, r.needPx);
      };
      let ok = clear(own);
      if (ok) {
        // The line's travel: from this thumb's latest touch a fourth or more away in the tune.
        const far = [...back].reverse().find((t) => Math.abs(n.step - t.step) >= 3);
        if (far) ok = clear(far, true);
      }
      // D318 (the lab's "either", off by default): in a slur the player may place the next thumb from the note
      // the other still holds ("up from the note I'm holding"): plainly the right way from where that thumb
      // struck it (no leeway the wrong way, a quarter row the right way; a repeat within a row). It lets a
      // random tap pass far more often (simulated: 40% right → 64%), so it is the owner's to try.
      if (!ok && MECH.directionRef === "either" && prev >= 0)
        for (const o of self.held.values()) {
          if (o.k !== k || o.side === c.side || !chordOf(notes, prev).includes(o.note)) continue;
          const steps = n.step - notes[o.note].step;
          const moved = o.ay - c.y;
          if (steps === 0 ? Math.abs(moved) <= R : moved * Math.sign(steps) >= 0.25 * R) (ok = true), (why = { ref: "held", steps, movedPx: moved, rowPx: R, rule: steps === 0 ? "repeat" : "leap", needPx: steps === 0 ? R : 0.25 * R });
        }
      // D332, RUNS "lenient" (the lab's; the game strict): inside a fast stepwise run a landing the strict
      // rule refuses is still right if it goes the run's way, or level within the step leeway, from EITHER
      // thumb's last touch (the own thumb's rule without the line's travel too). Such a note is the run's
      // to answer for: should the run's trend fail at its end (runEnd), it is re-judged wrong.
      const run = self.runAt(k, i);
      if (run && ok) why = { ...why, run: { dir: run.dir, from: "strict" } };
      else if (run) {
        const lee = MECH.stepLeewayRows * R;
        const wayOf = (from: { y: number }) => (from.y - c.y) * run.dir;
        const other = self.lastBySide[c.side === "left" ? "right" : "left"];
        const ownOk = clear(own) || wayOf(own) >= -lee;
        // D369: from the other thumb's last touch only where RUN: EITHER THUMB is on (off: the game's, from 1.77).
        const otherOk = MECH.runOtherThumb && !!other && fresh(other) && wayOf(other) >= -lee;
        ok = ownOk || otherOk;
        self.runOnly = ok;
        const from = ownOk ? own : otherOk ? other! : own;
        why = { ref: "own", steps: n.step - from.step, movedPx: from.y - c.y, rowPx: R, rule: "run", needPx: lee, run: { dir: run.dir, from: ownOk ? "own" : otherOk ? "other" : "none" } };
      }
      self.ladderWhy = why;
      return ok ? { ok } : { ok, wrong: asked, why: "gesture" };
    }
    case "piano": {
      const key = pianoKey(self.kb, c.x / c.w, c.y / c.h);
      return chord.some((x) => x.midi === key) ? { ok: true } : { ok: false, wrong: key, why: "gesture" };
    }
    case "arrows":
      // A click, not a key: the time only.
      return { ok: true };
    case "highway":
    case "subject": {
      // D207: EASY on a phone: the lane tapped, judged as the keys are (D187), by lanes.
      const lvl = self.o.easy ?? "timing";
      if (lvl === "timing" || self.isFree(i, k)) return { ok: true };
      // D254: with both hands a touch over the line counts as its hand's nearest lane.
      const r = self.hands ? self.laneRegion(k) : { from: 0, count: self.laneCount };
      const lane = self.handLane(k, self.laneOfX(c.x, c.w));
      if (lvl === "exact") return lane === self.lanesOf(k)[i] ? { ok: true } : { ok: false, wrong: asked(m.dir === 0 ? 0 : -m.steps), why: "gesture" };
      // D217: each row (SUBJECT's two lines in a stretto) judged from its own last lane.
      const last = self.line || self.hands ? self.laneBy[k] : self.lastLane;
      // D239: the planned lane, or only the right way from the last. D252: the row too, where the
      // arc asks for rows (the repeat on the lower row): the wrong row is only the right way.
      const rowRight = !self.arc?.rows || (c.y >= c.h - PAD_SPLIT ? 1 : 0) === self.rowOf(i, k);
      const graded: Verdict = { ok: true, lane: lane === self.lanesOf(k)[i] && rowRight ? "exact" : "relative", at: lane };
      // D252: the planned lane is always right (a hand's few lanes cannot always skip one for a leap).
      if (last < 0 || lane === self.lanesOf(k)[i]) return graded;
      // D260: a hand of three lanes or fewer (both hands on a phone): any of its lanes is right (only
      // the planned one fully); a neighbouring lane was a WRONG and a slip, too harsh for so few lanes.
      if (self.hands && r.count <= 3) return graded;
      return laneOk(m, last - r.from, lane - r.from, lvl === "leaps", r.count) ? graded : { ok: false, wrong: asked(m.dir === 0 ? 0 : -m.steps), why: "gesture" };
    }
  }
}

/** The entries of the subject in the voices played: captured once every note of one is played right; lost at a slip. */
export function judgeEntries(self: ProtoGame) {
  // D445: every entry pays by the share of its notes right, once all of them are judged (no all-or-nothing).
  for (const e of self.entries) {
    if (e.paid !== undefined) continue;
    const ns = (self.line ? self.tracks.flatMap((t) => t.notes.filter((n) => n.voice === e.voice)) : self.tracks[e.k].notes).filter((n) => !n.ride && e.ons.includes(n.on));
    if (!ns.length || ns.some((n) => n.state === "pending")) continue;
    e.paid = ns.filter((n) => n.state === "hit").length / ns.length;
    const pts = Math.round(ENTRY_POINTS * e.paid * self.mult);
    if (pts > 0) self.earn("subjects", pts), self.pops.push({ tick: e.on, step: ns[0].step, text: `+${pts}`, at: performance.now(), gold: e.paid === 1 });
  }
  for (const e of self.entries) {
    if (e.state !== "open") continue;
    // D191: the riding notes are not the player's to capture.
    // D217: SUBJECT's entry over both lines (its older part may go on in the lower row).
    const notes = (self.line ? self.tracks.flatMap((t) => t.notes.filter((n) => n.voice === e.voice)) : self.tracks[e.k].notes).filter((n) => !n.ride && e.ons.includes(n.on));
    if (notes.some((n) => n.state === "miss")) {
      e.state = "lost";
      if (self.isBoss(e)) self.banner = { text: "THE BOSS GOT AWAY", at: performance.now() };
      continue;
    }
    if (notes.length && notes.every((n) => n.state === "hit")) {
      e.state = "captured";
      // D445: its points paid above, by its share (the whole of them here).
      // D186: it bursts; the voice's last entry is its BOSS.
      const boss = self.isBoss(e);
      self.bursts.push({ at: performance.now(), points: notes.map((n) => ({ tick: n.on, step: n.step })), boss });
      if (self.bursts.length > 8) self.bursts.shift();
      // ORGANO PLENO until the next entry, in any voice.
      // (the first entry still to come: the next has often begun before this one ends)
      const next = self.f.entries.map((x) => x.on).filter((on) => on > self.now).sort((a, b) => a - b)[0];
      self.plenoUntil = next ?? self.f.length;
      self.banner = { text: boss ? "BOSS DEFEATED!" : "ORGANO PLENO!", at: performance.now() };
    }
  }
}

/** D218: the end of a note struck right (let go, given way to the next, or held into a rest), judged once. */
export function judgeEnd(self: ProtoGame, h: Held, off: number) {
  h.open = false;
  const notes = self.tracks[h.k].notes;
  const i = h.note;
  const n = notes[i];
  if (!n || n.state !== "hit") return;
  release(notes, i, off);
  self.lastOff = { k: h.k, i, tick: off };
  const { riders, rest } = self.after(i, h.k);
  const len = self.msOf(n.on, n.on + n.dur);
  // D338: the reading's accent: struck on time or leaned, not joined from the note before, and held.
  if (h.wantAccent) {
    const wa = h.wantAccent;
    const held = MECH.glenn ? null : accentHeld(self.msOf(n.on, off), len, { riders, short: h.wantShort });
    h.wantAccent = undefined;
    const settle = () => self.styled((wa.why ?? held) === null, performance.now(), "ACCENT ✓");
    // D425: a strike still being read (a note let go within a few ms): its verdict once read.
    if (wa.pending) wa.then = settle;
    else settle();
  }
  if (riders) return;
  // D261: a prelude's tap (no tail) is not judged for its release.
  if (self.f.kind === "prelude" && len < PRELUDE_TAP_MS) return;
  const restMs = rest >= self.beat / 4 ? self.msOf(n.on + n.dur, n.on + n.dur + rest) : 0;
  // D325: HELD's bounds by the player's touch on notes of this value.
  const r = releaseVerdict(len, self.msOf(n.on, off), restMs, heldBounds(self.sense.touchFor(valueClass(n.dur, self.beat)) ?? self.sense.touch));
  const at = performance.now();
  // D272: a note the reading wants short: let go early it is right (no SHORT), held it is not.
  if (h.wantShort) {
    h.wantShort = false;
    const short = self.msOf(n.on, off) < len * 0.6;
    self.styled(short, at, "SHORT ✓");
    if (short) return;
  }
  const step = Math.max(...chordOf(notes, i).map((j) => notes[j].step));
  if (r.rest === "over") {
    // Held through the rest: the crowd cools, the chain is broken (no slip: the note was right).
    self.art.cleanOf++;
    self.chain = 0;
    self.hearCrowd(0.5, STRAY_SPAN_S, true);
    self.flash = { text: "REST!", at, good: false, kind: "rest" };
    return;
  }
  let pts = 0;
  let word: ArtFlash | null = null;
  // D332: a note right by the run rule alone: its end's credit kept aside too, should the run fail.
  const ra = self.runAccepted.get(`${h.k}:${i}`);
  const art0 = { held: self.art.held, heldOf: self.art.heldOf, clean: self.art.clean, cleanOf: self.art.cleanOf };
  if (r.hold !== "none") self.art.heldOf++;
  if (r.hold === "short") {
    /* D445: TOO SOON: no cost to the crowd (the note was right). */
    // D419 (the audit): the fault is TOO SOON, so SHORT means one thing (the dot, lift early, done right: SHORT ✓).
    word = { text: "TOO SOON", at, good: false, kind: "short" };
  } else if (r.hold === "held") {
    self.art.held++;
    pts += holdBonus(n.dur / self.beat) * self.mult;
    word = { text: "HELD", at, good: true, kind: "held" };
  }
  if (r.rest !== "none") {
    self.art.cleanOf++;
    self.art.clean++;
    if (r.rest === "clean" && r.hold !== "short") {
      pts += self.mult;
      word = { text: word ? "HELD · CLEAN" : "CLEAN", at, good: true, kind: "clean" };
    }
  }
  if (ra) {
    ra.held += pts;
    ra.heldN += self.art.held - art0.held;
    ra.heldOfN += self.art.heldOf - art0.heldOf;
    ra.clean += self.art.clean - art0.clean;
    ra.cleanOf += self.art.cleanOf - art0.cleanOf;
  }
  if (pts) {
    self.earn("held", pts);
    self.pops.push({ tick: n.on + n.dur, step, text: `+${pts}`, at, gold: false, ink: word?.kind === "clean" ? CLEAN_INK : HELD_INK });
  }
  if (word) self.flash = word;
  if (self.tap && word) self.tap({ kind: "release", tick: off, track: h.k, i, side: h.side, word: word.text, heldMs: self.msOf(n.on, off), lenMs: len });
}

export function results(self: ProtoGame): RunResults {
  const r = { right: 0, wrong: 0, missed: 0, stray: self.stray, of: 0, score: Math.floor(self.score), grade: "", captured: self.entries.filter((e) => e.state === "captured").length, entries: self.entries.length, maxStreak: self.maxStreak };
  for (const { notes } of self.tracks)
    notes.forEach((n, i) => {
      // D191: the riding notes are not counted.
      if ((i > 0 && notes[i - 1].on === n.on) || n.ride) return;
      // A failed run: only the notes before the end count.
      if (self.failedAt !== null && n.on > self.failedAt) return;
      r.of++;
      if (n.state === "hit") r.right++;
      else if (n.wrong) r.wrong++;
      else r.missed++;
    });
  const failed = self.failedAt !== null;
  const art = { ...self.art, touch: self.sense.touch };
  const progress = failed ? self.progressAt(self.failedAt as number) : 1;
  const sheet = scoreSheet({ ...r, art, earned: { ...self.earned }, perfects: self.perfects, goods: self.goods, failed, progress, style: { ...self.style }, asked: Object.values(self.styleBy).reduce((a, b) => ({ hit: a.hit + b.hit, of: a.of + b.of }), { hit: 0, of: 0 }), graces: { ...self.graces }, entryShares: self.entryShares() });
  // D445: the grade follows from the performance alone.
  r.grade = sheet.grade;
  const lens = self.lens?.stats({ ...r, art, thumbs: self.thumbs });
  return { ...r, ...(lens ? { lens } : {}), art, lanes: { ...self.laneTally }, failedBar: failed ? barAt(self.f, self.failedAt as number) : null, lastBar: barAt(self.f, self.span().end - 1), progress, sheet, thumbs: { ...self.thumbs }, levels: [...self.levels], slides: self.slides, shakes: { ...self.shakes }, free: freeTally([...self.performed.values()].filter((p) => p.free).map((p) => p.kind)), report: self.report(r) };
}
