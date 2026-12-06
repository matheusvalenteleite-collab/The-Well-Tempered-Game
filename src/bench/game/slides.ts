/** Slides: missed, Glenn's, tracks (slide, coulé, harp), slide-ins, drags, colours, taken. Moved out of ProtoGame (proto-game.ts) as functions of the engine (code audit, Phase 2, D1145): each body as before, `this` written `self`; the method a one-line call. */
import { MECH } from "../mechanics.ts";
import { SLIDE, SLIDE_IN, slideReach } from "../slide-rule.ts";
import type { Held } from "./held.ts";
import type { Contact } from "./types.ts";
import type { ProtoGame } from "../proto-game.ts";
import { keysGesture, slideGesture, slideSoundFor } from "../slide-sound.ts";
import { keysMoreNow } from "./thumb-keys-play.ts";
import { preset } from "../../touch/sound.ts";
import { couleFill, couleTiming, GLENN, joinedByEar, keyboardSlide, SLIDE_TRACK_TAU, slidePitch, touchFamily } from "../glenn.ts";
import { chordOf, strike, windowOf } from "../../touch/lanes.ts";
import { ornamentUnit } from "../../music/ornaments.ts";
import { HARP_GLISS, harpGliss, harpNow, harpPassed } from "../harp-gliss.ts";
import { stepPitch } from "../protos.ts";
import type { Play, voicing } from "../../touch/chip.ts";
import { between, dragFamily, dragFill, fillNoteMs, glideAt, glideMs, scaleOfKey } from "../drag.ts";
import { keyAt } from "../../touch/fugue.ts";
import { HOLD_MAX } from "./constants.ts";
import { guitarNow, guitarSlide } from "../guitaring.ts";
import { LEGATO_INK, legatoGapMs } from "../articulation.ts";
import { artBonus, artRoom, valueClass } from "../intention.ts";

/** D486: note i of track k went by unplayed: a slide that set off toward it and fell short is told so; one hardly begun may yet arrive late. */
export function slideMissed(self: ProtoGame, k: number, i: number) {
  if (!MECH.glenn || !self.rows || self.proto.id !== "ladder") return;
  const notes = self.tracks[k].notes;
  const n = notes[i];
  if (!n) return;
  for (const h of self.held.values()) {
    // D488: a slide-in whose note went by: arrived after its window (TOO LATE), or not far enough (FURTHER).
    if (h.slideIn && h.k === k && h.slideIn.on === n.on) {
      self.slideMiss(h, h.slideIn.best >= h.slideIn.need ? "late" : "short", n.on);
      h.slideIn = undefined;
      continue;
    }
    if (h.k !== k || h.passive || h.handed || h.wait) continue;
    const st = h.slTry;
    const tried = !!st && st.on === n.on && st.best >= SLIDE.tryShare * st.need;
    // Stopped short (settled): FURTHER now; still on its way: TOO LATE if it arrives soon, else FURTHER.
    if (tried && st.best >= st.need) self.slideMiss(h, "late", n.on);
    else if (tried && self.settled(h, self.evMs())) self.slideMiss(h, "short", n.on);
    else if (h.note >= 0 && h.note === self.before(i, k) && h.slOff !== undefined) h.slLate = { on: n.on, curY: self.drawnY(notes[h.note]), nextY: self.drawnY(n), off: h.slOff, until: self.evMs() + SLIDE.lateMs, short: tried ? self.evMs() + 2 * SLIDE.settleMs + 120 : undefined };
  }
  self.slLifted = self.slLifted.filter((r) => {
    if (r.k !== k || r.on !== n.on) return self.tracks[r.k].notes.some((x) => x.on === r.on && x.state === "pending");
    self.slideMiss(r.h, r.why, r.on);
    return false;
  });
}

/**
 * D486 (on D376's Glenn's slide, §4.4): one way; arrived once the thumb, in its own frame (its offset from
 * the note it landed on kept), has come at least halfway to the next note (SLIDE.share of the drawn
 * interval, at least SLIDE.minPx): an overshoot is no fault, a stop short past halfway arrives; begun in
 * the slide phase it sounds as it arrives, else it is confirmed once settled (40 ms, net movement under
 * the shake's reach) and judged then; arrived early, it waits for its note through pauses and jitter,
 * dropped only if the thumb comes back (SLIDE.backShare). A failed slide is told at the thumb (slideMiss).
 */
