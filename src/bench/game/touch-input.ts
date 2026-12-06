/** The thumbs: down, strike, move, up; preparations, holds and slurs. Moved out of ProtoGame (proto-game.ts) as functions of the engine (code audit, Phase 2, D1145): each body as before, `this` written `self`; the method a one-line call. */
import { type Contact, type KeyPress, SWOOSH_PX, SWOOSH_V } from "./types.ts";
import type { Held } from "./held.ts";
import { PAD_SPLIT, SWEEP_STEP } from "./scoring.ts";
import { bowedNow, BowHand, freeBowNow } from "../bowing.ts";
import { keysFreed, keysMoreNow, keysNow, keysShake, keysSide, keysWritten } from "./thumb-keys-play.ts";
import { AUDIBLE_BOW, relaxDb } from "../../touch/bow.ts";
import { BAR, dynamic, levelOf } from "../protos.ts";
import { MECH } from "../mechanics.ts";
import { fxNow, GuitarHand, guitarNow } from "../guitaring.ts";
import { handsNow, SynthHand } from "../synthing.ts";
import { voicing } from "../../touch/chip.ts";
import { StrikeSlot } from "../../touch/hard-tap.ts";
import { chordOf, strike, strikeNext, windowOf } from "../../touch/lanes.ts";
import { STRAY_SPAN_S, STRAY_WORTH } from "../scoring.ts";
import { HOLD_MAX, PREP_FRAME_MS } from "./constants.ts";
import { holdValue, TOUCH_NEUTRAL } from "../../touch/touch-expr.ts";
import { ShakeReader } from "../../touch/free-ornament.ts";
import { slideWay } from "../ladder-rule.ts";
import { SLIDE } from "../slide-rule.ts";
import { touchFamily } from "../glenn.ts";
import { preset } from "../../touch/sound.ts";
import { legatoGapMs } from "../articulation.ts";
import type { ProtoGame } from "../proto-game.ts";
import { relandStart } from "./reland.ts";

export function down(self: ProtoGame, id: number, c: Contact, ts: number) {
  if (self.pausedAt !== null) return;
  self.evTs = ts;
  if (self.held.has(id)) self.up(id, ts);
  // D290: the play area's width, for the report (was set only on the road: "screen 1 px").
  self.touchW = c.w;
  if (self.road && self.pedalTake(id, self.laneOfX(c.x, c.w))) return;
  self.finalStrike(id, ts);
  c = { ...c, side: self.thumbSide(c) };
  const d = self.dynamicAt(c);
  const h: Held = { across: c.x / Math.max(1, c.w), side: c.side, k: self.line ? self.rowTrack(c, ts) : self.hands && self.road ? self.touchTrack(self.laneOfX(c.x, c.w), ts) : self.trackOf(c.side), x0: c.x, ax: c.x, ay: c.y, note: -1, chord: [], sounds: [], midi: 0, cell: self.cellAt(c), d0: d, trail: [{ t: ts, y: c.y }], t0: ts, row: c.y >= c.h - PAD_SPLIT ? 1 : 0 };
  // D311: where across it landed (the attack); BLUETOOTH MODE's next notes of the voice take it too.
  h.land = self.landAt(c);
  // D1055 (MECH.bow): the thumb's bow from its landing (its place along its own bar, in px).
  // D1470 (THE FREE BOW): a détaché note starts at its line's level, drifting back to today's since its last note let go.
  if (bowedNow() && self.proto.layout === "bars") {
    const lb = freeBowNow() ? self.lastBow[h.k] : undefined;
    h.bow = new BowHand(self.evMs(), h.land * c.w * BAR, c.w * BAR, null, freeBowNow() ? (lb?.rested && AUDIBLE_BOW.on ? 0 : relaxDb(lb?.db ?? 0, lb ? self.evMs() - lb.ms : 0)) : undefined, c.side, self.tracks[h.k]?.voice === self.f.voices.length - 1);
  }
  // D1061 (MECH.guitar): the thumb's pick and bend from its landing (strength across its bar).
  if (MECH.guitar && self.proto.layout === "bars" && guitarNow(voicing(self.tracks[h.k].voice, self.f.voices.length, true).patch)) h.guitar = new GuitarHand(self.evMs(), h.land, c.w * BAR, fxNow(voicing(self.tracks[h.k].voice, self.f.voices.length, true).patch));
  // D1158 (MECH.synth): the thumb's flick, push and shake on a synthesizer's or chip's note (synthing.ts).
  if (MECH.synth && self.proto.layout === "bars" && handsNow()) h.synth = new SynthHand(self.evMs(), h.land, c.w * BAR);
  // D1308 (trial): on CAPELLA's singers (Patch.vox) the same push bends the player's sung vowel (vox-bend.ts; flick and shake nothing).
  else if (self.proto.layout === "bars" && voicing(self.tracks[h.k].voice, self.f.voices.length, true).patch?.vox) h.synth = new SynthHand(self.evMs(), h.land, c.w * BAR);
  self.lastLand[h.k] = h.land;
  self.landNow[c.side] = h.land;
  // D425: the strike's strength, given (the demonstration) or read from the motion sensor just after the touchdown.
  h.strike = new StrikeSlot(c.strike !== undefined ? Math.max(0, Math.min(1, c.strike)) : self.strikes ? undefined : null);
  if (h.strike.value === undefined) {
    const slot = h.strike;
    self.strikes!.read(ts, (s) => slot.set(s));
  }
  self.held.set(id, h);
  self.strikeWith(id, h, ts, { c }, d);
  // HIGHWAY: where the hand is now.
  if (self.road) (self.lastLane = self.laneBy[h.k] = self.handLane(h.k, self.laneOfX(c.x, c.w))), (self.touchW = c.w);
}

