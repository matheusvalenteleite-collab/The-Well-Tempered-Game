/** D1453, THE THUMB'S KEYS in the game (src/touch/thumb-keys.ts): the developer view's harpsichord plucks each ornament note as the thumb moves. */
import type { Held } from "./held.ts";
import type { ProtoGame } from "../proto-game.ts";
import type { Contact } from "./types.ts";
import { MECH } from "../mechanics.ts";
import { preset } from "../../touch/sound.ts";
import { styleOf } from "../../touch/phrasing.ts";
import { ThumbKeys, type KeyEvent } from "../../touch/thumb-keys.ts";
import { contextSteps } from "../../touch/ornament-play.ts";
import { ornamentPlay } from "../../touch/ornament-level.ts";
import { FREE_INK, HOLD_MAX } from "./constants.ts";
import { BAR } from "../protos.ts";

/** Whether the thumb's keys play now: MECH.thumbKeys (the developer view) on the harpsichord. */
export const keysNow = (): boolean => MECH.thumbKeys && styleOf(preset().id) === "harpsichord";

/** D1513: and its later layers (gestures 3-8, the repeat's ways): the developer view only, till each is approved by ear. */
export const keysMoreNow = (): boolean => keysNow() && MECH.keysMore;

/** A written ornament the keys play (the trill and the mordent; the others as before). */
export const keysWritten = (h: Held): boolean => !!h.orn && (h.orn.kind === "trill" || h.orn.kind === "mordent");

/** D1510: on the repeat under way 2 or 3, a printed ornament the player's own: the keys follow the thumb (any ornament, or none), unmarked. */
export const keysFreed = (self: ProtoGame, h: Held): boolean => !!h.orn && self.repeatFrees;

/** The held note's moves, read by the keys. True once an ornament is under way (no slide meanwhile). */
export function keysShake(self: ProtoGame, h: Held, c: Contact, t: number): boolean {
  const freed = keysFreed(self, h);
  const written = keysWritten(h) && !freed;
  if (!written && !freed && !self.freeReadable(h)) return false;
  const n = self.tracks[h.k].notes[h.note];
  if (!n || t >= n.on + n.dur) return !!h.keys?.k.started;
  if (h.side8?.cut && h.side8.note === h.note) return true;
  if (!h.keys || h.keys.note !== h.note) {
    const th = self.shakeTh();
    h.keys = {
      k: new ThumbKeys({ x: h.ax, y: h.ay, t: h.strikeMs ?? self.evMs() }, { reach: th.reach, quickMs: MECH.keysQuickMs, steep: th.steep, settleMs: MECH.keysSettleMs, rowPx: self.ladderRow, slideRows: MECH.keysSlideRows, stopMs: MECH.trillStopMs, turnRows: MECH.keysMore ? MECH.keysTurnRows : Infinity }),
      note: h.note,
      main: h.orn && (written || freed) ? h.orn.main : n.midi,
    };
  }
  keysEvent(self, h, h.keys.k.feed(c.x, c.y, self.evMs()), t);
  return h.keys.k.started;
}

/** Each frame: a thumb stopped on the neighbour settles on the main note. */
export function keysFrame(self: ProtoGame, h: Held, ms: number) {
  if (!h.keys || h.keys.note !== h.note) return;
  keysEvent(self, h, h.keys.k.tick(ms), self.now);
}