export function glennSlide(self: ProtoGame, id: number, h: Held, c: Contact, t: number, ms: number, gl: ReturnType<ProtoGame["glennLead"]>) {
  // D486: a note gone by unplayed while the thumb had hardly set off: arriving soon after is TOO LATE.
  const late = h.slLate;
  if (late) {
    if (ms > late.until) h.slLate = undefined;
    else if (slideReach({ y: c.y, curY: late.curY, nextY: late.nextY, off: late.off, row: self.ladderRow }).arrived) {
      h.slLate = undefined;
      self.slideMiss(h, "late", late.on);
    }
  }
  if (!MECH.slides || !gl) return void ((h.gWait = undefined), (h.slidePend = undefined));
  const r = self.reachOf(h, c.y, gl);
  if (!h.slTry || h.slTry.on !== gl.n.on) h.slTry = { on: gl.n.on, i: self.tracks[h.k].notes.indexOf(gl.n), need: r.need, best: 0, curY: gl.curY, nextY: gl.target, off: h.slOff ?? h.ay - gl.curY };
  h.slTry.best = Math.max(h.slTry.best, r.travel);
  if (h.gWait) {
    if (h.gWait.on === gl.n.on && !r.back) {
      h.gWait.c = c;
      if (r.tooFar) self.slideMiss(h, "far", gl.n.on);
      return;
    }
    h.gWait = undefined;
  }
  const pend = h.slidePend;
  if (pend) {
    if (!r.back) {
      pend.c = c;
      return self.trySlide(id, h, ms);
    }
    h.slidePend = undefined;
  }
  if (!r.arrived) return;
  // D271: one way only (the owner: "to avoid players being able to complete levels by dragging").
  if (h.slideDir && r.way !== h.slideDir) {
    // Told only when the thumb has really come back that far from where it last slid (not a stop short of the note before).
    if (r.way * (h.ay - c.y) >= r.need) self.slideMiss(h, "oneway", gl.n.on);
    return;
  }
  self.glennArrive(id, h, c, t, ms, r.way, gl);
}

export function slideTrack(self: ProtoGame, h: Held, y: number | null | undefined) {
  const sd = h.sounds.length === 1 ? h.sounds[0] : undefined;
  // D438, D501: only where the slide sound is "instruments" (the strings', the voices', the lute's under "auto"; "d486" sounds the gesture at arrival: slideColour).
  if (slideSoundFor(preset().id) !== "instruments") return void (h.bent = undefined);
  if (!sd?.glide || !touchFamily(preset().id) || h.note < 0) return void (h.bent = undefined);
  // D1072 (MECH.slideGlide "speed"): a bowed string's note slid from stays in tune while the thumb travels (the glide is the arriving note's).
  if (MECH.slideGlide === "speed" && self.bowedString(h.k)) return void (h.bent = undefined);
  let m = h.midi;
  const notes = self.tracks[h.k].notes;
  const gl = typeof y === "number" && MECH.slides && !h.orn && !h.wait && h.chord.length === 1 ? self.glennLead(h, self.evMs()) : null;
  // In the slide phase (D376: where slides travel), or else once the move has gone on for D376's
  // confirmation (40 ms: a quick shake's leg is not bent toward the next note); never once a shake has
  // turned on the note (its second leg counted, or a shake read: the pitch back to the note held).
  const shaking = h.free?.note === h.note && (h.free.r.count > 1 || !!h.free.r.kind);
  const going = !!gl && (gl.phase || (h.gStillMs !== undefined && self.evMs() - h.gStillMs >= GLENN.slideConfirmMs));
  if (gl && going && !shaking && typeof y === "number" && chordOf(notes, notes.indexOf(gl.n)).length === 1 && !(h.slideDir && gl.want !== h.slideDir))
    m = slidePitch(h.midi, gl.n.midi, h.ay, gl.target, y, MECH.slideMinPx, GLENN.slideReachRows * self.ladderRow);
  const was = h.bent ?? h.midi;
  if (Math.abs(m - was) < 0.01) return;
  sd.glide(m, SLIDE_TRACK_TAU);
  h.bent = m === h.midi ? undefined : m;
}