export function strikeWith(self: ProtoGame, id: number, h: Held, ts: number, at: { c?: Contact; key?: KeyPress }, d: number) {
  self.trillNext = !!at.key?.trill;
  const notesK = self.tracks[h.k].notes;
  const tk = self.tickOf(ts);
  // A pitched key (PIANO, MIDI): the note of that pitch in the window first, else the nearest in time
  // (D184: a right key a little late took the next note, and both were lost).
  const key = at.key?.midi;
  // D318: the other thumb lands while one waits for its note: that note's moment has come (it is struck
  // first, and this touch is for what follows).
  if (at.c && self.proto.id === "ladder") for (const [wid, w] of self.held) if (w !== h && w.wait && !w.wait.prep && w.k === h.k && w.side !== h.side) self.strikeWaiting(wid, w, false);
  // D325b: a strong beat's or a dissonance's window leans late (an agogic delay), the next note's giving way.
  const wo = self.leanOpt(h.k);
  // D488: a landing far from the coming note's row, inside its early window after a rest, may be a slide-in's (it waits; struck from its landing if it does not slide).
  if (key === undefined && at.c && self.slideInStart(h, at.c, tk, true)) return;
  // D491: a note already due when the game was paused is judged from the pause point.
  const tj = self.overdueTick(h.k, tk);
  let i = key !== undefined ? strike(notesK, tj, wo, (j) => chordOf(notesK, j).some((x) => notesK[x].midi === key)) : -1;
  if (i < 0) i = strike(notesK, tj, wo);
  if (i < 0 && at.c && self.slideTaken(id, h, at.c, tk)) return;
  if (i < 0 && MECH.slurNext && self.proto.id === "ladder" && at.c) {
    const sl = self.slurNext(id, h, at.c, tk);
    if (sl && tk >= sl.open) {
      i = sl.i;
      for (const j of chordOf(notesK, i)) if (notesK[j].state === "pending") Object.assign(notesK[j], { state: "hit", at: tk });
    } else if (sl) {
      // Down early: it waits for its note; the thumb holding gives way already (no slide, no shake).
      h.wait = { i: sl.i, open: sl.open, lift: notesK[sl.i].on - windowOf(notesK, notesK[sl.i], wo).early, c: at.c };
      for (const [hid, o] of self.held) if (hid !== id && o.k === h.k) o.handed = true;
      self.diagCounts.WAIT = (self.diagCounts.WAIT ?? 0) + 1;
      self.tap?.({ kind: "wait", tick: tk, track: h.k, i: sl.i, side: h.side, earlyMs: Math.round(self.msOf(tk, self.tracks[h.k].notes[sl.i].on)) });
      return;
    }
  }
  if (i >= 0) for (const j of chordOf(notesK, i)) notesK[j].via ??= "touch";
  // D217: in a stretto, a note is right only in its row: the other row's note, struck here, is wrong.
  if (i < 0 && self.line && self.tracks.length > 1) {
    const o = 1 - h.k;
    const j = self.nearestPending(o, tk);
    if (j >= 0) {
      h.k = o;
      self.play(id, h, j, { ok: false, why: "hand" }, false, d);
      return;
    }
  }
  // D290: a second contact on a note just struck (a rolling thumb, a re-land): ignored, not a slip.
  // D329: MECH.doubleSameThumb: only the thumb that struck it (a rolling or re-landing contact is the same thumb's).
  if (i < 0 && self.proto.id === "ladder" && notesK.some((n) => n.state === "hit" && n.at !== undefined && Math.abs(self.msOf(Math.min(n.at, tk), Math.max(n.at, tk))) <= MECH.doubleMs && (!MECH.doubleSameThumb || self.struckBy.get(n) === h.side))) {
    self.diagCounts.DOUBLE = (self.diagCounts.DOUBLE ?? 0) + 1;
    self.tap?.({ kind: "double", tick: tk, track: h.k, side: h.side });
    return;
  }
  // D331: the next note, when this touch fell on the near side of the halfway line of one already struck
  // (not while the same thumb's earlier contact is still down: a roll).
  if (i < 0 && at.c && ![...self.held.values()].some((o) => o !== h && o.side === h.side && o.k === h.k)) {
    i = strikeNext(notesK, tk, wo, self.ticksOf(MECH.doubleMs, tk));
    if (i >= 0) for (const j of chordOf(notesK, i)) notesK[j].via ??= "touch";
  }
  // D334, PREPARED (B+): a landing B would call a stray, while the other thumb holds the note before,
  // rests on the next note, silent, until the other lifts (a pull-off) or (prepPress) it is pressed.
  if (i < 0 && MECH.prepare && self.proto.id === "ladder" && at.c) {
    const pi = self.prepareFor(id, h, at.c, tk);
    if (pi >= 0) {
      h.wait = { i: pi, open: Infinity, lift: notesK[pi].on - windowOf(notesK, notesK[pi], wo).early, c: at.c, prep: { tick: tk, x0: at.c.x, y0: at.c.y } };
      for (const [hid, o] of self.held) if (hid !== id && o.k === h.k) o.handed = true;
      self.diagCounts.PREPARED = (self.diagCounts.PREPARED ?? 0) + 1;
      self.tap?.({ kind: "prep", what: "rest", tick: tk, track: h.k, i: pi, midi: notesK[pi].midi, side: h.side, earlyMs: self.msOf(tk, notesK[pi].on) });
      return;
    }
  }
  // D488: in a rest, before the coming note's window and away from its row: a slide-in begins (silent, no stray).
  if (i < 0 && at.c && self.slideInStart(h, at.c, tk)) return;
  // D1396: the thumb lands again on the note it just let go, still sounding in the score: it waits to ornament it afresh (no stray).
  if (i < 0 && at.c && relandStart(self, h, at.c, tk)) return;
  if (i < 0) {
    self.diagNote("STRAY", h.k, tk, at.c, -1);
    if (self.tap) self.tap({ kind: "stray", tick: tk, track: h.k, side: h.side, near: self.nearOf(h.k, tk) });
    self.grade = { text: "✕", at: performance.now(), side: h.side, why: "time" };
    // A strike on no note is a slip, and counts against the accuracy (mashing scores nothing).
    self.stray++;
    self.slip(STRAY_WORTH, STRAY_SPAN_S);
    // A keyboard: the key struck is heard all the same. Elsewhere a touch on no note is silent (D293: it
    // sounded the nearest note, soft and muffled: on a phone's speaker a hole in the voice, then a jolt).
    const key = at.key?.midi ?? (self.proto.id === "piano" ? h.cell : undefined);
    if (key !== undefined) {
      h.midi = key;
      h.sounds = [self.touchNote(key, self.chip.ctx.currentTime, HOLD_MAX, voicing(self.tracks[h.k].voice, self.f.voices.length, true), { ...dynamic(self.heard(d)), lead: true, envelope: self.proto.id === "piano" ? "piano" : "synth", touch: self.touchDynamics ? undefined : (h.land ?? TOUCH_NEUTRAL) })];
    }
    return;
  }
  self.ladderWhy = undefined;
  let v = self.verdict(i, at, h.k);
  if (!v.ok) self.diagNote(`WRONG(${v.why ?? "?"})`, h.k, tk, at.c, i);
  else if (v.lane === "relative") self.diagNote("DIRECTION", h.k, tk, at.c, i);
  self.play(id, h, i, v, false, d);
}

