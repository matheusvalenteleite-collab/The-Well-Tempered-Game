/** Ornaments: their legs, free ornaments and gestures, the sounding parts, trill steps. Moved out of ProtoGame (proto-game.ts) as functions of the engine (code audit, Phase 2, D1145): each body as before, `this` written `self`; the method a one-line call. */
import type { Held } from "./held.ts";
import { fallingSecondAfter, freeOrnamentParts, nachschlagAt, twoLegKind } from "../../touch/ornament-play.ts";
import type { FreeKind, Gesture } from "../../touch/free-ornament.ts";
import { MECH } from "../mechanics.ts";
import { MORDENT_NOTE_S, trillUnit } from "../../music/ornaments.ts";
import { FREE_INK, FREE_LEG_MIN_MS, HOLD_MAX, TRILL_AHEAD_S } from "./constants.ts";
import type { Play, Sounding, voicing } from "../../touch/chip.ts";
import type { Performed } from "./types.ts";
import { ornamentPlay } from "../../touch/ornament-level.ts";
import { shakeVoice } from "../../touch/shake-voice.ts";
import { preset } from "../../touch/sound.ts";
import { styleOf } from "../../touch/phrasing.ts";
import { PIANO_TRILL } from "../../touch/piano-trill.ts";
import type { ProtoGame } from "../proto-game.ts";
import { trillLifeMs, flickOf } from "../../touch/orn-study.ts";

/** D278/D353: the written ornament's legs read so far: its notes begun, a trill kept going, done at `need`. */
export function ornamentLegs(self: ProtoGame, h: Held, t: number, lift = false) {
  const o = h.orn!;
  const r = o.read;
  const more = r.count > o.moves;
  o.moves = r.count;
  const n = self.tracks[h.k].notes[h.note];
  if (!n) return;
  // Begun once a quick leg has turned back, or one quick leg has stopped after a clear travel (D289's
  // 0.4 of a row: a settling roll of a few px is not the ornament begun).
  if (!lift && !o.sounded && (r.turns > 0 || r.count >= 2 || (r.count >= 1 && r.lastAmp >= Math.max(6, 0.4 * self.ladderRow)))) {
    o.sounded = true;
    h.ornRead = true;
    if (o.kind === "trill") {
      const nachschlag = !o.signs.includes("R") && nachschlagAt(self.f, n.on, o.main, n.dur, self.bpmAt(n.on));
      const parts = freeOrnamentParts(self.f, "trill", n.on, o.main, t, o.by, self.bpmAt(n.on), o.signs, { nachschlag });
      if (parts.length) self.startTrill(h, parts, t, o.main, o.v, o.play, self.perform(h, "trill", false), nachschlag);
    } else {
      const kind: FreeKind = o.kind === "mordent" ? "mordent" : o.kind === "turn" ? "turn" : "short";
      const parts = freeOrnamentParts(self.f, kind, n.on, o.main, t, o.by, self.bpmAt(n.on), o.signs, { prevMidi: o.prevMidi });
      if (parts.length) self.soundParts(h, parts, t, o.v, o.play, self.perform(h, kind, false));
    }
  } else if (more && o.kind === "trill" && h.trill) self.trillOn(h, t);
  if (!o.done && (o.sounded || lift) && o.moves >= o.need) {
    o.done = true;
    self.shakes.hit++;
    // D338: a written ornament earns nothing (nor costs): counted, shown, as a free one.
    self.flash = { text: `${o.word} ✓`, at: performance.now(), good: true, kind: "legato" };
    self.tap?.({ kind: "shake", tick: t, track: h.k, i: h.note, side: h.side, ornament: o.word, free: false });
  }
}