/**
 * D426, THE COULÉ (harpsichord, organ; under MECH.glenn): a slide toward a note a third or more away fills
 * in the scale steps between (glenn.ts couleFill: the key at the arrival, the accidentals in force in its
 * bar), quickly, just before the arrival, so that the arrival note stays on time (couleTiming: the
 * thumb's travel shared out, each no longer than Quantz's ornament unit, none before the departure note's
 * half; no time, no fill). Planned once the slide is seen going (as D424's portamento: in the slide
 * phase, or after D376's confirmation; not while a shake turns on the note), sounded each frame as each
 * is due (couleFrames). Only the sound: free, never judged; the arrival is struck and judged as before
 * (D376). A step: nothing here (the plain join). `y` null: a shake took the thumb, no fill.
 */
export function couleTrack(self: ProtoGame, h: Held, y: number | null | undefined) {
  // D438, D501: only where the slide sound is "instruments" (forced: under "auto" the keyboards play "d486", slideColour's coulé, mordent, Pralltriller...).
  if (slideSoundFor(preset().id) !== "instruments" || keyboardSlide(preset().id) !== "coule" || h.note < 0) return void (h.coule = undefined);
  const notes = self.tracks[h.k].notes;
  const gl = typeof y === "number" && MECH.slides && !h.orn && !h.wait && h.chord.length === 1 ? self.glennLead(h, self.evMs()) : null;
  const shaking = h.free?.note === h.note && (h.free.r.count > 1 || !!h.free.r.kind);
  const going = !!gl && (gl.phase || (h.gStillMs !== undefined && self.evMs() - h.gStillMs >= GLENN.slideConfirmMs));
  const toward = !!gl && typeof y === "number" && gl.want * (h.ay - y) > MECH.slideMinPx;
  if (!gl || !going || shaking || !toward || chordOf(notes, notes.indexOf(gl.n)).length !== 1 || (h.slideDir && gl.want !== h.slideDir)) {
    if (h.coule) h.coule.next ? (h.coule.dead = true) : (h.coule = undefined);
    return;
  }
  const i = notes.indexOf(gl.n);
  if (h.coule) return void (h.coule.i !== i && (h.coule.dead = true));
  const cur = notes[h.note];
  const fill = couleFill(cur, gl.n, (l) => self.alterAt(gl.n.on, l));
  const bpmHere = self.bpmAt(gl.n.on);
  const unit = (60 / bpmHere) * ornamentUnit(bpmHere / 2);
  const at = couleTiming(fill.length, { now: self.timeAt(self.now), departOn: self.timeAt(cur.on), arriveOn: self.timeAt(gl.n.on), unit });
  if (!at || !h.tone) return;
  h.coule = { i, notes: fill, at, next: 0, v: h.tone.v, play: { ...h.tone.play, legato: true } };
  self.tap?.({ kind: "drag", tick: self.now, track: h.k, i, side: h.side, from: h.midi, to: gl.n.midi, how: "coule", fill, ms: at.length > 1 ? (at[1] - at[0]) * 1000 : (self.timeAt(gl.n.on) - at[0]) * 1000, dragMs: h.dragMs ?? 0 });
}

/**
 * D1124, THE HARP'S GLISSANDO (MECH.harpGliss; FLUTE & HARP's harp): while the thumb slides toward a note a fourth or more away,
 * the strings between (harp-gliss.ts harpGliss: one per letter, as the pedals stand at the arrival) sound as the thumb passes
 * each on its way to where the slide arrives (slideReach: the strings evenly over the first HARP_GLISS.by of it), but none
 * before its time (harpSound: the sweep spread over the time left before the note is due), spread over the time between frames, each HARP_GLISS.db under the note slid from's level, left to its own decay (never stopped by the strikes after it). Seen going as
 * the coulé is (in the slide phase, or after D376's confirmation; not while a shake turns on the note). Only the sound: never
 * judged; the arrival is plucked and judged as before (slideTo). `y` null: a shake took the thumb, no more strings.
 */
