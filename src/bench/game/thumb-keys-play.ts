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

/** Whether the thumb's keys play now: MECH.thumbKeys (the developer view) on the harpsichord. */
export const keysNow = (): boolean => MECH.thumbKeys && styleOf(preset().id) === "harpsichord";

/** A written ornament the keys play (the trill and the mordent; the others as before). */
export const keysWritten = (h: Held): boolean => !!h.orn && (h.orn.kind === "trill" || h.orn.kind === "mordent");

/** The held note's moves, read by the keys. True once an ornament is under way (no slide meanwhile). */
export function keysShake(self: ProtoGame, h: Held, c: Contact, t: number): boolean {
  const written = keysWritten(h);
  if (!written && !self.freeReadable(h)) return false;
  const n = self.tracks[h.k].notes[h.note];
  if (!n || t >= n.on + n.dur) return !!h.keys?.k.started;
  if (!h.keys || h.keys.note !== h.note) {
    const th = self.shakeTh();
    h.keys = {
      k: new ThumbKeys({ x: h.ax, y: h.ay, t: h.strikeMs ?? self.evMs() }, { reach: th.reach, quickMs: MECH.keysQuickMs, steep: th.steep, settleMs: MECH.keysSettleMs, rowPx: self.ladderRow, slideRows: MECH.keysSlideRows, stopMs: MECH.trillStopMs }),
      note: h.note,
      main: written ? h.orn!.main : n.midi,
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
      if (ks.rec.free) ks.rec.kind === "trill" ? self.freeOrns.trills-- : self.freeOrns.mordents--;
      const i = self.pops.findIndex((q) => q.tick === n.on && q.step === n.step && q.ink === FREE_INK);
      if (i >= 0) self.pops.splice(i, 1);
    }
    ks.rec = undefined;
    return;
  }
  const written = keysWritten(h);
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
  const midi = e === "aux" ? ks.aux! : ks.main;
  for (const sd of h.sounds) sd.stop(now + 0.012);
  const play = e === "aux" ? ornamentPlay(tone.v, tone.play) : tone.play;
  h.sounds = [self.touchNote(midi, now, HOLD_MAX, tone.v, { ...play, legato: true })];
  const parts = ks.rec?.parts;
  if (parts) {
    const prev = parts[parts.length - 1];
    if (prev) prev[1] = Math.max(1, t - prev[0]);
    parts.push([t, Math.max(1, n.on + n.dur - t), midi]);
  }
}