/** D314/D353: a held note a free ornament may be read on (see freeShake). */
export function freeReadable(self: ProtoGame, h: Held): boolean {
  if (!MECH.ornGestures || !MECH.freeOrnaments || self.proto.id !== "ladder" || self.proto.platform !== "mobile" || !self.rows) return false;
  // D369: none in THE MANUAL's practice room but Part V's (Options.quiet without `ornaments`). The owner:
  // "Why is TUTORIAL predicting my notes and playing them even if i don't? … one, sometimes even two
  // notes": at the lessons' slow tempi nearly every note is long enough for one, and a thumb's settling
  // roll of a few px (6 px, 70 ms each way) read as a mordent on every note (I.1's drill 16 of 16, I.4's
  // 19 of 19): two notes he never played. At the game's tempi the same roll on its shorter notes reads
  // far less; the lessons now sound only what is struck.
  if (self.o.quiet && !self.o.quiet.ornaments) return false;
  const i = h.note;
  const notes = self.tracks[h.k].notes;
  const n = notes[i];
  if (!n || !(h.open || h.reland) || h.orn || h.passive || h.chord.length !== 1 || h.sweep || h.trace || !h.tone || n.state !== "hit" || n.ride) return false;
  // D369: handed over only to a thumb that sounds: one resting PREPARED on the next note (the owner's
  // habit: it lands about a note early) leaves the held note his to ornament (V.4: "i couldn't perform
  // any ornaments": every held note was handed by the time the shake began).
  if (h.handed && [...self.held.values()].some((o) => o !== h && o.k === h.k && !o.wait && o.sounds.length)) return false;
  // D353: no reading on a run's notes (its last may be long), nor on a note riders follow (D191: they sound after it).
  const run = self.runsOf(h.k).member.get(i);
  if (run && run.last !== i) return false;
  let j = i + 1;
  while (j < notes.length && notes[j].on === n.on) j++;
  if (notes[j]?.ride) return false;
  // Room for the quickest two-leg gesture and a mordent's two notes (I.2.1 §19: the more notes, the longer the note).
  // D1396: a short note takes the squeezed mordent (two of its quick notes, MORDENT_NOTE_S each), not the longer unit's.
  return self.msOf(n.on, n.on + n.dur) >= 2 * FREE_LEG_MIN_MS + 2 * MORDENT_NOTE_S * 1000;
}

/** D353: what the free reader read: a two-leg form named (or the turn after the note), a trill; a further leg keeps a trill going. */
export function freeGesture(self: ProtoGame, h: Held, g: Gesture | null, t: number) {
  const fr = h.free!;
  const r = fr.r;
  const more = r.count > fr.legs;
  fr.legs = r.count;
  const n = self.tracks[h.k].notes[h.note];
  if (g === "trill") return self.freeOrnament(h, "trill", t);
  if (g && r.form) {
    let kind = twoLegKind(self.f, n.on, n.midi, n.dur, r.form);
    let after = false;
    if (g === "late") {
      // Late in a long note (a beat or more, long enough), not before a falling second: the turn after the note (I.2.4 §§21–22).
      const noteMs = self.msOf(n.on, n.on + n.dur);
      const into = (r.formAt - (h.strikeMs ?? r.start.t)) / Math.max(1, noteMs);
      if (n.dur >= self.beat && noteMs >= MECH.turnAfterMinMs && into >= MECH.turnAfterShare && !fallingSecondAfter(self.f, n.on, n.midi)) (kind = "turn"), (after = true);
    }
    return self.freeOrnament(h, kind, t, after);
  }
  if (more && r.kind === "trill") self.trillOn(h, t);
}

export function freeOrnament(self: ProtoGame, h: Held, asked: FreeKind, t: number, after = false) {
  const notes = self.tracks[h.k].notes;
  const n = notes[h.note];
  const end = n.on + n.dur;
  let kind = asked;
  let nachschlag = false;
  if (kind === "trill") {
    // D353: no room for four trill notes and the Nachschlag: the turn, "when time is short" (I.2.4 §9).
    if (end - t < 6 * trillUnit(60 / self.bpmAt(n.on), MECH.trillPerSecond) * self.f.tpq) kind = "turn";
    else nachschlag = nachschlagAt(self.f, n.on, n.midi, n.dur, self.bpmAt(n.on));
  }
  // D1396: a re-landed touch sounds nothing yet: its ornament begins with the note struck afresh (a fresh pluck).
  const fresh = !!h.reland && !h.sounds.length;
  const parts = freeOrnamentParts(self.f, kind, n.on, n.midi, t, end, self.bpmAt(n.on), undefined, { nachschlag, fresh });
  if (!parts.length) return;
  const tone = h.tone!;
  h.ornRead = true;
  const rec = self.perform(h, kind, true);
  // D319: a free trill as a written one: on while the thumb shakes, settling when it stops.
  if (kind === "trill") self.startTrill(h, parts, t, n.midi, tone.v, tone.play, rec, nachschlag);
  else self.soundParts(h, parts, t, tone.v, tone.play, rec, kind === "schneller");
  if (kind === "trill") self.freeOrns.trills++;
  else if (kind === "mordent") self.freeOrns.mordents++;
  else if (kind === "turn") self.freeOrns.turns++;
  else self.freeOrns.shorts++;
  // A flourish only: the sign rising from the note, faint gold (no points, no streak, no flash over the verdict).
  self.pops.push({ tick: n.on, step: n.step, text: kind === "mordent" ? "~|" : kind === "trill" ? "TR" : kind === "turn" ? "S" : "~", at: performance.now(), gold: true, ink: FREE_INK });
  self.tap?.({ kind: "shake", tick: t, track: h.k, i: h.note, side: h.side, ornament: after ? "turn after the note" : kind, free: true });
}