export function harpTrack(self: ProtoGame, h: Held, y: number | null | undefined) {
  if (!h.tone || !harpNow(h.tone.v.patch) || h.note < 0) return void (h.harp = undefined);
  const notes = self.tracks[h.k].notes;
  const gl = typeof y === "number" && MECH.slides && !h.orn && !h.wait && h.chord.length === 1 ? self.glennLead(h, self.evMs()) : null;
  const shaking = h.free?.note === h.note && (h.free.r.count > 1 || !!h.free.r.kind);
  const going = !!gl && (gl.phase || (h.gStillMs !== undefined && self.evMs() - h.gStillMs >= GLENN.slideConfirmMs));
  if (!gl || !going || shaking || typeof y !== "number" || chordOf(notes, notes.indexOf(gl.n)).length !== 1 || (h.slideDir && gl.want !== h.slideDir)) return;
  const i = notes.indexOf(gl.n);
  // Kept while the slide from this note to that one lasts (a string sounded once is not sounded again if the thumb pauses or turns).
  if (!h.harp || h.harp.i !== i || h.harp.from !== h.note) {
    const t0 = self.timeAt(self.now);
    h.harp = { i, from: h.note, notes: harpGliss(notes[h.note], gl.n, (l) => self.alterAt(gl.n.on, l, true)), done: 0, reach: 0, last: self.chip.ctx.currentTime, t0, end: Math.max(t0, Math.min(self.timeAt(gl.n.on), self.timeAt(self.glennOpen(h.k, gl.n))) - HARP_GLISS.leadS) };
  }
  if (!h.harp.notes.length) return;
  // The thumb's way to where the game takes the slide as arrived and plucks the note (slide-rule.ts slideReach), a resting
  // thumb's wander aside: every string passed before it.
  const r = self.reachOf(h, y, gl);
  const dead = MECH.slideMinPx / 2;
  h.harp.reach = Math.max(h.harp.reach, harpPassed(h.harp.notes.length, (r.travel - dead) / Math.max(1, r.need - dead)));
  self.harpSound(h);
}

/** D376: each frame, a slide waiting for its note sounds when it opens. */
export function glennFrames(self: ProtoGame, ms: number) {
  for (const [id, h] of self.held) {
    // D488: a slide-in arrived early sounds when its note opens; one whose note another thumb played is over.
    if (h.slideIn) {
      const si = h.slideIn;
      const n = self.tracks[h.k].notes[si.i];
      if (!n || n.state !== "pending" || h.passive) h.slideIn = undefined;
      else if (si.wait && self.now >= self.glennOpen(h.k, n)) self.slideInFire(id, h, si.c, self.now);
      // Landed inside the window and not arrived by the note's time: struck from its landing, as it always was.
      // (A still thumb waits half its late window for a slide begun late; one already on its way, until just before it closes.)
      else if (si.inWin && !si.wait && self.now >= n.on + (si.best < SLIDE.tryShare * si.need ? 0.5 : 0.9) * windowOf(self.tracks[h.k].notes, n, self.leanOpt(h.k)).late) self.slideInPlain(id, h);
      continue;
    }
    // D486: on its way when its note went by, and not arrived since: FURTHER.
    const late = h.slLate;
    if (late?.short !== undefined && ms > late.short) (h.slLate = undefined), self.slideMiss(h, "short", late.on);
    else if (late && ms > late.until) h.slLate = undefined;
    // D378: a shake read on the note owns the thumb (its last leg is often read at rest, after the last
    // move): a slide that waited for its note was that shake's leg.
    if (h.gWait && h.free?.note === h.note && h.free.r.kind) h.gWait = undefined;
    if (!h.gWait) continue;
    const n = self.tracks[h.k].notes.find((x) => x.state === "pending" && !x.ride);
    if (!n || n.on !== h.gWait.on || h.passive || h.handed) {
      h.gWait = undefined;
      continue;
    }
    if (self.now < self.glennOpen(h.k, n)) continue;
    const w = h.gWait;
    const gl = self.glennLead(h, ms);
    if (!gl) {
      h.gWait = undefined;
      continue;
    }
    // D486: too far past it: it waits on (told), and sounds once the thumb comes back within reach.
    if (self.reachOf(h, w.c.y, gl).tooFar) {
      self.slideMiss(h, "far", n.on);
      continue;
    }
    h.gWait = undefined;
    // D378: a shake under way before the slide set off: confirmed first (D353's guard).
    if ((h.gStillLegs ?? 0) > 0 && h.free?.note === h.note && self.slideGuarded()) {
      h.slidePend = { c: w.c, t: self.now, ms, ext: w.c.y, dir: w.dir };
      self.trySlide(id, h, ms);
    } else self.glennFire(id, h, w.c, self.now, w.dir, gl);
  }
}

/**
 * D488, THE SLIDE-IN (the owner: "slide TO A NOTE while not starting from a previous note … from downwards or
 * from upwards to the note that starts the melody"): a touch in a rest of the player's voice (or before its
 * first note), within SLIDE_IN.leadBeats beats (at least SLIDE_IN.leadMs) of the coming note, before that
 * note's window opens and at least SLIDE_IN.minRows judging rows from its drawn block, would be a STRAY: it
 * is a slide-in instead, silent and costing nothing. It sounds the note as a slide does (slideInMove).
 */
