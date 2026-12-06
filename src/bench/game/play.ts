/** Playing a note (play). Moved out of ProtoGame (proto-game.ts) as functions of the engine (code audit, Phase 2, D1145): each body as before, `this` written `self`; the method a one-line call. */
import type { Held } from "./held.ts";
import { ECHO_DARK, ECHO_LEVEL, ptsText, RELATIVE_SHARE, SLUR_DB, slurHandoverS, SWEEP_GAP_S, type Verdict } from "./scoring.ts";
import { chordOf } from "../../touch/lanes.ts";
import type { LegatoWhy } from "../lab/events.ts";
import { LEGATO_INK, legatoGapMs } from "../articulation.ts";
import { MECH } from "../mechanics.ts";
import { exprFamily, GLENN, isKeyboard, joinedByEar, joinedSound, overHoldS, SLIDE_TRACK_TAU, slideGlideTau, slurRingS, touchFamily } from "../glenn.ts";
import { type Play, type Sounding, voicing } from "../../touch/chip.ts";
import { barAcross, dynamic, stepNear } from "../protos.ts";
import { growthAt } from "../../touch/band-growth.ts";
import { TOUCH_NEUTRAL, touchKind } from "../../touch/touch-expr.ts";
import { expressiveAll, preset, registerAll, toneAll } from "../../touch/sound.ts";
import { styleOf } from "../../touch/phrasing.ts";
import { metricPlace, slurShapeDb } from "../../touch/whole-reading.ts";
import { inBar } from "../../touch/fugue.ts";
import { sungAt } from "../../touch/sung.ts";
import { dbToLevel } from "../../touch/practice.ts";
import { HARD_RAMP_MS, hardDb, type HardFamily, hardForAccent } from "../../touch/hard-tap.ts";
import { HARP_GLISS, harpNow } from "../harp-gliss.ts";
import { FUOCO_NOTES, HOLD_MAX } from "./constants.ts";
import { GLISS, glissMs, slideSoundFor } from "../slide-sound.ts";
import { joinOf, type OutBow } from "../../touch/bow.ts";
import { bowedNow, freeBowNow } from "../bowing.ts";
import { guitarNow } from "../guitaring.ts";
import { LEFT_HAND, lhOf, lhSkip } from "../../touch/guitar.ts";
import { contextSteps, realiseNote, shakeOf } from "../../touch/ornament-play.ts";
import { PIANO_TRILL, TRILL_CHARACTERS, trillCharacter } from "../../touch/piano-trill.ts";
import { ShakeReader } from "../../touch/free-ornament.ts";
import { GOOD_WORTH, STREAK_STEP_NOTES, STREAK_STEPS, streakFactor, WRONG_WORTH } from "../scoring.ts";
import { artBonus, artRoom, type Grace, holdOf, touchStyle, valueClass } from "../intention.ts";
import { type AccentBy, accentSeparated, accentTimely, accentWeighted } from "../accent.ts";
import type { ProtoGame } from "../proto-game.ts";