export function move(self: ProtoGame, id: number, c: Contact, ts: number) {
  self.evTs = ts;
  const h = self.held.get(id);
  if (!h) return;
  // The thumb is the one that went down (D184: slides were all judged as the left's).
  c = { ...c, side: h.side };
  h.across = c.x / Math.max(1, c.w);
  // D321: a drag's length: from the last moment the thumb was still where it last played.
  if (h.still === undefined || (self.road ? Math.abs(c.x - h.ax) : Math.abs(c.y - h.ay)) < 3) (h.still = ts), MECH.glenn && ((h.gStillMs = self.evMs()), (h.gStillLegs = h.free?.note === h.note ? h.free.r.count : 0));
  h.dragMs = ts - h.still;
  h.trail.push({ t: ts, y: c.y });
  while (h.trail.length > 2 && ts - h.trail[0].t > 120) h.trail.shift();
  // D353: where it is and how fast it goes along the bar (the audio clock's ms: a replay's own).
  const ms = self.evMs();
  h.mv = h.mv ? { ms, y: c.y, v: Math.abs(c.y - h.mv.y) / Math.max(1, ms - h.mv.ms) } : { ms, y: c.y, v: 0 };
  h.lastY = c.y;
  // D486: its recent heights on the audio clock (the settle test).
  if (MECH.glenn) {
    (h.ys ??= []).push({ ms, y: c.y });
    while (h.ys.length > 2 && ms - h.ys[0].ms > 150) h.ys.shift();
  }
  // D286: a thumb that travelled while down (a slide, a line, a big shake) is no longer where it struck.
  const own = self.lastBySide[h.side];
  if (own && Math.abs(c.y - own.y) > 1.5 * self.ladderRow) own.moved = true;
  // Across the dynamic axis while it sounds: a swell or a diminuendo (the dynamics lesson).
  const d = self.dynamicAt(c);
  if (self.touchDynamics) for (const s of h.sounds) s.dyn?.(levelOf(d) / levelOf(h.d0));
  // D311: elsewhere the sustain the player's (touch-expr.ts): sideways from where it landed, by the
  // instrument (a swell, a vibrato, a wah, the tremolo's speed; a struck note nothing). In BLUETOOTH
  // MODE the note it scored (scheduled ahead) answers it.
  else if (MECH.expression && h.land !== undefined && self.proto.layout === "bars") {
    const sv = holdValue(self.landAt(c) - h.land);
    for (const s of h.sounds) s.shape?.(sv);
    if (h.armed?.state === "hit") for (const s of h.armed.own) s.shape?.(sv);
  }
  // D1055: the bow (MECH.bow): the thumb's motion along its own bar.
  if (h.bow && !h.passive && self.proto.layout === "bars") h.bow.move(self.evMs(), self.landAt(c) * c.w * BAR, self.bowSounds(h), undefined, c.y);
  // D1061, D1062: the guitar's hard pick and bend (MECH.guitar): the thumb across its own bar from its landing.
  if (h.guitar && !h.passive && self.proto.layout === "bars") h.guitar.move(self.evMs(), self.landAt(c), self.bowSounds(h));
  // D1158: the synthesizer's and chip's flick, push and shake (MECH.synth): the thumb across its own bar from its landing.
  if (h.synth && !h.passive && self.proto.layout === "bars") h.synth.move(self.evMs(), self.landAt(c), self.bowSounds(h));
  const t = self.tickOf(ts);
  // D318: down early for its note: where it is now judges it; it slides nowhere meanwhile.
  if (h.wait) {
    h.wait.c = c;
    // D334: a prepared thumb pressed (MECH.prepPress) sounds its note. D353: its shake read (the
    // contour reader on the resting thumb), it is shaking, not pressing: PRESS disabled for it.
    const p = h.wait.prep;
    if (p) {
      if (MECH.ornGestures && self.proto.platform === "mobile") (p.read ??= new ShakeReader({ x: p.x0, y: p.y0, t: ms }, self.shakeTh())).feed(c.x, c.y, ms);
      if (!p.read?.kind) self.prepPress(id, h, c, ts);
    }
    return;
  }
  if (h.passive) return;
  // D488: a slide-in on its way to its note.
  if (h.slideIn) return self.slideInMove(id, h, c, t);
  // D278: a note with an ornament to play: the thumb's moves are its notes, not a slide.
  // D319: and while its trill goes on (each leg keeps it going), after the shake was judged.
  // D1453: the developer view's harpsichord: its trills and mordents (written or free) plucked by the thumb's own moves; once one is under way, no slide.
  // (Not in a slide's follow-through, D486: its overshoot settling on the note is no ornament.)
  const keys = keysNow() && h.open && !(h.slFollow !== undefined && self.evMs() < h.slFollow);
  // D1458, D1459: its sideways moves: a flick cuts the note short (then nothing more on it); a lean lets the next note come late.
  if (keys && keysMoreNow() && keysSide(self, h, c, self.evMs())) return void (self.slideTrack(h, null), self.couleTrack(h, null), self.harpTrack(h, null), (h.slidePend = undefined), (h.gNear = undefined), (h.gWait = undefined));
  if (keys && keysShake(self, h, c, t)) return void (self.slideTrack(h, null), self.couleTrack(h, null), self.harpTrack(h, null), (h.slidePend = undefined), (h.gNear = undefined), (h.gWait = undefined));
  if (!(keys && (keysWritten(h) || keysFreed(self, h))) && h.orn && h.open && (!h.orn.done || (h.trill && t <= h.orn.by))) return self.ornamentShake(h, c, t);
  // D376 (MECH.glenn): Glenn's slide (glennSlide). D378: the shake read all the same (D376's "no ornament
  // once a slide in its phase has gone half a row" starved the reader: the owner's legs are 2–7 rows).
  const gl = MECH.glenn && self.proto.id === "ladder" && self.rows ? self.glennLead(h, ms) : null;
  // D486: just after a slide sounded, the thumb's follow-through (an overshoot settling on the note) is no
  // shake: the reader starts afresh from where it is once that is over.
  if (MECH.glenn && self.proto.id === "ladder" && self.rows) {
    if (h.slFollow !== undefined && ms < h.slFollow) {
      if (h.note >= 0) h.free = { r: self.freeReader(c.x, c.y, ms), note: h.note, legs: 0 };
      return self.glennSlide(id, h, c, t, ms, gl);
    }
  }
  // D314: any other held note: a shake along the bar is a free ornament (and, once begun, no slide).
  // D1396: a re-landed touch only ornaments (no slide).
  if ((!keys && self.freeShake(h, c, t)) || h.reland) return void (self.slideTrack(h, null), self.couleTrack(h, null), self.harpTrack(h, null), (h.slidePend = undefined), (h.gNear = undefined), (h.gWait = undefined));
  if (MECH.glenn && self.proto.id === "ladder" && self.rows) return void (self.slideTrack(h, gl && c.y), self.couleTrack(h, gl && c.y), self.harpTrack(h, gl && c.y), self.glennSlide(id, h, c, t, ms, gl));
  if (self.proto.id === "ladder" && self.rows) {
    // D208: a slide plays on only after a deliberate travel: a thumb's contact point wanders as it rolls
    // and lifts, and that wander took the next note from the other thumb. D289: the travel is the
    // notes' own, not a fixed row and a half (27 px, where a step is drawn 8 px apart: no slide could
    // follow the notes): at least SLIDE_MIN_PX, and the thumb at the next note's drawn height (within
    // half a judging row), on the way to it.
    // D353: a slide waiting to be confirmed: dropped if the thumb turns back by the reach (a shake's leg), else tried.
    const pend = h.slidePend;
    if (pend) {
      pend.ext = pend.dir === 1 ? Math.min(pend.ext, c.y) : Math.max(pend.ext, c.y);
      if (Math.abs(c.y - pend.ext) < self.shakeTh().reach) return self.trySlide(id, h, ms);
      h.slidePend = undefined;
    }
    if (!MECH.slides || h.handed || Math.abs(c.y - h.ay) < MECH.slideMinPx) return;
    const nextN = self.tracks[h.k].notes.find((n) => n.state === "pending" && !n.ride);
    if (!nextN) return;
    const target = self.drawnY(nextN);
    const want = slideWay(h.ay, target);
    if ((c.y < h.ay ? 1 : -1) !== want || want * (c.y - target) > MECH.slideReachRows * self.ladderRow) return;
    // D271: one way only (the owner: "to avoid players being able to complete levels by dragging"):
    // a slide back the other way plays nothing; the thumb lifts and strikes again.
    const dir = c.y < h.ay ? 1 : -1;
    if (h.slideDir && dir !== h.slideDir) return;
    // D353: where a shake could be under way, the slide waits to be confirmed (judged as it reached the note).
    if (self.slideGuarded()) {
      h.slidePend = { c, t, ms, ext: c.y, dir };
      return self.trySlide(id, h, ms);
    }
    if (self.slideTo(id, h, c, t)) h.slideDir = dir;
  } else if (self.road && h.trace?.queue.length) {
    // D262: tracing: each part of a lane travelled sounds the line's next note, when it is near (no earlier
    // than half a sixteenth before it is written); no slides meanwhile.
    if (Math.abs(c.x - h.trace.x) < (c.w / self.laneCount) * SWEEP_STEP) return;
    const nx = h.trace.queue[0];
    if (self.now < nx.on - self.f.tpq / 8) return;
    h.trace.x = c.x;
    h.trace.slid++;
    self.traceNext(h.trace);
  } else if (self.road && h.sweep?.queue.length) {
    // D258: sweeping: each part of a lane travelled (either way: a chord in an edge lane has room only
    // one way) sounds the chord's next note, still upward; no slides meanwhile.
    if (Math.abs(c.x - h.sweep.x) < (c.w / self.laneCount) * SWEEP_STEP) return;
    h.sweep.x = c.x;
    h.sweep.slid++;
    self.sweepNext(h);
    if (!h.sweep.queue.length) {
      // The thumb's lane now its own: a slide from here needs a lane's travel of its own.
      h.cell = self.laneOfX(c.x, c.w);
      h.ax = c.x;
    }
  } else if (self.road) {
    // D208: a held thumb slid into another lane plays the next note there, joined (legato): only
    // once it has crossed most of a lane's width, so a rolling thumb does not slide by itself.
    const lane = self.laneOfX(c.x, c.w);
    if (h.handed || lane === h.cell || Math.abs(c.x - h.ax) < (c.w / self.laneCount) * 0.75) return;
    // D253: with both hands the lanes are narrow and a held thumb holds: a slide stays in its own hand's
    // lanes and needs a whole lane's travel (a held left thumb drifting took the next bass note early).
    if (self.hands && (self.laneTrack(lane) !== h.k || Math.abs(c.x - h.ax) < c.w / self.laneCount)) return;
    // D271: one way only, as LADDER's.
    const dir = c.x > h.ax ? 1 : -1;
    if (h.slideDir && dir !== h.slideDir) return;
    h.cell = lane;
    h.ax = c.x;
    if (self.slideTo(id, h, c, t)) (self.lastLane = self.laneBy[h.k] = lane), (h.slideDir = dir);
  } else if (self.proto.id === "piano") {
    // Only the thumb's own travel counts.
    const unit = c.w / self.kb.whites / 2;
    if (Math.abs(c.x - h.ax) < unit * 0.6) return;
    const cell = self.cellAt(c);
    if (cell === h.cell) return;
    h.cell = cell;
    h.ax = c.x;
    self.slideTo(id, h, c, t);
  }
}