export function slideInStart(self: ProtoGame, h: Held, c: Contact, tk: number, inWin = false): boolean {
  if (!MECH.glenn || !MECH.slides || self.proto.id !== "ladder" || self.proto.platform !== "mobile" || !self.rows) return false;
  const notes = self.tracks[h.k].notes;
  const i = notes.findIndex((n) => n.state === "pending" && !n.ride);
  if (i < 0 || chordOf(notes, i).length !== 1 || tk >= notes[i].on) return false;
  const n = notes[i];
  // In the rest before it (after whatever sounded last), and not too long before it.
  const rest = self.restBefore(i, h.k);
  if (rest <= 0 || tk < n.on - rest) return false;
  const lead = Math.max(SLIDE_IN.leadMs, (SLIDE_IN.leadBeats * self.beat * 1000) / (self.tps * self.rate(n.on)));
  if (self.msOf(tk, n.on) > lead) return false;
  if ([...self.held.values()].some((o) => o !== h && o.slideIn?.i === i)) return false;
  const target = self.drawnY(n);
  // Before the note's window: what would have been a STRAY. Inside it: only a landing well off the note's row.
  const early = tk >= n.on - windowOf(notes, n, self.leanOpt(h.k)).early;
  if (early !== inWin) return false;
  if (Math.abs(c.y - target) < (inWin ? SLIDE_IN.inWindowRows : SLIDE_IN.minRows) * self.ladderRow) return false;
  const r = slideReach({ y: c.y, curY: c.y, nextY: target, off: 0, row: self.ladderRow });
  h.slideIn = { i, on: n.on, y0: c.y, tLand: tk, best: 0, need: r.need, c, c0: c, wait: false, inWin };
  self.diagCounts.SLIDEIN = (self.diagCounts.SLIDEIN ?? 0) + 1;
  return true;
}

/** D488: the slide-in sounds its note (judged as a strike at this moment), its gesture entering from where the thumb is, about halfway. */
export function slideInFire(self: ProtoGame, id: number, h: Held, c: Contact, t: number) {
  const si = h.slideIn!;
  const notes = self.tracks[h.k].notes;
  const n = notes[si.i];
  if (slideReach({ y: c.y, curY: si.y0, nextY: self.drawnY(n), off: 0, row: self.ladderRow }).tooFar) return self.slideMiss(h, "far", n.on);
  const i = strike(notes, t, self.leanOpt(h.k), (j) => j === si.i);
  if (i < 0) {
    if (t > n.on) self.slideMiss(h, "late", n.on);
    return;
  }
  h.slideIn = undefined;
  notes[i].via = "slide";
  // D469: where the slide-in set off (its staff step as drawn), for the box's slide.
  notes[i].slideFrom = self.rows ? self.rows.stepAt(si.y0) : undefined;
  // The pitch where the thumb is (its staff step as drawn), or a semitone the approach's side when it is on the note's own row.
  const way = c.y < si.y0 ? 1 : -1;
  const at = stepPitch(self.rows!.stepAt(c.y), n);
  h.midi = at !== n.midi && Math.sign(n.midi - at) === way ? at : n.midi - way;
  h.slideInFrom = h.midi;
  h.ay = c.y;
  h.ax = c.x;
  self.tap?.({ kind: "slide", tick: t, track: h.k, i, side: h.side, movedPx: si.y0 - c.y });
  self.slideIns++;
  self.play(id, h, i, { ok: true }, false, self.dynamicAt(c));
  h.slideInFrom = undefined;
  // Its frame for a slide on from here: the note's own block (it sounded halfway; the rest of the way is no slide on),
  // and its follow-through no shake.
  h.slOff = 0;
  h.slFollow = self.evMs() + SLIDE.followMs;
}