/** D353: an ornament's notes from `t` (the last held), its main note's sound giving way; drawn as they sound (the overlay). */
export function soundParts(self: ProtoGame, h: Held, parts: [number, number, number][], t: number, v: ReturnType<typeof voicing>, play: Play, rec: Performed, detachLast = false) {
  const now = self.chip.ctx.currentTime;
  if (h.trill) h.trill.settled = true;
  play = ornamentPlay(v, play);
  // D1040 draft: the shake's own voice (shake-voice.ts): one note carrying the ornament's pitches (a slur), or each its own attack.
  const sv = shakeVoice(preset().id, v.patch);
  const carrier = sv?.kind === "slur" ? h.sounds.find((x) => x.glide) : undefined;
  if (sv?.kind === "slur" && carrier) {
    for (const sd of h.sounds) if (sd !== carrier) sd.stop(now + 0.02);
    for (const [pon, , pm] of parts) carrier.glide!(pm, sv.tau, now + Math.max(0, self.timeAt(pon) - self.timeAt(t)));
    h.sounds = [carrier];
    rec.parts.push(...parts);
    return;
  }
  for (const sd of h.sounds) sd.stop(now + 0.02);
  h.sounds = parts.map(([pon, pdur, pm], k) => {
    const at = now + Math.max(0, self.timeAt(pon) - self.timeAt(t));
    const last = k === parts.length - 1;
    // The Schneller's last note detached (I.2.8 §3: "never tied and never slurred").
    const hammer = sv?.kind === "hammer" && k > 0 ? { level: (play.level ?? 1) * sv.level, lp: Math.min(play.lp ?? Infinity, sv.lp) } : {};
    return self.touchNote(pm, at, last ? HOLD_MAX : Math.max(0.03, self.timeAt(pon + pdur) - self.timeAt(pon)), v, { ...play, ...hammer, legato: !(last && detachLast) });
  });
  rec.parts.push(...parts);
}