export function up(self: ProtoGame, id: number, ts: number, cancelled = false) {
  self.evTs = ts;
  if (self.pedalLeave(id, ts)) return;
  const h = self.held.get(id);
  if (!h) return;
  // D488: a landing inside the window lifted before its note without sliding in: struck from its landing.
  if (h.slideIn?.inWin && !h.slideIn.wait && self.tracks[h.k].notes[h.slideIn.i]?.state === "pending" && h.slideIn.best < SLIDE.tryShare * h.slideIn.need) self.slideInPlain(id, h);
  self.held.delete(id);
  // D1057: a flick lifted at once ends on the spiccato (the stops after it then do nothing); D1058: its bow kept for a handover's join.
  if (h.bow && !h.passive && !cancelled) {
    const ms = self.evMs();
    h.bow.lift(ms, self.bowSounds(h));
    const out = h.bow.out(ms);
    if (out) self.lastBow[h.k] = { ...out, ms };
  }
  // D1062: a bent string let back as it is let go.
  if (h.guitar && !h.passive && !cancelled) h.guitar.lift(self.bowSounds(h));
  h.synth?.lift();
  // D486: lifted on its way to a slide's note (or waiting on it, early): told if the note then goes by unplayed.
  const si = h.slideIn;
  if (si && !cancelled && self.tracks[h.k].notes[si.i]?.state === "pending" && (si.wait || si.best >= SLIDE.tryShare * si.need)) self.slLifted.push({ h, k: h.k, on: si.on, why: si.wait ? "early" : "lifted" });
  const st = h.slTry;
  if (MECH.glenn && st && !cancelled && !h.passive && !h.handed && st.best >= SLIDE.tryShare * st.need && self.tracks[h.k].notes[st.i]?.state === "pending") self.slLifted.push({ h, k: h.k, on: st.on, why: h.gWait ? "early" : "lifted" });
  // D376 (MECH.glenn): the note it gave way to, ringing on (over-legato), stops as it lifts.
  if (MECH.glenn) self.rings.lifted(h, self.chip.ctx.currentTime);
  // D353: after an ornament read on it, the thumb's reference for its next note returns to its landing
  // when it ended within a row of it (D286's "moved" was its shake; a final drift must not change a verdict).
  // D353: the lift ends a written ornament's last leg (a mordent on a short note: the thumb lifts as it comes back): counted, not sounded.
  if (h.orn && h.open && !h.orn.done && self.tickOf(ts) <= h.orn.by) (h.orn.read.tick(self.evMs(), true), self.ornamentLegs(h, self.tickOf(ts), true));
  const ownRef = self.lastBySide[h.side];
  if (h.ornRead && ownRef?.moved && ownRef.y === h.ay && h.lastY !== undefined && Math.abs(h.lastY - h.ay) < self.ladderRow) ownRef.moved = false;
  if (h.note >= 0 && !h.wait) {
    self.lifts.push({ k: h.k, i: h.note, side: h.side, tick: self.tickOf(ts), tone: h.tone, cell: h.cell });
    if (self.lifts.length > 600) self.lifts.splice(0, 200);
  }
  // D262: a line not finished goes on by itself.
  if (h.trace?.queue.length) self.loose.push(h.trace);
  // D334: a prepared thumb let go before its note sounded: unprepared, silent.
  const pw = h.wait?.prep ? h.wait : undefined;
  if (pw && self.tracks[h.k].notes[pw.i]?.state === "pending") self.tap?.({ kind: "prep", what: "let-go", tick: self.tickOf(ts), track: h.k, i: pw.i, midi: self.tracks[h.k].notes[pw.i].midi, side: h.side });
  // D317: the lab may judge a touch taken back as a plain lift (MECH.cancel "lift").
  if (cancelled && MECH.cancel === "lift") (self.cancels++, self.tap?.({ kind: "cancel", tick: self.tickOf(ts), track: h.k, side: h.side, ringsOn: false, mode: "lift" }));
  if (cancelled && MECH.cancel !== "lift") {
    self.cancels++;
    // D289: the system took the touch back (iOS may, when the other thumb lands): no release judged,
    // but for the join the note ended here, so the next note can still be legato.
    // D293: iOS takes a touch back most often when the other thumb lands on it (thumbs overlapping): the
    // note rings on to its written end (or the next note's strike), and the join is judged from there.
    // D308: only while another thumb is down (the overlap that made iOS take it back); a touch taken back
    // alone is let go there, as a lift (it rang on to its written end: a staccato lost).
    const n = self.tracks[h.k].notes[h.note];
    const overlap = MECH.cancel === "always" || self.held.size > 0;
    self.tap?.({ kind: "cancel", tick: self.tickOf(ts), track: h.k, side: h.side, ringsOn: !!(h.open && n?.state === "hit" && overlap), mode: MECH.cancel });
    if (h.open && n?.state === "hit" && overlap) {
      const end = Math.max(self.tickOf(ts), n.on + n.dur);
      self.lastOff = { k: h.k, i: h.note, tick: end, ...(MECH.glenn ? { cancel: true } : {}) };
      const until = self.timeAt(end);
      for (const sd of [...h.sounds, ...(h.fx ?? [])]) sd.stop(Math.max(self.chip.ctx.currentTime, until));
    } else {
      // D318: taken back alone, the note ends here, and for the join too (D289: a cancel counts as a lift):
      // iOS takes the first thumb back a moment before the second lands, and the slur was lost.
      if (MECH.cancelJoins && h.open && n?.state === "hit") self.lastOff = { k: h.k, i: h.note, tick: self.tickOf(ts), ...(MECH.glenn ? { cancel: true } : {}) };
      for (const sd of [...h.sounds, ...(h.fx ?? [])]) sd.stop();
    }
    // D334: a touch taken back counts as the lift for a pull-off.
    if (MECH.prepare && self.proto.id === "ladder") self.prepLift(h, self.tickOf(ts));
    h.open = false;
    return;
  }
  // D218: the note's end judged as it is let go. D364: the note held over as an appoggiatura judged as
  // ending at its written end (the hold past it is the grace); the join into the note from the lift.
  const heldOver = h.open && self.holdingOver(h, self.tickOf(ts));
  if (h.open && heldOver) {
    const n = self.tracks[h.k].notes[h.note];
    self.judgeEnd(h, Math.min(self.tickOf(ts), n.on + n.dur));
    self.lastOff = { k: h.k, i: h.note, tick: self.tickOf(ts) };
  } else if (h.open) self.judgeEnd(h, self.tickOf(ts));
  // D318: a note taken over after its first thumb let go (slideTaken) ends, for the join, as this thumb lets go.
  else if (h.note >= 0 && h.sounds.length && !h.passive && !h.reland && self.tracks[h.k].notes[h.note]?.state === "hit") self.lastOff = { k: h.k, i: h.note, tick: self.tickOf(ts) };
  // D329: WHEN THE OTHER THUMB LIFTS: this release sounds a thumb resting early on the next note.
  if (MECH.waitSounds === "lift" && self.proto.id === "ladder") self.liftSounds(h, self.tickOf(ts));
  // D334, PULL-OFF: this release sounds a thumb prepared on the next note. D427: on a bowed string the
  // note let go then gives way as a slur (held to the new onset, crossing into it: chip.ts giveWay).
  const pulled = MECH.prepare && self.proto.id === "ladder" && self.prepLift(h, self.tickOf(ts));
  const giveWay = pulled && MECH.glenn && touchFamily(preset().id) ? ("slur" as const) : undefined;
  // Flicked upwards as it let go: the swoosh.
  const tr = h.trail;
  if (h.sounds.length && tr.length >= 2) {
    const a = tr[0];
    const b = tr[tr.length - 1];
    const dy = b.y - a.y;
    const dt = Math.max(1, b.t - a.t);
    if (-dy >= SWOOSH_PX && -dy / dt >= SWOOSH_V) {
      for (const sd of h.sounds) sd.stop(self.chip.ctx.currentTime + 0.02);
      for (const sd of h.armed?.own ?? []) sd.stop(Math.max(self.chip.ctx.currentTime + 0.02, (h.armed?.at ?? 0) + 0.05));
      self.chip.swoosh(h.midi, voicing(h.note >= 0 ? self.voiceOf(h.k, h.note) : self.tracks[h.k].voice, self.f.voices.length, true), levelOf(self.heard(h.d0)));
      return;
    }
  }
  // D306: BLUETOOTH MODE: the note scheduled at its written length is cut as the touch lets go (never
  // before it has sounded a moment): the release heard, as on the speaker, a headphones' delay late.
  const a = h.armed;
  const own = a ? a.own.map((sd) => ({ stop: (when?: number) => sd.stop(Math.max(when ?? self.chip.ctx.currentTime, a.at + 0.05)), bend() {} })) : [];
  if (self.pedalDown) self.pedalled.push(...h.sounds, ...(h.fx ?? []), ...own);
  else {
    for (const sd of h.sounds) sd.stop(undefined, giveWay);
    for (const sd of [...(h.fx ?? []), ...own]) sd.stop();
  }
}