/** A held thumb reaches another place: the next note there, if it is there and due. */
export function slideTo(self: ProtoGame, id: number, h: Held, c: Contact, t: number): boolean {
  // D208: only onto the next note still to play, and not before its time is near (half the early window).
  const notes = self.tracks[h.k].notes;
  const next = notes.findIndex((n) => n.state === "pending" && !n.ride);
  if (next < 0 || t < notes[next].on - self.earlyAt(notes[next].on) / 2) return false;
  const i = strike(notes, t, self.leanOpt(h.k), (j) => chordOf(notes, next).includes(j) && !h.chord.includes(j) && self.verdict(j, { c }, h.k).ok);
  if (i < 0) return false;
  // D318: as it was before the slide, should the other thumb land on the note at once (slideTaken).
  const own = self.lastBySide[h.side];
  const trail = self.trailBySide[h.side]?.length ?? 0;
  const chain = self.chain;
  self.tap?.({ kind: "slide", tick: t, track: h.k, i, side: h.side, movedPx: h.ay - c.y });
  h.slidRows = Math.abs(h.ay - c.y) / Math.max(1, self.ladderRow);
  // (On the audio clock, D376's still moment: a replay's and a render's own.)
  h.slidMs = h.gStillMs !== undefined ? self.evMs() - h.gStillMs : h.dragMs;
  h.ay = c.y;
  notes[i].via = "slide";
  // D426, THE PIANO'S HAIRPIN: the slid note's loudness from where the thumb is across the strip now (play: Play.hairpin).
  if (MECH.glenn && keyboardSlide(preset().id) === "hairpin") h.land = self.landAt(c);
  self.play(id, h, i, { ok: true }, true, self.dynamicAt(c));
  self.slides++;
  // D286: the thumb is where it slid to, on the note it slid onto.
  self.remember(h.side, { y: c.y, step: notes[i].step, tick: self.now });
  self.slid = { kind: "slide", k: h.k, i, id, holder: h, tick: self.now, own, trail, chain };
  // D486: its follow-through is no shake; its next slide counts afresh.
  if (MECH.glenn) (h.slFollow = self.evMs() + SLIDE.followMs), (h.slTry = undefined), (h.gStillLegs = 0), (h.slLate = undefined);
  return true;
}

/**
 * D321, MECH.dragMeaning "connect": a slide sounds the instrument's own connection (drag.ts). A sound
 * that bends glides from the note held to the new one, as long as the drag took (capped by a share of
 * the note: glideMs), the pitch carried on each frame (glideStep); a keyboard plays the coulé or the
 * Schleifer (dragFill) and then the note, joined; a step on a keyboard is a plain joined note. False:
 * nothing to connect with (a chord, a sound that cannot glide: the slide sounds as before).
 */
export function dragConnect(self: ProtoGame, h: Held, i: number, to: number, expr: Play, v: ReturnType<typeof voicing>): boolean {
  const notes = self.tracks[h.k].notes;
  const n = notes[i];
  const noteMs = self.msOf(n.on, n.on + n.dur);
  const dragMs = h.dragMs ?? 0;
  const tick = n.at ?? self.now;
  const t0 = self.chip.ctx.currentTime;
  const g = h.glider;
  const from = g ? between(g.from, g.to, glideAt(0, 1, (t0 - g.t0) * 1000, g.ms)) : h.midi;
  if (dragFamily(preset().id) === "glide") {
    const one = h.sounds.length === 1 ? h.sounds[0] : null;
    if (!one?.glide || self.proto.id === "piano") return false;
    const ms = glideMs(dragMs, noteMs);
    h.glider = { sd: one, from, to, t0, ms };
    self.tap?.({ kind: "drag", tick, track: h.k, i, side: h.side, from: h.midi, to, how: "glide", ms, dragMs });
    return true;
  }
  h.glider = undefined;
  const fill = dragFill(h.midi, to, scaleOfKey(keyAt(self.f, n.on)));
  const each = fillNoteMs(fill.notes.length, dragMs, noteMs) / 1000;
  for (const sd of h.sounds) sd.stop(t0 + 0.02);
  const play: Play = { ...expr, legato: true };
  const fills = fill.notes.map((m, k) => self.touchNote(m, t0 + k * each, each, v, play));
  h.sounds = [...fills, self.touchNote(to, t0 + fill.notes.length * each, HOLD_MAX, v, play)];
  h.tone = { v, play };
  self.tap?.({ kind: "drag", tick, track: h.k, i, side: h.side, from: h.midi, to, how: fill.kind, fill: fill.notes, ms: each * 1000, dragMs });
  return true;
}

/**
 * D486: a slide's own sound, by instrument (slide-sound.ts slideGesture): a glide timed by the interval on
 * a sound that bends, or quick notes into the written note (the harpsichord's Pralltriller and Schleifer,
 * the piano's acciaccatura and turn, the organ's coulé and mordent, the flute's appoggiatura, the chip's
 * arpeggio), the written note then held, all of it from the moment the slide arrived. False: a plain
 * legato (the keyboard's struck note, the glide as before), or a note with its own written ornament.
 */