export function trillStep(self: ProtoGame, h: Held, now: number) {
  const r = h.trill!;
  if (h.passive) return void (r.settled = true);
  const t0 = self.chip.ctx.currentTime;
  const audioAt = (tick: number) => t0 + Math.max(0, self.timeAt(tick) - self.timeAt(now));
  const keep = (sd: Sounding, end: number) => {
    r.live = r.live.filter((x) => x.end > t0);
    r.live.push({ sd, end });
    h.sounds = r.live.map((x) => x.sd);
  };
  // Settled when the shaking stopped (or the note was judged ended under the thumb).
  if (r.next < r.parts.length && (!h.open || (MECH.trillFollowsShake && now - r.last > self.ticksOf(trillLifeMs(MECH.trillStopMs, 60000 / self.bpmAt(now)), now)))) {
    // The shaking stopped: the main note, held, from the end of the trill's note now sounding.
    const prev = r.parts[r.next - 1];
    let from = prev ? Math.max(now, prev[0] + prev[1]) : now;
    const last = r.parts[r.parts.length - 1];
    const end = last[0] + last[1];
    self.tap?.({ kind: "shake", tick: now, track: h.k, i: h.note, side: h.side, ornament: `settled: ${r.next} trill notes`, free: !h.orn });
    // D353: C. P. E. Bach's Nachschlag where the rule gives it: (the main note,) the step below, then the main note.
    const lower = r.parts.find((p) => p[2] < r.main)?.[2];
    if (r.nachschlag && prev && lower !== undefined && h.open) {
      const g = r.parts[0][1];
      for (const pm of prev[2] > r.main ? [r.main, lower] : [lower]) {
        if (from + g >= end) break;
        const at = audioAt(from);
        const len = Math.max(0.03, self.timeAt(from + g) - self.timeAt(from));
        const ov = r.piano ? PIANO_TRILL.overlap : 0;
        if (r.carrier) {
          r.carrier.glide!(pm, r.tau, at);
          r.rec?.parts.push([from, g, pm]);
          from += g;
          continue;
        }
        keep(self.touchNote(pm, at, len + ov, r.v, r.piano ? { ...r.play, legato: true, dampMul: PIANO_TRILL.dampMul, level: (r.play.level ?? 1) * 10 ** (PIANO_TRILL.auxDb / 20) } : { ...r.play, legato: true }), at + len + ov);
        r.rec?.parts.push([from, g, pm]);
        from += g;
      }
    }
    const at = audioAt(from);
    if (r.carrier) r.carrier.glide!(r.main, r.tau, at);
    else keep(self.touchNote(r.main, at, HOLD_MAX, r.v, { ...r.play, ...self.hammerPlay(r), legato: true }), at + HOLD_MAX);
    r.rec?.parts.push([from, Math.max(1, end - from), r.main]);
    r.next = r.parts.length;
    r.settled = true;
    return;
  }
  const ahead = now + self.secT(TRILL_AHEAD_S, now);
  while (r.next < r.parts.length && r.parts[r.next][0] <= ahead) {
    const [pon, pdur, pm] = r.parts[r.next];
    const last = r.next === r.parts.length - 1;
    const at = audioAt(pon);
    const len = (last ? HOLD_MAX : Math.max(0.03, self.timeAt(pon + pdur) - self.timeAt(pon))) + (r.piano?.over[r.next] ?? 0);
    if (r.carrier) r.carrier.glide!(pm, r.tau, at);
    else keep(self.touchNote(pm, at, len, r.v, self.trillPlay(r, r.next, { ...r.play, ...(r.next > 0 ? self.hammerPlay(r) : {}), legato: true })), at + len);
    r.rec?.parts.push([pon, pdur, pm]);
    r.next++;
  }
  if (r.next >= r.parts.length) r.settled = true;
}

/** ORN_STUDY.reenter (P2): a counted leg on a settled trill; the second restarts it from the note above, to the note's end (the same record, nachschlag and voice). */
export function trillAgain(self: ProtoGame, h: Held, t: number) {
  const r = h.trill!;
  const n = self.tracks[h.k].notes[h.note];
  if (!n || !h.open) return;
  const end = n.on + n.dur;
  const tr = r as typeof r & { again?: number };
  tr.again = (tr.again ?? 0) + 1;
  if (tr.again < 2) return;
  const parts = freeOrnamentParts(self.f, "trill", n.on, r.main, t, end, self.bpmAt(n.on), h.orn?.signs, { nachschlag: r.nachschlag });
  if (!parts.length) return;
  const tone = h.orn ?? h.tone;
  if (!tone) return;
  self.startTrill(h, parts, t, r.main, tone.v, tone.play, r.rec, r.nachschlag);
}

/**
 * ORN_STUDY.flickTurn (P4): on a plucked sound (the harpsichord, the harp, the lute and guitars), a quick sideways flick (14 px or more in 180 ms, flatter
 * than a 2:1 slope) on a held free note gives the turn (upper, main, lower, main) from now to the note's end; once a note. True when it fired.
 */
export function flickTurn(self: ProtoGame, h: Held, c: { x: number; y: number }, t: number): boolean {
  const fr = h.free!;
  const sm = (h.tone?.v.patch as { sample?: string } | undefined)?.sample ?? "";
  if (styleOf(preset().id) !== "harpsichord" && !/harp|lute|guitar/i.test(sm)) return false;
  const pts = ((h as Held & { flickPts?: { x: number; y: number; ms: number }[]; flickNote?: number }).flickPts ??= []);
  const hh = h as Held & { flickNote?: number };
  if (hh.flickNote === h.note) return false;
  const ms = self.evMs();
  pts.push({ x: c.x, y: c.y, ms });
  while (pts.length && ms - pts[0].ms > 200) pts.shift();
  if (!flickOf(pts, 14, 180) || fr.r.kind) return false;
  hh.flickNote = h.note;
  freeOrnament(self, h, "turn", t);
  return true;
}
