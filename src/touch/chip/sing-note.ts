/** A sung note (singNote). Moved out of Chip (chip.ts) as functions of the engine (code audit, Phase 2, D1135): each body as before, `this` written `self`; the method a one-line call. */
import type { Play, Voicing } from "./play-types.ts";
import { CONSONANTS, type Patch, VOWELS } from "../sound.ts";
import type { Bag } from "./bag.ts";
import { retarget, SING_GAIN, type Sounding } from "./damping.ts";
import { hz } from "../tuning.ts";
import { BLOOM_CENTS, BLOOM_DEFAULT, BLOOM_MOVE, BLOOM_STILL, formantAt, VOWEL_CLOSED } from "../touch-expr.ts";
import { halt } from "./basics.ts";
import type { Chip } from "../chip.ts";
import { handsSing, type SingParts } from "./hands.ts";

/**
 * D302, VOCAL SYNTH: a sung note (Patch.sing; sound.ts Sing, VOWELS, CONSONANTS): the glottal source
 * and breath through five formant band-passes in parallel, a new syllable's consonant (the formants
 * moving from the consonant's into the vowel's, a burst or a murmur), the pitch's scoop and overshoot
 * at the onset (or, joined, its glide from the note before: the vowel goes on, no consonant), the
 * late vibrato, the fall at a phrase's end; the bright "ring" a lift at 3 kHz. About 23 nodes a
 * note (two sources and an LFO).
 */