/** Sounds note i (or what was asked for instead) and grades it. A slide glides on; the piano strikes again. */
export function play(self: ProtoGame, id: number, h: Held, i: number, v: Verdict, slide: boolean, d: number) {
  const notes = self.tracks[h.k].notes;
  // D426: a coulé under way ends with the note struck (its notes ring into it as the slide's slur does).
  h.coule = undefined;
  if (notes[i]) for (const j of chordOf(notes, i)) self.struckBy.set(notes[j], h.side);
  // D218: struck by a new touch or key while the note before still sounds (held by another thumb or
  // key, or let go no more than legatoGapMs before: D289, a smooth handover, not a simultaneity): legato. A slide is
  // not (the owner: "slide is cheap"): it sounds joined but earns nothing and breaks the chain. The
  // notes giving way end here (judged).
  const tk = notes[i].at ?? self.now;
  let over = false;
  for (const [hid, o] of self.held) if (hid !== id && o.k === h.k && o.sounds.length && !o.passive && o.note >= 0) over = true;
  const lo = self.lastOff;
  const lw: LegatoWhy = { judged: false, holding: over, ok: false };
  if (lo && lo.k === h.k && lo.i === self.before(i, h.k)) {
    const p = notes[lo.i];
    lw.gapMs = self.msOf(lo.tick, tk);
    lw.allowedMs = legatoGapMs(self.msOf(p.on, p.on + p.dur));
    // D376 (MECH.glenn): joined as heard, a gap of 25 ms or less (a touch iOS took back: the old window).
    if (MECH.glenn) {
      lw.allowedMs = lo.cancel ? Math.max(lw.allowedMs, GLENN.joinGapMs) : GLENN.joinGapMs;
      if (joinedByEar(lw.gapMs, !!lo.cancel, legatoGapMs(self.msOf(p.on, p.on + p.dur)))) over = true;
    } else if (self.msOf(lo.tick, tk) <= legatoGapMs(self.msOf(p.on, p.on + p.dur))) over = true;
  }
  // D419: the join as judged, for the box's drawing (MusicBox: the blocks meet where the judge heard them joined).
  if (!slide) notes[i].joinedIn = over;
  // D325: the note before's hold, as the player let it go (still down: held to this strike), before its end is judged here.
  const pv = self.before(i, h.k);
  let hold: { sounded: number; toNext: number; gap: number } | null = null;
  const pa = pv >= 0 && notes[pv].state === "hit" ? notes[pv].at : undefined;
  if (pa !== undefined && !slide) {
    let still = false;
    for (const [hid, o] of self.held) if (hid !== id && o.k === h.k && o.note === pv && o.sounds.length) still = true;
    if (still) hold = { sounded: self.msOf(pa, tk), toNext: self.msOf(pa, tk), gap: 0 };
    else if (lo && lo.k === h.k && lo.i === pv) hold = { sounded: self.msOf(pa, lo.tick), toNext: self.msOf(pa, tk), gap: self.msOf(lo.tick, tk) };
  }
  if (h.open) self.judgeEnd(h, tk);
  for (const [hid, o] of self.held) if (hid !== id && o.k === h.k && o.open) self.judgeEnd(o, tk);
  // D293: the thumbs overlapping is a legato as good as a handover; the thumb still down only holds: its
  // glide toward its next note as it lifts took that note early (a slide), and its touch there was a slip.
  if (!slide) for (const [hid, o] of self.held) if (hid !== id && o.k === h.k) o.handed = true;
  const voiceV = voicing(self.voiceOf(h.k, i), self.f.voices.length, true);
  const piano = self.proto.id === "piano";
  const chord = chordOf(notes, i);
  // D293: the note sounds alike however it was struck: no duller for a note right only by its direction
  // (D239), no brighter in CON FUOCO, no octaves in ORGANO PLENO (D181; their points stay).
  const base = dynamic(self.heardAt(d, h.k, notes[i].on));
  // D311: where the thumb landed across its bar shapes the attack (Play.touch), right or wrong alike.
  let expr: Play = { ...base, trill: self.trillNext, muffleable: true, lead: true, envelope: piano ? "piano" : "synth", touch: self.touchFor(h.land, h.k, notes[i].on) };
  // D504: the continuo on the player's bass note where the script has it (by the note's place in the piece alone, right or wrong alike).
  const ct = self.continuo?.at(notes[i].on, self.voiceOf(h.k, i));
  if (ct) expr = { ...expr, continuo: ct };
  // D590: the stage where the player's note falls (by its place in the piece alone, right or wrong alike).
  const sg = self.stage?.at(notes[i].on);
  if (sg) expr = { ...expr, stage: sg };
  // D576: the entry's unison double on the player's note too (by the note's place in the piece alone, right or wrong alike).
  expr = { ...expr, ...self.unisonPlay(self.voiceOf(h.k, i), notes[i].on, voiceV.pan ?? 0) };
  // D1308 (trial): the player's own line sings its words where the sound's singers do (CAPELLA, Patch.vox): the written syllable of the
  // note's place, right or wrong alike (its vowel, its consonants, a breath before a phrase); never the band's phrasing (D1271).
  if (voiceV.patch?.vox) {
    const sw = sungAt(self.f, self.voiceOf(h.k, i), notes[i].on);
    if (sw) expr = { ...expr, sung: sw };
  }
  // D577: and the sound's growth with the form on the player's note as on the band's (its shelf and its room; the
  // episodes' veil, a lowpass, the band's alone: the player's held note keeps its own expression stage).
  if (self.growth) {
    const gw = growthAt(self.f, notes[i].on, self.growth);
    expr = { ...expr, tone: (expr.tone ?? 0) + (gw.colour.tone ?? 0), ...(gw.roomMul !== 1 ? { roomMul: (expr.roomMul ?? 1) * gw.roomMul } : {}) };
  }
  // D336: the lab's DYNAMICS (its own touch, never with a reading's level or the dynamics lesson).
  const dynAns =
    self.noteDyn && !slide && expr.touch !== undefined
      ? self.noteDyn({ k: h.k, i, midi: v.ok || v.wrong === undefined ? notes[i].midi : v.wrong, side: h.side, land: h.land ?? TOUCH_NEUTRAL, across: h.across !== undefined && self.proto.layout === "bars" ? barAcross(h.across * self.touchW, self.touchW) : undefined, ts: h.t0 ?? null, gesture: self.gesture ?? (MECH.prepare && lw.holding ? "hammer-on" : undefined), ok: v.ok })
      : null;
  if (dynAns) expr = { ...expr, touch: dynAns.touch, level: (expr.level ?? 1) * dynAns.level };
  // D364: the note after a long appoggiatura softer (the Abzug, Versuch I.2.2 §7) where the instrument has dynamics.
  const appo = self.appo;
  if (appo && !appo.short && !["harpsichord", "organ"].includes(touchKind(preset().id) ?? "")) expr = { ...expr, level: (expr.level ?? 1) * MECH.holdOverSoft };
  // D213: the player's voice as the others: its subject brighter (and its effect), duller during another's entry.
  // D219: WITH KIMIKO ISHIZAKA the player's voice is plain (no subject effects over her piano).
  const sv = v.ok && !self.o.her ? self.subj.shape(self.voiceOf(h.k, i), notes[i].on, voiceV) : null;
  if (sv) expr = { ...expr, ...sv.play, level: (expr.level ?? 1) * (sv.play.level ?? 1) };
  // D508: the player's own subject entries forward, its tone matched (by the note's place in the score, right or wrong alike).
  if (!self.o.her) expr = self.balanced(expr, self.voiceOf(h.k, i), notes[i].on);
  // D262, THE TWO KEYBOARDS: the lower row sounds on the quieter one (the row touched, on a phone; the
  // note's own on a computer); the echo played there, a small bonus.
  if (self.arc?.echo && h.k === 0) {
    const row = self.road ? (h.row ?? 0) : self.rowOf(i, 0);
    if (row === 1) expr = { ...expr, level: (expr.level ?? 1) * ECHO_LEVEL, bright: (expr.bright ?? 0) - ECHO_DARK };
    if (v.ok && self.road && row === 1 && self.rowOf(i, 0) === 1) {
      self.earn("bonus", self.mult);
      self.flash = { text: "ECHO", at: performance.now(), good: true, kind: "legato" };
    }
  }
  // D339, the sampled piano's slurs: the group's first a shade firmer, its second lighter, later ones a
  // little under the first (SLUR_DB): a two-note slur is strong-weak, as Türk and C. P. E. Bach teach it;
  // let go early, its second note ends as a hand lifts (chip.ts damper `slur`). D370 (Glenn's notes §1):
  // only on the notes a reading slurs (slurHere: its first struck, the rest joined from the note before
  // as the thumbs play them), its last lighter still (SLUR_LAST_DB); a legato line the reading does not
  // slur, or with no reading, level. Loudness never tied to right or wrong (the place, not the verdict).
  const slurAt = self.slurHere(h.k, notes[i].on);
  // D376 (MECH.glenn): a slide on a keyboard opens a slur at the note slid from; the joins after it carry it
  // to a detach, the next strong beat (included) or eight notes; on the piano it tapers (only lower, by place).
  const pid = preset().id;
  const fam = exprFamily(pid);
  const kbSlide = MECH.glenn && slide && isKeyboard(pid);
  // Page-only (the legato listening page): C's re-attacked hand-over and slur, set by the page, never by a game setting.
  const lc = (globalThis as { __legatoC?: { slide?: boolean; hand?: boolean } }).__legatoC;
  const cNoOrn = !(v.ok && self.ornaments.has(`${self.voiceOf(h.k, i)}:${notes[i].on}`));
  const cSlide = !!lc?.slide && slide && cNoOrn;
  const cHand = !!lc?.hand && !slide;
  // D424: the owner's touches, each its own sound on strings, voices and synths (glenn.ts touchFamily,
  // joinedSound): SET-AND-RELEASE (a pull-off, a hold-over's resolution) and a SLIDE the slur (the same
  // bow, one vowel, the mono-synth legato); a JOIN, HANDOFF or OVERLAP a new bow, a soft new syllable, a
  // retrigger. Keyboards and the lute (null) as before. Only the sound: the verdicts are untouched.
  const touchFam = MECH.glenn ? touchFamily(pid) : null;
  const setRelease = self.gesture === "pull-off";
  const joinPlay = (e: Play, joined: boolean): Play => {
    if (piano) return { ...e, legato: false };
    const js = joinedSound(touchFam, joined, setRelease ? "set-release" : slide ? "slide" : "join");
    return { ...e, legato: js.legato, ...(js.slur ? { slur: true } : {}) };
  };
  let gPos = 0;
  if (MECH.glenn) {
    const ss = self.slideSlurOf(h.k);
    if (kbSlide) gPos = ss.slide(pv >= 0 ? notes[pv].on : notes[i].on, notes[i].on);
    else if (!slide) gPos = ss.next(notes[i].on, over);
    else ss.end();
  }
  if (gPos > 0 && fam === "piano") {
    // D426 (replacing D376's taper): a slid note's level continuous across the strip where the thumb is as it
    // sounds (touch-expr.ts pianoHairpinDb, about the line's level: a hairpin over the group); a note joined
    // inside the slur by the other thumb is a landing, its zone its own.
    expr = { ...expr, group: gPos, ...(slide ? { hairpin: true } : {}) };
  } else if (styleOf(preset().id) === "piano" && !slide) {
    const pos = !slurAt ? 0 : slurAt === "first" || !over ? 0 : Math.min(SLUR_DB.length - 1, (self.groupPos.get(h.k) ?? 0) + 1);
    self.groupPos.set(h.k, pos);
    // D385 (the report §3): the slur's shape by its place in the bar (whole-reading.ts slurShapeDb), its first as struck.
    const db = !slurAt ? 0 : slurShapeDb(slurAt === "first" || pos === 0 ? "first" : slurAt, metricPlace((t) => inBar(self.f, t), notes[i].on, self.beat) < 2);
    if (slurAt) expr = { ...expr, group: pos, level: (expr.level ?? 1) * dbToLevel(db) };
  }
  // D385: the piano's line: the reading's level (a whole-piece reading's printed dynamics, its phrase arcs and
  // palette), the thumb's zone about it (touch-expr.ts pianoDb), a reading's accent weighted in the strong zone.
  // D425: the touch's strike (the hard tap), given to the first note it sounds (a slide or a lift strikes nothing).
  if ((cSlide || cHand) && fam === "piano") expr = { ...expr, level: (expr.level ?? 1) * (cSlide ? 0.7 : 0.85) };
  const strike = !slide && !h.strikeUsed && self.gesture !== "pull-off" && self.gesture !== "press" ? h.strike : undefined;
  if (strike) h.strikeUsed = true;
  const byTap = !!strike && strike.value !== null && !dynAns;
  // TRIAL (sound.ts EXPRESSIVE_ALL): and on a sustaining sound that can make dynamics (chip.ts landed: Play.lineDb as its level).
  const line = (styleOf(preset().id) === "piano" || expressiveAll(preset().id) || toneAll(preset().id) || registerAll(preset().id)) && expr.touch !== undefined ? self.lineAt(h.k, i) : null;
  // D425: with the hard tap the strong zone no longer gives the accent's weight (the strike does, below); the three zones stay.
  if (line) expr = { ...expr, ...line, ...(byTap ? { accentDb: undefined } : {}) };
  const hardFam: HardFamily = fam;
  const markDb = self.markDbAt(h.k, i);
  let hardLate = false;
  if (byTap && strike.value !== undefined) {
    // Read already (given, or a thumb that landed early and waited): struck at the whole level.
    const db = hardDb(hardFam, strike.value, markDb);
    if (db) expr = { ...expr, level: (expr.level ?? 1) * dbToLevel(db), ...(hardFam === "bowed" || hardFam === "sung" ? { accent: Math.max(expr.accent ?? 0, 0.3) } : {}) };
  } else if (byTap) hardLate = true;
  const pitches = v.ok || v.wrong === undefined ? chord.map((j) => notes[j].midi) : [v.wrong];
  // D1072: a bowed string's slide under MECH.slideGlide "enter" or "speed": the arriving note's own (below), not the sound going on.
  const strSlide = slide && MECH.glenn && MECH.slideGlide !== "follow" && !piano && h.sounds.length === 1 && pitches.length === 1 && self.bowedString(h.k);
  // D1124 (MECH.harpGliss): the harp's slide a fresh pluck (after the glissando's strings, harpTrack), never a glide or a grace.
  const harpSlide = slide && harpNow((sv?.v ?? voiceV).patch) && pitches.length === 1 && !(v.ok && self.ornaments.has(`${self.voiceOf(h.k, i)}:${notes[i].on}`));
  // D213: the subject's effect under the note (the note's own sound below, its last made).
  for (const sd of h.fx ?? []) sd.stop();
  const n1 = notes[i];
  // D1360: the player's line sung in advance (POP CHOIR): no effect layers over the singer.
  const prep = self.prepLine;
  h.fx = sv && !prep ? self.subj.layers(self.chip, sv.sn, pitches[0], self.chip.ctx.currentTime, self.timeAt(n1.on + n1.dur) - self.timeAt(n1.on), sv.v, expr.level ?? 1, true) : [];
  // D494: in BLUETOOTH MODE too the touch sounds its note (nothing is on the schedule ahead of it).
  // D321, "connect": the drag's own connection, by the instrument: a glide as long as the drag took, or
  // on a keyboard the coulé or the Schleifer into the note (dragConnect); else the slide glides on as before.
  // D376 (MECH.glenn): over-legato's notes given way to before the last ring no further (never past the next note but one).
  if (MECH.glenn) self.rings.strike(h.k, self.chip.ctx.currentTime);
  if (prep) {
    // D1360 (D1342-D1345): the note right, its slice of the singer's recording (way C: an early touch waits for the beat, a late one
    // sings the note from its start; the next note takes over; an early lift lets go smoothly); a wrong note silent.
    const sd = v.ok ? prep.strike(self, h.k, i) : null;
    h.sounds = sd ? [sd] : [];
    h.tone = { v: sv?.v ?? voiceV, play: expr };
  } else if (harpSlide) {
    // D1124 (MECH.harpGliss), THE HARP'S SLIDE: the note slid on to plucked afresh (no pitch slide, no slur: a harpist's), the
    // string slid from left ringing; over a fourth or more the glissando's strings have sounded on the way (harpTrack).
    const now = self.chip.ctx.currentTime;
    for (const sd of h.sounds) sd.stop(now + HARP_GLISS.ringS);
    for (const [, o] of self.held) {
      if (o === h || o.k !== h.k) continue;
      o.passive = true;
      for (const sd of o.sounds) sd.stop(now + HARP_GLISS.ringS);
      o.sounds = [];
    }
    const play: Play = { ...expr, legato: true, ...(cSlide ? { soft: Math.max(expr.soft ?? 0, GLENN.rearticSoft) } : {}) };
    h.sounds = [self.touchNote(pitches[0], now, HOLD_MAX, sv?.v ?? voiceV, play)];
    h.tone = { v: sv?.v ?? voiceV, play };
    self.tap?.({ kind: "drag", tick: self.now, track: h.k, i, side: h.side, from: h.midi, to: pitches[0], how: h.harp?.done ? "gliss" : "pluck", ...(h.harp?.done ? { fill: h.harp.notes.slice(0, h.harp.done) } : {}), dragMs: h.dragMs ?? 0 });
    h.harp = undefined;
  } else if (slide && !kbSlide && MECH.dragMeaning === "connect" && pitches.length === 1 && self.dragConnect(h, i, pitches[0], expr, sv?.v ?? voiceV)) {
    /* sounded */
  } else if (((slide && slideSoundFor(pid) === "d486") || (!slide && h.slideInFrom !== undefined)) && MECH.glenn && !piano && v.ok && pitches.length === 1 && self.slideColour(h, i, pitches[0], expr, sv?.v ?? voiceV, !slide)) {
    /* D486: the slide's own gesture, by instrument (slide-sound.ts; D501: where the slide sound is "d486"). D488's slide-in from
       silence has no counterpart in the instruments session's sounds: its gesture in both modes. */
  } else if (slide && !piano && !kbSlide && h.sounds.length === 1 && pitches.length === 1 && !strSlide) {
    // D376 (MECH.glenn): the glide timed by the slide (a quarter of its time, 10–90 ms). D424: on strings,
    // voices and synths the portamento has followed the thumb (slideTrack): it lands on the note now (a
    // slide begun before its phase, not followed, glides over its own travel as before).
    if (MECH.glenn && touchFam && h.bent !== undefined) (h.sounds[0].glide?.(pitches[0], SLIDE_TRACK_TAU), (h.bent = undefined));
    else if (MECH.glenn) h.sounds[0].glide?.(pitches[0], slideGlideTau(h.gStillMs !== undefined ? self.evMs() - h.gStillMs : 0));
    else h.sounds[0].glide?.(pitches[0]);
  } else {
    // D376 (MECH.glenn): a keyboard's slide strikes the next note (no bend); the note slid from rings into it (the slur's ring).
    const ownRing = kbSlide ? self.chip.ctx.currentTime + (cSlide ? (fam === "plucked" ? GLENN.overHoldS.plucked : fam === "organ" ? 0 : slurRingS(pid)) : slurRingS(pid)) : undefined;
    for (const sd of h.sounds) if (ownRing !== undefined) sd.stop(ownRing);
    else sd.stop();
    // Joined to the note the other thumb still holds: that one gives way. D318: and to the note let go
    // within the legato window (a handover with a hair's gap, or a touch iOS took back): joined as it is
    // judged, the sound too (no fresh attack where the instrument can join; a plucked one plucks).
    let legato = slide || (MECH.joinedSound && over && !piano && v.ok);
    // D427: a JOIN, HANDOFF or OVERLAP on the strings: a new bow (glenn.ts joinedSound), its change heard.
    const bowChange = touchFam === "strings" && !setRelease && !slide;
    // D1058 (MECH.bow): the bow giving way, moving: the new note enters under it as a slur and is decided after (bowing.ts).
    let bowCarry: OutBow | null = null;
    // D1478 (THE FREE BOW): the notes given way to at a pass, left sounding until the pass is decided (bowing.ts BowHand.joined).
    const bowGive: Sounding[] = [];
    const bowing = bowChange && bowedNow() && !!h.bow;
    // D1063 (MECH.guitar): a join on a guitar is the left hand's (no pick): going up a hammer-on, down a pull-off, a set-and-release
    // a pull-off (guitar.ts lhOf); the note given way to stops at once (one string), not ringing on. Not a slide, a chord or an ornament.
    const gJoin = guitarNow((sv?.v ?? voiceV).patch) && !slide && pitches.length === 1 && !(v.ok && self.ornaments.has(`${self.voiceOf(h.k, i)}:${notes[i].on}`));
    let gFrom: number | undefined;
    for (const [hid, o] of self.held) {
      if (hid === id || o.k !== h.k) continue;
      o.passive = true;
      o.sweep = undefined;
      if (!o.sounds.length) continue;
      legato = true;
      // D334: a PRESS while the other thumb holds: over-legato, both sound until it lifts.
      if (self.gesture === "press") continue;
      if (gJoin && lhOf(o.midi, pitches[0], setRelease)) {
        gFrom = o.midi;
        for (const sd of o.sounds) sd.stop(self.chip.ctx.currentTime + LEFT_HAND.stopS);
        o.sounds = [];
        continue;
      }
      // D376 (MECH.glenn): over-legato: on harpsichord, lute and piano the note given way to rings until its
      // thumb lifts (at least the old join, or inside a slide's slur its ring; at most the cap).
      // D1124 (MECH.harpGliss): a join on the harp a fresh pluck, the string given way to left ringing (a harp's strings ring on).
      if (harpNow((sv?.v ?? voiceV).patch)) {
        for (const sd of o.sounds) sd.stop(self.chip.ctx.currentTime + HARP_GLISS.ringS);
        o.sounds = [];
        continue;
      }
      if (MECH.glenn) {
        const now = self.chip.ctx.currentTime;
        const cap = overHoldS(pid, (sv?.v ?? voiceV).patch); // D1405: per voice, not per band
        const min = gPos > 1 && cap > 0 ? slurRingS(pid) : GLENN.minRingS;
        if (cap > 0) self.rings.add({ k: h.k, holder: o, stops: o.sounds, min: now + min, max: now + Math.max(cap, min) });
        // D427: on a bowed string a two-thumb join is a bow change: the note given way to stops at the change (chip.ts giveWay).
        else if (bowChange) {
          const out = bowing ? (o.bow?.out(self.evMs()) ?? null) : null;
          // D1472 (THE FREE BOW): every handover a slur (legato = passing the note), the bow's level carried on.
          const carry = !!out && (freeBowNow() || joinOf(out, 0, 0).kind === "pending");
          if (carry) bowCarry = out;
          if (carry && freeBowNow() && h.bow?.free) bowGive.push(...o.sounds);
          else for (const sd of o.sounds) sd.stop(now, carry ? "slur" : "bow");
        }
        else for (const sd of o.sounds) sd.stop(now + min);
        o.sounds = [];
        continue;
      }
      // D370: joined inside a reading's slur, the note given way to rings on a little longer (SLUR_HANDOVER_S).
      for (const sd of o.sounds) sd.stop(self.chip.ctx.currentTime + (slurAt === "mid" || slurAt === "last" ? slurHandoverS(preset().id) : 0.03));
      o.sounds = [];
    }
    // D1058: a handover (the bow lifted a moment ago, within the legato gap): its bow as it lifted.
    if (bowing && !bowCarry && legato) {
      const lb = self.lastBow[h.k];
      if (lb && self.evMs() - lb.ms <= 250 && (freeBowNow() || joinOf(lb, 0, 0).kind === "pending")) bowCarry = lb;
    }
    if (bowCarry && h.bow) {
      // D1520: where the new note stands (a beat, after a longer note, a leap), for the bow's natural turn.
      const nS = notes[i] ? self.timeAt(notes[i].on + notes[i].dur) - self.timeAt(notes[i].on) : undefined, pn = notes[i - 1];
      const spot = notes[i] ? { beat: metricPlace((t) => inBar(self.f, t), notes[i].on, self.beat) < 2, noteS: nS, midi: notes[i].midi, ...(pn ? { prevS: self.timeAt(pn.on + pn.dur) - self.timeAt(pn.on), prevMidi: pn.midi } : {}) } : undefined;
      h.bow.joined(bowCarry, self.evMs(), bowGive, nS, spot);
      self.bowNext = { ev: self.evTs, colour: h.bow.start, ...(h.bow.startDb !== undefined ? { db: h.bow.startDb } : {}) };
    } else self.bowNext = null;
    // D205: an ornamented note, struck right, plays its ornament from the moment it is struck, then holds its main note.
    const n0 = notes[i];
    const orn = v.ok && pitches.length === 1 ? self.ornaments.get(`${self.voiceOf(h.k, i)}:${n0.on}`) : undefined;
    // D353: MECH.ornGestures off, the written ornament plays itself (as on a computer's keys).
    const shake = orn && self.proto.platform === "mobile" && MECH.ornGestures ? shakeOf(orn) : null;
    if (orn && shake) {
      // D278: on a phone the ornament is the player's: the main note now, its other notes as the thumb shakes
      // (D353: read by the contour reader from the landing).
      const prev = self.before(i, h.k);
      const v = sv?.v ?? voiceV;
      const play = joinPlay(expr, legato);
      const now = self.chip.ctx.currentTime;
      if (shake.kind === "trill" && styleOf(preset().id) === "piano" && !self.whole) {
        // D385: on the piano a landing on a written trill strikes its upper note at once (Bach's start: no main
        // note first while the shake is read), leaned, then the main note; the shake's trill goes on from there.
        const up = n0.midi + contextSteps(self.f, n0.on, n0.midi, orn.signs).stepAbove(n0.midi);
        const lean = PIANO_TRILL.lean / TRILL_CHARACTERS[trillCharacter(self.beat / (self.tps * self.rate(n0.on)))].rate0;
        const leanS = Math.min(lean, Math.max(0.05, (self.timeAt(n0.on + n0.dur) - self.timeAt(n0.on)) / 3));
        h.sounds = [self.touchNote(up, now, leanS + PIANO_TRILL.overlap, v, { ...play, level: (play.level ?? 1) * 10 ** (PIANO_TRILL.leanDb / 20), dampMul: PIANO_TRILL.dampMul, altSample: n0.midi }), self.touchNote(n0.midi, now + leanS, HOLD_MAX, v, { ...play, legato: true, dampMul: PIANO_TRILL.dampMul, altSample: up })];
        h.upperStruck = true;
      } else h.sounds = [self.touchNote(n0.midi, now, HOLD_MAX, v, play)];
      const read = new ShakeReader({ x: h.ax, y: h.ay, t: self.evMs() }, self.shakeTh());
      h.orn = { ...shake, main: n0.midi, read, moves: 0, v, play, by: n0.on + n0.dur, done: false, sounded: false, signs: orn.signs, prevMidi: prev >= 0 ? notes[prev].midi : undefined };
      self.shakes.of++;
    } else if (orn) {
      const t0 = self.chip.ctx.currentTime;
      const prev = self.before(i, h.k);
      const parts = realiseNote(self.f, orn, n0.on, n0.dur, n0.midi, prev >= 0 ? notes[prev].midi : undefined, self.bpmAt(n0.on));
      // D353: the overlay draws it as it sounds (the player's, written).
      self.performed.set(`${h.k}:${i}`, { kind: /[TtODU]/.test(orn.signs) ? "trill" : /[Mm]/.test(orn.signs) ? "mordent" : /[S$J]/.test(orn.signs) ? "turn" : "short", free: false, band: false, voice: self.voiceOf(h.k, i), step: n0.step, midi: n0.midi, on: n0.on, end: n0.on + n0.dur, parts: parts.map(([pon, pdur, pm]) => [pon - n0.on + self.now, pdur, pm] as [number, number, number]) });
      h.sounds = parts.map(([pon, pdur, pmidi], k) => {
        const at = t0 + (self.timeAt(pon) - self.timeAt(n0.on));
        const last = k === parts.length - 1;
        return self.touchNote(pmidi, at, last ? HOLD_MAX : self.timeAt(pon + pdur) - self.timeAt(pon), sv?.v ?? voiceV, { ...expr, legato: k > 0 || (legato && !piano) });
      });
    } else if (v.ok && pitches.length > 1 && self.tracks[h.k].sweeps?.has(n0.on)) {
      // D258, SWEEP: the lowest now, the rest as the thumb slides up, or by themselves a moment apart.
      const up = [...pitches].sort((a, b) => a - b);
      const play = { ...expr, legato: false };
      h.sounds = [self.touchNote(up[0], self.chip.ctx.currentTime, HOLD_MAX, sv?.v ?? voiceV, play)];
      h.sweep = { queue: up.slice(1), next: self.chip.ctx.currentTime + SWEEP_GAP_S, x: h.ax, slid: 0, voice: sv?.v ?? voiceV, play };
    } else if (v.ok && self.tracks[h.k].traces?.has(n0.on)) {
      // D262, THE LINE: the first note now; the rest as the thumb slides on along the path (or on time by themselves).
      const q = self.tracks[h.k].traces!.get(n0.on)!;
      h.sounds = pitches.map((m) => self.touchNote(m, self.chip.ctx.currentTime, HOLD_MAX, sv?.v ?? voiceV, { ...expr, legato: false }));
      h.trace = { queue: q.map((x) => ({ ...x })), x: h.ax, slid: 0, count: q.length, voice: sv?.v ?? voiceV, play: { ...expr, legato: false } };
    } else {
      // D376 (MECH.glenn): on a voice or a wind, two thumbs re-articulate (a soft new syllable or tongue); a slide glides.
      // D424: not on a SET-AND-RELEASE (the slur on one vowel: no consonant, no new onset).
      const rearticulate = MECH.glenn && (fam === "sung" || cHand) && !slide && legato && !piano && !(touchFam && setRelease);
      const play: Play = rearticulate ? { ...expr, legato: false, soft: Math.max(expr.soft ?? 0, GLENN.rearticSoft) } : joinPlay(expr, legato);
      // D1063: the guitar's left hand on a join (the note before held by the other thumb, or let go within the legato gap).
      const gLh = gJoin && legato ? lhOf(gFrom ?? (pv >= 0 && notes[pv].state === "hit" ? notes[pv].midi : undefined), pitches[0], setRelease) : null;
      const now = self.chip.ctx.currentTime;
      let gPlay: Play = gLh ? { ...play, legato: true, guitar: { lh: gLh, skip: lhSkip(self.gtrPickAt >= 0 ? now - self.gtrPickAt : 0) } } : play;
      // D1072 (MECH.slideGlide): a bowed string's slide: the arriving note entered as a slur with its own sound and level, from
      // the pitch the sound has reached ("enter": the portamento that followed the thumb) or from the note slid from ("speed": the
      // glide into the note timed by the thumb's speed, slide-sound.ts glissMs).
      if (strSlide) {
        const n = notes[i];
        const fromM = MECH.slideGlide === "speed" ? h.midi : (h.bent ?? h.midi);
        const ms = MECH.slideGlide === "speed" ? glissMs((h.slidRows ?? 1) / Math.max(0.01, (h.slidMs ?? 100) / 1000), self.msOf(n.on, n.on + n.dur)) : SLIDE_TRACK_TAU * 1000 * 3.5;
        gPlay = { ...gPlay, legato: true, slur: true, ...(fromM !== pitches[0] ? { glideIn: { cents: (fromM - pitches[0]) * 100, tau: (ms * GLISS.tauPer) / 1000 } } : {}) };
        self.tap?.({ kind: "drag", tick: self.now, track: h.k, i, side: h.side, from: h.midi, to: pitches[0], how: "glide", ms, dragMs: h.slidMs ?? 0 });
        h.bent = undefined;
      }
      h.sounds = pitches.map((m) => self.touchNote(m, now, HOLD_MAX, sv?.v ?? voiceV, gPlay));
    }
    h.tone = { v: sv?.v ?? voiceV, play: { ...expr, legato: !piano } };
    dynAns?.sounded?.(h.sounds, self.chip.ctx.currentTime);
    // D425: the strike read after the onset (the note began at once at its zone's level: no latency): a hard
    // one weighs the note by a 12 ms ramp (chip.ts Sounding.trim, rampTrim), as the Lab's DYNAMICS does.
    if (hardLate && strike) {
      const struck = h.sounds;
      strike.on((s) => {
        const db = hardDb(hardFam, s, markDb);
        if (!db) return;
        const at = self.chip.ctx.currentTime;
        for (const sd of struck) sd.trim?.(dbToLevel(db), at, at + HARD_RAMP_MS / 1000);
      });
    }
    // D293: a note judged wrong sounds as written, at its level: the verdict is seen (it was muffled:
    // darkened to 600 Hz and flattened, which on a phone's speaker all but silenced it).
  }
  // A touch on the screen (not a key) is the next note's reference.
  if (h.trail.length) (self.lastTouch = { side: h.side, y: h.ay }), self.remember(h.side, { y: h.ay, step: self.tracks[h.k].notes[i].step, tick: self.now }), self.runLanding(h.k, i, h.ay);
  h.midi = pitches[0];
  h.note = i;
  h.chord = chord;
  // D486: the thumb's own frame for its slides: its landing's offset from the note it landed on.
  if (!slide && self.rows && self.proto.id === "ladder") (h.slOff = h.ay - self.drawnY(notes[i])), (h.slTry = undefined), (h.slFollow = undefined);
  // D353: the shake's landing (a free ornament's reader starts from here).
  h.strikeMs = self.evMs();
  h.d0 = d;
  const n = notes[i];
  const at = performance.now();
  self.marks.push({ tick: self.now, step: v.ok || v.wrong === undefined ? n.step : stepNear(v.wrong, n), ok: v.ok });
  if (self.marks.length > 400) self.marks.splice(0, 100);
  // D317: the verdict told to the lab, with why (LADDER's height, the join).
  // D328: the band told when the player struck (a wait ends; FOLLOWS: the lateness relative to the band).
  if (self.bandT && !slide) self.bandT.struck(n.on, self.evTs !== null ? self.chip.heard() - (self.wall() - self.evTs) / 1000 : self.chip.heard(), v.ok);
  // D334 (B+): how the note was sounded: a landing while the other thumb holds is a hammer-on.
  const gesture = !MECH.prepare || slide ? undefined : (self.gesture ?? (lw.holding ? "hammer-on" : undefined));
  const tapNote = (ok: boolean, perfect: boolean, offMs: number) =>
    self.tap?.({ kind: "note", tick: n.at ?? self.now, track: h.k, i, midi: n.midi, side: h.side, ok, why: v.why, wrongMidi: v.wrong, offMs, perfect, slide, lane: v.lane, ladder: slide ? undefined : self.ladderWhy, legato: slide && !lw.drag && !MECH.glenn ? undefined : lw, ...(gesture ? { gesture } : {}) });
  if (!v.ok) {
    tapNote(false, false, (self.timeAt(n.at ?? self.now) - self.timeAt(n.on)) * 1000);
    for (const j of chord) Object.assign(notes[j], { state: "miss", wrong: true });
    self.slip(WRONG_WORTH);
    self.grade = { text: "✕", at, side: h.side, why: v.why ?? "gesture" };
    return;
  }
  // D293: the others follow the player's loudness only where it is heard.
  if (self.touchDynamics) self.feel += (d - self.feel) * 0.25;
  // As heard (D191: the final ritard included; the steady tempo made PERFECT up to 22% wider there).
  const offMs = (self.timeAt(n.at ?? n.on) - self.timeAt(n.on)) * 1000;
  // D299: how early or late each struck note was, as heard (BLUETOOTH MODE's delay retuned after the run: headphones.ts driftOf).
  if (self.bt && !slide) self.btOffsets.push(offMs);
  // D325b: expressive time: a late strike where a musician delays on purpose is still PERFECT (intention.ts).
  let grace: Grace | null = null;
  // D329: RELATIVE, PERFECT scaled by the note's own time between notes.
  const perfMs = self.relAt(MECH.perfectMs, h.k, i);
  if (Math.abs(offMs) > perfMs && offMs > 0 && !slide) {
    const g = self.graceFor(h.k, i);
    if (g.why && offMs <= g.ms) grace = g.why;
  }
  // An agogic delay before: this strike back on the pulse keeps it PERFECT, else it was GOOD after all.
  const due = self.agogicDue;
  if (due && due.k === h.k && !slide) {
    self.agogicDue = null;
    if (Math.abs(offMs) > perfMs && grace !== "breath" && grace !== "broaden") {
      self.perfects--;
      self.goods++;
      self.graces.agogic--;
      self.graces.revoked++;
      self.score -= due.refund;
      // D445: every change to the score shown: the half taken back where it went.
      self.pops.push({ tick: n.on, step: n.step, text: `−${Math.round(due.refund)}`, at: performance.now(), gold: false });
      self.earned.notes -= due.refund;
    }
  }
  // D364: sounded by an appoggiatura's lift: unjudged for time (its moment the player's).
  // D1459: the note before was leaned on (the thumb's sideways lean, the developer view's harpsichord): this one late is still PERFECT.
  const leant = offMs > perfMs && !slide && self.keysLeanEnds.has(n.on);
  if (leant) self.keysSides.relieved++;
  const perfect = Math.abs(offMs) <= perfMs || grace !== null || !!appo || leant;
  if (grace) self.graces[grace]++;
  self.combo++;
  self.hits++;
  self.streak++;
  self.sinceSlip++;
  self.maxStreak = Math.max(self.maxStreak, self.streak);
  // D198: the crowd warms; a long run called out, every fifty.
  // D445: the crowd hears a right note (a GOOD a little less than a PERFECT).
  self.hearCrowd(perfect ? 1 : GOOD_WORTH);
  self.flames.push({ i, at, k: h.k, lane: v.at, grade: v.lane });
  if (self.flames.length > 24) self.flames.splice(0, 12);
  if (self.streak % 50 === 0) self.banner = { text: `${self.streak} NOTE STREAK!`, at };
  // D445: the streak bonus: +10% every STREAK_STEP_NOTES right notes in a row, up to +50%.
  if (++self.stepRun >= STREAK_STEP_NOTES && self.streakLevel < STREAK_STEPS) (self.streakLevel++, (self.stepRun = 0), (self.mult = streakFactor(self.streakLevel)));
  if (self.streak === FUOCO_NOTES) self.banner = { text: "CON FUOCO!", at };
  // D445: ORGANO PLENO is light and sound only (no doubling).
  h.pts = (perfect ? 2 : 1) * self.mult;
  // D239: the planned lane scores in full; the right direction in another lane half (the streak and
  // the multiplier kept). D482: its chime gone (a sound added for a right grade is a loudness tied to right).
  if (v.lane === "relative") (h.pts *= RELATIVE_SHARE), self.laneTally.relative++;
  if (grace === "agogic") self.agogicDue = { k: h.k, refund: h.pts / 2 };
  if (v.lane === "exact") self.laneTally.exact++;
  h.open = true;
  // D218: a note joined in the score, struck legato: counted (the lessons, the LEGATO CHAIN feat, the
  // slur drawn), along an unbroken chain. D325: it no longer scores more (intention.ts, below).
  const step = Math.max(...chord.map((j) => notes[j].step));
  let artAdd = 0;
  // D272: the reading: what it asks of this subject note (its place in the subject), and of the join into it.
  const rd = v.ok && !slide ? self.o.reading : null;
  // D391: a whole-piece reading asks every note of the line as the box draws it (whole-marks.ts wholeAsk), the subject's too.
  const whole = !!rd && self.wholeAsking();
  const place = rd && !whole ? self.readingIndex().get(`${h.k}:${n.on}`) : undefined;
  const ask = whole ? self.wholeAskOf(h.k, i) : rd && place !== undefined ? rd.notes[place] : undefined;
  const askJoin = whole ? self.wholeJoinInto(h.k, i) : rd && place !== undefined && place > 0 ? rd.notes[place - 1]?.join : null;
  // D325b: a breath (after a written rest, or after a cadence's arrival): the lift before it is never
  // judged (never NOT JOINED); joined there all the same, the legato is counted.
  const breath = self.breathAt(i, h.k);
  let legatoNow = false;
  if (self.joinedAt(i, h.k) && askJoin !== false && (!breath || (!slide && over && pv >= 0 && notes[pv].state === "hit"))) {
    self.art.legatoOf++;
    const p = self.before(i, h.k);
    lw.judged = true;
    lw.ok = !slide && over && p >= 0 && notes[p].state === "hit";
    lw.prevRight = p >= 0 && notes[p].state === "hit";
    // D321, "connect": a drag counts as joined (the legato credited, the chain kept as it is) and earns nothing more.
    const connected = slide && !MECH.glenn && MECH.dragMeaning === "connect" && p >= 0 && notes[p].state === "hit";
    // D376 (MECH.glenn): a slide makes a slur: joined, the chain kept going (it earns nothing more).
    const slurred = MECH.glenn && slide && p >= 0 && notes[p].state === "hit";
    if (slurred) lw.ok = true;
    if (connected) {
      lw.ok = true;
      lw.drag = true;
      self.art.legato++;
    } else if (((!slide && over) || slurred) && p >= 0 && notes[p].state === "hit") {
      self.chain++;
      self.art.legato++;
      self.art.chain = Math.max(self.art.chain, self.chain);
      legatoNow = true;
      self.ties.push({ k: h.k, a: p, b: i, at });
      if (self.ties.length > 12) self.ties.splice(0, 6);
    } else self.chain = 0;
  }
  // D325: ARTICULATION by intention: the join into this note as the reading marks it, else consistent
  // with the player's own touch on notes of that value; a bonus the same for every touch, capped.
  if (self.joinedAt(i, h.k) && !breath && !slide && pv >= 0 && notes[pv].state === "hit" && !notes[i - 1]?.ride) {
    let ok: boolean | null = null;
    let word = "";
    if (askJoin === true) (ok = over), (word = "LEGATO");
    else if (askJoin === false) (ok = !over), (word = "DETACHED");
    else if (hold) {
      const raw = holdOf(hold.sounded, hold.toNext, hold.gap);
      const eff = holdOf(hold.sounded, hold.toNext, hold.gap, true);
      ok = self.sense.judge(valueClass(notes[pv].dur, self.beat), eff, raw);
      word = touchStyle(eff);
    }
    if (ok !== null) {
      self.art.touchOf = (self.art.touchOf ?? 0) + 1;
      if (ok) {
        self.art.touchOk = (self.art.touchOk ?? 0) + 1;
        self.artChain++;
        artAdd = artRoom(artBonus(h.pts, self.artChain), self.score + h.pts, self.earned.articulation);
        h.pts += artAdd;
        // D419 (the audit): the streak of one touch kept is SAME TOUCH ×n; LEGATO ×n is the legato chain alone (the left bar).
        const text = self.artChain > 1 ? `SAME TOUCH ×${self.artChain}` : word;
        self.flash = { text, at, good: true, kind: "legato" };
        self.pops.push({ tick: n.on, step, text, at, gold: false, from: { tick: notes[pv].on, step: notes[pv].step }, ink: LEGATO_INK });
      } else self.artChain = 0;
    }
  } else if (legatoNow) {
    const text = self.chain > 1 ? `LEGATO ×${self.chain}` : "LEGATO";
    self.flash = { text, at, good: true, kind: "legato" };
  }
  // D268: the score sheet: the note's own points and its articulation's apart; its timing counted.
  self.earn("notes", h.pts - artAdd);
  self.earn("articulation", artAdd);
  if (perfect) self.perfects++;
  else self.goods++;
  // D332: a note right only by the run rule: its points kept aside, should the run's trend fail.
  if (!slide && self.runOnly) self.runAccepted.set(`${h.k}:${i}`, { pts: h.pts - artAdd, art: artAdd, perfect, side: h.side, legatoOf: lw.judged, legato: legatoNow, held: 0, heldN: 0, heldOfN: 0, clean: 0, cleanOf: 0 });
  self.runOnly = false;
  if (!slide) self.thumbNote(h.side, n.on, d);
  if (rd) {
    if (place !== undefined || whole) {
      // Joined or detached into it as the reading says; its accent. D338: loudness is never judged
      // (the subject's level and the reading's dynamics sound, they are not asked of the thumbs).
      if (askJoin === true) self.styled(legatoNow, at);
      // D419 (the audit): DETACHED asked only where the score has no rest already (a free ✓ before).
      if (askJoin === false && self.joinedAt(i, h.k)) self.styled(!over, at, "DETACHED ✓");
      // D338: the accent by time (accent.ts): on time or leaned, the note before let go; held, judged at its end.
      if (ask?.accent) {
        const joinedBefore = self.joinedAt(i, h.k) && pv >= 0 && notes[pv].state === "hit";
        const gap = !joinedBefore ? null : lw.holding ? "held" : (lw.gapMs ?? null);
        // D385: weight on time (accent.ts accentWeighted): struck in the strong zone, within PERFECT; D338's
        // lean and silence only under the Lab's CLASSIC mechanics.
        // D425: the hard tap, within the GOOD window, anywhere across the strip; no strength read: the strong zone, within GOOD.
        // D419 (the audit): Glenn's accent judged at the strike, ACCENT ✓ shown there (a strength still being read, 3-36 ms
        // after the touch: shown as it comes).
        if (MECH.glenn) {
          if (slide) self.styled(false, at, "ACCENT ✓");
          else {
            const win = self.goodWinMs(h.k, i);
            const by = (hard: boolean | null): AccentBy => (hard !== null ? { hard } : self.strengthAsked() ? { zone: h.land ?? TOUCH_NEUTRAL } : null);
            const read = strike?.value;
            if (strike && read === undefined) strike.on((sv) => self.styled(accentWeighted(offMs, win, by(sv === null ? null : hardForAccent(sv))) === null, at, "ACCENT ✓"));
            else self.styled(accentWeighted(offMs, win, by(strike && read !== null && read !== undefined ? hardForAccent(read) : null)) === null, at, "ACCENT ✓");
          }
        } else {
          const why = slide ? "joined" : (accentTimely(offMs, perfMs, self.msOf(n.on, n.on + self.beat)) ?? accentSeparated(gap));
          h.wantAccent = { why };
        }
      }
      if (ask?.short) h.wantShort = true;
    }
  }
  // D385: a whole-piece reading's accents and marcatos on the player's other notes too (every bar, not only the
  // subject's). D391: asked above with its other marks (wholeAsk: ">", "^", sfz), the subject's included.
  // D186: the points rise from the note.
  self.pops.push({ tick: n.on, step, text: `+${ptsText(h.pts)}`, at, gold: perfect });
  if (self.pops.length > 40) self.pops.splice(0, 20);
  self.grade = perfect ? { text: "PERFECT", at, side: h.side } : { text: "GOOD", lean: offMs < 0 ? -1 : 1, at, side: h.side };
  if (appo) self.flash = { text: "APPOGGIATURA", at, good: true, kind: "legato" };
  // D364: the appoggiatura drawn over its note (D353's overlay): the held note on its row from the beat, then the note from the lift.
  if (appo) self.performed.set(`${h.k}:${i}`, { kind: "appoggiatura", free: true, band: false, voice: self.voiceOf(h.k, i), step: n.step, midi: n.midi, on: n.on, end: n.on + n.dur, parts: [[n.on, Math.max(1, tk - n.on), appo.grace], [tk, Math.max(1, n.on + n.dur - tk), n.midi]] });
  tapNote(true, perfect, offMs);
}
