/** The game's frame step and the sweep of missed notes. Moved out of ProtoGame (proto-game.ts) as functions of the engine (code audit, Phase 2, D1145): each body as before, `this` written `self`; the method a one-line call. */
import { endingsBack } from "./first-endings.ts";
import { mixerActive } from "../../touch/chip/mixer.ts";
import { beatOf, inBar, meterAt } from "../../touch/fugue.ts";
import { fillsFor } from "../../touch/jazz-drums.ts";
import { LATIN_SOUNDS, latinPlan } from "../../touch/latin-drums.ts";
import { doublingPatch, doublingSeat, PATCHES, preset } from "../../touch/sound.ts";
import { musicLive, type Play, voicing } from "../../touch/chip.ts";
import { growthAt } from "../../touch/band-growth.ts";
import { entryGain } from "../../touch/player-lift.ts";
import { FAMILY, famBand, famEntryGain } from "../../touch/lift-family.ts";
import { ORGAN_TRILL_PIECES, organistTrill, realiseHeld, trillPlan } from "../../touch/ornament-play.ts";
/** D1164: an organist's trill note held this long (s) into the next (the keys passed finger to finger). */
const TRILL_KEY_OVERLAP = 0.015;
import { follow, joins } from "../../touch/phrasing.ts";
import { MECH } from "../mechanics.ts";
import { doublingFate } from "./doublings.ts";
import { isHarp } from "../harp-gliss.ts";
import { HARP_DAMP_TAU } from "../../touch/harp-ring.ts";
import { SYNTH_TRILL, VOICE_LAB } from "../../touch/synth-lab.ts";
import { onsetSeconds } from "../../touch/vox.ts";
import type { Patch } from "../../touch/sound.ts";
import { choroFluteOn, choroTongued } from "../../touch/choro-flute.ts";
import { windJoin, windOf } from "../../touch/wind-art.ts";
import { wholeAsks } from "../../touch/whole-marks.ts";
import { withForm } from "../../touch/fugue-form.ts";
import { emitMusic } from "../../touch/music-events.ts";
import { givesWay, SPARE_DOUBLING, SPARE_ORNAMENT } from "../../touch/families.ts";
import { PIANO_TRILL } from "../../touch/piano-trill.ts";
import { SWEEP_GRACE_S } from "./types.ts";
import { chordOf, type LaneNote, sweep } from "../../touch/lanes.ts";
import type { ProtoGame } from "../proto-game.ts";
import { sungAt } from "../../touch/sung.ts";
import { bandPhraseDb } from "../../touch/band-phrase.ts";
import { FRENCH, spreadDelay, tenueLength } from "../../touch/french-manner.ts";
import type { OtherNote } from "../../touch/voice-mode.ts";

/** One frame: the beat (or the band) and the others scheduled ahead; the window panned; notes gone by marked missed. True at the end. */
/** D1273: a singer's onset off the beat (s): within ±VOX_RUN.jitterMs, fixed by the voice and the onset (a render repeats). */
function voxJitter(voice: number, on: number): number {
  const h = Math.sin(voice * 127.1 + on * 0.0731) * 43758.5453;
  return ((h - Math.floor(h)) * 2 - 1) * VOX_RUN.jitterMs / 1000;
}
/** D1273: notes already sung within a run, by game ("voice:onset"), skipped when their turn comes. */
const MERGED = new WeakMap<ProtoGame, Set<string>>();
/** D1273: a sung run's lightening at each note (dB) and its glide's bounds (s). */
export const VOX_RUN = { dipDb: 1.2, glide: [0.02, 0.05] as const, span: 4, jitterMs: 8 };

/**
 * D1273, CAPELLA's singers: the notes of the melisma `n` begins (the same syllable, joined one to the next, no ornament among them, within
 * VOX_RUN.span semitones of its first note, nowhere the band may wait for the player), with each one's index in `others`; null where
 * there is no run of two or more. The notes after the first are marked as sung (MERGED).
 */
function voxRun(self: ProtoGame, n: OtherNote): { n: OtherNote; k: number }[] | null {
  const sg = sungAt(self.f, n.voice, n.on);
  if (!sg || !sg.first || sg.last) return null;
  const out: { n: OtherNote; k: number }[] = [{ n, k: self.nextOther - 1 }];
  let prev = n;
  for (let k = self.nextOther; k < Math.min(self.others.length, self.nextOther + 400); k++) {
    const o = self.others[k];
    if (o.on > prev.on + prev.dur + self.f.tpq) break;
    if (o.voice !== n.voice || o.band || o.as) continue;
    const so = sungAt(self.f, n.voice, o.on);
    if (!so || so.first || o.on - (prev.on + prev.dur) > self.f.tpq / 4 || Math.abs(o.midi - n.midi) > VOX_RUN.span || self.ornaments.has(`${o.voice}:${o.on}`)) break;
    if (self.bandT && self.bandT.crossing(prev.on, o.on + o.dur) >= 0) break;
    out.push({ n: o, k });
    prev = o;
    if (so.last) break;
  }
  if (out.length < 2) return null;
  let m = MERGED.get(self);
  if (!m) MERGED.set(self, (m = new Set()));
  for (const r of out.slice(1)) m.add(`${r.n.voice}:${r.n.on}`);
  return out;
}

/**
 * D2025 (trial, VOICE_LAB.legato): a singer's syllable held into the next syllable's consonant, as singers join their words
 * (the consonant the articulation, not a silence before it); `end` kept where a written rest, a breath or a gap over VOICE_LAB.legatoMax
 * follows, and within a melisma (the reading joins those already). A piece without words: every note carried to the next (20 ms apart).
 */
function voxHold(self: ProtoGame, voice: number, on: number, dur: number, end: number): number {
  if (!VOICE_LAB.legato) return end;
  const sg = sungAt(self.f, voice, on);
  const wordless = !self.f.lyrics;
  if (!wordless && (!sg || !sg.last)) return end;
  const vs = self.f.voices[voice];
  const i = vs.findIndex((x) => x[0] === on);
  const nx = i >= 0 ? vs[i + 1] : undefined;
  if (!nx || nx[0] > on + Math.max(dur, vs[i][1])) return end;
  // a wordless line sung on its vowel: each note carried to the next, a breath's width apart (the throat's own re-articulation)
  if (wordless) {
    const t = self.timeAt(nx[0]) - 0.02;
    return t > end && t - end <= VOICE_LAB.legatoMax ? t : end;
  }
  const ns = sungAt(self.f, voice, nx[0]);
  if (!ns || ns.breath) return end;
  const target = self.timeAt(nx[0]) - onsetSeconds(ns.onset) - (ns.onset.length ? 0.005 : 0.03);
  return target > end && target - end <= VOICE_LAB.legatoMax ? target : end;
}

