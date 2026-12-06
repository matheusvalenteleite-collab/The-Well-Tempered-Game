/** A recorded instrument's note (sampledNote). Moved out of Chip (chip.ts) as functions of the engine (code audit, Phase 2, D1135): each body as before, `this` written `self`; the method a one-line call. */
import type { Play, Voicing } from "./play-types.ts";
import { bowEntry, CONSONANTS, type GiveWay, giveWayFall, type Patch } from "../sound.ts";
import { BASS_LAB, BOW_LAYER_GAIN, chainOf, NATURAL_BASS, loaded, type Loaded, loadOne, nearestSample, noteInfo, rateFor, SAMPLED, type SampledInstrument, speakFrom, sustainLoop } from "../sampled.ts";
import { MECH } from "../../bench/mechanics.ts";
import { choroFluteOn, choroSkip, choroTongue, choroVib, speaksOn } from "../choro-flute.ts";
import { windOf, windTongue, windVib } from "../wind-art.ts";
import { classicalVib } from "../classical-vib.ts";
/** D1164: an organist's trill note enters its recorded speech this far past where a struck note does (s: MECH.organTrillEntry), and rises over TRILL_KEY_ATTACK (s). */
export const TRILL_KEY_ATTACK = 0.012;
import type { Bag } from "./bag.ts";
import { trillGate, trillSteps } from "./trill-shape.ts";
import { BEND, bendMix, neighbours, type Vowel } from "../vox-bend.ts";
import type { SynthCmd } from "../synth-hands.ts";
import { type BowCmd, dampMulFor, LIFT_TAU, rampTrim, RELEASE_MAX_S, type Sounding, UNDAMPED_TAU } from "./damping.ts";
import { halt, oneInstrument, organSwell, PHONE_VOICES, PLENO_SCALE, scoopShift, soundingPitch } from "./basics.ts";
import { BLOOM, bloomOf, type GuitarCmd, HARD_PICK, isGuitarSample, LEFT_HAND } from "../guitar.ts";
import { hz } from "../tuning.ts";
import { type FxNote, psychFxNote } from "./psych-fx-note.ts";

/** D1199: the last player note with PSYCH's pedalboard (a join carries its fuzz and echo on: fxCarry). */
const FX_LAST = new WeakMap<object, FxNote>();
/** D1199: where the last pedalboard stands now (a join's carry). */
const fxCarry = (chip: object, now: number): { fuzz: number; echo: number } => FX_LAST.get(chip)?.state(now) ?? { fuzz: 0, echo: 0 };
import { BRASS_EDGE, BRASS_NEUTRAL, brassEdgeDb, brassMix, brassOf, breathLayerMix, breathRangeOf, flute2Cents, flute2Cutoff, flute2Vib, FREE_BREATH2, GUITAR_VIB, LUTE_TAU, TOUCH_TAU } from "../touch-expr.ts";
import type { TremulantParts } from "./timbre.ts";
import { LIP_VIB } from "../shake-voice.ts";
import { AUDIBLE_BOW, BOW_ATTACK, bowChangeShape, freeChangeShape, layerMix } from "../bow.ts";
import type { Chip } from "../chip.ts";
import { voxCoda, voxOnset } from "./vox-cons.ts";
import { voxVibrato } from "./vox-vibrato.ts";

/**
 * D190: a note on a recorded instrument: the nearest recording, retuned by its playback rate to the
 * tuning's pitch (hz(): every temperament, A = 415), through brightness, the muffle, the envelope and
 * the dynamic. A harpsichord's note dies away by itself; at the written end (or when let go) its
 * damper stops it over 50-150 ms (the bass slower) and the key-up noise sounds, softer the longer
 * the note was held; a note that has died away makes none. An organ's note is held on its loop and
 * stops in 30 ms (the room is the recording's and the reverb's). The harpsichord has no loudness of
 * touch: an accent is 1.5 dB and nothing else, and dyn() moves it at most 3 dB either way; the organ's
 * dyn() is a swell box (level and a lowpass from about 2 to 18 kHz).
 */