/**
 * D334, PREPARED (MECH.prepare; THE LAB's B+): the owner's hands play like a guitarist's hammer-on and
 * pull-off. As one thumb strikes note n, the other leaves n−1 and comes down on n+1, about a note early,
 * and rests there. B took that landing for a stray. Here, when no note's window holds it, a landing
 * while the other thumb holds the voice's note before (not that thumb rolling) and from MECH.prepShare
 * of the gap early (or from the other's strike) rests PREPARED on the next note: no sound, no strike.
 * Returns that note, or -1.
 */
export function prepareFor(self: ProtoGame, id: number, h: Held, c: Contact, tk: number): number {
  const notes = self.tracks[h.k].notes;
  if (self.rollOf(c, h)) return -1;
  let prev = -1;
  for (const [hid, o] of self.held) if (hid !== id && o.k === h.k && o.open && !o.wait && o.note > prev && notes[o.note]?.state === "hit") prev = o.note;
  if (prev < 0) return -1;
  const chord = chordOf(notes, prev);
  let next = Math.max(...chord) + 1;
  while (next < notes.length && notes[next].ride) next++;
  if (next >= notes.length || notes[next].state !== "pending" || !chord.includes(self.before(next, h.k)) || tk > notes[next].on) return -1;
  // Another thumb already resting on it: this one is no preparation.
  for (const o of self.held.values()) if (o !== h && o.wait?.i === next && o.k === h.k) return -1;
  const p = notes[prev];
  if (p.at !== undefined && self.msOf(Math.min(p.at, tk), Math.max(p.at, tk)) < MECH.slurRollMinMs) return -1;
  // From prepShare of the way from the other thumb's strike (or the note before's onset, if earlier) to
  // the note: 1, from that strike, less a frame (the two thumbs in the same frame: the owner's 0–9 ms).
  const from = Math.min(p.on, p.at ?? p.on);
  const open = notes[next].on - MECH.prepShare * (notes[next].on - from) - self.ticksOf(PREP_FRAME_MS, notes[next].on, true);
  return tk >= open ? next : -1;
}