export function step(self: ProtoGame): boolean {
  const ch = self.chip;
  // D308: paused: the clock held where it stopped, nothing scheduled, nothing judged.
  if (self.pausedAt !== null) return false;
  self.evTs = null;
  // D1055: a bow that stopped eases back (read on the clock: a still thumb sends nothing).
  for (const h of self.held.values()) if (h.bow && !h.passive) h.bow.tick(self.evMs(), self.bowSounds(h));
  // D1065: the tilt's lean on the held guitar notes (their feedback), read on the clock.
  for (const h of self.held.values()) if (h.guitar && !h.passive) h.guitar.tick(self.evMs(), self.bowSounds(h));
  // D1158: the synthesizer's and chip's shake falling away on a still thumb, its push settling (read on the clock).
  for (const h of self.held.values()) if (h.synth && !h.passive) h.synth.tick(self.evMs(), self.bowSounds(h));
  // D376 (MECH.glenn): over-legato's ringing notes past their cap let go.
  if (self.rings.items.length) self.rings.frame(ch.ctx.currentTime);
  // D345: sounds past their own schedule let go even where the browser never reports their end.
  ch.sweep?.();
  self.bandT?.frame(ch.heard());
  // D491: the count after a pause over: the clock runs on from the pause point.
  if (self.goAt !== null && ch.heard() >= self.goAt) (self.holdTick = null), (self.goAt = null);
  // D1081, REPEAT: the clock reached the jump (the section's end, heard): the first pass is judged and set aside.
  if (self.rep?.seam && ch.heard() >= self.rep.seam.te) self.repeatLand();
  self.now = self.tickAt(ch.heard());
  // D1081: the second pass over: its notes judged, its points set aside (first pass only, D1079). An unpressed button is gone with the section's end.
  if (self.rep?.pass === 2 && self.now >= self.rep.to) self.repeatSettle(false);
  else if (self.rep?.pass === 1 && !self.rep.latched && self.now >= self.rep.to) self.rep.pass = 3;
  // D1085: the next section of the piece, once this one is over.
  if (self.rep?.pass === 3 && self.repQueue.length) self.rep = self.newRepeatRun(self.repQueue.shift()!);
  // D332: runs whose last note was struck: their trend told (RUN ✗ re-judges the run rule's notes).
  if (self.runDue.length) self.runsDue();
  self.slurWaits();
  self.pedalStep();
  self.arcCues();
  self.arcCues2();
  self.sweepStep();
  self.traceStep();
  self.glideStep();
  if (self.o.demo) self.demoRun();
  // D252, LIFT: the doublings as the music grows (a 4′ from a quarter of the way, a 16′ from two thirds).
  if (self.arc?.lift) {
    const l = self.liftNow(self.now + self.secT(0.5, self.now));
    ch.coupling = { up: l > 0.25 ? 0.18 + 0.27 * Math.min(1, (l - 0.25) / 0.75) : 0, down: l > 0.66 ? 0.4 * Math.min(1, (l - 0.66) / 0.34) : 0, split: 48 };
  }
  // D686: BASICS's ideas wait at their first note only (the notes before it struck: none), then the music flows.
  if (self.o.wait || (self.o.waitFirst && self.notes.length && self.notes[0].state === "pending")) {
    const nx = self.next();
    const on = nx >= 0 ? self.notes[nx].on : null;
    if (on !== null && on >= self.entry && self.now > on) {
      // Held at the note: time given, not the note.
      self.anchorTick = on;
      self.anchorAt = ch.heard();
      self.now = on;
    }
  }
  // D1318: the recorded band kept with the clock (stopped where the clock holds, started where it runs on).
  self.recBand?.frame(self);
  // D223: what is drawn runs the screen's own delay ahead of the clock as heard (none: the same).
  self.viewNow = ch.visual && !self.o.wait ? self.tickAt(ch.heard() + ch.visual) : self.now;
  // D211: a phone schedules further ahead (a frame held up by the screen or the collector must not leave the others late).
  let horizon = Math.min(self.tickAt(ch.ctx.currentTime + self.lookS()), self.end);
  // D1081, REPEAT pressed: the scheduler reaches the section's end: the clock goes back to its start, so the notes ahead are the repeated bars'.
  if (self.rep && self.rep.pass === 1 && !self.rep.seam && self.rep.latched && horizon >= self.rep.to) {
    self.repeatSeam();
    horizon = Math.min(self.tickAt(ch.ctx.currentTime + self.lookS()), self.end);
  }
  // D328: nothing scheduled past a point where the band may wait for the player (and FOLLOWS: each beat's tempo set as it is reached).
  if (self.bandT) horizon = self.bandT.plan(horizon, [...self.held.values()].some((h) => !h.wait));
  while (self.nextBeat <= horizon) {
    // D1129: in a piece that changes metre (the St Anne fugue), the beat and the bar's beats of the metre in force at this beat.
    const local = self.f.meters?.length ? beatOf(self.f, self.nextBeat) : null;
    const B = local?.ticks ?? self.beat;
    const PB = local?.perBar ?? self.perBar;
    // D491: the count after a pause clicked, the beats back on the bar's grid (the first at or after the pause point).
    if (self.snapBeat !== null && self.nextBeat >= self.snapBeat - 1e-6) {
      const base = local ? Math.max(self.start, self.f.meters!.filter((m) => m.on <= self.snapBeat!).at(-1)?.on ?? self.start) : self.start;
      const SB = local ? beatOf(self.f, self.snapBeat).ticks : self.beat;
      self.nextBeat = base + Math.ceil((self.snapBeat - base) / SB - 1e-6) * SB;
      self.snapBeat = null;
      continue;
    }
    // Beats gone by while the clock ran unwatched (a hidden tab): not played late in a burst.
    if (self.timeAt(self.nextBeat) < ch.ctx.currentTime - 0.03) {
      self.nextBeat += B;
      continue;
    }
    // The beat's place in its bar, by the bars as written (D184: counted from the count-in, a bar of
    // three put the downbeat on its last beat).
    // D1291: LISTEN counts from the start of a whole run (barBase), so a jump keeps the pattern's bar.
    const n = Math.round((self.nextBeat - (self.barBase ?? self.start)) / B);
    const inBarBeat = Math.round(inBar(self.f, self.nextBeat) / B) % PB;
    const accent = inBarBeat === 0;
    // D177: past the count-in, a band's rhythm section plays the beat instead of the click.
    const compound = B !== self.f.tpq * (4 / Number(meterAt(self.f, self.nextBeat).split("/")[1]));
    // D941: and no beat while BASICS waits at its first note: the player's first touch is beat one, the beat after it.
    if (self.o.wait || (self.o.waitFirst && (self.now < self.entry || self.notes[0]?.state === "pending"))) {
      self.nextBeat += B;
      continue;
    }
    // The beat's length as it sounds (D191: the final ritard included, the drums' off-beats with it).
    const beatS = self.timeAt(self.nextBeat + B) - self.timeAt(self.nextBeat);
    // D216, KIMIKO: her recording alone keeps the time: no band, no click past a quiet count-in.
    const kimiko = !!self.o.her;
    if (kimiko && self.nextBeat >= self.entry) {
      self.nextBeat += B;
      continue;
    }
    // D308: the bar of count-in after a pause clicks as the first count-in does (no band).
    const counting = self.nextBeat < self.entry || (self.resumeAt !== null && self.nextBeat < self.resumeAt);
    // D503: and what the rhythm section may follow: the tick and the beat (JAZZ QUARTET's scripted fills), the piece, Busoni's level here;
    // D521: the piece itself (BOSSA NOVA's drums read its form). D520/D522: SALSA's and CHORINHO's plan (latin-drums.ts: the pulse, the entries, the moments).
    const band = !counting && (!self.o.solo || !!self.o.band) && !kimiko && ch.groove?.(self.timeAt(self.nextBeat), beatS, inBarBeat, Math.floor(n / PB), PB, compound, { tick: self.nextBeat, beat: B, fills: fillsFor(self.f, B, PB), end: self.goesRound ? Infinity : self.f.length, dynDb: self.bandDynAt(self.nextBeat), piece: self.f, ...(LATIN_SOUNDS[preset().id] ? { latin: latinPlan(self.f, B, PB) } : {}) });
    // D342: a drill's click (THE MANUAL), fading out where it asks.
    const ck = self.o.click;
    // D346: past the count-in, no click at all (the owner: "this metronome beating in every piece"); only a drill asks for one.
    // D369: the lessons' metronome (LESSON_CLICK) softer than the count-in, on every beat of the take.
    const ckGain = ck?.gain ?? 0.12;
    // D413: his demonstration clicks no count-in (nor the bar after a pause).
    // D1291: nor LISTEN (nobody to count in).
    const clickGain = counting && (self.o.demo || self.o.allBand) ? 0 : counting || !ck ? (counting ? (kimiko ? 0.05 : 0.12) : 0) : self.nextBeat < ck.full ? ckGain : self.nextBeat >= ck.gone ? 0 : ckGain * (1 - (self.nextBeat - ck.full) / Math.max(1, ck.gone - ck.full));
    if (!band && clickGain > 0.004) ch.tick(self.timeAt(self.nextBeat), accent, clickGain);
    self.nextBeat += B;
  }
  // D2092: a doubling of the player's line waits for the player's note: struck, it sounds with it; missed, it is silent (LISTEN and a take played back: as written).
  const gated = !self.o.allBand && !self.listen;
  const struck: { k: number; pass2: boolean }[] = [];
  if (self.doublingsDue.length)
    self.doublingsDue = self.doublingsDue.filter((d) => {
      if (d.pass2 && self.rep?.seam) return true;
      const fate = doublingFate(self, self.others[d.k]);
      if (fate === "go") struck.push(d);
      return fate === "wait";
    });
  const clock = { at: self.anchorAt, tick: self.anchorTick, rit: self.rit };
  while (struck.length || (self.nextOther < self.others.length && self.others[self.nextOther].on <= horizon)) {
    const late = struck.shift();
    const waited = !!late;
    const kn = late ? late.k : self.nextOther++;
    // One of the first pass's, struck once the scheduler is in the repeat (Repeat's seam): on the first pass's clock.
    const old = late && !late.pass2 && self.rep?.seam;
    self.anchorAt = old ? old.at : clock.at;
    self.anchorTick = old ? old.tick : clock.tick;
    self.rit = old ? old.rit : clock.rit;
    const n = self.others[kn];
    if (gated && n.as && !waited) {
      const pass2 = !!self.rep?.seam;
      const fate = pass2 ? "wait" : doublingFate(self, n);
      if (fate === "wait") self.doublingsDue.push({ k: kn, pass2 });
      if (fate !== "go") continue;
    }
    if (!self.rep?.seam && n.on < self.now - self.beat) continue;
    // D326: a voice muted (TOOLS) is not sounded.
    if (self.o.mute?.includes(n.voice)) continue;
    // D1318: the recorded band plays it (recorded-band.ts).
    if (self.recBand?.covers(n.on)) continue;
    // D1088: a doubling instrument's note on its seat in the piece's own line-up on this sound; none there, not sounded.
    const dseat = n.as ? doublingSeat(n.as.seat, self.f.voices.length) : null;
    if (n.as && !dseat) continue;
    // D250: the bass's pedal sounds only while the player holds it.
    const bp = self.bassPedal;
    if (bp && n.midi === bp.midi && n.on >= bp.on && n.on < bp.end && bp.id === null) continue;
    // D1273: a note already sung within a run (voxRun: the voice moved to it on the run's one tone).
    if (MERGED.get(self)?.delete(`${n.voice}:${n.on}`)) continue;
    const sh0 = self.shapes[kn];
    // D612: a low brass note's length capped (never a joined one: the reading's slurs and ties as they are).
    const cap = !n.band && sh0.art !== "join" && sh0.art !== "syllable" && !sh0.over ? self.lengthCaps?.get(`${n.voice}:${n.on}`) : undefined;
    const sh1 = cap !== undefined && cap < sh0.hold ? { ...sh0, hold: cap } : sh0;
    // D1451 (listening page only, FRENCH.band off in the game): the accompaniment's chords spread from the bass, its broken chords ringing.
    const sh = FRENCH.band && !n.band ? frenchShape(self.f, n, sh1, self.ornaments.has(`${n.voice}:${n.on}`)) : sh1;
    // D302: a joined note held over the next one's onset (sh.over), crossfaded into it.
    // D328: a sound held over a point where the band may wait, scheduled longer, stopped once it is settled.
    const hx = self.bandT ? self.bandT.crossing(n.on, n.on + n.dur * sh.hold) : -1;
    const ext = hx >= 0 ? self.bandT!.waitMaxS + 0.25 : 0;
    // D339: the band's shaped time (phrasing.ts RUBATO): a note let go before the next ends where it puts it.
    const len0 = self.timeAt(n.on + n.dur * sh.hold) - self.timeAt(n.on) + sh.over + sh.stretch;
    // D2008: the family lift (harpsichord, strings, oboe, organ, piano sounds only): each instrument's lift at the entries (lift-family.ts).
    const fb = FAMILY.on && !n.band ? famBand(self.f, self.subj.cues, (t) => self.timeAt(t), n.voice, n.on, len0) : null;
    const due = self.timeAt(n.on) + sh.nudge - (fb?.earlyS ?? 0) + (fb?.lateS ?? 0);
    const at = Math.max(ch.ctx.currentTime, due);
    const len1 = len0 + (fb ? fb.extS + fb.earlyS - fb.cutS - fb.lateS : 0);
    // D2092: a doubling begun with a late strike still ends where it is written to.
    const len = waited ? Math.max(Math.min(len1, 0.08), len1 - (at - due)) : len1;
    // D213: the subject brighter and crisper, the others duller during an entry; the fugue's effect on the subject.
    const sv0 = self.subj.shape(n.voice, n.on, voicing(n.voice, self.f.voices.length, false));
    const sv1 = fb ? { ...sv0, play: { ...sv0.play, ...fb.play, level: (sv0.play.level ?? 1) * (fb.play.level ?? 1) } } : sv0;
    // Atlas LISTEN's mixer: a band note joins its voice's strip (only while the mixer is off its default).
    const sv = mixerActive() ? { ...sv1, play: { ...sv1.play, mixVoice: n.voice } } : sv1;
    // D577: the sound's growth with the form (band-growth.ts: BACH BRASS veiled in the episodes, brighter and in a larger room toward the climax).
    const gw0 = self.growth ? growthAt(self.f, n.on, self.growth) : null;
    // D614: a veiled episode's trumpet on its mute (within the mute's recordings), the lowpass off it where the spec says.
    const mt = self.mute;
    const muted = !!(mt && gw0?.veiled && sv.v.patch === PATCHES[mt.from] && n.midi >= mt.compass[0] && n.midi <= mt.compass[1]);
    const vv0 = muted ? { ...sv.v, patch: PATCHES[mt!.to] } : sv.v;
    const { bass: _bass, ...vvd } = vv0;
    const vv = dseat ? { ...vvd, patch: doublingPatch(dseat[0]), pan: n.as!.pan ?? dseat[1], gain: dseat[2] ?? 1 } : vv0;
    // D1273: a singer's syllable a few ms off the beat, each singer and syllable its own (singers are never exactly together); a run's notes keep its time.
    const atV = vv.patch?.vox && !n.band && sungAt(self.f, n.voice, n.on)?.first ? Math.max(ch.ctx.currentTime, at + voxJitter(n.voice, n.on)) : at;
    // D508: the band's balance: the voice's trim, and its subject's entry a little forward (not where Busoni's palette brings it out).
    const bal = (self.trims[n.voice] ?? 1) * (sv.sn ? famEntryGain(false) ?? entryGain(false, self.whole?.paletteAt(n.voice, n.on).entryDb ?? 0) : 1) * (self.labGain?.[n.voice] ?? 1) * (n.as?.gain ?? 1) * (vv.patch?.phrase ? 10 ** (bandPhraseDb(self.f, n.voice, n.on, vv.patch) / 20) : 1);
    const prev = self.lastOther.get(n.voice);
    // D363: a band-only voice's note (a divisi) sounds as its parent but is not its line: no ornament of the line's, not its line's last note.
    if (!n.band) self.lastOther.set(n.voice, n.midi);
    // D205: an ornamented note sounds its ornament (its parts on the audio clock), its main note last.
    // D1102: a band-only note's own sign (BandVoice.orn: BWV 930's inner notes) played as a line's is.
    // D1510: the repeat under way 3 (the developer view's harpsichord): the game's voices plain, their printed ornaments left to the player.
    const orn = self.repeatPlain ? undefined : n.band ? (n.orn ? { signs: n.orn, graces: [] } : undefined) : self.ornaments.get(`${n.voice}:${n.on}`);
    let parts = orn ? realiseHeld(self.f, orn, n.on, n.dur, sh.hold, n.midi, prev, self.bpmAt(n.on)) : [[n.on, 0, n.midi] as [number, number, number]];
    // D1164: the organist's trill on an organ stop, the lip trill on BACH BRASS (MECH.organTrill, MECH.brassTrill): rebuilt unsnapped at their speed.
    const isTrill = !!orn && /[TtODU]/.test(orn.signs) && parts.length >= 4;
    const trillMode = isTrill && vv.patch?.pipe && (MECH.organTrill === "organist" || MECH.organTrill === "grow") ? "organ" : isTrill && MECH.brassTrill === "lip" && vv.patch?.sample?.startsWith("brass") ? "lip" : null;
    // D1172: the trill made as the instrument makes it (chip/trill-shape.ts): the organ's two pipes gated by their keys, the brass's one tone moved by the lips.
    // D1175: the organ fugues' own: "auto" (a long trill growing, a short one even) unless the switch says otherwise.
    const otr = MECH.organTrill === "now" && ORGAN_TRILL_PIECES.has(self.f.id) ? "auto" : MECH.organTrill;
    // D1179: and their brass trills likewise (the owner: "same decision for organ trill goes to brass trill"): the lip trill, long ones growing.
    const btr = MECH.brassTrill === "now" && ORGAN_TRILL_PIECES.has(self.f.id) ? "auto" : MECH.brassTrill;
    const made = isTrill && vv.patch?.pipe && (otr === "keys" || otr === "keysGrow" || otr === "auto") ? "keys" : isTrill && (btr === "lips" || btr === "lipsGrow" || btr === "auto") && vv.patch?.sample?.startsWith("brass") ? "lips" : null;
    const madeFrom = made ? { U: parts[0][2], L: parts[parts.length - 2][2] < n.midi ? parts[parts.length - 2][2] : null } : null;
    if (trillMode) {
      const perSec = trillMode === "organ" ? MECH.organTrillPerSecond : MECH.brassTrillPerSecond;
      const unit = (self.f.tpq * self.bpmAt(n.on)) / 60 / perSec;
      parts = organistTrill(parts, n.on, n.dur, unit, trillMode === "organ" && MECH.organTrill === "grow");
      const last = parts[parts.length - 1];
      if (sh.hold < 1) last[1] = Math.max(Math.round(last[1] / 2), Math.round(last[1] - n.dur * (1 - sh.hold)));
    }
    // D385: on the piano a trill is a pianist's (piano-trill.ts): unsnapped, its upper notes lighter and uneven,
    // overlapped with the dampers half-seated, the two pitches from two recordings; from the main note where
    // a whole-piece reading plays it (Busoni's own realisation).
    const ptr = orn && /[TtODU]/.test(orn.signs) ? self.pianoTrillOf(parts, n.midi, self.whole ? "main" : "upper") : undefined;
    if (ptr) parts = ptr.parts;
    // D353: the band's ornaments drawn over their notes as they sound (fainter than the player's).
    if (orn && parts.length > 1) self.bandPerformed.push({ kind: /[TtODU]/.test(orn.signs) ? "trill" : /[Mm]/.test(orn.signs) ? "mordent" : /[S$J]/.test(orn.signs) ? "turn" : "short", free: false, band: true, voice: n.voice, step: n.step, midi: n.midi, on: n.on, end: n.on + n.dur, parts });
    const jn = joins(sh);
    // D429: a bowed band note (Patch.bow) joined as a string player joins: inside one of the reading's slurs the
    // same bow (a slur), any other join a new bow (bow change); its give-way to the next likewise.
    const bowed = !!vv.patch?.bow && MECH.glenn;
    const place = bowed && self.whole ? wholeAsks(self.whole).get(`${n.voice}:${n.on}`)?.slur : undefined;
    // D1174, D1177: CHORINHO's flute tongued and slurred by the piece's style (choro-flute.ts choroTongued: fast slur two/tongue two,
    // moderate slur three/tongue one, slow the group slurred; a note of half a beat or more tongued); how it gives way by the next note's.
    const choro = bowed && choroFluteOn(vv.patch);
    const tongued = (on: number, dur: number) => choroTongued(inBar(self.f, on), dur, beatOf(self.f, on).ticks, self.f.tpq);
    const nextIn = (): { on: number; dur: number } | null => {
      for (let k = self.nextOther; k < Math.min(self.others.length, self.nextOther + 64); k++) {
        const o = self.others[k];
        if (o.voice === n.voice && !o.band && o.on >= n.on + n.dur) return o;
      }
      return null;
    };
    // D1182 (MECH.windArt "piece"): every other wind likewise, by its own players' way (wind-art.ts windJoin: choro, baroque, swing, bossa,
    // classical; the classical family by the reading's slurs, D429); a soft legato tongue (d) its own entry.
    const wind = bowed && !choro ? windOf(vv.patch) : null;
    const joinAt = (on: number, dur: number, at?: string) => windJoin(wind!, inBar(self.f, on), dur, beatOf(self.f, on).ticks, at);
    const wj = wind && jn.legato ? joinAt(n.on, n.dur, place) : null;
    const nx = (choro || wind) && jn.tie ? nextIn() : null;
    const wOut = wind && jn.tie ? (place === "first" || place === "mid" ? "s" : joinAt(n.on + n.dur, nx?.dur ?? n.dur)) : null;
    const bowIn: Play = choro ? (jn.legato ? (tongued(n.on, n.dur) ? { bowChange: true } : { slur: true }) : {}) : wj ? (wj === "s" ? { slur: true } : wj === "d" ? { bowChange: true, softTongue: true } : { bowChange: true }) : bowed && jn.legato ? (place === "mid" || place === "last" ? { slur: true } : { bowChange: true }) : {};
    const bowOut: Play = choro ? (jn.tie ? { give: tongued(n.on + n.dur, nx?.dur ?? n.dur) ? "bow" : "slur" } : {}) : wOut ? { give: wOut === "s" ? "slur" : "bow" } : bowed && jn.tie ? { give: place === "first" || place === "mid" ? "slur" : "bow" } : {};
    // D355: the band's colour where the note starts (colour.ts).
    // D513: and the form's (a subject zone, an episode, the climax): its shelf, room and registration, its level below.
    // D1136: a piece with its own organ line-up (Preset.pieces: the Orgelbüchlein, BWV 582) keeps each line's colour fixed for the piece, as
    // historically informed organists register it (D1118): the form's registration (flutes, principals, plenum by section) stands aside there.
    const fm0 = self.form?.at(preset().id, n.on) ?? null;
    const fm = fm0?.colour.reg && preset().id === "chamberOrgan" && preset().pieces?.[self.f.id] ? { ...fm0, colour: { ...fm0.colour, reg: undefined } } : fm0;
    const gw = gw0 && muted && !mt!.lp ? { ...gw0, colour: { tone: gw0.colour.tone } } : gw0;
    const cl = withForm(withForm(self.colour?.at(n.on, n.voice) ?? null, fm?.colour ?? null), gw?.colour ?? null);
    // D602: a manual's change in the script reported to the studio as it sounds (a voice to the other manual, a stop drawn).
    if (self.manuals && cl?.reg && musicLive()) {
      const key = cl.reg.join(" ");
      if (self.manualSeen[n.voice] !== key) {
        if (self.manualSeen[n.voice] !== undefined) emitMusic({ tick: n.on, kind: "registration", level: 0.6, voice: n.voice, piece: key || "8'" });
        self.manualSeen[n.voice] = key;
      }
    }
    // D1088 → D1096: what the phone's cap lets go first (chip.ts makeRoom): a doubling instrument's note, then an accompanying instrument's in a big chorus (never a sung voice's or the continuo's).
    const spare = n.as ? SPARE_DOUBLING : givesWay(self.f.families?.[n.voice]);
    const uni = n.as ? {} : self.unisonPlay(n.voice, n.on, vv.pan ?? 0);
    const fdb = fm ? 10 ** (fm.db / 20) : 1;
    // D504: the continuo on the bass's note where the piece's script has it (an ornamented note: the bass alone).
    const ct = parts.length === 1 && !n.band ? (self.continuo?.at(n.on, n.voice) ?? null) : null;
    const sg = self.stage ? self.stage.at(n.on) : null;
    // D1273 (CAPELLA's singers): a melisma sung as one tone (voxRun): the voice moves from note to note (Play.steps, a short glide and a
    // slight lightening at each: dips), never restarting its recording; its consonants at the syllable's start and end, its vibrato only on the last note.
    const run = !orn && !n.band && !n.as && vv.patch?.vox ? voxRun(self, n) : null;
    if (run) {
      const last = run[run.length - 1];
      const shL = self.shapes[last.k];
      const end = voxHold(self, n.voice, last.n.on, last.n.dur, self.timeAt(last.n.on + last.n.dur * shL.hold) + shL.over + shL.nudge);
      const jL = joins(shL);
      const steps = run.slice(1).map((r) => ({ at: Math.max(at, self.timeAt(r.n.on) + self.shapes[r.k].nudge), cents: (r.n.midi - n.midi) * 100 }));
      const shortest = Math.min(...run.slice(0, -1).map((r) => self.timeAt(r.n.on + r.n.dur) - self.timeAt(r.n.on)));
      const sg1 = sungAt(self.f, n.voice, n.on)!;
      const sgL = sungAt(self.f, n.voice, last.n.on)!;
      const ph = 10 ** ((sg1.phraseDb ?? 0) / 20);
      const sd = ch.note(n.midi, atV, end - atV, vv, { ...sv.play, ...(jn.legato ? { legato: true, from: jn.from } : {}), ...bowIn, ...(jL.tie ? { tie: jL.tie } : {}), ...(jL.final ? { final: true } : {}), ...(jL.vel !== undefined ? { vel: jL.vel } : {}), level: follow(sh, self.feel) * (sv.play.level ?? 1) * bal * fdb * ph, ...(cl ? { colour: cl } : {}), ...(spare ? { spare } : {}), steps, dips: steps.map((x) => x.at), dipDb: VOX_RUN.dipDb, stepGlide: Math.max(VOX_RUN.glide[0], Math.min(VOX_RUN.glide[1], shortest * 0.2)), sung: { ...sg1, last: sgL.last, coda: sgL.coda } });
      if (sd) self.band.push({ sd, until: end + 0.6, end });
      continue;
    }
    // D1287 (SYNTH_TRILL.oneTone): an ornament on a sustained synthesized patch (no recording, no pipe) as one tone whose pitch moves.
    const synthOne = SYNTH_TRILL.oneTone && SYNTH_TRILL.oneToneSounds.includes(preset().id) && !made && !trillMode && !ptr && !!orn && parts.length >= 2 && !n.band && oneToneSynth(vv.patch);
    if (synthOne) {
      const base = parts[0][2];
      const lastP = parts[parts.length - 1];
      const start = Math.max(ch.ctx.currentTime, self.timeAt(parts[0][0]) + sh.nudge);
      const end = self.timeAt(lastP[0] + lastP[1]) + sh.nudge + sh.over + ext;
      const steps = parts.slice(1).map(([pon, , pm]) => ({ at: Math.max(start, self.timeAt(pon) + sh.nudge), cents: (pm - base) * 100 }));
      const shortest = Math.min(...parts.slice(0, -1).map(([pon, pdur]) => self.timeAt(pon + pdur) - self.timeAt(pon)));
      const art: Play = { ...(jn.legato ? { legato: true, from: jn.from } : {}), ...(jn.tie ? { tie: jn.tie } : {}), ...(jn.final ? { final: true } : {}), ...(jn.apart ? { apart: true } : {}), ...(jn.vel !== undefined ? { vel: jn.vel } : {}), ...(jn.roomMul ? { roomMul: jn.roomMul } : {}) };
      const sd = ch.note(base, start, end - start, vv, { ...sv.play, ...art, ...bowIn, ...(!ext ? bowOut : {}), level: follow(sh, self.feel) * (sv.play.level ?? 1) * bal * fdb, ...(cl ? { colour: cl } : {}), ...(gw && gw.roomMul !== 1 ? { roomMul: (art.roomMul ?? 1) * gw.roomMul } : {}), ...(sg ? { stage: sg } : {}), ...(spare ? { spare } : {}), steps, stepGlide: Math.min(SYNTH_TRILL.glide, shortest * 0.25) });
      if (sd) {
        self.band.push({ sd, until: end + 0.6, end });
        if (ext) self.bandT!.hold(hx, sd, lastP[0] + lastP[1], sh.over + sh.nudge);
      }
    } else if (made && madeFrom) {
      const start = Math.max(ch.ctx.currentTime, self.timeAt(n.on) + sh.nudge);
      const end = self.timeAt(n.on + n.dur * sh.hold) + sh.nudge;
      const longTrill = end - start >= MECH.trillGrowMinS;
      const grow = (made === "keys" ? otr === "keysGrow" || (otr === "auto" && longTrill) : btr === "lipsGrow" || (btr === "auto" && longTrill)) ? { from: MECH.trillGrowFrom, over: MECH.trillGrowOver } : undefined;
      const ev = trillPlan(start, end, madeFrom.U, n.midi, madeFrom.L, made === "keys" ? (grow ? MECH.organTrillGrowTo : MECH.organTrillPerSecond) : grow ? MECH.brassTrillGrowTo : MECH.brassTrillPerSecond, { grow, jitter: MECH.trillJitter });
      const held = ev[ev.length - 1];
      const common: Play = { ...sv.play, ...(jn.tie ? { tie: jn.tie } : {}), ...(jn.final ? { final: true } : {}), ...(jn.vel !== undefined ? { vel: jn.vel } : {}), ...(jn.roomMul ? { roomMul: jn.roomMul } : {}), level: follow(sh, self.feel) * (sv.play.level ?? 1) * bal * fdb, ...(cl ? { colour: cl } : {}), ...(gw && gw.roomMul !== 1 ? { roomMul: (jn.roomMul ?? 1) * gw.roomMul } : {}), ...(sg ? { stage: sg } : {}), ...(spare ? { spare } : {}) };
      const tail = sh.over + ext;
      if (made === "keys") {
        // One pipe a pitch, held on its loop the whole trill (entered where it speaks steadily), opened at each key-down, shut at each key-up;
        // both heard on the main note's side of the case. The main note's last key held to the note's end.
        const side = ((n.midi % 12) + 12) % 12 % 2 === 0 ? -1 : 1;
        for (const pitch of [...new Set(ev.map((e) => e.pitch))]) {
          const mine = ev.filter((e) => e.pitch === pitch);
          const on = mine[0].on;
          const off = mine.includes(held) ? end + tail : mine[mine.length - 1].off + 0.05;
          const gates = mine.map((e) => (e === held ? { on: e.on } : { on: e.on, off: e.off - 0.004 }));
          const sd = ch.note(pitch, on, off - on, vv, { ...common, legato: true, retake: true, gates, gateTau: { a: 0.018, r: 0.01 }, pipeSide: side });
          if (sd) {
            self.band.push({ sd, until: off + 0.6, end: off });
            if (mine.includes(held) && ext) self.bandT!.hold(hx, sd, n.on + n.dur * sh.hold, sh.over + sh.nudge);
          }
        }
      } else {
        // One tone, from the upper note, moved between the notes by the lips (a short glide, the level dipping a little through each).
        const sd = ch.note(n.midi, start, end + tail - start, vv, { ...common, ...(jn.legato ? { legato: true, from: jn.from } : {}), ...bowIn, steps: ev.map((e) => ({ at: e.on, cents: (e.pitch - n.midi) * 100 })), dips: ev.slice(1).map((e) => e.on), stepGlide: 0.018, dipDb: 3 });
        if (sd) {
          self.band.push({ sd, until: end + tail + 0.6, end: end + tail });
          if (ext) self.bandT!.hold(hx, sd, n.on + n.dur * sh.hold, sh.over + sh.nudge);
        }
      }
    } else for (const [q, [pon, pdur, pmidi]] of parts.entries()) {
      const pat = orn ? Math.max(ch.ctx.currentTime, self.timeAt(pon) + sh.nudge) : atV;
      const last = q === parts.length - 1;
      const plen = orn ? self.timeAt(pon + pdur) - self.timeAt(pon) + (last ? sh.over : trillMode === "organ" ? TRILL_KEY_OVERLAP : 0) : vv.patch?.vox && !n.band ? voxHold(self, n.voice, n.on, n.dur, pat + len) - pat : len;
      // D1880 (MECH.harpRing): the band's harp left ringing past its written end, as a harpist does, to where a hand would stop it (harp-ring.ts); damped there quickly.
      const rEnd = !orn && !n.as && !jn.apart && isHarp(vv.patch) ? self.harpRing.get(`${n.voice}:${n.on}`) : undefined;
      const ring = rEnd !== undefined ? Math.max(0, self.timeAt(rEnd) + sh.nudge - (pat + plen)) : 0;
      // D302: an ornament's first note joined from the note before as the note was; its last joined to the next.
      // D339: the piano's colour by its level (Play.vel) on every part.
      // D385: a whole-piece reading's palette (the dampers, the room) on every part.
      // D1163: on an organ stop (MECH.organTrillJoined) a trill's later notes joined too (the pipe speaking on, past its onset).
      // D1164: the organist's trill: each later note a key passed finger to finger (its pipe speaking briefly, a moment's overlap); the lip trill slurred.
      const tk = q > 0 && trillMode === "organ" ? { trillKey: true } : q > 0 && trillMode === "lip" ? { legato: true, slur: true, from: parts[q - 1][2] } : null;
      const tj = tk ? tk : q > 0 && MECH.organTrillJoined && !!vv.patch?.pipe && !!orn && /[TtODU]/.test(orn.signs) ? { legato: true, retake: true, from: parts[q - 1][2] } : {};
      const art = { ...(q === 0 && jn.legato ? { legato: true, from: jn.from } : {}), ...tj, ...(last && jn.tie ? { tie: jn.tie } : {}), ...(last && jn.final ? { final: true } : {}), ...(last && jn.apart ? { apart: true } : {}), ...(jn.vel !== undefined ? { vel: jn.vel } : {}), ...(jn.dampMul ? { dampMul: jn.dampMul } : {}), ...(jn.roomMul ? { roomMul: jn.roomMul } : {}) };
      // D1270 (trial): a singer who sings the words (Patch.vox): the syllable this part of the note sings (sung.ts), its onset on the first part only, its coda on the last.
      const sg0 = vv.patch?.vox && !n.band ? sungAt(self.f, n.voice, n.on) : undefined;
      const sung = sg0 ? { sung: { ...sg0, first: sg0.first && q === 0, last: sg0.last && last, breath: sg0.breath && q === 0 } } : {};
      // D1271, D1273: the band's singer's phrase (sung.ts phraseDb), subtle; never the player's line (this loop is the band's).
      const phr = sg0?.phraseDb ? 10 ** (sg0.phraseDb / 20) : 1;
      const tdb = ptr?.db[q] ?? 0;
      const tr = ptr ? { vel: (jn.vel ?? 0) + tdb, dampMul: Math.max(PIANO_TRILL.dampMul, jn.dampMul ?? 1), altSample: ptr.partner[q] } : {};
      const sd = ch.note(pmidi, pat, plen + ring + (last ? ext : 0) + (ptr?.over[q] ?? 0), vv, { ...sv.play, ...art, ...(ring ? { dampTau: HARP_DAMP_TAU } : {}), ...(q === 0 ? bowIn : {}), ...(last && !ext ? bowOut : {}), ...tr, level: follow(sh, self.feel) * (sv.play.level ?? 1) * 10 ** (tdb / 20) * bal * fdb * phr, ...(cl ? { colour: cl } : {}), ...(ct ? { continuo: ct } : {}), ...(gw && gw.roomMul !== 1 ? { roomMul: (art.roomMul ?? 1) * gw.roomMul } : {}), ...(orn ? {} : uni), ...(sg ? { stage: sg } : {}), ...sung, ...(!last ? { spare: SPARE_ORNAMENT } : spare ? { spare } : {}) });
      if (sd) self.band.push({ sd, until: pat + plen + ring + (last ? ext : 0) + 0.6, end: pat + plen + ring + (last ? ext : 0) });
      if (sd && last && ext) self.bandT!.hold(hx, sd, orn ? pon + pdur : n.on + n.dur * sh.hold, sh.over + sh.nudge);
    }
    for (const sd of n.as ? [] : self.subj.layers(ch, sv.sn, n.midi, at, len + ext, vv, follow(sh, self.feel) * (self.labGain?.[n.voice] ?? 1))) {
      self.band.push({ sd, until: at + len + ext + 0.8, end: at + len + ext });
      if (ext) self.bandT!.hold(hx, sd, n.on + n.dur * sh.hold, sh.over + sh.nudge);
    }
  }
  self.anchorAt = clock.at;
  self.anchorTick = clock.tick;
  self.rit = clock.rit;
  // D494: BLUETOOTH MODE no longer puts the player's notes on the schedule (arm): a note of the player's
  // voice sounds only from a touch, under any audio setting (the owner: "it was playing the first note of
  // the player's voice automatically even if I didn't tap").
  if (self.band.length > 64) self.band = self.band.filter((b) => b.until > ch.ctx.currentTime);
  if (self.bandPerformed.length > 32) self.bandPerformed = self.bandPerformed.filter((p) => p.end > self.now - self.secT(2, self.now));
  self.tieStep();
  self.trills();
  self.shakeFrames();
  // D364: a prepared note whose note before is still held past its PERFECT window: the hold-over armed.
  self.holdOvers();
  // D457: a take played back: shown as it was judged, nothing judged now.
  if (self.listen) self.listenStep(horizon);
  // D1291, LISTEN: the band sounds the played voice; its track (drawn as the player's) marked played as each note's time comes.
  if (self.o.allBand) for (const t of self.tracks) for (const n of t.notes) if (n.state === "pending" && n.on <= self.now) (n.state = "hit"), (n.at = n.on);
  for (const b of self.backing) self.playTake(b, horizon);
  self.sweepMisses(self.now);
  self.judgeEntries();
  self.judgeStrettos();
  self.judgeCadences();
  self.sustain();
  // D218: a note held on into the rest written after it: judged (REST!) as soon as it overstays.
  for (const h of self.held.values()) if (h.open && self.overstays(h)) self.judgeEnd(h, self.now);
  // D198: the crowd lost: the run ends here (not in the lessons, nor with NO FAIL).
  if (self.o.fail && self.crowd <= 0 && self.failedAt === null) {
    // D1081: lost in a repeat's second pass: the grade is the first pass's, the rest of the piece unplayed.
    self.failedAt = self.rep?.pass === 2 ? self.repeatSettle(true) : self.now;
    endingsBack(self);
    self.stopAll();
    return true;
  }
  // D941 (BASICS): the take over the moment its last note is judged and no thumb holds one (no tail of silence).
  if (self.o.endAtLast && self.notes.length && self.notes.every((n) => n.ride || n.state !== "pending") && ![...self.held.values()].some((h) => h.open)) {
    self.stopAll();
    return true;
  }
  // D293: the zones are seen, not heard (the room, the drive: a change of sound earned by playing).
  if (self.now > self.end) {
    self.stopAll();
    endingsBack(self);
    return true;
  }
  return false;
}