export function slideColour(self: ProtoGame, h: Held, i: number, to: number, expr: Play, v: ReturnType<typeof voicing>, fresh = false): boolean {
  const n = self.tracks[h.k].notes[i];
  if (!n || self.ornaments.has(`${self.voiceOf(h.k, i)}:${n.on}`)) return false;
  // D1064 (MECH.guitar): a guitar's slide a quick glide, settled early in the note, up to a fifth (guitaring.ts guitarSlide).
  // D1456, D1457: the thumb's keys' harpsichord: the port de voix and the coulé.
  const kg = keysMoreNow() ? keysGesture(h.midi, to, self.msOf(n.on, n.on + n.dur), scaleOfKey(keyAt(self.f, n.on))) : null;
  const g = kg ?? (guitarNow(v.patch) ? guitarSlide(h.midi, to, self.msOf(n.on, n.on + n.dur)) : slideGesture(preset().id, h.midi, to, self.msOf(n.on, n.on + n.dur), scaleOfKey(keyAt(self.f, n.on)), MECH.upThird, v.patch));
  self.slideGestures.push({ i, name: g.name, from: h.midi, to });
  if (self.slideGestures.length > 64) self.slideGestures.shift();
  if (g.kind === "plain") return false;
  const t0 = self.chip.ctx.currentTime;
  if (g.kind === "glide") {
    // D488: a slide-in enters from about halfway: a fresh sound there, gliding on (the silent first half not heard).
    if (fresh) {
      const sd = self.touchNote(h.midi, t0, HOLD_MAX, v, { ...expr, legato: false });
      if (!sd.glide) {
        sd.stop(t0);
        return false;
      }
      sd.glide(to, g.tau);
      h.sounds = [sd];
      h.tone = { v, play: { ...expr, legato: true } };
      return true;
    }
    const one = h.sounds.length === 1 ? h.sounds[0] : null;
    if (!one?.glide) return false;
    one.glide(to, g.tau);
    return true;
  }
  const play: Play = { ...expr, legato: true };
  for (const sd of h.sounds) sd.stop(t0 + 0.02);
  // D488: a slide-in's first grace a fresh attack (nothing sounded before it).
  const graces = g.notes.map((m, k) => self.touchNote(m, t0 + k * g.eachS, g.eachS + 0.012, v, fresh && k === 0 ? { ...expr, legato: false } : play));
  h.sounds = [...graces, self.touchNote(to, t0 + g.notes.length * g.eachS, HOLD_MAX, v, play)];
  for (const [, o] of self.held) {
    if (o === h || o.k !== h.k) continue;
    o.passive = true;
    for (const sd of o.sounds) sd.stop(t0 + 0.03);
    o.sounds = [];
  }
  h.tone = { v, play };
  return true;
}

/**
 * D318: a slide the slur's own drift made. A thumb giving way rolls and drifts toward the next note as
 * the other comes down (0 to 30 px in simulation), and reaching that note's drawn height a moment before
 * the other thumb lands it slid onto it: the note taken early as a slide (no legato, the chain broken),
 * the landing then ignored as a second contact. A thumb landing on the note just slid onto, within
 * SLIDE_TAKE_MS and right by its own moves, while the sliding thumb still holds it, takes the note over:
 * its strike, joined (the sound the slide made goes on: no new attack), scored as the legato it was; the
 * drifting thumb only holds (handed), its memory back where it struck.
 */