/**
 * D334, PULL-OFF: the thumb holding the note before lets go at tick `tk`: a thumb prepared on the next
 * note sounds it now, judged at this moment (from the note's own early window on; let go before that, it
 * stays prepared and silent). MECH.prepLate "lift": the note waits past its late window for this.
 */
export function prepLift(self: ProtoGame, h: Held, tk: number): boolean {
  let sounded = false;
  if (h.overFrom) {
    const n = self.tracks[h.k].notes[h.overFrom.i];
    self.tap?.({ kind: "prep", what: "overlap", tick: tk, track: h.k, i: h.overFrom.i, midi: n?.midi ?? 0, side: h.side, ms: self.msOf(h.overFrom.tick, tk) });
    h.overFrom = undefined;
  }
  if (h.wait || h.note < 0) return false;
  for (const [wid, w] of self.held) {
    const p = w.wait;
    if (!p?.prep || w.k !== h.k) continue;
    const notes = self.tracks[w.k].notes;
    const b = self.before(p.i, w.k);
    if (b < 0 || !chordOf(notes, b).includes(h.note) || notes[p.i].state !== "pending") continue;
    const base = { tick: tk, track: w.k, i: p.i, midi: notes[p.i].midi, side: w.side };
    if (tk < p.lift) {
      self.tap?.({ kind: "prep", what: "early-lift", ...base, earlyMs: self.msOf(tk, p.lift) });
      continue;
    }
    // D364: lifted while the hold-over is armed: the appoggiatura resolves, the note sounding now, unjudged for time.
    const ho = p.prep.hold;
    if (ho && ho.at >= 0 && tk <= ho.until) {
      const n = notes[p.i];
      const short = self.msOf(ho.perfect, tk) < MECH.holdOverShortMs;
      const share = (tk - n.on) / n.dur;
      self.tap?.({ kind: "prep", what: "appoggiatura", ...base, grace: ho.grace, ms: self.msOf(n.on, tk), share, short });
      self.appo = { grace: ho.grace, short };
    } else self.tap?.({ kind: "prep", what: "pull-off", ...base });
    self.gesture = "pull-off";
    sounded = true;
    try {
      self.strikeWaiting(wid, w, false, tk);
    } finally {
      self.gesture = null;
      self.appo = null;
    }
  }
  return sounded;
}