/**
 * The notes gone by unplayed, missed (the step's sweep). D1081: `now` and `before` let REPEAT's jump finish the section's
 * notes at its end (the clock is then at the section's start): only notes starting before `before` are judged.
 */
export function sweepMisses(self: ProtoGame, now: number, before = Infinity) {
  // Notes gone by unplayed: missed, a frame's grace late (D191: a tap at the window's very end,
  // handled after the frame, was refused); each one missed (a chord once) a slip.
  const grace = (on: number) => self.secT(SWEEP_GRACE_S, on);
  let missed = 0;
  // D334: MECH.prepLate "lift": a note a thumb is still prepared on waits for the other thumb's lift.
  const kept = new Set<LaneNote>();
  if (MECH.prepare && MECH.prepLate === "lift") for (const h of self.held.values()) if (h.wait?.prep) for (const j of chordOf(self.tracks[h.k].notes, h.wait.i)) kept.add(self.tracks[h.k].notes[j]);
  // D364: an armed hold-over waits for the lift until its share of the note (then missed, as without it).
  for (const h of self.held.values()) {
    const ho = h.wait?.prep?.hold;
    if (ho && ho.at >= 0 && self.now <= ho.until) kept.add(self.tracks[h.k].notes[h.wait!.i]);
  }
  // D491: a note already due when the game was paused keeps a whole late window from the pause point.
  const od = self.overdue;
  if (od && self.now > od.until) self.overdue = null;
  else if (od) for (const t of self.tracks) for (const n of t.notes) if (n.state === "pending" && n.on < od.at) kept.add(n);
  for (const t of self.listen ? [] : self.tracks) {
    const ons = new Set<number>();
    for (const n of t.notes) if (n.state === "pending" && !n.ride && !kept.has(n) && now - grace(n.on) > n.on + self.lateAt(n.on) && n.on < before) ons.add(n.on);
    if (!ons.size) continue;
    for (const on of ons) self.diagNote("MISS", self.tracks.indexOf(t), on, undefined, t.notes.findIndex((n) => n.on === on));
    for (const on of ons) self.runMissed(self.tracks.indexOf(t), t.notes.findIndex((n) => n.on === on));
    for (const on of ons) self.slideMissed(self.tracks.indexOf(t), t.notes.findIndex((n) => n.on === on));
    if (self.tap) for (const on of ons) self.tap({ kind: "miss", tick: on, track: self.tracks.indexOf(t), i: t.notes.findIndex((n) => n.on === on), midi: t.notes.find((n) => n.on === on)?.midi ?? 0 });
    // D262's traced line, its first note missed: D494, no longer played by itself (only touches sound the player's voice).
    sweep(t.notes.filter((n) => !kept.has(n) && n.on < before), self.tmap ? now : now - grace(0), self.opt, self.tmap ? grace : undefined);
    missed += ons.size;
  }
  if (missed) {
    for (let s = 0; s < missed; s++) self.slip(0);
    // D419 (the audit): MISS on the bar whose turn it was (it showed on the right bar always).
    self.grade = { text: "MISS", at: performance.now(), side: self.thumbNext() ?? undefined };
  }
}

/** D1287: a sustained synthesized patch (oscillators, no recording, no pipe, not plucked): its ornaments can be one tone (SYNTH_TRILL.oneTone). */
export function oneToneSynth(pt: Patch | null | undefined): boolean {
  return !!pt && !pt.sample && !pt.pipe && !!pt.osc?.length && pt.amp.s > 0 && !pt.vox;
}

/** D1451: a band note's shape in the French manner (listening page only): its onset spread (nudge), its length held as a tenue (hold). */
function frenchShape<S extends { nudge: number; hold: number }>(f: ProtoGame["f"], n: { voice: number; on: number; dur: number }, sh: S, ornamented: boolean): S {
  const pos = inBar(f, n.on);
  const nudge = sh.nudge + spreadDelay(f, n.voice, n.on, pos === 0);
  const len = ornamented ? n.dur : tenueLength(f, n.voice, n.on, n.dur, n.on - pos + f.barTicks);
  return { ...sh, nudge, hold: len > n.dur ? len / n.dur : sh.hold };
}
