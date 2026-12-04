import type { Contact } from "../proto-game.ts";
import type { Held } from "./held.ts";
import type { ProtoGame } from "../proto-game.ts";
import { MECH } from "../mechanics.ts";

/** D1396: how far back (ms) a let-go note may be landed on again for an ornament (it must still be sounding in the score). */
const RELAND_MAX_MS = 2500;

/**
 * D1396, ORNAMENT, RELEASE, ORNAMENT AGAIN: a thumb that lands again, in the same row, on a note it let go a moment ago, the
 * note still within its written length and no thumb holding it, is not a stray (nor a note): the touch waits, silent, as a
 * free ornament's reader on that note; the shake sounds the ornament as a fresh attack (the note struck again, then the
 * ornament: a harp's or a lute's fresh pluck). It judges nothing (D338: ornaments earn nothing). True when it took the touch.
 */
export function relandStart(self: ProtoGame, h: Held, c: Contact, tk: number): boolean {
  if (!MECH.ornGestures || !MECH.freeOrnaments || self.proto.id !== "ladder" || self.proto.platform !== "mobile" || !self.rows) return false;
  for (let j = self.lifts.length - 1; j >= Math.max(0, self.lifts.length - 12); j--) {
    const L = self.lifts[j];
    if (L.k !== h.k || L.side !== h.side || !L.tone || L.tick > tk) continue;
    const n = self.tracks[L.k].notes[L.i];
    if (!n || n.state !== "hit" || tk >= n.on + n.dur || self.msOf(L.tick, tk) > RELAND_MAX_MS) return false;
    if (L.cell !== undefined && L.cell !== h.cell) return false;
    for (const o of self.held.values()) if (o !== h && o.k === h.k && o.note === L.i && (o.open || o.reland)) return false;
    const keep = { note: h.note, chord: h.chord, tone: h.tone, midi: h.midi, open: h.open, sounds: h.sounds, strikeMs: h.strikeMs };
    Object.assign(h, { note: L.i, chord: [L.i], tone: L.tone, midi: n.midi, reland: true, open: false, sounds: [] });
    h.strikeMs = self.evMs();
    h.free = { r: self.freeReader(h.ax, h.ay, h.strikeMs), note: L.i, legs: 0 };
    if (!self.freeReadable(h)) return Object.assign(h, keep, { reland: false, free: undefined }), false;
    self.diagCounts.RELAND = (self.diagCounts.RELAND ?? 0) + 1;
    return true;
  }
  return false;
}