/**
 * D364, THE HOLD-OVER ARMED: a thumb resting PREPARED on a note while the other still holds the note
 * before, once the note's PERFECT window has passed: where the note may take it (holdOverAt), the held
 * note goes on sounding over the beat as the appoggiatura (MECH.holdOverSound "struck": struck again
 * now), and the note is not missed while the lift may still come (MECH.holdOverShare of it, more on a
 * fermata). The owner's logs: 177 prepared rests, 0 lifted late (the report): never by accident.
 */
export function holdOvers(self: ProtoGame) {
  if (!MECH.prepare || self.o.wait || self.proto.id !== "ladder") return;
  for (const w of self.held.values()) {
    const p = w.wait?.prep;
    if (!p || p.hold) continue;
    const notes = self.tracks[w.k].notes;
    const i = w.wait!.i;
    const n = notes[i];
    if (n?.state !== "pending") continue;
    const perfect = n.on + self.ticksOf(self.relAt(MECH.perfectMs, w.k, i), n.on);
    if (self.now < perfect) continue;
    const b = self.before(i, w.k);
    const holder = [...self.held.values()].find((o) => o !== w && o.k === w.k && !o.wait && o.sounds.length && b >= 0 && chordOf(notes, b).includes(o.note));
    if (!MECH.holdOver || !holder || !self.holdOverAt(w.k, i)) {
      p.hold = { at: -1, grace: 0, until: 0, perfect };
      continue;
    }
    const until = n.on + (self.onFermata(n) ? MECH.holdOverFermataShare : MECH.holdOverShare) * n.dur;
    p.hold = { at: self.now, grace: holder.midi, until, perfect };
    self.tap?.({ kind: "prep", what: "hold-over", tick: self.now, track: w.k, i, midi: n.midi, side: w.side, grace: holder.midi });
    // "struck": the grace struck again on the beat's window (a re-attack of the held note).
    if (MECH.holdOverSound === "struck" && holder.tone) {
      for (const sd of holder.sounds) sd.stop(self.chip.ctx.currentTime + 0.01);
      holder.sounds = [self.touchNote(holder.midi, self.chip.ctx.currentTime, HOLD_MAX, holder.tone.v, { ...holder.tone.play, legato: false })];
    }
  }
}

