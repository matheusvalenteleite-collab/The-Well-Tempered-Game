/** A voice's note, chosen by its sound (voiceNote, noteNow). Moved out of Chip (chip.ts) as functions of the engine (code audit, Phase 2, D1135): each body as before, `this` written `self`; the method a one-line call. */
import { type Play, together, togetherAll, type Voicing } from "./play-types.ts";
import type { Bag } from "./bag.ts";
import { CONTINUO_OCTAVE, type Sounding } from "./damping.ts";
import { folderOf, loaded, loadOne, MAX_SHIFT_ANY, nearestSample, SAMPLED, setFor, setUnreachable } from "../sampled.ts";

/** D1270: a set has a loaded recording within `shift` semitones of `midi` (else its own is asked for). */
function hasLoaded(set: string, midi: number, shift: number): boolean {
  const n = nearestSample(set, midi);
  if (n === null || Math.abs(n - midi) > shift) return false;
  return !!loaded(set, n);
}
import { halt, leadOf, soundingPitch } from "./basics.ts";
import { hz } from "../tuning.ts";
import { CHIP_ENV, tameAt } from "./envelopes.ts";
import { CHIP_TRIANGLE } from "./rooms.ts";
import { consortNote, consortStop, hasConsortStops } from "../consort-stops.ts";
import { PATCHES, preset, registerAll, STEPPED_SOUNDS, swellToneDb, toneAll } from "../sound.ts";
import { bandRegistration, coloured } from "../colour.ts";
import { isPedal, liveRegistration, LUTE_LP, registeredNote, terraceStops } from "../registration.ts";
import { musicLive } from "./meters.ts";
import type { Chip } from "../chip.ts";
import { handsChip } from "./hands.ts";