export function sampledNote(self: Chip, midi: number, at: number, dur: number, v: Voicing, pt: Patch, p: Play, inst: SampledInstrument, set: string, near: number, rec: Loaded, bag: Bag): Sounding {
  if (pt.pipe) [v, pt, p] = self.piped(midi, v, pt, p);
  // D1270 (trial), CAPELLA's singers: a syllable begun on its vowel (no consonant) a soft onset of the voice, not a stroke.
  if (pt.vox && p.sung?.first && !p.legato && !p.sung.onset.length) p = { ...p, soft: Math.max(p.soft ?? 0, 0.45) };
  if (pt.one) [v, p] = oneInstrument(midi, v, pt.one, p, inst.plucked);
  const ctx = self.ctx;
  const t = Math.max(at, ctx.currentTime);
  const end = Math.max(t + 0.05, at + dur - 0.01);
  const plucked = inst.plucked;
  const layer = inst.soft && set === inst.soft.set ? inst.soft.gain : inst.hard && set === inst.hard.set ? inst.hard.gain : 1;
  // D510: on a phone a recording's own trim (sampled.ts JAZZ_PHONE_DB: the jazz bass's plucks evened through the phone model).
  // D523: and everywhere a recording's own (sampled.ts ROCK_DB: the guitars' and the bass's plucks evened).
  const trimDb = (noteInfo(set, near)?.db ?? 0) + (self.phone ? (noteInfo(set, near)?.phoneDb ?? 0) : 0);
  // D1063: a guitar's join by the left hand (Play.guitar.lh): no pick; the recording entered past it (`lhSkip`), softer (guitar.ts LEFT_HAND).
  const lh = plucked && p.guitar?.lh ? p.guitar.lh : undefined;
  const lhSkip = lh ? Math.max(0, p.guitar?.skip ?? LEFT_HAND.minSkip) : 0;
  const peak = pt.level * v.gain * (p.level ?? 1) * 0.5 * inst.gain * layer * (plucked ? 1 + (p.accent ?? 0) * 0.19 : 1) * (trimDb ? 10 ** (trimDb / 20) : 1) * (lh ? 10 ** (LEFT_HAND[lh].db / 20) : 1);
  const mix = bag.add(ctx.createGain());
  // D249: ORGANO PLENO's three sources brought back to about one note's level.
  if (p.pleno) mix.gain.value = PLENO_SCALE;
  const srcs: { src: AudioBufferSourceNode; set: string; m: number; mult: number }[] = [];
  let baseHz = hz(midi);
  // D358: a bowed string's joined note a new bow stroke (Patch.bow), not a slur. D424: a slur (Play.slur) keeps the bow.
  // D427: how a joined bowed note enters (sound.ts bowEntry): the player's bow change its bite and accent, a slur under the note before.
  // D1174, D1177: CHORINHO's flute: a joined note not slurred a flautist's legato tongue (not a string's bow change), the piece's
  // style's (choro-flute.ts choroTongue), and every tongued note entered where its recording speaks (choroSkip).
  // D1177: PSYCH's flute (Patch.speaks): a detached note entered where its recording speaks; its joined notes as they were.
  const cf0 = !plucked && !p.trillKey && choroFluteOn(pt);
  // D1182 (MECH.windArt "piece"): every other wind as its players play it (wind-art.ts): its tongue (a soft one where Play.softTongue), its
  // onsets where its recording speaks, its vibrato by its tradition; the same paths as CHORINHO's flute.
  const wa = !plucked && !p.trillKey && !cf0 ? windOf(pt) : null;
  const cf = cf0 || !!wa;
  const sp = !plucked && !p.trillKey && !p.legato && speaksOn(pt);
  const entry0 = bowEntry(pt.bow, p, plucked);
  const entry = cf && entry0 && !p.slur ? { skip: 0, ...(wa ? windTongue(wa, !!p.softTongue) : choroTongue()) } : entry0;
  // D1270: a singer's run: the voice moves to the next note as quickly as the run asks (a fifth of the note, 25-70 ms), not 80 ms.
  const voxGlide = pt.vox ? Math.max(0.025, Math.min(0.07, (end - t) * 0.2)) : 0.08;
  const play = (set: string, m: number, r: Loaded, mult: number, gain: number, choir?: { delay: number; shelf: number }) => {
    const src = bag.src(ctx.createBufferSource());
    src.buffer = r.buffer;
    src.playbackRate.value = rateFor(set, m, baseHz * mult) * 2 ** ((p.detune ?? 0) / 1200);
    // D1072: a slide into the note: from the pitch slid from to its own.
    if (p.glideIn && p.glideIn.cents && p.glideIn.tau > 0) {
      const r0 = src.playbackRate.value;
      src.playbackRate.setValueAtTime(r0 * 2 ** (p.glideIn.cents / 1200), t);
      src.playbackRate.setTargetAtTime(r0, t, p.glideIn.tau);
    }
    const loop = noteInfo(set, m)?.loop;
    const chain = plucked ? undefined : chainOf(set);
    if (loop && !plucked && !chain) {
      src.loop = true;
      src.loopStart = r.onset + loop[0];
      src.loopEnd = r.onset + loop[1];
    }
    const g = bag.add(ctx.createGain());
    g.gain.value = gain;
    // D322: another choir (the harpsichord's 8'+8' and 4'): a little brighter, plucked a little later.
    if (choir?.shelf) {
      const sh = bag.add(ctx.createBiquadFilter());
      sh.type = "highshelf";
      sh.frequency.value = 2500;
      sh.gain.value = choir.shelf;
      src.connect(g).connect(sh).connect(mix);
    } else src.connect(g).connect(mix);
    // Joined on the organ (legato): the pipe already speaking, past its attack. D358: a bowed string's a new stroke (Patch.bow).
    // D357: a new note on a recorded pipe enters its speech near where it sounds (SampledInstrument.speak).
    // D1164: an organist's trill note: the pipe's speech entered past its slow build (TRILL_KEY_SKIP s), a short soft onset.
    const from = r.onset + ((cf && !p.slur) || sp ? choroSkip(r.speech, !!p.legato) : p.trillKey && !plucked ?speakFrom(inst, r) + MECH.organTrillEntry : p.legato && !plucked ? (entry ? entry.skip : 0.25) : plucked ? lhSkip : speakFrom(inst, r));
    src.start(t + (choir?.delay ?? 0), from + (p.voxTwin ? (p.voxTwin * 0.61) % 1.1 : 0) + (p.skipIn ?? 0));
    srcs.push({ src, set, m, mult });
    if (chain) self.chainOn(src, g, gain, r, chain, t, from, end + 0.5, midi, 440 * 2 ** ((m - 69) / 12), pt.syllable ? scoopShift(p.legato && p.from !== undefined ? (p.from - midi) * 100 : -pt.syllable.scoop, (p.legato && p.from !== undefined ? Math.sign(midi - p.from) || 1 : 1) * pt.syllable.over, p.legato ? voxGlide : 0.07) : 0, mix, bag, (s) => srcs.push({ src: s, set, m, mult }));
    return g;
  };
  const g0 = play(set, near, rec, 1, 1);
  // D1055/D1056: a bowed note (Play.bow): the same instrument's pp and ff recordings beside its mf, at the same pitch, entered
  // alike, crossfaded at equal power by the bow (bow.ts layerMix; at colour 0 the mf alone, today's); a layer not yet loaded is
  // asked for and its side left at today's colour.
  const bl = p.bow !== undefined && !plucked && inst.bowLayers ? inst.bowLayers : null;
  let bowL: { mf: GainNode; pp?: GainNode; ff?: GainNode } | null = null;
  if (bl) {
    const lay = (ls: string) => {
      const r = loaded(ls, near);
      if (!r) return void loadOne(ctx, ls, near);
      return play(ls, near, r, 1, 0);
    };
    bowL = { mf: g0, pp: lay(bl.pp), ff: lay(bl.ff) };
  }
  // FREE BREATH 2 (MECH.freeBreath2, trial): the player's held reed with two recorded dynamics: the other beside its own, at the same
  // pitch, entered alike, silent until the breath leaves its own (touch-expr.ts breathLayerMix); its level evened as the layers are.
  const fb2 = MECH.freeBreath && MECH.freeBreath2 && p.hold === "breath" && !!p.lead && !plucked;
  const fluteFb2 = fb2 && (pt.sample ?? "").toLowerCase().includes("flute");
  let reedL: { own: GainNode; other: GainNode; loud: boolean } | null = null;
  if (fb2 && !fluteFb2 && inst.soft && (set === inst.set || set === inst.soft.set)) {
    const loud = set === inst.soft.set;
    const os = loud ? inst.set : inst.soft.set;
    const r = loaded(os, near);
    if (!r) loadOne(ctx, os, near);
    else reedL = { own: g0, other: play(os, near, r, 1, 0), loud };
  }
  const reedK = reedL && inst.soft ? (reedL.loud ? 1 / inst.soft.gain : inst.soft.gain) : 1;
  // D1308 (trial): the player's sung note's vowel bent by the thumb's push (vox-bend.ts): its darker and brighter neighbours' recordings
  // beside the written vowel's, at the same pitch, entered alike, silent until pushed; a neighbour not yet loaded is asked for and left out.
  let vbend: { main: GainNode; dark?: GainNode; bright?: GainNode } | null = null;
  if (pt.vox && p.lead && p.sung && !plucked) {
    const nb = neighbours(p.sung.vowel as Vowel);
    const vowelSet = (x: Vowel) => (x === "a" ? inst.set : inst.vowels?.[x]);
    const lay = (x?: Vowel) => {
      const vs = x ? vowelSet(x) : undefined;
      const m = vs ? nearestSample(vs, midi) : null;
      if (!vs || m === null || Math.abs(m - midi) > (inst.maxShift ?? 3)) return undefined;
      const r = loaded(vs, m);
      if (!r) return void loadOne(ctx, vs, m);
      return play(vs, m, r, 1, 0);
    };
    vbend = { main: g0, dark: lay(nb.dark), bright: lay(nb.bright) };
  }
  // D502, BACH BRASS: the second dynamic layer (SampledInstrument.blend: the piano recording at the same pitch) with
  // the forte, crossfaded by the note's brassiness (the player's landing, else the band's reading's level), at equal
  // power (touch-expr.ts brassMix); the forte alone until the piano layer has loaded.
  let blend: { forte: GainNode; piano: GainNode; b0: number } | undefined;
  const brass = inst.blend ? (p.brass ?? brassOf(BRASS_NEUTRAL, p.vel ?? 0)) : undefined;
  if (inst.blend && brass !== undefined) {
    const pr = loaded(inst.blend.set, near);
    if (pr) {
      const mx = brassMix(brass);
      g0.gain.value = mx.forte;
      blend = { forte: g0, piano: play(inst.blend.set, near, pr, 1, mx.piano), b0: brass };
    } else loadOne(ctx, inst.blend.set, near);
  }
  if (p.choirs && plucked) {
    // D322, the harpsichord's registration: the second 8' (the neighbouring key's string retuned: another
    // string, not a copy; a few cents off, a few ms later) and the 4' (the octave above), in this note.
    const u = p.choirs.unison;
    const nb = u ? (self.nearestLoaded(set, midi + 1) ?? self.nearestLoaded(set, midi - 1) ?? { set, m: near, rec }) : null;
    if (u && nb) play(nb.set, nb.m, nb.rec, 2 ** (u.cents / 1200), u.gain, { delay: u.delay, shelf: u.shelf });
    const f = p.choirs.four;
    const up = f ? self.nearestLoaded(set, midi + 12) : null;
    if (f && up) play(up.set, up.m, up.rec, 2 ** (1 + ((f as { cents?: number }).cents ?? 0) / 1200), f.gain, { delay: 0, shelf: f.shelf });
  }
  if (p.pleno) {
    // ORGANO PLENO (D181): the octave above (a 4'), and below (the organ's pedal where it reaches).
    const up = self.nearestLoaded(set, midi + 12);
    if (up) play(up.set, up.m, up.rec, 2, 0.45);
    const down = (inst.low ? self.nearestLoaded(inst.low, midi - 12) : null) ?? self.nearestLoaded(set, midi - 12);
    if (down) play(down.set, down.m, down.rec, 0.5, 0.5);
    // D249: on a phone a sustained note's extra pipes count against the cap.
    if (self.phone && !plucked) bag.weight = srcs.length;
  }
  // D1095: a plucked string's long note held: past its pluck, the recording handed to a loop of its own ringing
  // tone (sampled.ts sustainLoop), falling slowly (SampledInstrument.sustain); a short note the recording alone.
  let sustained = false;
  const su = inst.sustain;
  const nat = BASS_LAB.mode === "natural";
  if (su && BASS_LAB.mode !== "plain" && plucked && !p.lute && !p.choirs && (p.lead || end - t >= su.min)) {
    const lp = sustainLoop(ctx, rec, near, nat ? NATURAL_BASS.at : su.at, su.earliest);
    const rate = srcs[0].src.playbackRate.value;
    const c0 = lp ? t + lp.from / rate : Infinity;
    if (lp && c0 + su.xf < end) {
      const ls = bag.src(ctx.createBufferSource());
      ls.buffer = lp.buffer;
      ls.loop = true;
      ls.playbackRate.value = rate;
      const lg = bag.add(ctx.createGain());
      lg.gain.setValueAtTime(0, t);
      lg.gain.setValueAtTime(0, c0);
      lg.gain.linearRampToValueAtTime(1, c0 + su.xf);
      let out: AudioNode = lg;
      if (nat) {
        // D1281 "natural": faster at first, then the slow fall; the loop's tone darkening as a plucked string's does.
        const N = NATURAL_BASS, t1 = c0 + su.xf + N.fastS, at1 = 10 ** ((-N.fastDbPerS * N.fastS) / 20);
        lg.gain.exponentialRampToValueAtTime(at1, t1);
        lg.gain.exponentialRampToValueAtTime(at1 * 10 ** ((-N.dbPerS * 60) / 20), t1 + 60);
        const f0 = 440 * 2 ** ((midi - 69) / 12), lpf = bag.add(ctx.createBiquadFilter());
        lpf.type = "lowpass";
        lpf.Q.value = 0.5;
        lpf.frequency.setValueAtTime(Math.max(N.lpMinHz, f0 * N.lpFrom), c0);
        lpf.frequency.setTargetAtTime(Math.max(N.lpMinHz, f0 * N.lpTo), c0, N.lpTau);
        out = lg.connect(lpf);
      } else lg.gain.exponentialRampToValueAtTime(10 ** ((-su.dbPerS * 60) / 20), c0 + su.xf + 60);
      g0.gain.setValueAtTime(1, c0);
      g0.gain.linearRampToValueAtTime(0, c0 + su.xf);
      ls.connect(lg);
      out.connect(mix);
      ls.start(c0, 0);
      srcs.push({ src: ls, set, m: near, mult: 1 });
      sustained = true;
    }
  }
  let src: AudioNode = mix;
  // D1058: a bowed note's bow changes (Sounding.bow "change": bow.ts bowChangeShape) on their own gain.
  const artic = bl ? bag.add(ctx.createGain()) : null;
  if (artic) src = mix.connect(artic);
  // D1470 (MECH.freeBow): the free bow's level (Sounding.bow "level"), the player's own, from Play.bowDb.
  const bowDyn = bl && p.bowDb !== undefined ? bag.add(ctx.createGain()) : null;
  if (bowDyn) (bowDyn.gain.value = 10 ** (p.bowDb! / 20)), (src = src.connect(bowDyn));
  // D1527 (THE AUDIBLE BOW): a lifted bow's ringing note darkens (Sounding.bow "ring"): open (Nyquist: the filter passes all) until then.
  const ringLp = bowDyn && AUDIBLE_BOW.on ? bag.add(ctx.createBiquadFilter()) : null;
  if (ringLp) (ringLp.type = "lowpass"), (ringLp.Q.value = 0.5), (ringLp.frequency.value = ctx.sampleRate / 2), (src = src.connect(ringLp));
  // D346, SOLO VOICES on a phone's speaker (the owner: "too warm and distorted … just a little bit less"):
  // the singers a little lower into the limiter and its soft clip (PHONE_VOICES.trim) and the low mids a
  // little thinner (a gentle dip where the small speaker booms); a computer as before.
  if (self.phone && PHONE_VOICES.sets.includes(set)) {
    mix.gain.value *= PHONE_VOICES.trim;
    const dip = bag.add(ctx.createBiquadFilter());
    dip.type = "peaking";
    dip.frequency.value = PHONE_VOICES.dipHz;
    dip.Q.value = PHONE_VOICES.dipQ;
    dip.gain.value = PHONE_VOICES.dipDb;
    src = src.connect(dip);
  }
  // D365: on a phone, an instrument's upper partials lifted where its small speaker hears them (Patch.phoneLift:
  // STRING CONSORT's cello, its bow and overtones carrying the bass line; never its fundamental), whoever plays it.
  const dry = src;
  if (self.phone && pt.phoneLift) {
    const lift = bag.add(ctx.createBiquadFilter());
    lift.type = "highshelf";
    lift.frequency.value = pt.phoneLift.hz;
    lift.gain.value = pt.phoneLift.db;
    src = src.connect(lift);
    // D503: the fundamental under the small speaker's band cut (Patch.phoneLift.cut): it only fed the limiter.
    if (pt.phoneLift.cut) {
      const cut = bag.add(ctx.createBiquadFilter());
      cut.type = "highpass";
      cut.frequency.value = pt.phoneLift.cut;
      cut.Q.value = 0.7;
      src = src.connect(cut);
    }
  }
  // D645: on a phone, the bass's harmonics made from its own low band (Patch.phoneExcite), its lift and cut on the note's own path.
  if (self.phone && pt.phoneExcite) src = self.excite(bag, dry, src, pt.phoneExcite);
  // D503: the patch's own voicing (Patch.shelf: JAZZ QUARTET's piano a little brighter than the solo grand).
  if (pt.shelf) {
    const sh = bag.add(ctx.createBiquadFilter());
    sh.type = "highshelf";
    sh.frequency.value = pt.shelf.hz;
    sh.gain.value = pt.shelf.db;
    src = src.connect(sh);
  }
  // D502: on a phone, a low instrument high-passed under the useful range of its fundamental there (Patch.phoneHp:
  // BACH BRASS's bass): the small speaker gives nothing of it, and it only fed the limiter (the "air" it took up).
  if (self.phone && pt.phoneHp) {
    const hp = bag.add(ctx.createBiquadFilter());
    hp.type = "highpass";
    hp.frequency.value = pt.phoneHp;
    hp.Q.value = 0.7071;
    src = src.connect(hp);
  }
  // D502: BACH BRASS's presence shelf by its brassiness (touch-expr.ts brassEdgeDb): darker mellow, the edge blazing.
  if (brass !== undefined) {
    const edge = bag.add(ctx.createBiquadFilter());
    edge.type = "highshelf";
    edge.frequency.value = BRASS_EDGE.hz;
    edge.gain.value = brassEdgeDb(brass);
    src = src.connect(edge);
  }
  // D302, SOLO VOICES: a new syllable's consonant: the voice opening from a lowpass (CONSONANTS.open),
  // softer at first; joined, none (the vowel goes on).
  const syl = pt.syllable && !p.legato && !pt.vox ? CONSONANTS[pt.syllable.cons] : null;
  // D1270: a sung syllable's closing nasal (vox-cons.ts voxCoda) closes this lowpass on the voice.
  let voxClose: BiquadFilterNode | null = null;
  if (pt.vox && p.sung?.last && p.sung.coda.some((c) => c === "m" || c === "n")) {
    voxClose = bag.add(ctx.createBiquadFilter());
    voxClose.type = "lowpass";
    voxClose.frequency.value = 16000;
    voxClose.Q.value = 0.6;
    src = src.connect(voxClose);
  }
  if (syl) {
    const lp = bag.add(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.Q.value = 0.8;
    lp.frequency.setValueAtTime(syl.open, t);
    // (D304: opening over about 50 ms, no longer a tick of highs at each onset.)
    lp.frequency.setTargetAtTime(16000, t + syl.time * 0.4, Math.max(0.018, syl.time / 2));
    const sg = bag.add(ctx.createGain());
    sg.gain.setValueAtTime(Math.max(0.3, syl.voiced), t);
    sg.gain.setTargetAtTime(1, t + syl.time * 0.4, syl.time / 3);
    src = src.connect(lp).connect(sg);
  }
  const bright = p.bright ?? 0;
  if (bright < 0) {
    const tone = bag.add(ctx.createBiquadFilter());
    tone.type = "lowpass";
    tone.frequency.value = 18000 * 2 ** (bright * 2.8);
    src = src.connect(tone);
  }
  // The touch's brightness and (D213) the subject's colour share one high shelf.
  const subj = !!(p.tone || p.crisp);
  // D339: a piano struck harder is brighter (SampledInstrument.velTone): the band's level as its model
  // gives it (Play.vel), the player's from its level (D365: no lift to take out any more).
  const vt = inst.velTone;
  const velDb = vt ? (p.vel ?? (p.lead ? 20 * Math.log10(Math.max(1e-3, p.level ?? 1)) : 0)) : 0;
  const velTone = vt ? Math.max(vt.min, Math.min(vt.max, vt.perDb * velDb)) : 0;
  src = self.shelf(src, subj ? Math.max(1200, Math.min(3500, baseHz * 4)) : vt ? vt.hz : 2500, t, Math.max(0, bright) * 5 + (p.tone ?? 0) + velTone, p.crisp ?? 0, bag);
  const dull = p.muffleable ? bag.add(ctx.createBiquadFilter()) : null;
  if (dull) {
    dull.type = "lowpass";
    dull.frequency.value = 16000;
    src = src.connect(dull);
  }
  const swellAt = (level: number) => Math.min(18000, 2000 * 2 ** ((level - 0.25) * 3.4));
  const swell = plucked ? null : bag.add(ctx.createBiquadFilter());
  if (swell) {
    swell.type = "lowpass";
    swell.frequency.value = swellAt(1);
    src = src.connect(swell);
  }
  // D311: the player's touch: the lute stop's or the echo manual's or a closed vowel's lowpass; a singer's swell.
  const xs = p.hold ? self.touchStage(src, p, baseHz, bag) : null;
  if (xs) src = xs.out;
  // FREE BREATH 2: a flute's tone following its breath (touch-expr.ts flute2Cutoff).
  // (Two stages: 24 dB an octave, the soft flute's upper partials gone, not merely dimmed.)
  const fluteLp = fluteFb2 ? Array.from({ length: FREE_BREATH2.flute.stages }, () => bag.add(ctx.createBiquadFilter())) : null;
  for (const f of fluteLp ?? []) {
    f.type = "lowpass";
    f.Q.value = 0.6;
    f.frequency.value = flute2Cutoff(baseHz, 0);
    src = src.connect(f);
  }
  // D1061-D1065: the guitarist's hands and the amp (Play.guitar): the pick's place, the hard pick's snap, the pull-off's, PSYCH's stompbox; the feedback joins at `sum`.
  const gs = p.guitar && isGuitarSample(pt.sample) ? self.guitarStage(src, p, pt, t, bag) : null;
  if (gs) src = gs.out;
  // D322: the organ's tremulant on a recorded pipe (the pedal): the level shaken (Patch.trem), as patchNote does.
  let tremLfo: OscillatorNode | null = null;
  if (pt.trem && !plucked) {
    tremLfo = bag.src(ctx.createOscillator());
    tremLfo.frequency.value = pt.trem.rate;
    const depth = bag.add(ctx.createGain());
    const tg = bag.add(ctx.createGain());
    depth.gain.value = pt.trem.depth * 0.5;
    tg.gain.value = 1 - pt.trem.depth * 0.5;
    tremLfo.connect(depth).connect(tg.gain);
    src = src.connect(tg);
    tremLfo.start(t);
  }
  // D1076: a recorded pipe's tremulant brought in by the player's sway (shake-voice.ts "tremulant", behind SHAKE_PROTO).
  let trX: TremulantParts | null = null;
  if (p.hold === "tremulant" && !plucked) {
    trX = self.touchTremulant(src, t, bag);
    src = trX.out;
  }
  // D503: the vibraphone's motor (Patch.motor; the recordings are motor off): the level beaten at its rate, struck
  // notes too, the beating coming in over `rise` after the strike; the LFO started on the clock's phase (one motor for
  // every bar: a cosine from its peak at whole periods of the audio clock); the player's held note's SWAY its speed.
  let motor: { lfo: OscillatorNode; rate: number } | undefined;
  if (pt.motor) {
    const mo = pt.motor;
    const lfo = bag.src(ctx.createOscillator());
    lfo.frequency.value = mo.rate;
    const depth = bag.add(ctx.createGain());
    const tg = bag.add(ctx.createGain());
    // The level 1 - depth/2 + depth/2·sin: from 1 down to 1 - depth; the depth in over `rise` s.
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(mo.depth * 0.5, t + mo.rise);
    tg.gain.setValueAtTime(1, t);
    tg.gain.linearRampToValueAtTime(1 - mo.depth * 0.5, t + mo.rise);
    lfo.connect(depth).connect(tg.gain);
    src = src.connect(tg);
    const period = 1 / mo.rate;
    const phase = t - Math.floor(t / period) * period;
    lfo.start(Math.max(ctx.currentTime, t - phase));
    motor = { lfo, rate: mo.rate };
  }
  const g = bag.add(ctx.createGain());
  g.gain.setValueAtTime(0, t);
  // D297: a period preset's envelope on the recording (Patch.rec): its attack, a fall to its sustain,
  // then, held, an exponential fall toward silence (the SNES's sustain that is not one); a joined
  // (legato) note comes in at the sustain. Without `rec`, the recording's own envelope, as before.
  const re = pt.rec;
  const atk = p.trillKey && !plucked ? TRILL_KEY_ATTACK : re && !(p.legato && !plucked) ? re.a + (p.soft ?? 0) * (plucked ? 0.01 : 0.08) : plucked ? (lh ? LEFT_HAND[lh].attack : 0.002 + (p.soft ?? 0) * 0.01) : p.legato ? (entry ? entry.still + entry.a : 0.015) : 0.01 + (p.soft ?? 0) * 0.08;
  const top = re && p.legato && !plucked ? peak * re.s : peak;
  if (entry?.still) {
    // D427, the bow change: the bow still a moment at the reversal (gripping, `floor`), then the stroke's bite and its accent.
    const at0 = t + entry.still;
    g.gain.linearRampToValueAtTime(top * entry.floor, t + 0.003);
    g.gain.setValueAtTime(top * entry.floor, at0);
    g.gain.linearRampToValueAtTime(top * 10 ** (entry.accentDb / 20), at0 + entry.a);
    if (entry.accentDb) g.gain.setTargetAtTime(top, at0 + entry.a, entry.accentS / 3);
  } else g.gain.linearRampToValueAtTime(top, t + Math.max(0.001, atk));
  /** Where the envelope is at `x` (after the attack): for a browser without cancelAndHoldAtTime. */
  let levelAt = (_x: number) => peak;
  // D311: the lute (buff) stop: the string damped by its felt, a short ring.
  if (plucked && p.lute) {
    g.gain.setTargetAtTime(0, t + 0.03, LUTE_TAU);
    levelAt = (x) => peak * Math.exp(-Math.max(0, x - t - 0.03) / LUTE_TAU);
  }
  if (re && !plucked) {
    const a = t + Math.max(0.001, atk);
    if (re.s < 1 && top > peak * re.s) g.gain.setTargetAtTime(peak * re.s, a, Math.max(0.01, re.d / 3));
    if (re.fade) g.gain.setTargetAtTime(0, a + re.d, re.fade);
    levelAt = (x) => peak * re.s * (re.fade && x > a + re.d ? Math.exp(-(x - a - re.d) / re.fade) : 1);
  }
  // D427: a bow change's accent, falling back (the level a giveWay starts from).
  if (entry?.accentDb) {
    const base = levelAt;
    const from = t + entry.still + entry.a;
    const over = 10 ** (entry.accentDb / 20) - 1;
    levelAt = (x) => base(x) * (1 + (x < from ? 0 : over * Math.exp(-(x - from) / (entry.accentS / 3))));
  }
  const dyn = bag.add(ctx.createGain());
  /** D335: the level the last trim left (Sounding.trim). */
  let trimmed = 1;
  const pan = ctx.createStereoPanner ? bag.add(ctx.createStereoPanner()) : null;
  // D1172: a trill's gates (the organ's keys) or dips (the lips' slur), between the envelope and the dynamics.
  const gate = trillGate(ctx, bag, p, t);
  const into = gate ? (g.connect(gate), gate) : g;
  // D1199: PSYCH's fuzz guitar's own pedalboard (psych-fx.ts), in the lane's fuzz's place, into the lane "guitarFx".
  const fxLane = gs && p.guitar?.fx && p.lead ? self.chain?.lane("guitarFx") : null;
  // A join (the left hand's, no new pick) carries the pedals on from the note before; a fresh pick starts plain.
  const fxN = fxLane ? psychFxNote(ctx, bag, t, fxLane, self.mine.gain.value, p.guitar!.fx!.beat ?? 0.5, p.guitar!.lh ? fxCarry(self, t) : { fuzz: 0, echo: 0 }) : null;
  if (fxN) FX_LAST.set(self, fxN);
  const outTo = fxN ? fxN.input : self.busOf(p, pt, midi);
  if (pan) {
    pan.pan.value = Math.max(-1, Math.min(1, v.pan));
    src.connect(g);
    into.connect(dyn).connect(pan).connect(outTo);
  } else {
    src.connect(g);
    into.connect(dyn).connect(outTo);
  }
  // D1270 (trial): the sung syllable's consonants and the breath (vox-cons.ts), into the note's dynamics.
  if (pt.vox && p.sung) {
    const vc = { self, bag, out: dyn, t, end, peak: top, f0: baseHz, buffer: rec.buffer, rate: srcs[0].src.playbackRate.value, steady: rec.onset + 0.45, consFolder: inst.cons, seed: midi * 7 + Math.round(at * 13), consDb: pt.vox.cons - (p.voxTwin ? 4 : 0), breath: p.voxTwin ? -99 : pt.vox.breath, ...(p.lead ? { live: true } : {}) };
    voxOnset(vc, p.sung);
    voxCoda(vc, p.sung, voxClose);
  }
  self.send(pan ?? dyn, p.room, bag);
  // D297: the preset's own effect (the echo, the hall), from this voice's patch.
  // D385: a whole-piece reading's palette (Play.roomMul): more or less of the room.
  self.fxSend(pan ?? dyn, pt.send !== undefined && p.roomMul ? pt.send * p.roomMul : pt.send, bag);
  // D525: KRAUTROCK's guitar into the band's tape echo (Patch.echo).
  if (pt.echo) self.echoSend(pan ?? dyn, pt.echo, bag);
  // D182, a trill: the step above and back, about eight times a second (the rate's square wave).
  const lfos: AudioScheduledSourceNode[] = [...(tremLfo ? [tremLfo] : []), ...(trX ? [trX.lfo] : []), ...(motor ? [motor.lfo] : []), ...(gs ? gs.oscs : [])];
  // D305, SOLO VOICES: a long note's messa di voce (Patch.syllable.messa, dB; from its length alone);
  // joined to the next (tie), back to its level by then (no step into the next).
  const messa = pt.syllable?.messa ?? 0;
  if (messa && !p.lead && end - t >= 0.9) {
    const up = 10 ** (messa / 20);
    dyn.gain.setValueAtTime(1, t);
    dyn.gain.linearRampToValueAtTime(up, t + 0.4 * (end - t));
    dyn.gain.linearRampToValueAtTime(p.tie ? 1 : 1 / up, end);
  }
  // D504, a wind player's long note shaded (Patch.swell: the band's; the player's is the thumb's sway): a gentle
  // swell to two fifths of it and back, a little brighter at its top (the reed opening), from its length alone.
  const sw = pt.swell;
  if (sw && !p.lead && !plucked && end - t >= sw.min) {
    const up = 10 ** (sw.db / 20);
    const top = t + 0.4 * (end - t);
    dyn.gain.setValueAtTime(1, t + 0.05);
    dyn.gain.linearRampToValueAtTime(up, top);
    dyn.gain.linearRampToValueAtTime(p.tie ? 1 : 1 / up, end);
    if (sw.tone && pan) {
      const br = bag.add(ctx.createBiquadFilter());
      br.type = "highshelf";
      br.frequency.value = Math.max(1500, Math.min(4000, baseHz * 4));
      br.gain.setValueAtTime(0, t + 0.05);
      br.gain.linearRampToValueAtTime(sw.tone, top);
      br.gain.linearRampToValueAtTime(0, end);
      dyn.disconnect();
      dyn.connect(br).connect(pan);
    }
  }
  if (p.trill && ctx.createConstantSource) {
    const lfo = bag.src(ctx.createOscillator());
    lfo.type = "square";
    lfo.frequency.value = 7.5;
    const centre = bag.src(ctx.createConstantSource());
    lfos.push(lfo, centre);
    for (const x of srcs) {
      const half = (x.src.playbackRate.value * (2 ** (200 / 1200) - 1)) / 2;
      const depth = bag.add(ctx.createGain());
      depth.gain.value = half;
      const mid = bag.add(ctx.createGain());
      mid.gain.value = half;
      lfo.connect(depth).connect(x.src.playbackRate);
      centre.connect(mid).connect(x.src.playbackRate);
    }
    lfo.start(t + 0.06);
    centre.start(t + 0.06);
  }
  // D213: the subject's vibrato (a plucked string's only a shimmer); where a recording's detune exists.
  const det = srcs.map((x) => x.src.detune).filter((d): d is AudioParam => !!d);
  // D1172: a lip trill's pitch moves.
  trillSteps(det, p, t);
  if (trX) for (const d of det) trX.pitch.connect(d);
  self.vibrato(det, t, end, plucked ? Math.min(3, p.vib ?? 0) : (p.vib ?? 0), bag, lfos);
  // D302: TRACKER's tone portamento into a joined note (Patch.slide).
  if (pt.slide && !pt.syllable && p.legato && p.from !== undefined && p.from !== midi)
    for (const d of det) {
      d.setValueAtTime((p.from - midi) * 100, t);
      d.setTargetAtTime(0, t, pt.slide / 3);
    }
  if (pt.syllable && det.length) {
    // D302, SOLO VOICES: the pitch scooped into a new syllable, or glided from the note before when
    // joined, with a small overshoot; a phrase's end falls.
    const sy = pt.syllable;
    const from = p.legato && p.from !== undefined ? (p.from - midi) * 100 : -sy.scoop;
    const dir = p.legato && p.from !== undefined ? Math.sign(midi - p.from) || 1 : 1;
    for (const d of det) {
      d.setValueAtTime(from, t);
      d.linearRampToValueAtTime(dir * sy.over, t + (p.legato ? voxGlide : 0.07));
      d.setTargetAtTime(0, t + (p.legato ? voxGlide : 0.07), pt.vox ? voxGlide * 0.5 : 0.045);
      if (p.final && !p.tie && sy.fall && end - t > 0.35) {
        // D1273: after a run's steps, the fall from the last note's pitch.
        const c0 = p.steps?.length ? p.steps[p.steps.length - 1].cents : 0;
        d.setValueAtTime(c0, Math.max(t + 0.25, end - 0.16, p.steps?.length ? p.steps[p.steps.length - 1].at + 0.1 : 0));
        d.linearRampToValueAtTime(c0 - sy.fall, end);
      }
    }
    // D304: no synthesized burst on a recorded voice (the d's, 2 ms of noise at 3.5 kHz on every new
    // note of the bass, out of a silent gap, were the "clickers" the owner heard): the consonant is
    // the voice opening from the lowpass, and its level coming in (CONSONANTS.open, voiced).
  }
  // D311: the player's held recording: its vibrato's depth the thumb's (the patch's own the base).
  // D1014: a held guitar's finger vibrato (touch-expr.ts "finger", plucked as it is): none until the thumb sways.
  const finger = p.hold === "finger";
  const lip = p.hold === "lip";
  const xvib = finger ? self.touchVibrato(det, t, 0, 0, GUITAR_VIB.rate, bag, lfos) : lip ? self.touchVibrato(det, t, 0, 0, LIP_VIB.rate, bag, lfos) : p.hold === "vibrato" && !plucked ? self.touchVibrato(det, t, pt.vib?.depth ?? 0, pt.vib?.delay ?? 0.3, pt.vib?.rate ?? 5.5, bag, lfos) : null;
  // D504: a wind's swell held (touch-expr.ts "breath"): on a patch with a vibrato (oboe II), more of it as it swells (none at rest).
  const bvib = p.hold === "breath" && pt.vib && !plucked ? self.touchVibrato(det, t, 0, pt.vib.delay, pt.vib.rate, bag, lfos) : null;
  // D297: the patch's own vibrato on a held recording (its rate, depth and delay: each voice's its own, R4).
  // D1273: a singer's run (Play.steps on a vox patch): the vibrato only once the run has reached its last note.
  const vibFrom = pt.vox && p.steps?.length ? Math.max(t, p.steps[p.steps.length - 1].at) : t;
  // D1273: a singer's vibrato from a real singer's measured curve (vox-vibrato.ts), on a note long enough for it; else the sine.
  const vxVib = !xvib && pt.vox && pt.vib && !plucked && det.length && end - vibFrom > pt.vib.delay + 0.1 ? voxVibrato(ctx, bag, inst.cons?.slice(-1), midi * 31 + Math.round(at * 7), det, dyn.gain, vibFrom + pt.vib.delay, end, lfos) : false;
  if (!vxVib && !xvib && pt.vib && pt.vib.depth > 0 && !plucked && det.length && end - vibFrom > pt.vib.delay + 0.1) {
    const lfo = bag.src(ctx.createOscillator());
    lfos.push(lfo);
    lfo.frequency.value = pt.vib.rate;
    const depth = bag.add(ctx.createGain());
    depth.gain.setValueAtTime(0, t);
    depth.gain.setValueAtTime(0, vibFrom + pt.vib.delay);
    depth.gain.linearRampToValueAtTime(pt.vib.depth, vibFrom + pt.vib.delay + 0.25);
    lfo.connect(depth);
    for (const d of det) depth.connect(d);
    lfo.start(t);
  }
  // D1177: a flautist's vibrato on a note long enough for it, by the piece's style (choro-flute.ts choroVib: none on the short notes, a little varied
  // from note to note), the air and the pitch together, after it has spoken.
  const cv = cf && !xvib ? (wa ? windVib(wa, end - t, midi * 7919 + Math.round(at * 1000)) : choroVib(end - t, midi * 7919 + Math.round(at * 1000))) : null;
  if (cv) {
    const lfo = bag.src(ctx.createOscillator());
    lfos.push(lfo);
    lfo.frequency.value = cv.rate;
    const ramp = (gp: AudioParam, to: number) => {
      gp.setValueAtTime(0, t);
      gp.setValueAtTime(0, t + cv.delay);
      gp.linearRampToValueAtTime(to, t + cv.delay + cv.grow);
    };
    if (det.length) {
      const pitch = bag.add(ctx.createGain());
      ramp(pitch.gain, cv.cents);
      lfo.connect(pitch);
      for (const d of det) pitch.connect(d);
    }
    const air = bag.add(ctx.createGain());
    ramp(air.gain, cv.air * mix.gain.value);
    lfo.connect(air).connect(mix.gain);
    lfo.start(t);
  }
  // D1289, GUITAR QUARTET: a classical guitarist's vibrato on a long band note (classical-vib.ts: not on an open string, lighter in the bass).
  const gv = plucked && !xvib && !p.lead && det.length ? classicalVib(set, midi, end - t, midi * 7919 + Math.round(at * 1000)) : null;
  if (gv) {
    const lfo = bag.src(ctx.createOscillator());
    lfos.push(lfo);
    lfo.frequency.value = gv.rate;
    const pitch = bag.add(ctx.createGain());
    pitch.gain.setValueAtTime(0, t);
    pitch.gain.setValueAtTime(0, t + gv.delay);
    pitch.gain.linearRampToValueAtTime(gv.cents, t + gv.delay + gv.grow);
    lfo.connect(pitch);
    for (const d of det) pitch.connect(d);
    lfo.start(t);
  }
  // The recording's own end, in the context's time (a plucked note dies away by then).
  const life = (noteInfo(set, near)?.len ?? 4) / Math.max(0.25, srcs[0].src.playbackRate.value) - rec.onset - lhSkip;
  let thunk: GainNode | null = null;
  /** The note's own release (time constant, s): the recording's, a damper's (the bass slower), else 30 ms. */
  // D339: a piano's dampers by register (SampledInstrument.damper; 0: an undamped string, left to ring).
  const dm = inst.damper;
  const damp = dm ? (midi >= dm.undamped ? 0 : dm.high + (dm.low - dm.high) * Math.max(0, Math.min(1, (84 - midi) / 48))) : 0;
  const ownTau = re ? Math.max(0.005, re.r / 3) : dm ? damp || UNDAMPED_TAU : plucked ? 0.012 + 0.02 * Math.max(0, Math.min(1, (72 - midi) / 36)) : 0.03;
  /** `handover`: let go as the next note of its voice is struck (a legato's overlap), not lifted alone. */
  const letGo = (s: number, tie = 0, lift = false, handover = false) => {
    fxN?.lift(s);
    if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(s);
    else (g.gain.cancelScheduledValues(s), g.gain.setValueAtTime(levelAt(s), s)); // flat after the attack, unless Patch.rec shapes it
    // D302: a held note joined to the next goes over the crossfade (`tie`), not its own release.
    // D308: the player's note let go (a thumb lifted): -40 dB within 120 ms, whatever the recording's
    // own release (NOCTURNE 32-BIT's violin, 53 ms a time constant, was -20 dB then: no staccato).
    let tau = tie && !plucked ? Math.max(0.004, tie / 6) : lift ? Math.min(ownTau, LIFT_TAU) : ownTau;
    // D339, the piano's dampers: the player's staccato (a short hold) crisp; a slur's end (a later note of
    // a legato group lifted alone) set down softly, as a hand lifts off; any other lift, a handover and
    // the band's notes the damper of its register, with the felt's slower last contact (`tail`).
    let tail = 0;
    if (dm && !damp) tau = UNDAMPED_TAU;
    else if (dm) {
      const stacc = lift && s - t < dm.stacc;
      tau = stacc ? Math.min(damp, dm.crisp) : lift && !handover && (p.group ?? 0) >= 1 ? damp * dm.slur : damp;
      if (!stacc && (!lift || handover || (p.group ?? 0) >= 1)) tail = tau * dm.tail;
    }
    // D503: the vibraphone's pedal, the bass's left hand (SampledInstrument.pedal): by how long the note was held.
    // (D308: a thumb lifted is -40 dB within 120 ms all the same.)
    if (inst.pedal && !tie) tau = Math.min(p.dampTau ?? (s - t < inst.pedal.short ? inst.pedal.shortTau : inst.pedal.tau), lift ? LIFT_TAU : Infinity);
    // D1880: a string a harpist left ringing, stopped by a hand (Play.dampTau).
    // D385: a palette's sparing half pedal, a trill's half-seated dampers (Play.dampMul: the dampers slower).
    // D405: never past DAMP_MUL_MAX (D389's x1.8), nor DAMP_MUL_HIGH from C6, where a ringing string carries most.
    const mul = dm && damp && p.dampMul ? dampMulFor(midi, p.dampMul) : 1;
    if (dm && mul !== 1) {
      tau *= mul;
      tail = tail ? tail * mul : tau * dm.tail;
    }
    g.gain.setTargetAtTime(0, s, tau);
    if (tail) g.gain.setTargetAtTime(0, s + 3 * tau, tail);
    // D405: a damped string halted within RELEASE_MAX_S of its release, whatever the palette.
    const gone = Math.min(dm && damp ? RELEASE_MAX_S : Infinity, tail ? 3 * tau + tail * 6 : tau * 9);
    for (const x of srcs) halt(x.src, s + gone + 0.02);
    for (const l of lfos) halt(l, s + gone + 0.05);
    if (thunk) (thunk.disconnect(), (thunk = null));
    const held = s - t;
    const r = inst.release ? loaded(inst.release, near) : undefined;
    // (D210: a note already ended and disconnected makes no key-up noise.)
    if (!r || held > life - 0.3 || bag.done) return;
    // The jacks falling back and the dampers: softer the longer the string has rung.
    const rs = bag.src(ctx.createBufferSource());
    rs.buffer = r.buffer;
    rs.playbackRate.value = srcs[0].src.playbackRate.value;
    thunk = bag.add(ctx.createGain());
    thunk.gain.value = peak * (inst.relGain ?? 0.9) * Math.max(0.2, Math.exp(-held / Math.max(0.5, life / 3)));
    rs.connect(thunk).connect(dyn);
    rs.start(s, r.onset);
  };
  /**
   * D427: a bowed note given way to at `s` (the next note's onset): a bow change stops it quickly (the bow
   * reversing), a slur holds it to the onset and crosses into the next (sound.ts giveWayFall).
   */
  const giveWay = (s: number, how: GiveWay) => {
    const f = giveWayFall(how);
    // From the level as the envelope gives it (levelAt), not cancelAndHoldAtTime: with it, rendered in
    // Chromium, the first slur after a tap notched to -46 dB for a few ms.
    const lv = levelAt(s);
    g.gain.cancelScheduledValues(s);
    g.gain.setValueAtTime(lv, s);
    if (f.tau) g.gain.setTargetAtTime(0, s, f.tau);
    else for (const [dt, k] of f.points) g.gain.linearRampToValueAtTime(lv * k, s + dt);
    for (const x of srcs) halt(x.src, s + f.gone + 0.02);
    for (const l of lfos) halt(l, s + f.gone + 0.05);
  };
  // D184: damped at the written end (a lead note's end is its longest hold), unless it has died away first.
  if (plucked && !sustained && end > t + life) {
    for (const x of srcs) halt(x.src, t + life + 0.05);
    for (const l of lfos) halt(l, t + life + 0.1);
  } else if (p.give && pt.bow && !plucked) giveWay(Math.max(t + 0.02, end - (p.tie ?? 0)), p.give);
  else if (p.tie && !plucked) letGo(Math.max(t + 0.02, end - p.tie / 2), p.tie);
  // D302: a held note's release done by its written end, as a synthesized note's is (it began there,
  // and rang on a fifth of a second past it: a detached note's gap filled). D304: only a detached
  // note's (Play.apart: a reading's mark), plucked or held, its release -30 dB by its end, so
  // the gap the reading asks for is heard; every other note let go at its end, as before D302.
  // D357: not an organ's recorded pipe (Patch.pipe): its notes let go at their written end, as the
  // synthesized pipes' are (D349: the phrasing's hold is the organist's release); its release begun
  // 30 ms in left the plenum pedal's detached 16ths (0.11 s) 13 dB under their neighbours.
  else if (!p.lead && p.apart && !pt.pipe) letGo(Math.max(t + atk + 0.02, end - 3.5 * ownTau));
  else letGo(end);
  let stopped = false;
  let cents = 0;
  // D1750 (MECH.bandRoom): the player's held line reports its level (the free bow's, the free breath's) to the band's room.
  const roomKey = {};
  const toRoom = MECH.bandRoom && p.lead && !p.asBand ? (db: number) => self.roomMaker.report(roomKey, db, midi, end + 0.5) : null;
  if (toRoom && bowDyn && p.bowDb) toRoom(p.bowDb);
  // D1751 (MECH.freeBreath): a wind's held sway a real messa di voce, per instrument and register.
  const range0 = breathRangeOf(pt.sample, midi);
  // FREE BREATH 2: the timbre carrying more of the dynamic, the raw level a little less.
  const k2 = reedL ? FREE_BREATH2.reedScale : fluteFb2 ? FREE_BREATH2.flute.dbScale : 1;
  const range = k2 === 1 ? range0 : { ...range0, up: range0.up * k2, down: range0.down * k2 };
  const freeBreath = MECH.freeBreath && p.hold === "breath" && p.lead ? { range, ...(toRoom ? { report: toRoom } : {}) } : undefined;
  // FREE BREATH 2: a flute's finger vibrato (flattement), at the swell's crest only.
  const fluteVib = fluteFb2 ? self.touchVibrato(det, t, 0, 0, FREE_BREATH2.flute.vibRate, bag, lfos) : null;
  let breathC = 0;
  // D1471 (MECH.freeBow): the left hand's vibrato, the thumb's rock (Sounding.bow "vib").
  let vibC = 0;
  let muffled = false;
  const shape0 = p.hold ? self.touchShape({ ...xs, ...(freeBreath ? { freeBreath } : {}), vib: xvib ? { depth: xvib, base: finger || lip ? 0 : (pt.vib?.depth ?? 0), finger, lip } : undefined, ...(bvib ? { breathVib: bvib } : {}), ...(trX ? { tremulant: { amp: trX.amp, pitch: trX.pitch } } : {}), swell: p.hold === "swell", blend: lip ? undefined : blend, trem: p.hold === "trem" ? motor : undefined }, () => !stopped) : undefined;
  const retune = (tc: number, at?: number) => {
    const off = 2 ** ((cents + vibC + breathC + (p.detune ?? 0) + (muffled ? -35 : 0)) / 1200);
    for (const x of srcs) x.src.playbackRate.setTargetAtTime(rateFor(x.set, x.m, baseHz * x.mult) * off, Math.max(ctx.currentTime, at ?? 0), tc);
    // D1065: the feedback at the string's pitch, bent and slid with it.
    if (fb) (fb.o1.frequency.setTargetAtTime(baseHz * off, Math.max(ctx.currentTime, at ?? 0), tc), fb.o2.frequency.setTargetAtTime(2 * baseHz * off, Math.max(ctx.currentTime, at ?? 0), tc));
  };
  // FREE BREATH 2: the reed's layers crossfaded, the flute's tone, pitch and crest vibrato, with the breath.
  const shape = shape0 && fb2 && (reedL || fluteFb2)
    ? (s: number) => {
        shape0(s);
        if (stopped) return;
        const now = ctx.currentTime;
        if (reedL) {
          const m = breathLayerMix(reedL.loud, s);
          reedL.own.gain.setTargetAtTime(m.own, now, TOUCH_TAU);
          reedL.other.gain.setTargetAtTime(m.other * reedK, now, TOUCH_TAU);
        }
        for (const f of fluteLp ?? []) f.frequency.setTargetAtTime(flute2Cutoff(baseHz, s), now, TOUCH_TAU);
        if (fluteVib) fluteVib.gain.setTargetAtTime(flute2Vib(s), now, TOUCH_TAU);
        if (fluteFb2) {
          breathC = flute2Cents(s);
          retune(TOUCH_TAU * 2);
        }
      }
    : shape0;
  // D1065: LEAN's feedback (PSYCH's guitars, Play.guitar.amp): made when first wanted, a harmonic-rich tone at the note's pitch and its octave into `sum`.
  let fb: { o1: OscillatorNode; o2: OscillatorNode; g1: GainNode; g2: GainNode; on: boolean } | null = null;
  const guitarCmd = (cmd: GuitarCmd) => {
    if (stopped || !gs) return;
    const now = ctx.currentTime;
    if (cmd.kind === "hard") {
      // D1061: the hard pick: a brighter front and a little more attack, falling back.
      gs.snap.gain.cancelScheduledValues(now);
      gs.snap.gain.setValueAtTime(HARD_PICK.snapDb, now);
      gs.snap.gain.setTargetAtTime(0, now + 0.005, HARD_PICK.snapTau);
      gs.acc.gain.cancelScheduledValues(now);
      gs.acc.gain.setTargetAtTime(10 ** (HARD_PICK.accentDb / 20), now, 0.003);
      gs.acc.gain.setTargetAtTime(1, now + 0.012, HARD_PICK.accentTau);
      return;
    }
    if (cmd.kind === "fx") return fxN?.cmd(cmd);
    if (!p.guitar?.amp) return;
    const b = bloomOf(cmd.v, now - t);
    if (!fb) {
      if (b.level <= 0) return;
      const off = 2 ** ((cents + (p.detune ?? 0)) / 1200);
      const mk = (f: number) => {
        const o = bag.src(ctx.createOscillator());
        o.setPeriodicWave(self.feedbackWave());
        o.frequency.value = f;
        const g = bag.add(ctx.createGain());
        g.gain.value = 0;
        o.connect(g).connect(gs.fbIn);
        o.start(now);
        lfos.push(o);
        return [o, g] as const;
      };
      const [o1, g1] = mk(baseHz * off);
      const [o2, g2] = mk(2 * baseHz * off);
      fb = { o1, o2, g1, g2, on: false };
    }
    const total = b.level * BLOOM.ref;
    const up = b.level > 0;
    const tau = up ? BLOOM.rise / 3 / Math.max(0.35, cmd.v) : BLOOM.fall / 3;
    fb.g1.gain.setTargetAtTime(total * (1 - b.octave), now, tau);
    fb.g2.gain.setTargetAtTime(total * b.octave, now, tau * 1.5);
    fb.on = up;
  };
  // D1055-D1058: the bow on this note (bow.ts): the colour (the layers' gains, held under a bite until it settles), a bow change
  // (artic), the bite (the ff's front), the spiccato's end (the consort's spiccato recording from where the note is, the arco out).
  let bowC = p.bow ?? 0;
  let biteEnd = 0;
  const setMix = (c: number, at: number, tau: number) => {
    if (!bowL) return;
    const x = (c < 0 && !bowL.pp) || (c > 0 && !bowL.ff) ? 0 : c;
    const m = layerMix(x);
    const one = (gn: GainNode | undefined, val: number) => {
      if (!gn) return;
      gn.gain.cancelScheduledValues(at);
      gn.gain.setTargetAtTime(val, at, tau);
    };
    one(bowL.mf, m.mf);
    one(bowL.pp, m.pp * BOW_LAYER_GAIN);
    one(bowL.ff, m.ff * BOW_LAYER_GAIN);
  };
  if (bowL) {
    const m = layerMix((bowC < 0 && !bowL.pp) || (bowC > 0 && !bowL.ff) ? 0 : bowC);
    bowL.mf.gain.value = m.mf;
    if (bowL.pp) bowL.pp.gain.value = m.pp * BOW_LAYER_GAIN;
    if (bowL.ff) bowL.ff.gain.value = m.ff * BOW_LAYER_GAIN;
  }
  /**
   * D1523, THE BITE (THE AUDIBLE BOW, MECH.freeBow: bowDyn): a fresh onset of the ff recording (the mf's if not loaded) beside the
   * note from `at`: its scratch and weight over AUDIBLE_BOW's rise, hold and fall, then gone (the note's own layers sound on).
   */
  const biteAt = (at: number) => {
    if (!bl) return;
    const rf = loaded(bl.ff, near), bset = rf ? bl.ff : set, br = rf ?? rec;
    const A = AUDIBLE_BOW, s2 = bag.src(ctx.createBufferSource());
    s2.buffer = br.buffer;
    // D1528: in tune with the note as it sounds now (its vibrato and its muffle too, as retune), not beating against it.
    s2.playbackRate.value = rateFor(bset, near, baseHz) * 2 ** ((cents + vibC + (p.detune ?? 0) + (muffled ? -35 : 0)) / 1200);
    const bg = bag.add(ctx.createGain()), pk = 10 ** (A.biteDb / 20) * (rf ? BOW_LAYER_GAIN : 1), up = at + A.biteRiseS, top = up + A.biteHoldS, end2 = top + A.biteFallS;
    bg.gain.setValueAtTime(0, at);
    bg.gain.linearRampToValueAtTime(pk, up);
    bg.gain.setValueAtTime(pk, top);
    bg.gain.linearRampToValueAtTime(0, end2);
    s2.connect(bg).connect(mix);
    s2.start(at, br.onset);
    halt(s2, end2 + 0.02);
  };
  /** D1522-D1526: the free bow audible (MECH.freeBow; AUDIBLE_BOW.on false the free bow as before). */
  const audible = !!bowDyn && AUDIBLE_BOW.on;
  const bowCmd = (cmd: BowCmd) => {
    if (stopped || !bowL) return;
    const now = ctx.currentTime;
    if (audible && cmd.kind === "bite") return void biteAt(now);
    if (cmd.kind === "ring") {
      // D1527: from open (k 0) down to ringDarkHarm × the pitch (k 1), log-even as the note rings off.
      if (!ringLp) return;
      const ny = ctx.sampleRate / 2, lo = Math.min(ny, Math.max(AUDIBLE_BOW.ringDarkMinHz, AUDIBLE_BOW.ringDarkHarm * baseHz));
      ringLp.frequency.cancelScheduledValues(now);
      ringLp.frequency.setTargetAtTime(cmd.k <= 0 ? ny : ny * (lo / ny) ** Math.min(1, cmd.k), now, cmd.k <= 0 ? 0.01 : 0.03);
      return;
    }
    if (audible && cmd.kind === "change" && cmd.inNote && AUDIBLE_BOW.turnSeamless && artic) {
      // D1560: a turn within the held note, a fine player's seamless change: a small dip, no fresh bite.
      const A = AUDIBLE_BOW, g = artic.gain;
      g.cancelScheduledValues(now);
      g.setTargetAtTime(10 ** (-A.turnDipDb / 20), now, A.dipFallS / 3);
      g.setTargetAtTime(1, now + A.dipFallS + A.turnHoldS, A.dipRiseS / 3);
      return;
    }
    if (audible && cmd.kind === "change" && artic) {
      // D1524: a smooth dip (the bow slowing to turn, nearly silent), then the new stroke's bite.
      const sh = freeChangeShape(cmd.aud), a = artic.gain, up = now + sh.fall + sh.hold;
      a.cancelScheduledValues(now);
      a.setTargetAtTime(sh.floor, now, sh.fall / 3);
      a.setTargetAtTime(1, up, sh.rise / 3);
      biteAt(up);
      return;
    }
    if (cmd.kind === "level") {
      if (bowDyn) (bowDyn.gain.cancelScheduledValues(now), bowDyn.gain.setTargetAtTime(10 ** (cmd.db / 20), now, 0.015));
      toRoom?.(cmd.db);
      return;
    }
    if (cmd.kind === "vib") {
      vibC = cmd.cents;
      retune(0.012);
      return;
    }
    if (cmd.kind === "colour") {
      bowC = cmd.c;
      if (now < biteEnd) setMix(bowC, biteEnd, BOW_ATTACK.biteTau);
      else setMix(bowC, now, 0.02);
    } else if (cmd.kind === "bite") {
      if (!bowL.ff) return;
      setMix(1, now, 0.004);
      biteEnd = now + BOW_ATTACK.biteS;
      setMix(bowC, biteEnd, BOW_ATTACK.biteTau);
    } else if (cmd.kind === "change" && artic) {
      const sh = bowChangeShape(cmd.aud);
      const a = artic.gain;
      a.cancelScheduledValues(now);
      a.setTargetAtTime(sh.floor, now, 0.003);
      const up = now + 0.009 + sh.still;
      a.setTargetAtTime(10 ** (sh.accentDb / 20), up, sh.a / 3);
      if (sh.accentDb) a.setTargetAtTime(1, up + sh.a, sh.accentS / 3);
    } else if (cmd.kind === "spicc") spiccAt(now, false);
    else if (cmd.kind === "loure" && artic) {
      // D1478, THE LOURÉ (a same-way pass against the music's path): the same bow, the new note gently pressed: a swell of
      // cmd.db over cmd.s, then back (never a dip, never a new attack).
      const a = artic.gain;
      a.cancelScheduledValues(now);
      a.setTargetAtTime(10 ** (cmd.db / 20), now, cmd.s / 6);
      a.setTargetAtTime(1, now + cmd.s, cmd.s / 2);
    } else if (cmd.kind === "lifted" && artic) {
      // D1478, THE LIFTED BOW CHANGE (diverging thumbs): the bow off the string for cmd.gapS, then set down with a bite (the ff's
      // front); a short note the consort's spiccato recording, fresh from its start (a bounced stroke).
      const a = artic.gain;
      const on = now + cmd.gapS;
      a.cancelScheduledValues(now);
      a.setTargetAtTime(0, now, 0.004);
      if (cmd.spicc && spiccAt(on, true)) return;
      a.setTargetAtTime(1, on, 0.005);
      if (audible) return void biteAt(on);
      if (!bowL.ff) return;
      setMix(1, on, 0.004);
      biteEnd = on + BOW_ATTACK.biteS;
      setMix(bowC, biteEnd, BOW_ATTACK.biteTau);
    }
  };
  /**
   * D1057: the note ends on the consort's spiccato recording from `at`: from where the note is (a flick lifted), or `fresh` from the
   * recording's start (D1478: a lifted stroke on a short note). False when there is none (or not loaded yet: asked for).
   */
  const spiccAt = (at: number, fresh: boolean): boolean => {
    const sp = bl?.spicc ? SAMPLED[bl.spicc] : null;
    const sset = sp?.set;
    const sn = sset ? nearestSample(sset, midi) : null;
    const sr = sset && sn !== null ? loaded(sset, sn) : undefined;
    if (!bowL || !sp || !sset || sn === null || !sr) {
      if (sset && sn !== null) loadOne(ctx, sset, sn);
      return false;
    }
    const rate = rateFor(sset, sn, baseHz) * 2 ** ((cents + (p.detune ?? 0)) / 1200);
    const from = sr.onset + (fresh ? 0 : (at - t) * rate);
    const left = (noteInfo(sset, sn)?.len ?? 1) - from;
    if (left < 0.06) return false;
    stopped = true;
    const s2 = bag.src(ctx.createBufferSource());
    s2.buffer = sr.buffer;
    s2.playbackRate.value = rate;
    const sg = bag.add(ctx.createGain());
    sg.gain.setValueAtTime(0, at);
    sg.gain.setTargetAtTime(sp.gain / inst.gain, at, 0.004);
    s2.connect(sg).connect(mix);
    s2.start(at, from);
    for (const gn of [bowL.mf, bowL.pp, bowL.ff]) if (gn) (gn.gain.cancelScheduledValues(at), gn.gain.setTargetAtTime(0, at, 0.006));
    for (const x of srcs) halt(x.src, at + 0.06);
    const ring = left / rate;
    if (artic && fresh) (artic.gain.cancelScheduledValues(at), artic.gain.setTargetAtTime(1, at, 0.004));
    if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(at);
    else (g.gain.cancelScheduledValues(at), g.gain.setValueAtTime(levelAt(at), at));
    g.gain.setTargetAtTime(0, at + ring, 0.02);
    halt(s2, at + ring + 0.15);
    for (const l of lfos) halt(l, at + ring + 0.2);
    return true;
  };
  // D1308: the push's answer (Sounding.synth "push"): the three vowels crossfaded, the level kept (vox-bend.ts bendMix); flick and shake nothing.
  const vboxCmd = (cmd: SynthCmd) => {
    if (stopped || !vbend || cmd.kind !== "push") return;
    const mx = bendMix((cmd.v < 0 && !vbend.dark) || (cmd.v > 0 && !vbend.bright) ? 0 : cmd.v);
    const now = ctx.currentTime;
    for (const [gn, x] of [[vbend.main, mx.main], [vbend.dark, mx.dark], [vbend.bright, mx.bright]] as const) if (gn) (gn.gain.cancelScheduledValues(now), gn.gain.setTargetAtTime(x, now, BEND.tau));
  };
  return {
    ...(bowL ? { bow: bowCmd } : {}),
    ...(vbend ? { synth: vboxCmd } : {}),
    ...(gs ? { guitar: guitarCmd } : {}),
    shape,
    stop: (when = ctx.currentTime, how?: GiveWay) => {
      if (stopped || when >= end) return;
      stopped = true;
      if (toRoom) self.roomMaker.clear(roomKey);
      // D427: a bowed note giving way to the next of its line: a bow change or a slur (giveWay).
      if (how && pt.bow && !plucked) return giveWay(Math.max(when, t + 0.02), how);
      // D339: a stop set ahead (the game's handover: the next note struck, this one let go 30 ms on) is a legato's, not a lift.
      letGo(Math.max(when, t + 0.02), 0, !!p.lead, when > ctx.currentTime + 0.005);
    },
    bend: (c: number) => {
      if (stopped) return;
      cents = c;
      retune(0.02);
    },
    glide: (to: number, tau?: number, at?: number) => {
      if (stopped) return;
      // D510, D631: the slide's target at its written pitch, as the note itself (voiceNote: no octave fold).
      baseHz = hz(soundingPitch(v.patch, to));
      retune(tau ?? 0.025, at);
    },
    muffle: () => {
      if (stopped || !dull) return;
      dull.frequency.setTargetAtTime(500, ctx.currentTime, 0.01);
      muffled = true;
      retune(0.02);
    },
    dyn: (level: number) => {
      if (stopped) return;
      const now = ctx.currentTime;
      if (swell) {
        // D249: the swell bounded (unbounded, a crescendo pushed the organ past full scale).
        dyn.gain.setTargetAtTime(organSwell(level), now, 0.08);
        swell.frequency.setTargetAtTime(swellAt(organSwell(level)), now, 0.08);
      } else dyn.gain.setTargetAtTime(Math.max(0.7, Math.min(1.4, level)), now, 0.06);
    },
    trim: (level: number, at: number, until: number) => {
      if (stopped) return;
      rampTrim(dyn.gain, trimmed, level, at, until);
      trimmed = level;
    },
  };
}