/**
 * D334, PRESS (MECH.prepPress, off: B+ rests on the hammer-on and the pull-off): the resting thumb
 * pressed, read as a small move down or inward (more than pressMovePx from where it settled,
 * pressSettleMs after landing). Not by the contact's size: the owner's SENSOR log (iOS 18.7, 146 taps)
 * shows it in steps of about 24 px, no softer or harder by it (AUC 0.56), and almost never changing
 * while a thumb rests still (8 size-only moves of 818). In the note's window it sounds now, the other
 * thumb still down (over-legato: both sound); before it, the press is spent (press once more).
 */
export function prepPress(self: ProtoGame, id: number, h: Held, c: Contact, ts: number) {
  const w = h.wait;
  const p = w?.prep;
  if (!w || !p || !MECH.prepPress) return;
  const tk = self.tickOf(ts);
  if (self.msOf(p.tick, tk) <= MECH.pressSettleMs) return void Object.assign(p, { x0: c.x, y0: c.y });
  const notes = self.tracks[h.k].notes;
  if (notes[w.i].state !== "pending") return;
  const mid = c.w / 2;
  const moved = Math.max(c.y - p.y0, Math.abs(p.x0 - mid) - Math.abs(c.x - mid));
  if (moved <= MECH.pressMovePx) return;
  const base = { tick: tk, track: h.k, i: w.i, midi: notes[w.i].midi, side: h.side, px: moved };
  if (tk < w.lift) {
    self.tap?.({ kind: "prep", what: "early-press", ...base, earlyMs: self.msOf(tk, w.lift) });
    Object.assign(p, { x0: c.x, y0: c.y });
    return;
  }
  const b = self.before(w.i, h.k);
  const holder = [...self.held.values()].find((o) => o !== h && o.k === h.k && !o.wait && b >= 0 && chordOf(notes, b).includes(o.note) && o.sounds.length);
  self.tap?.({ kind: "prep", what: "press", ...base, holding: !!holder });
  if (holder) holder.overFrom = { tick: tk, i: w.i };
  self.gesture = "press";
  try {
    self.strikeWaiting(id, h, false, tk);
  } finally {
    self.gesture = null;
  }
}

/**
 * D318: a slur's second thumb landing early. D290 stops each note's window halfway to the note before
 * (at least 60 ms), and took a contact within DOUBLE_MS of a note just struck for that strike doubled:
 * so a second thumb rolling into a slur while the first still holds (the owner's II/18 report: MISS 79,
 * DOUBLE 30, STRAY 10 of 494, the slurred pairs' second notes) struck nothing, ignored or a stray, and
 * its note then went by missed. While the voice's note before is struck and still held by another thumb
 * (or just let go, within the legato window: a touch iOS took back), a contact that is not that thumb's
 * own (rollOf) can mean only the next note: it strikes it from SLUR_EARLY_SHARE of the way early (at most
 * SLUR_EARLY_MAX_MS); landed earlier, it waits, down, and strikes it then (slurWaits). Alone, or on a
 * note not yet struck, the windows are as they were.
 */
export function slurNext(self: ProtoGame, id: number, h: Held, c: Contact, tk: number): { i: number; open: number } | null {
  const notes = self.tracks[h.k].notes;
  if (self.rollOf(c, h)) return null;
  // The note held by another thumb (the latest), or the one just let go within the legato window.
  let prev = -1;
  for (const [hid, o] of self.held) if (hid !== id && o.k === h.k && o.open && o.note > prev && notes[o.note]?.state === "hit") prev = o.note;
  const lo = self.lastOff;
  if (prev < 0 && lo && lo.k === h.k && notes[lo.i]?.state === "hit") {
    const q = notes[lo.i];
    if (self.msOf(lo.tick, tk) <= legatoGapMs(self.msOf(q.on, q.on + q.dur))) prev = lo.i;
  }
  if (prev < 0) return null;
  // Its next note, still to strike (an earlier one left behind is not this thumb's to take).
  const chord = chordOf(notes, prev);
  let next = Math.max(...chord) + 1;
  while (next < notes.length && notes[next].ride) next++;
  if (next >= notes.length || notes[next].state !== "pending" || !chord.includes(self.before(next, h.k)) || tk > notes[next].on) return null;
  const p = notes[prev];
  // Two thumbs down together are a chord pressed, not a slur.
  if (p.at !== undefined && self.msOf(Math.min(p.at, tk), Math.max(p.at, tk)) < MECH.slurRollMinMs) return null;
  // D329: RELATIVE, the share alone (no cap in ms).
  const share = MECH.slurEarlyShare * (notes[next].on - p.on);
  const reach = MECH.timing === "relative" ? share : Math.min(self.ticksOf(MECH.slurEarlyMaxMs, notes[next].on), share);
  return { i: next, open: notes[next].on - reach };
}

/** D318: thumbs waiting, down, for the note they landed early for (slurNext): each strikes it as its time comes. */
export function slurWaits(self: ProtoGame) {
  for (const [id, h] of self.held) {
    const w = h.wait;
    if (!w) continue;
    const notes = self.tracks[h.k].notes;
    if (notes[w.i].state !== "pending") {
      h.wait = undefined;
      continue;
    }
    // D334: a prepared note never sounds by itself (only the other's lift or a press sounds it).
    if (w.prep) continue;
    // While the other thumb holds the note before, on the note's time (a touch of its own, landing in its
    // window first, takes it: the waiting one was no slur); once that thumb lets go, from the slur's early
    // window on (no silence between the two).
    // D329: WHEN THE OTHER THUMB LIFTS: let go before the note's own early window, it sounds as that opens.
    const holding = [...self.held.values()].some((o) => o !== h && o.k === h.k && !o.wait && o.sounds.length);
    const open = MECH.waitSounds === "lift" ? Math.min(w.open, w.lift) : w.open;
    if (self.now < (holding ? notes[w.i].on : open)) continue;
    self.strikeWaiting(id, h);
  }
}