export function voiceNote(self: Chip, midi: number, at: number, dur: number, v: Voicing, p: Play, bag: Bag): Sounding {
  // D190: a recorded instrument plays its recording once loaded; until then (or where it cannot be
  // had) the patch's synthesized sound stands in, so no note is lost.
  let inst = v.patch?.sample ? SAMPLED[v.patch.sample] : null;
  // D1273: a note the instrument has no recording within maxShift of (CAPELLA CHOIR's sections at the range's edges): its fallback's (the soloist).
  if (inst?.fallback && v.patch) {
    const vs = inst.vowels && p.sung && p.sung.vowel !== "a" ? inst.vowels[p.sung.vowel] : undefined;
    const pitch = soundingPitch(v.patch, midi);
    const nn = nearestSample(vs ?? setFor(inst, pitch), pitch);
    if (nn === null || Math.abs(nn - pitch) > (inst.maxShift ?? MAX_SHIFT_ANY)) inst = SAMPLED[inst.fallback];
  }
  // D297: an organ's manual above its pedal's compass (sampled.ts setFor).
  // D1270 (trial): a singer's recording on the vowel sung (SampledInstrument.vowels; Play.sung), the "a" standing in until it has loaded.
  const vset = inst?.vowels && p.sung && p.sung.vowel !== "a" ? inst.vowels[p.sung.vowel] : undefined;
  const main0 = inst ? setFor(inst, midi) : "";
  const main = vset && !setUnreachable(vset) && hasLoaded(vset, midi, inst!.maxShift ?? MAX_SHIFT_ANY) ? vset : main0;
  if (vset && main !== vset && !setUnreachable(vset)) {
    const vn = nearestSample(vset, midi);
    if (vn !== null) loadOne(self.ctx, vset, vn);
  }
  if (v.patch && inst && !setUnreachable(main)) {
    // D631: the written pitch, read from the nearest recording (D405's and D505's octave folds withdrawn: sampled.ts reachOf).
    midi = soundingPitch(v.patch, midi);
    let near = nearestSample(main, midi);
    if (p.fromSample !== undefined && nearestSample(main, p.fromSample) === p.fromSample && Math.abs(p.fromSample - midi) <= (inst.maxShift ?? MAX_SHIFT_ANY)) near = p.fromSample;
    // D385: a piano trill's two pitches never from one recording: the one not recorded itself takes the other
    // neighbouring recording (G#4 from F#4 up where A4 sounds A4), where that recording is loaded.
    if (p.altSample !== undefined && near !== null && near !== midi && nearestSample(main, p.altSample) === near && !(near !== p.altSample && midi < p.altSample)) {
      const other = nearestSample(main, midi, (m) => m !== near && Math.abs(m - midi) <= (inst.maxShift ?? MAX_SHIFT_ANY));
      if (other !== null && loaded(main, other)) near = other;
    }
    // D294: a lighter note (the phrasing's level under `below`) on the softer layer, where the
    // instrument has one; either layer stands in for the other until it has loaded.
    // D311: the player's touch chooses the piano's recording (Play.layer), whatever the level.
    // D503: layers of their own notes (JAZZ QUARTET's vibraphone at pp and ff, its bass at ff: every whole tone): the
    // band's softer or louder notes (or the player's soft or strong zone) on them, the main set standing in until loaded.
    if (inst.hard || (inst.soft && folderOf(inst.soft.set) !== folderOf(inst.set))) {
      const hard = inst.hard && (p.layer ? p.layer === "hard" : (p.level ?? 1) > inst.hard.above) ? inst.hard.set : null;
      const lighter = inst.soft && (p.layer ? p.layer === "soft" : (p.level ?? 1) < inst.soft.below) ? inst.soft.set : null;
      const alt = hard ?? lighter;
      const an = alt ? nearestSample(alt, midi) : null;
      const ar = alt && an !== null && Math.abs(an - midi) <= (inst.maxShift ?? MAX_SHIFT_ANY) ? loaded(alt, an) : undefined;
      if (alt && an !== null && ar) return self.sampledNote(midi, at, dur, v, v.patch, p, inst, alt, an, ar, bag);
      if (alt && an !== null) loadOne(self.ctx, alt, an);
      const mr = near === null ? undefined : loaded(main, near);
      if (mr && near !== null) return self.sampledNote(midi, at, dur, v, v.patch, p, inst, main, near, mr, bag);
      if (near !== null) loadOne(self.ctx, main, near);
      // D505: a loaded neighbour within the guard before the synthesized stand-in (as below).
      const nb = nearestSample(main, midi, (m) => m !== near && Math.abs(m - midi) <= (inst.maxShift ?? MAX_SHIFT_ANY) && !!loaded(main, m));
      const nr = nb === null ? undefined : loaded(main, nb);
      if (nb !== null && nr) return self.sampledNote(midi, at, dur, v, v.patch, p, inst, main, nb, nr, bag);
      return v.patch.sing ? self.singNote(midi, at, dur, v, v.patch, p, bag) : self.patchNote(midi, at, dur, v, p.lead ? leadOf(v.patch) : v.patch, p, bag);
    }
    const soft = inst.soft && (p.layer ? p.layer === "soft" : (p.level ?? 1) < inst.soft.below) ? inst.soft.set : null;
    let set = soft ?? main;
    let rec = near === null ? undefined : loaded(set, near);
    if (!rec && near !== null && inst.soft) {
      loadOne(self.ctx, set, near);
      set = soft ? inst.set : inst.soft.set;
      rec = loaded(set, near);
    }
    // D504: a short note (as written, not joined) from the instrument's own short recordings (a tongued short
    // note), where its recording has loaded; else the sustain, as before.
    const sh = inst.short;
    if (sh && near !== null && dur <= sh.under && !p.legato) {
      const sn = nearestSample(sh.set, midi);
      const sr = sn === null ? undefined : loaded(sh.set, sn);
      if (sr && sn !== null) return self.sampledNote(midi, at, dur, v, v.patch, p, inst, sh.set, sn, sr, bag);
      if (sn !== null) loadOne(self.ctx, sh.set, sn);
    }
    if (rec && near !== null) return self.sampledNote(midi, at, dur, v, v.patch, p, inst, set, near, rec, bag);
    if (near !== null) loadOne(self.ctx, main, near);
    // D505: its own recording still on its way (a slow phone): a neighbour already loaded, retuned within the
    // set's guard, rather than the synthesized stand-in (a different instrument, D190's); the stand-in only where none is.
    const nb = nearestSample(main, midi, (m) => m !== near && Math.abs(m - midi) <= (inst.maxShift ?? MAX_SHIFT_ANY) && !!loaded(main, m));
    const nr = nb === null ? undefined : loaded(main, nb);
    if (nb !== null && nr) return self.sampledNote(midi, at, dur, v, v.patch, p, inst, main, nb, nr, bag);
  }
  if (v.patch?.sing) return self.singNote(midi, at, dur, v, v.patch, p, bag);
  if (v.patch) return self.patchNote(midi, at, dur, v, p.lead ? leadOf(v.patch) : v.patch, p, bag);
  const ctx = self.ctx;
  const t = Math.max(at, ctx.currentTime);
  const end = Math.max(t + 0.04, at + dur - 0.01);
  const o = bag.src(ctx.createOscillator());
  const g = bag.add(ctx.createGain());
  const pan = ctx.createStereoPanner ? bag.add(ctx.createStereoPanner()) : null;
  const w = self.wave(v.timbre);
  if (w === "triangle") o.type = "triangle";
  else o.setPeriodicWave(w);
  o.frequency.value = hz(midi);
  if (p.detune) o.detune.value = p.detune;
  // The triangle is quieter than the pulses at the same amplitude.
  const pulse = v.timbre !== "triangle";
  const E = CHIP_ENV;
  // D365: the triangle (the bass on a computer) 3 dB lighter (it stood 10-13 dB over the pulses: D358); on a phone as before (its bass a pulse).
  const peak = (v.timbre === "triangle" ? 0.36 * (self.phone ? 1 : CHIP_TRIANGLE) : v.timbre === "pulse50" ? 0.15 : 0.19) * v.gain * (p.level ?? 1) * (pulse ? E.lift : 1);
  // D294: a pulse falls from its attack to a lower level and, held, sinks a little further (a console's
  // volume envelope); the triangle holds (the NES triangle has no volume control).
  const sustain = peak * (pulse ? E.fall : 0.72);
  const piano = p.envelope === "piano" || p.envelope === "dulcimer";
  const slow = pulse && !piano && end - 0.04 > t + E.slowFrom;
  /** The level the envelope has reached at `x` (after the attack). */
  const levelAt = (x: number) => {
    if (!pulse || p.legato) return sustain;
    const fell = sustain + (peak - sustain) * Math.exp(-Math.max(0, Math.min(x, t + E.slowFrom) - t - 0.01) / E.fallTau);
    return x <= t + E.slowFrom ? fell : peak * E.floor + (fell - peak * E.floor) * Math.exp(-(x - t - E.slowFrom) / E.floorTau);
  };
  g.gain.setValueAtTime(0, t);
  if (piano) {
    // Struck: at once loud, then dying away, the low notes slower.
    g.gain.linearRampToValueAtTime(peak * 1.15, t + 0.004);
    g.gain.setTargetAtTime(0, t + 0.01, (p.envelope === "dulcimer" ? 0.45 : 1.4) * 2 ** (-(midi - 60) / 24));
  } else if (p.legato) {
    // Joined: no new attack, the level of the note before.
    g.gain.linearRampToValueAtTime(sustain, t + 0.015);
  } else {
    g.gain.linearRampToValueAtTime(peak, t + (p.crisp ? 0.003 : 0.006));
    g.gain.setTargetAtTime(sustain, t + 0.01, pulse ? E.fallTau : 0.06);
    if (slow && !p.legato) g.gain.setTargetAtTime(peak * E.floor, t + E.slowFrom, E.floorTau);
  }
  if (!piano) {
    // D302: joined to the next, held to the crossfade.
    const rel = Math.max(t + 0.02, end - (p.tie ? Math.min(0.04, p.tie / 2) : 0.04));
    g.gain.setValueAtTime(levelAt(rel), rel);
    g.gain.linearRampToValueAtTime(0, end);
  }
  // A gentle vibrato on a long note, after a moment (not on a piano). D311: the player's, its depth the thumb's (held sideways).
  const lfos0: AudioScheduledSourceNode[] = [];
  // D1158 (Play.hands): the classic chip's hands: the vibrato the shake's (tracker 4xy), the pulse's width the push's, a blip the flick's.
  const lfoN = lfos0.length;
  const xvib = (p.hold === "vibrato" || (p.hands && !piano)) && !piano ? self.touchVibrato([o.detune], t, end - t > 0.45 ? 9 : 0, 0.28, 5.4, bag, lfos0) : null;
  if (!xvib && !piano && end - t > 0.45) {
    const lfo = bag.src(ctx.createOscillator());
    const depth = bag.add(ctx.createGain());
    lfo.frequency.value = 5.4;
    depth.gain.setValueAtTime(0, t);
    depth.gain.setValueAtTime(0, t + 0.28);
    depth.gain.linearRampToValueAtTime(9, t + 0.55);
    lfo.connect(depth).connect(o.detune);
    lfo.start(t);
    halt(lfo, end + 0.05);
  }
  // D213: the subject's vibrato (a long note's own vibrato aside).
  const vibs: AudioScheduledSourceNode[] = [...lfos0];
  self.vibrato([o.detune], t, end, p.vib ?? 0, bag, vibs);
  const dg = p.hands && !piano ? bag.add(ctx.createGain()) : null;
  let src: AudioNode = self.shelf(dg ? o.connect(dg) : o, Math.max(1200, Math.min(3500, hz(midi) * 4)), t, p.tone ?? 0, p.crisp ?? 0, bag);
  if (pulse) {
    // D294: the pulse's top tamed once it has spoken: open at the attack (the edge that makes it
    // forward), then a gentle lowpass a few harmonics up (2.5 to 4.5 kHz), where its buzz was harsh.
    const lp = bag.add(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.Q.value = 0.6;
    // D302: joined, no edge: the filter as the note before had it.
    lp.frequency.setValueAtTime(p.legato ? tameAt(hz(midi)) : E.open, t);
    lp.frequency.setTargetAtTime(tameAt(hz(midi)), t + 0.006, E.closeTau);
    src = src.connect(lp);
  }
  const dull = p.muffleable ? bag.add(ctx.createBiquadFilter()) : null;
  if (dull) {
    dull.type = "lowpass";
    dull.frequency.value = 12000;
    src = src.connect(dull);
  }
  let stopped = false;
  const xs = p.hold ? self.touchStage(src, p, hz(midi), bag) : null;
  if (xs) src = xs.out;
  const shape = p.hold ? self.touchShape({ ...xs, vib: xvib && !p.hands ? { depth: xvib, base: end - t > 0.45 ? 9 : 0 } : undefined }, () => !stopped) : undefined;
  const synth = p.hands && dg ? handsChip(self, { p, o, dg, timbre: v.timbre, vib: xvib, vibLfo: xvib ? ((lfos0[lfoN] as OscillatorNode | undefined) ?? null) : null, vibBase: end - t > 0.45 ? 9 : 0, t, lfos: vibs, bag, live: () => !stopped }) : undefined;
  if (pan) {
    pan.pan.value = Math.max(-1, Math.min(1, v.pan));
    src.connect(g).connect(pan).connect(self.busOf(p, v.patch, midi));
  } else src.connect(g).connect(self.busOf(p, v.patch, midi));
  self.send(pan ?? g, p.room, bag);
  o.start(t);
  halt(o, end + 0.05);
  for (const l of vibs) halt(l, end + 0.05);
  return {
    shape,
    ...(synth ? { synth } : {}),
    stop: (when = ctx.currentTime) => {
      if (stopped || when >= end) return;
      stopped = true;
      const s = Math.max(when, t + 0.02);
      // Held at its level, then let go (a piano's damper takes a little longer).
      if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(s);
      else {
        g.gain.cancelScheduledValues(s);
        g.gain.setValueAtTime(piano ? peak * 0.3 : levelAt(s), s);
      }
      g.gain.linearRampToValueAtTime(0, s + (piano ? 0.07 : p.legato ? 0.02 : 0.04));
      halt(o, s + 0.1);
      for (const l of vibs) halt(l, s + 0.1);
    },
    bend: (cents: number) => {
      if (!stopped) o.detune.setTargetAtTime(cents + (p.detune ?? 0), ctx.currentTime, 0.02);
    },
    glide: (to: number, tau?: number, at?: number) => {
      if (!stopped) o.frequency.setTargetAtTime(hz(to), Math.max(ctx.currentTime, at ?? 0), tau ?? 0.025);
    },
    muffle: () => {
      if (stopped || !dull) return;
      dull.frequency.setTargetAtTime(600, ctx.currentTime, 0.01);
      o.detune.setTargetAtTime(-35, ctx.currentTime, 0.02);
    },
  };
}

export function noteNow(self: Chip, midi: number, at: number, dur: number, v: Voicing, p: Play): Sounding {
  // D576: an entry's unison double (Play.unison: BACH BRASS's), sounding as one note with it: the second player's own
  // attack, a moment late, in its seat (no touch of its own: the band's note however the player's lands).
  const uni = p.unison;
  if (uni) {
    const late = uni.late ?? 0;
    const main = self.noteNow(midi, at, dur, v, { ...p, unison: undefined });
    const twin = self.noteNow(midi, at + late, Math.max(0.03, dur - late), { ...v, patch: uni.patch, ...(uni.pan !== undefined ? { pan: uni.pan } : {}) }, { ...p, unison: undefined, couple: false, lead: false, touch: undefined, trill: undefined, level: (p.level ?? 1) * uni.level, ...(uni.detune ? { detune: (p.detune ?? 0) + uni.detune } : {}) });
    return together([main, twin], 0);
  }
  // TRIAL (Patch.ensemble, CAPELLA's A/B/C): a section of players on the line, the note and n - 1 more on the same recordings, each a
  // little out of tune, late, softer or louder and beside the first, by a fixed hash of the note; the further players let go first at the cap.
  const ens = v.patch?.ensemble;
  if (ens && ens.n > 1 && p.ensTwin === undefined && !p.lead) {
    // The section as loud as the one player was (its players' powers summed: each 1/√n), so the band's measured balance holds.
    const one = 1 / Math.sqrt(ens.n);
    const all: Sounding[] = [self.noteNow(midi, at, dur, v, { ...p, ensTwin: 0, level: (p.level ?? 1) * one })];
    const key = Math.round(at * 1000);
    for (let k = 1; k < ens.n; k++) {
      const late = (ens.lateMs * jitter01(midi, key, k, 1)) / 1000;
      const pan = Math.max(-1, Math.min(1, v.pan + ens.pan * jitter11(midi, key, k, 2) + (k % 2 ? 1 : -1) * ens.pan * 0.5));
      all.push(self.noteNow(midi, at + late, Math.max(0.05, dur - late), { ...v, pan }, { ...p, ensTwin: k, couple: false, spare: Math.max(p.spare ?? 0, 3), ...(ens.skip ? { skipIn: ens.skip * k } : {}), level: (p.level ?? 1) * one * 10 ** ((ens.db * jitter11(midi, key, k, 3)) / 20), detune: (p.detune ?? 0) + ens.cents * jitter11(midi, key, k, 4) }));
    }
    return togetherAll(all.map((x) => [x, 0] as [Sounding, number]));
  }
  // TRIAL (Patch.humanize): each note (each player's, under `ensemble`) a little different, by a fixed hash: onset, tuning, level, brightness.
  const hu = v.patch?.humanize;
  if (hu && !p.humanized && (!p.lead || hu.lead)) {
    const key = Math.round(at * 1000), k = (p.ensTwin ?? 0) + 7;
    // The player's own line (hu.lead): the onset moved a third as far, the player's time his own.
    const dt = ((p.lead ? hu.ms / 3 : hu.ms) * jitter11(midi, key, k, 5)) / 1000;
    const skipIn = hu.skipMs ? (hu.skipMs * jitter01(midi, key, k, 9)) / 1000 : 0;
    const tone = hu.tone ? hu.tone * jitter11(midi, key, k, 8) : 0;
    return self.noteNow(midi, Math.max(0, at + dt), dur, v, { ...p, humanized: true, ...(skipIn ? { skipIn: (p.skipIn ?? 0) + skipIn, softIn: true } : {}), level: (p.level ?? 1) * 10 ** ((hu.db * jitter11(midi, key, k, 6)) / 20), detune: (p.detune ?? 0) + hu.cents * jitter11(midi, key, k, 7), ...(tone ? { tone: (p.tone ?? 0) + tone } : {}) });
  }
  // D1270 (trial), CAPELLA's small choir (Patch.vox.section): the part sung by `n` more singers on the same recordings, each a few
  // cents and ms apart, entered elsewhere in the recording, a little softer, beside the first.
  const sec = v.patch?.vox?.section;
  if (sec && sec.n > 0 && p.voxTwin === undefined && !p.lead) {
    const all: Sounding[] = [self.noteNow(midi, at, dur, v, { ...p, voxTwin: 0 })];
    for (let k = 1; k <= sec.n; k++) {
      const sign = k % 2 ? 1 : -1;
      const late = (sec.lateMs * (0.6 + 0.5 * k)) / 1000;
      all.push(self.noteNow(midi, at + late, Math.max(0.05, dur - late), { ...v, pan: Math.max(-1, Math.min(1, v.pan + sign * sec.pan * k)) }, { ...p, voxTwin: k, couple: false, level: (p.level ?? 1) * 10 ** (sec.db / 20), detune: (p.detune ?? 0) + sign * sec.cents * (0.7 + 0.4 * k) }));
    }
    return togetherAll(all.map((x) => [x, 0] as [Sounding, number]));
  }
  // D311: the player's touch across its bar: its landing shapes the attack, by the preset's family.
  // TRIAL (sound.ts toneAll): the reading's planned level as the tone on a chip, console or synthesizer.
  // D432: on CLASSIC CHIP and GAME BOY the channel's volume step, its duty and a long note's vibrato (Chip.stepped), after the landing.
  const fresh = p.hold === undefined;
  // D512: STRING CONSORT's articulation stop (consort-stops.ts), read as the note starts (a change sounds from the
  // next note): the player's voice, every consort voice under its TUTTI. SPICCATO, PIZZICATO and TREMOLO their own
  // patch (before the landing: a plucked note answers no sway); CON SORDINO the mute, after it (below).
  const cons = p.couple === false || !hasConsortStops(preset().id) ? null : consortNote(preset().id, consortStop(preset().id), v.patch, !!p.lead);
  if (cons?.patch) v = { ...v, patch: cons.patch };
  const stepped = fresh && toneAll(preset().id) && STEPPED_SOUNDS.has(preset().id);
  const own = p.touch;
  if (fresh && !stepped && toneAll(preset().id)) [p, v] = self.toned(midi, v, p);
  if (p.touch !== undefined && p.hold === undefined) [p, v] = self.landed(midi, v, p, own);
  if (stepped) [p, v] = self.stepped(dur, v, p);
  // D252: the player's own a touch brighter and louder.
  // D349: not on the organ: the player's pipes are the band's (same manual, never louder).
  // D358: nor on one instrument or one ensemble (Patch.one: the owner's rule, SOUND-PRINCIPLES.md). D365: nor anywhere:
  // the consoles' and synthesizers' player's notes are the band's too (the lift, 1 dB and 2.5 dB of treble, withdrawn).
  // D322: the registration (the player's voice; every voice under TUTTI), read as the note starts: a change sounds from the next note.
  const id = preset().id;
  // D355: the band's colour by the piece's plan (colour.ts): its effects here, its stops as the band's registration (the player's own stops win).
  if (p.colour && !p.lead) [v, p] = coloured(id, p.colour, v, p);
  const live0 = liveRegistration(id);
  let live = bandRegistration(live0, p);
  // TRIAL (sound.ts registerAll): Busoni's printed level terraces the registration (the colour plan's stops, the
  // player's TUTTI and the player's own stops on the player's note win); his hairpins a little brightness.
  if (registerAll(id)) {
    if (p.terrace !== undefined && !(p.colour?.reg && !p.lead) && !live0.tutti && !(p.lead && live0.stops)) live = { stops: terraceStops(id, p.terrace), tutti: true };
    if (p.swell) p = { ...p, tone: (p.tone ?? 0) + swellToneDb(p.swell) };
  }
  const pedal = isPedal(v.patch);
  const reg = p.couple === false ? null : registeredNote(id, live, v.patch, !!p.lead, midi);
  // D536: a change of registration reported to the studio (music-events.ts), only while its stage is drawn.
  if (reg && musicLive()) self.noteRegistration(id, live, !!p.lead, at);
  if (reg) {
    if (reg.patch) v = { ...v, patch: reg.patch };
    if (reg.choirs) p = { ...p, choirs: reg.choirs };
    // The buff stop on every note so registered (the touch's own lute, D311, may darken it further).
    if (reg.lute) p = { ...p, lute: true, lp: Math.min(p.lp ?? LUTE_LP, LUTE_LP), hold: p.hold ?? "none" };
  }
  // D512: CON SORDINO, the mute on the bridge: darker (the touch's own lowpass may darken it further) and softer.
  if (cons?.lp) p = { ...p, lp: Math.min(p.lp ?? cons.lp, cons.lp), level: (p.level ?? 1) * (cons.level ?? 1), hold: p.hold ?? "none" };
  if (id === "chamberOrgan" && p.couple !== false) {
    // D482: ORGANO PLENO no longer draws the mixture (D349's crowning): a bonus earned by right notes never changes the sound.
    // D349, the echo manual (the player's touch toward the box): the note on the second manual's soft
    // flutes (Gedackt 8', Rohrflöte 4'), quieter and a little veiled (its lowpass: a Brustwerk behind its doors).
    if (p.echo && !pedal) v = { ...v, patch: PATCHES.orgFlute };
  }
  // D357: a rank under the note (Patch.under: the plenum pedal's Subbass 16'), sounding as one with it.
  const under = v.patch?.under;
  if (under && p.couple !== false) {
    const main = self.coupled(midi, at, dur, v, p);
    const twin = self.single(midi - 12, at, dur, { ...v, patch: under }, { ...p, couple: false });
    return together([main, twin], -12);
  }
  // D430: a second instrument on the same note (Patch.double: BAROQUE BAND's continuo harpsichord), in its own
  // seat and a moment late (its pluck heard as its own entrance); a slur's or a joined note's too (a harpsichordist
  // plays every note of the line: no bow to change).
  const dbl = v.patch?.double;
  // D1275 (trial), CAPELLA's continuo: the violone's 16' (Patch.sub), the line's every note an octave below on its own
  // instrument and seat, with the double (the chamber organ) where there is one; a bowed line, so a slur stays a slur.
  const sub = v.patch?.sub;
  if (sub && p.couple !== false) {
    const main = self.coupled(midi, at, dur, v, p);
    const parts: [Sounding, number][] = [[main, 0]];
    const lvl = (x: { level: number; phoneLevel?: number }) => (p.level ?? 1) * (self.phone ? (x.phoneLevel ?? x.level) : x.level);
    if (dbl) {
      const late = dbl.late ?? 0;
      parts.push([self.single(midi, at + late, Math.max(0.03, dur - late), { ...v, patch: dbl.patch, ...(dbl.pan !== undefined ? { pan: dbl.pan } : {}) }, { ...p, couple: false, slur: false, bowChange: false, give: undefined, legato: false, level: lvl(dbl) }), 0]);
    }
    const late = sub.late ?? 0;
    parts.push([self.single(midi - 12, at + late, Math.max(0.03, dur - late), { ...v, patch: sub.patch, ...(sub.pan !== undefined ? { pan: sub.pan } : {}) }, { ...p, couple: false, give: undefined, level: lvl(sub) }), -12]);
    return togetherAll(parts);
  }
  if (dbl && p.couple !== false) {
    const main = self.coupled(midi, at, dur, v, p);
    const late = dbl.late ?? 0;
    const twin = self.single(midi, at + late, Math.max(0.03, dur - late), { ...v, patch: dbl.patch, ...(dbl.pan !== undefined ? { pan: dbl.pan } : {}) }, { ...p, couple: false, slur: false, bowChange: false, give: undefined, legato: false, level: (p.level ?? 1) * (self.phone ? (dbl.phoneLevel ?? dbl.level) : dbl.level) });
    return together([main, twin], 0);
  }
  // D504: the basso continuo on the bass line (Patch.continuo: ZELENKA TRIO's cello and harpsichord), only where the
  // piece's continuo script gives the note to it (Play.continuo: trio.ts, by the music's structure, the band's
  // note and the player's alike, never by the score); each in its seat, a moment late, at its level; on a strong
  // beat the harpsichordist's left hand takes the octave below too, spread from the bass up.
  // D590: a staged sound's parts (ContinuoPart.from) join from their stage of the form on (Play.stage), in unison.
  const cont = v.patch?.continuo?.filter((c) => (c.from === undefined ? !!p.continuo : (p.stage ?? -1) >= c.from && (c.until === undefined || (p.stage ?? -1) < c.until)));
  if (cont?.length && p.couple !== false) {
    const main = self.coupled(midi, at, dur, v, p);
    const parts: [Sounding, number][] = [[main, 0]];
    for (const c of cont) {
      const late = c.late ?? 0;
      // D631: the part in unison at the written pitch (D504's compass fold withdrawn); its octave below only within its compass.
      const m = soundingPitch(c.patch, midi);
      const cv: Voicing = { ...v, patch: c.patch, ...(c.pan !== undefined ? { pan: c.pan } : {}) };
      const plucked = !!(c.patch.sample && SAMPLED[c.patch.sample].plucked);
      const cp: Play = { level: (p.level ?? 1) * (self.phone ? (c.phoneLevel ?? c.level) : c.level), couple: false, ...(p.apart ? { apart: true } : {}), ...(p.vel !== undefined ? { vel: p.vel } : {}), ...(p.roomMul ? { roomMul: p.roomMul } : {}), ...(!plucked && p.tie ? { tie: p.tie } : {}), ...(!plucked && p.legato ? { legato: true } : {}) };
      const low = c.octave && p.continuo === "strong" && c.patch.compass ? m - 12 >= c.patch.compass.lo : false;
      if (low) parts.push([self.single(m - 12, at + late, Math.max(0.03, dur - late), cv, { ...cp, level: (cp.level ?? 1) * CONTINUO_OCTAVE }), m - 12 - midi]);
      const up = late + (low ? (c.spread ?? 0) : 0);
      parts.push([self.single(m, at + up, Math.max(0.03, dur - up), cv, cp), m - midi]);
    }
    return togetherAll(parts);
  }
  return self.coupled(midi, at, dur, v, p);
}

/** TRIAL (Patch.ensemble, Patch.humanize): a fixed pseudo-random number in [0, 1) from a note (its pitch, its time in ms), a player and a purpose. */
function jitter01(midi: number, ms: number, k: number, salt: number): number {
  const h = Math.sin(midi * 78.233 + ms * 0.0129898 + k * 37.719 + salt * 11.131) * 43758.5453;
  return h - Math.floor(h);
}
/** The same in [-1, 1). */
const jitter11 = (midi: number, ms: number, k: number, salt: number) => jitter01(midi, ms, k, salt) * 2 - 1;