export function singNote(self: Chip, midi: number, at: number, dur: number, v: Voicing, pt: Patch, p: Play, bag: Bag): Sounding {
  const ctx = self.ctx;
  const sg = pt.sing!;
  const t = Math.max(at, ctx.currentTime);
  const end = Math.max(t + 0.06, at + dur - 0.01);
  const f0 = hz(midi);
  // (SING_GAIN: the source's flat pulse train, normalised to its peak, is quieter than a sawtooth.)
  const peak = pt.level * v.gain * (p.level ?? 1) * 0.5 * SING_GAIN;
  const joined = !!p.legato;
  const det0 = p.detune ?? 0;
  // D304: each voice its own glottis (Patch.osc's first wave: glottal, glottalWarm, glottalLow).
  const o = bag.src(self.osc(pt.osc[0]?.wave ?? "glottal"));
  // The pitch: joined, from the note before (a glide of about 70 ms); else scooped up from below.
  if (joined && p.from !== undefined) {
    o.frequency.setValueAtTime(hz(p.from), t);
    o.frequency.setTargetAtTime(f0, t + 0.005, 0.025);
  } else o.frequency.value = f0;
  const dir = joined && p.from !== undefined ? Math.sign(midi - p.from) || 1 : 1;
  o.detune.setValueAtTime(det0 + (joined ? 0 : -sg.scoop), t);
  o.detune.linearRampToValueAtTime(det0 + dir * sg.over, t + (joined ? 0.09 : 0.07));
  o.detune.setTargetAtTime(det0, t + (joined ? 0.09 : 0.07), 0.045);
  // A phrase's end: the fall as the voice lets go.
  const fallAt = Math.max(t + 0.25, end - 0.16);
  if (p.final && !p.tie && sg.fall && end - t > 0.35) {
    o.detune.setValueAtTime(det0, fallAt);
    o.detune.linearRampToValueAtTime(det0 - sg.fall, end);
  }
  const voiced = bag.add(ctx.createGain());
  o.connect(voiced);
  // Breath: noise under the voice (and a consonant's burst through it).
  const nz = bag.src(self.noise());
  const air = bag.add(ctx.createGain());
  nz.connect(air);
  const src = bag.add(ctx.createGain());
  voiced.connect(src);
  air.connect(src);
  const cons = CONSONANTS[sg.cons];
  const ct = joined ? 0 : cons.time;
  voiced.gain.setValueAtTime(joined ? 1 : cons.voiced, t);
  if (!joined) {
    if (cons.voiced === 0) voiced.gain.setValueAtTime(0, t + ct * 0.4);
    voiced.gain.setTargetAtTime(1, t + ct * 0.4, ct / 3);
  }
  const breath = sg.breath * 0.35;
  air.gain.setValueAtTime(breath, t);
  if (!joined && cons.burst) {
    // D304: the burst comes in over a few ms (a step was a click on every new note).
    air.gain.linearRampToValueAtTime(cons.burst, t + ct * 0.35);
    air.gain.setTargetAtTime(breath, t + ct * 0.35 + 0.004, 0.008);
  } else if (!joined) air.gain.setTargetAtTime(breath, t, 0.02);
  // D305: an aspirated onset (Sing.aspirate): more breath as the syllable begins.
  if (!joined && sg.aspirate) {
    air.gain.setValueAtTime(breath + sg.aspirate, t + ct * 0.35 + 0.006);
    air.gain.setTargetAtTime(breath, t + ct * 0.35 + 0.01, 0.025);
  }
  // The formants, the singer's size on them; from the consonant's into the vowel's.
  const out = bag.add(ctx.createGain());
  // D1158 (Play.hands): the formants the push moves from one vowel toward another.
  const fmts: SingParts["formants"] = [];
  const scale = (sg.type === "bass" || sg.type === "tenor" ? 1 : 1.12) * sg.size;
  for (const [i, [f, db, bw]] of VOWELS[sg.type][sg.vowel].entries()) {
    const bp = bag.add(ctx.createBiquadFilter());
    bp.type = "bandpass";
    // D305: the first formant tuned up to the pitch (Sing.tune), a soprano's on her high notes.
    // D311: the player's touch: the vowel closed toward the soft side, opened toward the strong (touch-expr.ts formantAt).
    const fx = p.open === undefined ? f : formantAt(f, VOWELS[sg.type][VOWEL_CLOSED[sg.vowel] ?? "o"][i]?.[0] ?? f, i, p.open);
    const tuned = (m: number) => (i === 0 && sg.tune ? Math.max(fx * sg.size, sg.tune * hz(m)) : fx * sg.size);
    const fv = Math.min(ctx.sampleRate * 0.45, tuned(midi));
    bp.Q.value = (f * sg.size) / (bw * sg.size * (sg.bw ?? 1));
    if (!joined && i < 3) {
      bp.frequency.setValueAtTime(Math.max(cons.f[i] * scale, fv - f * sg.size + cons.f[i] * scale), t);
      bp.frequency.setTargetAtTime(fv, t + ct * 0.5, ct / 2.5);
    } else if (joined && p.from !== undefined && i === 0 && sg.tune && tuned(p.from) !== tuned(midi)) {
      bp.frequency.setValueAtTime(Math.min(ctx.sampleRate * 0.45, tuned(p.from)), t);
      bp.frequency.setTargetAtTime(fv, t + 0.005, 0.03);
    } else bp.frequency.value = fv;
    const g = bag.add(ctx.createGain());
    g.gain.value = 10 ** ((db + (i >= 2 ? (sg.upper ?? 0) : 0)) / 20);
    src.connect(bp).connect(g).connect(out);
    fmts.push({ bp, g, f, db, bw, dbUpper: i >= 2 ? (sg.upper ?? 0) : 0, fc: fv });
  }
  let tail: AudioNode = out;
  // D304: nothing above the singer's formants (the harmonics leaking through their skirts glittered).
  if (sg.top) {
    const lp = bag.add(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.frequency.value = Math.min(ctx.sampleRate * 0.45, sg.top * sg.size);
    lp.Q.value = 0.6;
    tail = tail.connect(lp);
  }
  if (sg.ring) {
    const sh = bag.add(ctx.createBiquadFilter());
    sh.type = "peaking";
    sh.frequency.value = 3000;
    sh.Q.value = 0.9;
    sh.gain.value = sg.ring;
    tail = tail.connect(sh);
  }
  // D311: the player's swell (messa di voce), and a closed singer's lowpass (SOLO VOICES before its recording).
  const xs = p.hold ? self.touchStage(tail, p, f0, bag) : null;
  if (xs) tail = xs.out;
  tail = self.shelf(tail, Math.max(1200, Math.min(3500, f0 * 4)), t, p.tone ?? 0, p.crisp ?? 0, bag);
  // D1158: the level kept as the vowel moves (the push's trim).
  const hsTrim = p.hands ? bag.add(ctx.createGain()) : null;
  if (hsTrim) tail = tail.connect(hsTrim);
  const g = bag.add(ctx.createGain());
  const a = joined ? 0.02 : Math.max(0.006, pt.amp.a);
  const relAt = Math.max(t + a + 0.02, end - (p.tie ? Math.min(pt.amp.r, p.tie / 2) : pt.amp.r));
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setValueAtTime(peak, relAt);
  g.gain.linearRampToValueAtTime(0, end);
  // The vibrato: late, ramped in (Patch.vib); and the subject's own (Play.vib).
  const lfos: AudioScheduledSourceNode[] = [];
  // D311: VOCAL SYNTH, the player's note: straight while the thumb moves; held still BLOOM_STILL s, it blooms
  // into a little vibrato (the voice's own, at most BLOOM_CENTS; the bass, which has none, BLOOM_DEFAULT).
  const bloomCents = Math.min(BLOOM_CENTS, pt.vib?.depth ?? BLOOM_DEFAULT);
  const bloom = p.open !== undefined && (p.hold === "messa" || p.hold === "hands") ? self.touchVibrato([o.detune], t, 0, 0, pt.vib?.rate ?? 5.4, bag, lfos) : null;
  if (bloom) bloom.gain.setTargetAtTime(bloomCents, t + BLOOM_STILL, 0.12);
  if (!bloom && pt.vib && end - t > pt.vib.delay + 0.1) {
    const lfo = bag.src(ctx.createOscillator());
    lfos.push(lfo);
    const depth = bag.add(ctx.createGain());
    lfo.frequency.value = pt.vib.rate;
    depth.gain.setValueAtTime(0, t);
    depth.gain.setValueAtTime(0, t + pt.vib.delay);
    depth.gain.linearRampToValueAtTime(pt.vib.depth, t + pt.vib.delay + 0.3);
    lfo.connect(depth).connect(o.detune);
    lfo.start(t);
  }
  self.vibrato([o.detune], t, end, p.vib ?? 0, bag, lfos);
  const pan = ctx.createStereoPanner ? bag.add(ctx.createStereoPanner()) : null;
  const dyn = bag.add(ctx.createGain());
  if (pan) {
    pan.pan.value = Math.max(-1, Math.min(1, v.pan));
    tail.connect(g).connect(dyn).connect(pan).connect(self.busOf(p, pt, midi));
  } else tail.connect(g).connect(dyn).connect(self.busOf(p, pt, midi));
  self.send(pan ?? dyn, p.room, bag);
  self.fxSend(pan ?? dyn, pt.send, bag);
  o.start(t);
  nz.start(t);
  halt(o, end + 0.05);
  halt(nz, end + 0.05);
  for (const l of lfos) halt(l, end + 0.05);
  let stopped = false;
  const swell = p.hold ? self.touchShape({ ...xs }, () => !stopped) : undefined;
  /** Where the thumb last moved to (a move of BLOOM_MOVE or more starts the stillness over). */
  let anchor = 0;
  const shape = swell && !p.hands
    ? (x: number) => {
        swell(x);
        if (!bloom || stopped || Math.abs(x - anchor) < BLOOM_MOVE) return;
        anchor = x;
        const now = ctx.currentTime;
        retarget(bloom.gain, 0, now, 0.08);
        bloom.gain.setTargetAtTime(bloomCents, now + BLOOM_STILL, 0.12);
      }
    : undefined;
  const synth = p.hands
    ? handsSing(self, {
        p, pt, t, formants: fmts, f0, top: sg.top ? Math.min(ctx.sampleRate * 0.45, sg.top * sg.size) : 20000, src, trim: hsTrim!, bloom, bloomCents, size: sg.size, type: sg.type, vowel: sg.vowel, peak, bag, live: () => !stopped,
        moved: () => {
          if (!bloom || stopped) return;
          const now = ctx.currentTime;
          retarget(bloom.gain, 0, now, 0.08);
          bloom.gain.setTargetAtTime(bloomCents, now + BLOOM_STILL, 0.12);
        },
      })
    : undefined;
  return {
    shape,
    ...(synth ? { synth } : {}),
    stop: (when = ctx.currentTime) => {
      if (stopped) return;
      stopped = true;
      const s = Math.max(when, t + 0.02);
      if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(s);
      else (g.gain.cancelScheduledValues(s), g.gain.setValueAtTime(peak, s));
      const r = Math.max(0.02, p.legato ? 0.03 : pt.amp.r);
      g.gain.linearRampToValueAtTime(0, s + r);
      for (const x of [o, nz, ...lfos]) halt(x, s + r + 0.05);
    },
    bend: (cents: number) => {
      if (!stopped) o.detune.setTargetAtTime(det0 + cents, ctx.currentTime, 0.02);
    },
    glide: (to: number, tau?: number, at?: number) => {
      if (!stopped) o.frequency.setTargetAtTime(hz(to), Math.max(ctx.currentTime, at ?? 0), tau ?? 0.03);
    },
    dyn: (level: number) => {
      if (!stopped) dyn.gain.setTargetAtTime(Math.max(0.05, level), ctx.currentTime, 0.06);
    },
  };
}