export function slideTaken(self: ProtoGame, id: number, h: Held, c: Contact, tk: number): boolean {
  const st = self.slid;
  if (!MECH.slideTakeover || !st || st.k !== h.k || self.proto.id !== "ladder") return false;
  const notes = self.tracks[h.k].notes;
  const n = notes[st.i];
  const o = st.holder;
  // Still holding it, or let go (or taken back by iOS) within the legato window: the slur's gap.
  const holding = self.held.get(st.id) === o;
  const lo = self.lastOff;
  const gap = lo ? self.msOf(lo.tick, tk) : Infinity;
  const window = legatoGapMs(self.msOf(n.on, n.on + n.dur));
  const gone = !holding && !!lo && lo.k === h.k && lo.i === st.i && (MECH.glenn ? joinedByEar(gap, !!lo.cancel, window) : gap <= window);
  const slide = st.kind === "slide";
  // A waiting thumb's note: by a touch nearer its time than the next note's, not the thumb that played the note before.
  const nx = notes.findIndex((x, j) => j > st.i && !x.ride && x.on > n.on);
  const nearer = nx < 0 || Math.abs(tk - n.on) < Math.abs(notes[nx].on - tk);
  const soon = slide ? n.via === "slide" && self.msOf(st.tick, tk) <= self.relAt(MECH.slideTakeMs, h.k, st.i) : tk <= (st.until ?? 0) && nearer && h.side !== st.prevSide;
  if (o === h || o.note !== st.i || !soon || !(holding || gone)) return false;
  if (notes.some((x, j) => j > st.i && x.state === "hit" && !x.ride && notes[j - 1].on !== x.on)) return false;
  if (!self.verdict(st.i, { c }, h.k).ok) return false;
  self.slid = null;
  self.tap?.({ kind: "takeover", tick: tk, track: h.k, i: st.i, side: h.side });
  for (const j of o.chord) notes[j].via = "touch";
  if (slide) self.slides--;
  if (st.own) self.lastBySide[o.side] = st.own;
  else delete self.lastBySide[o.side];
  self.trailBySide[o.side]?.splice(st.trail);
  Object.assign(h, { note: o.note, chord: o.chord, midi: o.midi, d0: o.d0, sounds: o.sounds, fx: o.fx, tone: o.tone, pts: o.pts, open: o.open, wantShort: o.wantShort, wantAccent: o.wantAccent, armed: o.armed });
  Object.assign(o, { sounds: [], fx: [], open: false, passive: true, handed: true, pts: undefined, armed: undefined, wantShort: undefined, wantAccent: undefined });
  // Let go already (its end judged there): the note sounds on from this thumb, joined.
  if (!holding) {
    const tone = h.tone;
    h.sounds = tone ? h.chord.map((j) => self.touchNote(notes[j].midi, self.chip.ctx.currentTime, HOLD_MAX, tone.v, { ...tone.play, legato: self.proto.id !== "piano" })) : [];
    h.fx = [];
    h.open = false;
  }
  self.lastTouch = { side: h.side, y: c.y };
  self.remember(h.side, { y: c.y, step: n.step, tick: self.now });
  // The legato the slide broke: credited as a strike's (the reading asking it detached: as before).
  const rd = self.o.reading;
  const whole = !!rd && self.wholeAsking();
  const place = rd && !whole ? self.readingIndex().get(`${h.k}:${n.on}`) : undefined;
  const askJoin = whole ? self.wholeJoinInto(h.k, st.i) : rd && place !== undefined && place > 0 ? rd.notes[place - 1]?.join : null;
  const p = self.before(st.i, h.k);
  const at = performance.now();
  // D321: a "connect" drag was credited as joined already: that credit gives way to the strike's.
  // D376 (MECH.glenn): so was a slide's slur.
  if (slide && (MECH.dragMeaning === "connect" || MECH.glenn) && self.joinedAt(st.i, h.k) && p >= 0 && notes[p].state === "hit") self.art.legato--;
  if (slide && self.joinedAt(st.i, h.k) && askJoin !== false && p >= 0 && notes[p].state === "hit" && h.pts !== undefined) {
    self.chain = st.chain + 1;
    self.art.legato++;
    self.art.chain = Math.max(self.art.chain, self.chain);
    // D325: the join judged by intention as a strike's, joined (a hold of 1).
    let text = self.chain > 1 ? `LEGATO ×${self.chain}` : "LEGATO";
    if (!self.breathAt(st.i, h.k)) {
      const ok = askJoin === true || self.sense.judge(valueClass(notes[p].dur, self.beat), 1);
      self.art.touchOf = (self.art.touchOf ?? 0) + 1;
      if (ok) {
        self.art.touchOk = (self.art.touchOk ?? 0) + 1;
        self.artChain++;
        const bonus = artRoom(artBonus(h.pts, self.artChain), self.score, self.earned.articulation);
        h.pts += bonus;
        self.earn("articulation", bonus);
        text = self.artChain > 1 ? `SAME TOUCH ×${self.artChain}` : "LEGATO";
      } else self.artChain = 0;
    }
    self.flash = { text, at, good: true, kind: "legato" };
    self.ties.push({ k: h.k, a: p, b: st.i, at });
    if (self.ties.length > 12) self.ties.splice(0, 6);
    self.pops.push({ tick: n.on, step: n.step, text, at, gold: false, from: { tick: notes[p].on, step: notes[p].step }, ink: LEGATO_INK });
  }
  self.thumbNote(h.side, n.on, h.d0);
  return true;
}