function keysEvent(self: ProtoGame, h: Held, e: KeyEvent, t: number) {
  const ks = h.keys!;
  const k = ks.k;
  if (!e) return;
  const n = self.tracks[h.k].notes[h.note];
  const tone = h.orn ? { v: h.orn.v, play: h.orn.play } : h.tone;
  if (!tone) return;
  const now = self.chip.ctx.currentTime;
  if (e === "abort") {
    // A slide: the neighbour plucked by mistake given way at once; the slide sounds its own note.
    for (const sd of h.sounds) sd.stop(now + 0.01);
    h.sounds = [];
    // Not an ornament after all: unrecorded, uncounted, its mark taken back.
    const key = `${h.k}:${h.note}`;
    if (ks.rec && self.performed.get(key) === ks.rec) {
      self.performed.delete(key);
      if (ks.rec.free) ks.rec.kind === "trill" ? self.freeOrns.trills-- : ks.rec.kind === "turn" ? self.freeOrns.turns-- : self.freeOrns.mordents--;
      const i = self.pops.findIndex((q) => q.tick === n.on && q.step === n.step && q.ink === FREE_INK);
      if (i >= 0) self.pops.splice(i, 1);
    }
    ks.rec = undefined;
    return;
  }
  const written = keysWritten(h) && !keysFreed(self, h);
  if (e === "aux" && k.notes === 1) {
    const up = written ? h.orn!.kind === "trill" : k.dir === 1;
    const st = contextSteps(self.f, n.on, ks.main, h.orn?.signs ?? "");
    ks.aux = up ? ks.main + st.stepAbove(ks.main) : ks.main - st.stepBelow(ks.main);
    h.ornRead = true;
    ks.rec = self.perform(h, up ? "trill" : "mordent", !written);
    self.pops.push({ tick: n.on, step: n.step, text: up ? "TR" : "~|", at: performance.now(), gold: true, ink: FREE_INK });
    self.tap?.({ kind: "shake", tick: t, track: h.k, i: h.note, side: h.side, ornament: up ? "keys: above" : "keys: below", free: !written });
    if (written && h.orn) (h.orn.sounded = true), (h.orn.done = true), self.shakes.hit++;
    else if (up) self.freeOrns.trills++;
    else self.freeOrns.mordents++;
  }
  // D1455: the turn: the other neighbour (the far side from the first leg's), the ornament now a turn.
  if (e === "other" && ks.other === undefined) {
    const st = contextSteps(self.f, n.on, ks.main, h.orn?.signs ?? "");
    ks.other = k.dir === 1 ? ks.main - st.stepBelow(ks.main) : ks.main + st.stepAbove(ks.main);
    if (ks.rec && ks.rec.kind !== "turn") {
      if (ks.rec.free) (ks.rec.kind === "trill" ? self.freeOrns.trills-- : self.freeOrns.mordents--), self.freeOrns.turns++;
      ks.rec.kind = "turn";
    }
    self.tap?.({ kind: "shake", tick: t, track: h.k, i: h.note, side: h.side, ornament: "keys: turn", free: !written });
  }
  const midi = e === "aux" ? ks.aux! : e === "other" ? ks.other! : ks.main;
  for (const sd of h.sounds) sd.stop(now + 0.012);
  const play = e !== "main" ? ornamentPlay(tone.v, tone.play) : tone.play;
  h.sounds = [self.touchNote(midi, now, HOLD_MAX, tone.v, { ...play, legato: true })];
  const parts = ks.rec?.parts;
  if (parts) {
    const prev = parts[parts.length - 1];
    if (prev) prev[1] = Math.max(1, t - prev[0]);
    parts.push([t, Math.max(1, n.on + n.dur - t), midi]);
  }
}

/**
 * D1458, D1459: the thumb's sideways moves on a held note (the harpsichord's only other resource: time and length; no loudness,
 * no vibrato, D1108). A quick flick across `keysFlickBar` of the bar within `keysFlickMs`, with little vertical travel: the SON
 * COUPÉ, the note stopped there, the thumb still down (nothing more sounds on it). A slower lean `keysLeanBar` from where it
 * landed: the note's end is marked, so the next note struck late there is still PERFECT (a slow lean on a long note: the
 * SUSPENSION; a sway through a run of even notes: INÉGALITÉ, long-short). No notes added, none removed: only when they sound.
 * True once the note is cut (its thumb's other moves then do nothing).
 */
export function keysSide(self: ProtoGame, h: Held, c: Contact, ms: number): boolean {
  if (h.note < 0) return false;
  const n = self.tracks[h.k].notes[h.note];
  if (!n) return false;
  if (!h.side8 || h.side8.note !== h.note) h.side8 = { note: h.note, xs: [{ ms: h.strikeMs ?? ms, x: h.ax }], leaned: false, cut: false };
  const s = h.side8;
  if (s.cut) return true;
  const bar = c.w * BAR;
  s.xs.push({ ms, x: c.x });
  while (s.xs.length > 2 && ms - s.xs[1].ms >= MECH.keysFlickMs) s.xs.shift();
  const o = s.xs[0];
  const dx = Math.abs(c.x - o.x);
  const end = n.on + n.dur;
  // The thumb stayed where it was till its next move: a flick after a still hold is timed from when it left (a frame before).
  const left = s.xs.length > 1 ? Math.max(o.ms, s.xs[1].ms - 17) : o.ms;
  if (ms - left <= MECH.keysFlickMs * 1.5 && dx >= MECH.keysFlickBar * bar && Math.abs(c.y - h.ay) < 0.5 * dx && !h.keys?.k.started) {
    s.cut = true;
    const now = self.chip.ctx.currentTime;
    // Now, not ahead: a stop set ahead is read as a legato's handover (the damper's soft tail), not the thumb's cut.
    for (const sd of h.sounds) sd.stop(now);
    h.sounds = [];
    if (s.leaned) self.keysLeanEnds.delete(end), self.keysSides.leans--;
    s.leaned = false;
    self.keysSides.cuts++;
    self.tap?.({ kind: "shake", tick: self.now, track: h.k, i: h.note, side: h.side, ornament: "keys: son coupé", free: true });
    return true;
  }
  if (!s.leaned && Math.abs(c.x - h.ax) >= MECH.keysLeanBar * bar) {
    s.leaned = true;
    self.keysLeanEnds.add(end);
    self.keysSides.leans++;
  }
  return false;
}
