/** Drums: a hit, the grooves, the kits, the world's beat, the pet's hit, the swoosh. Moved out of Chip (chip.ts) as functions of the engine (code audit, Phase 2, D1135): each body as before, `this` written `self`; the method a one-line call. */
import { BACKING_HIGHPASS_HZ, BACKING_LEVEL, backingOn, type Drum, grooveHits, grooveNow, type Kit } from "../sound.ts";
import { Bag } from "./bag.ts";
import { halt } from "./basics.ts";
import { type GrooveContext, KIT_DRUMS, PET_DRUMS } from "./drum-kits.ts";
import { drumStyleFor, styleInfo } from "../drum-library.ts";
import { brushDb, brushFills, keyFor, kitBeat, type KitHit, type KitPiece } from "../drum-presets.ts";
import { KIT_RMS, kitMix, kitSource, LATIN_STYLE, LAYER_RECORDED, PHONE_LOW_PIECES, ROCK_STYLE, SWELL_XF, synthKitOf, TOON_PIECES } from "./kit-mix.ts";
import { latinPlan } from "../latin-drums.ts";
import { isScoreStyle, scoreBeat } from "../score-drums.ts";
import { formOf } from "../fugue-form.ts";
import { LATIN_GROOVE, ROCK_GROOVES } from "./band-kits.ts";
import { GRIDS } from "../drum-grids.ts";
import { fileOf, kitMidi, loaded, loadOne, ROCK_KIT_SET, rockKitMidi, TIMP_MIDIS, TIMP_SET } from "../sampled.ts";
import { CURVE_SOUND, flowEnv, isFlow, modsAt, sfxKindsNow, sfxPlan, swellEnv, swellSurge, tpsOf } from "../world-sfx.ts";
import { sfxShare } from "./texture.ts";
import type { PetHit } from "../pet-drums.ts";
import type { Voicing } from "./play-types.ts";
import { hz } from "../tuning.ts";
import type { Chip } from "../chip.ts";

/** The rhythm section (D177; D181): a synthesized kit (a band's, a console's, an analog machine's), quiet under the music. */
export function drum(self: Chip, d: Drum, at: number, vel: number, kit: Kit = "acoustic", gain = 1, low = 0) {
  const ctx = self.ctx;
  const bag = new Bag();
  const g = bag.add(ctx.createGain());
  // D514: on a phone, a drum machine's low drums' harmonics (lowHarmonics), `low` their level.
  if (low > 0 && (d === "kick" || d === "tomLow" || d === "tomHigh")) self.lowHarmonics(bag, g, self.drumOut(), low);
  // D344: the friends' backing drums below and behind: softer, and nothing under BACKING_HIGHPASS_HZ (the bass's room).
  const back = backingOn();
  if (back) {
    const hp = bag.add(ctx.createBiquadFilter());
    hp.type = "highpass";
    hp.frequency.value = BACKING_HIGHPASS_HZ;
    hp.Q.value = 0.7;
    g.connect(hp).connect(self.drumOut());
  } else g.connect(self.drumOut());
  const lvl = 0.22 * vel * gain * (back ? BACKING_LEVEL : 1);
  const noise = (type: BiquadFilterType, f: number, q: number, len: number, attack = 0.001) => {
    const n = bag.src(self.noise());
    const fl = bag.add(ctx.createBiquadFilter());
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q;
    const ng = bag.add(ctx.createGain());
    ng.gain.setValueAtTime(0, at);
    ng.gain.linearRampToValueAtTime(lvl, at + attack);
    ng.gain.exponentialRampToValueAtTime(0.0001, at + len);
    n.connect(fl).connect(ng).connect(g);
    n.start(at, Math.random() * 0.5);
    halt(n, at + len + 0.02);
  };
  const tone = (type: OscillatorType, f0: number, f1: number, len: number, level = lvl) => {
    const o = bag.src(ctx.createOscillator());
    o.type = type;
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + len * 0.6);
    const og = bag.add(ctx.createGain());
    og.gain.setValueAtTime(level, at);
    og.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(og).connect(g);
    o.start(at);
    halt(o, at + len + 0.02);
  };
  if (kit === "chip") {
    // A console's noise channel and a pulse dropping in pitch.
    switch (d) {
      case "kick":
        return tone("square", 180, 50, 0.1, lvl * 0.9);
      case "snare":
      case "clap":
        return noise("highpass", 1200, 0.5, 0.09);
      case "hat":
      case "shaker":
      case "ride":
      case "brush":
        return noise("highpass", 9000, 0.5, 0.025);
      case "rim":
        return tone("square", 1200, 1150, 0.025, lvl * 0.5);
      // D514: CHIP DRUMS' crash and open hat (the noise channel held longer), its toms (the pulse falling slower).
      case "crash":
        return noise("highpass", 5000, 0.5, 0.5);
      case "openhat":
        return noise("highpass", 8000, 0.5, 0.14);
      case "tomHigh":
        return tone("square", 320, 160, 0.14, lvl * 0.7);
      case "tomLow":
        return tone("square", 200, 90, 0.18, lvl * 0.8);
    }
  }
  if (kit === "analog") {
    // An analog drum machine: a booming sine kick, a snappy snare, metallic hats, a clap.
    switch (d) {
      case "kick":
        return tone("sine", 95, 42, 0.55, lvl * 2.4);
      case "snare":
        noise("bandpass", 2200, 0.6, 0.18);
        return tone("triangle", 190, 170, 0.1, lvl * 0.9);
      case "clap":
        for (const k of [0, 0.011, 0.022]) {
          const n = bag.src(self.noise());
          const fl = bag.add(ctx.createBiquadFilter());
          fl.type = "bandpass";
          fl.frequency.value = 1200;
          const ng = bag.add(ctx.createGain());
          ng.gain.setValueAtTime(lvl, at + k);
          ng.gain.exponentialRampToValueAtTime(0.0001, at + k + (k === 0.022 ? 0.14 : 0.012));
          n.connect(fl).connect(ng).connect(g);
          n.start(at + k);
          halt(n, at + k + 0.16);
        }
        return;
      case "hat":
      case "ride":
        noise("highpass", 8000, 1.2, d === "ride" ? 0.3 : 0.04);
        return tone("square", 540, 540, 0.04, lvl * 0.08);
      case "rim":
        return tone("triangle", 820, 800, 0.03, lvl * 0.8);
      case "shaker":
      case "brush":
        return noise("highpass", 6500, 0.8, 0.05, 0.008);
      // D514: DRUM MACHINE's cymbal, open hat and toms (the analog machines' sine toms).
      case "crash":
        noise("highpass", 4500, 0.7, 1.1);
        return tone("square", 540, 540, 0.3, lvl * 0.05);
      case "openhat":
        noise("highpass", 8000, 1.2, 0.28);
        return tone("square", 540, 540, 0.1, lvl * 0.06);
      case "tomHigh":
        return tone("sine", 260, 170, 0.32, lvl * 1.6);
      case "tomLow":
        return tone("sine", 170, 100, 0.4, lvl * 1.8);
    }
  }
  // D527: the drum library's synthesized machines (drum-grids.ts kit): a 909 (house, techno), a LinnDrum (80s synth-pop),
  // a glitch kit (IDM: clicks, blips, cut-short noise).
  const clap = (f: number, tail: number) => {
    for (const k of [0, 0.01, 0.021]) {
      const n = bag.src(self.noise());
      const fl = bag.add(ctx.createBiquadFilter());
      fl.type = "bandpass";
      fl.frequency.value = f;
      const ng = bag.add(ctx.createGain());
      ng.gain.setValueAtTime(lvl, at + k);
      ng.gain.exponentialRampToValueAtTime(0.0001, at + k + (k === 0.021 ? tail : 0.011));
      n.connect(fl).connect(ng).connect(g);
      n.start(at + k);
      halt(n, at + k + tail + 0.02);
    }
  };
  if (kit === "tr909") {
    switch (d) {
      case "kick":
        noise("highpass", 3000, 0.7, 0.012);
        return tone("sine", 160, 48, 0.38, lvl * 2.4);
      case "snare":
        noise("bandpass", 3200, 0.5, 0.2);
        return tone("triangle", 205, 180, 0.09, lvl * 0.9);
      case "clap":
        return clap(1150, 0.16);
      case "hat":
      case "shaker":
        noise("highpass", 9000, 1.4, 0.045);
        return tone("square", 620, 610, 0.03, lvl * 0.06);
      case "openhat":
        noise("highpass", 8500, 1.2, 0.32);
        return tone("square", 620, 610, 0.12, lvl * 0.05);
      case "ride":
        noise("bandpass", 7000, 1.6, 0.6);
        return tone("square", 760, 755, 0.4, lvl * 0.07);
      case "crash":
        return noise("highpass", 5000, 0.6, 1.2);
      case "rim":
        return tone("triangle", 1650, 1600, 0.025, lvl * 0.9);
      case "brush":
        return noise("highpass", 6500, 0.8, 0.05, 0.008);
      case "tomHigh":
        return tone("sine", 240, 160, 0.3, lvl * 1.6);
      case "tomLow":
        return tone("sine", 150, 95, 0.36, lvl * 1.8);
    }
  }
  if (kit === "linn") {
    switch (d) {
      case "kick":
        return tone("sine", 120, 52, 0.26, lvl * 2.3);
      case "snare":
        noise("bandpass", 1800, 0.6, 0.26);
        return tone("triangle", 185, 165, 0.12, lvl * 1.0);
      case "clap":
        return clap(1400, 0.2);
      case "hat":
      case "shaker":
      case "brush":
        return noise("highpass", 7200, 0.9, 0.05);
      case "openhat":
        return noise("highpass", 7000, 0.9, 0.3);
      case "ride":
        return noise("bandpass", 5500, 1.2, 0.5);
      case "crash":
        return noise("highpass", 4200, 0.6, 1.3);
      case "rim":
        return tone("square", 1500, 1450, 0.03, lvl * 0.6);
      case "tomHigh":
        return tone("sine", 280, 150, 0.32, lvl * 1.6);
      case "tomLow":
        return tone("sine", 180, 92, 0.38, lvl * 1.8);
    }
  }
  // D568: ARCADE's chip kit (a pinball's, a coin-op's): the kick a pulse's chirp swept down, the noise channel's snare,
  // square clicks for the hats, the toms a pulse falling.
  if (kit === "arcade") {
    switch (d) {
      case "kick":
        tone("square", 240, 46, 0.11, lvl * 0.85);
        return tone("triangle", 130, 42, 0.16, lvl * 1.5);
      case "snare":
      case "clap":
        noise("highpass", 1500, 0.6, 0.11);
        return tone("square", 360, 300, 0.022, lvl * 0.45);
      case "hat":
      case "shaker":
      case "brush":
        noise("highpass", 9500, 0.7, 0.012);
        return tone("square", 6200, 6100, 0.01, lvl * 0.2);
      case "openhat":
        noise("highpass", 7600, 0.6, 0.12);
        return tone("square", 6200, 6100, 0.02, lvl * 0.16);
      case "ride":
        noise("highpass", 6800, 0.8, 0.09);
        return tone("square", 5200, 5150, 0.05, lvl * 0.16);
      case "crash":
        return noise("highpass", 4200, 0.5, 0.6);
      case "rim":
        return tone("square", 1450, 1400, 0.02, lvl * 0.55);
      case "tomHigh":
        return tone("square", 420, 180, 0.12, lvl * 0.7);
      case "tomLow":
        return tone("square", 260, 90, 0.16, lvl * 0.8);
    }
  }
  // D570: SCORE SYNTH's kit: a modern analog machine (a sine kick with a click, a noise snare over its tone, a clap,
  // short noise hats, the toms' sines).
  if (kit === "synth") {
    switch (d) {
      case "kick":
        noise("highpass", 4000, 0.7, 0.008);
        return tone("sine", 125, 44, 0.42, lvl * 2.4);
      case "snare":
        noise("bandpass", 2400, 0.7, 0.17);
        return tone("triangle", 200, 180, 0.1, lvl * 0.9);
      case "clap":
        return clap(1250, 0.18);
      case "hat":
      case "brush":
        return noise("highpass", 8500, 1, 0.035);
      case "shaker":
        return noise("highpass", 7000, 0.9, 0.05, 0.006);
      case "openhat":
        return noise("highpass", 8000, 1, 0.25);
      case "ride":
        return noise("bandpass", 6500, 1.4, 0.4);
      case "crash":
        return noise("highpass", 4600, 0.6, 1.2);
      case "rim":
        return tone("triangle", 1200, 1180, 0.03, lvl * 0.8);
      case "tomHigh":
        return tone("sine", 220, 150, 0.3, lvl * 1.6);
      case "tomLow":
        return tone("sine", 140, 90, 0.36, lvl * 1.8);
    }
  }
  // Dnew-synthpop-bands-3: SYNTH POP's LM-1 (the LinnDrum and the DMX of Dare: a short, punchy kick with its beater's click,
  // the snare's crack with its sizzle, the clap, the cabasa for the shaker, tight hats) and DARKWAVE's INDUSTRIAL kit (the
  // sampled hits of Some Great Reward: a heavy kick, a gated snare with a metal ring, metal struck for the rim (the clank),
  // hats and cymbals of inharmonic squares, toms with a metal edge).
  const metal = (fs: readonly number[], type: BiquadFilterType, fc: number, len: number, level: number, q = 0.8) => {
    const fl = bag.add(ctx.createBiquadFilter());
    fl.type = type;
    fl.frequency.value = fc;
    fl.Q.value = q;
    const mg = bag.add(ctx.createGain());
    mg.gain.setValueAtTime(level, at);
    mg.gain.exponentialRampToValueAtTime(0.0001, at + len);
    fl.connect(mg).connect(g);
    for (const f of fs) {
      const o = bag.src(ctx.createOscillator());
      o.type = "square";
      o.frequency.value = f;
      o.connect(fl);
      o.start(at);
      halt(o, at + len + 0.02);
    }
  };
  const gated = (f: number, q: number, hold: number, level = lvl) => {
    const n = bag.src(self.noise());
    const fl = bag.add(ctx.createBiquadFilter());
    fl.type = "bandpass";
    fl.frequency.value = f;
    fl.Q.value = q;
    const ng = bag.add(ctx.createGain());
    ng.gain.setValueAtTime(0, at);
    ng.gain.linearRampToValueAtTime(level, at + 0.002);
    ng.gain.setValueAtTime(level * 0.7, at + hold);
    ng.gain.linearRampToValueAtTime(0, at + hold + 0.025);
    n.connect(fl).connect(ng).connect(g);
    n.start(at, Math.random() * 0.5);
    halt(n, at + hold + 0.05);
  };
  const CYM = [205.3, 304.4, 369.6, 522.7, 540, 800] as const;
  if (kit === "lm1") {
    switch (d) {
      case "kick":
        noise("highpass", 3500, 0.7, 0.007);
        tone("triangle", 180, 70, 0.06, lvl * 0.6);
        return tone("sine", 112, 50, 0.24, lvl * 2.3);
      case "snare":
        noise("bandpass", 1900, 0.55, 0.2);
        noise("highpass", 5200, 0.7, 0.13);
        return tone("triangle", 196, 176, 0.09, lvl * 1.0);
      case "clap":
        return clap(1150, 0.22);
      case "hat":
      case "brush":
        return noise("highpass", 8200, 1.1, 0.038);
      case "shaker":
        return noise("bandpass", 7500, 1.2, 0.07, 0.012);
      case "openhat":
        noise("highpass", 7800, 1.1, 0.32);
        return metal(CYM, "highpass", 8000, 0.25, lvl * 0.06);
      case "ride":
        return noise("bandpass", 6000, 1.3, 0.45);
      case "crash":
        noise("highpass", 4300, 0.6, 1.4);
        return metal(CYM, "highpass", 6000, 0.8, lvl * 0.05);
      case "rim":
        return tone("triangle", 1700, 1650, 0.03, lvl * 0.8);
      case "tomHigh":
        noise("bandpass", 900, 1, 0.03);
        return tone("sine", 250, 165, 0.3, lvl * 1.6);
      case "tomLow":
        noise("bandpass", 600, 1, 0.035);
        return tone("sine", 165, 95, 0.38, lvl * 1.8);
    }
  }
  if (kit === "industrial") {
    switch (d) {
      case "kick":
        noise("highpass", 2400, 0.7, 0.014);
        tone("square", 70, 45, 0.08, lvl * 0.35);
        return tone("sine", 92, 40, 0.42, lvl * 2.6);
      case "snare":
        gated(1500, 0.45, 0.11);
        metal([540, 813, 1247], "bandpass", 1600, 0.16, lvl * 0.35, 2.5);
        return tone("triangle", 180, 160, 0.1, lvl * 1.1);
      case "clap":
        clap(950, 0.18);
        return metal([813, 1247], "bandpass", 1300, 0.1, lvl * 0.2, 3);
      case "hat":
      case "brush":
        noise("highpass", 9000, 1, 0.03);
        return metal(CYM, "highpass", 7200, 0.045, lvl * 0.12);
      case "shaker":
        return gated(6500, 1.5, 0.04, lvl * 0.7);
      case "openhat":
        noise("highpass", 8500, 1, 0.2);
        return metal(CYM, "highpass", 7000, 0.28, lvl * 0.1);
      case "ride":
        return metal(CYM, "bandpass", 5200, 0.5, lvl * 0.14, 1.2);
      case "crash":
        noise("highpass", 3800, 0.6, 1.3);
        return metal(CYM, "highpass", 5000, 1.0, lvl * 0.1);
      case "rim":
        // the clank: a hammer on a sheet of metal (inharmonic partials, a short ring)
        noise("bandpass", 3000, 1.5, 0.02);
        return metal([1180, 1730, 2470, 3310], "bandpass", 2400, 0.14, lvl * 0.5, 1.6);
      case "tomHigh":
        metal([470, 690], "bandpass", 700, 0.1, lvl * 0.15, 2);
        return tone("sine", 210, 140, 0.3, lvl * 1.6);
      case "tomLow":
        metal([330, 485], "bandpass", 500, 0.12, lvl * 0.15, 2);
        return tone("sine", 140, 85, 0.4, lvl * 1.8);
    }
  }
  if (kit === "glitch") {
    switch (d) {
      case "kick":
        return tone("sine", 210, 40, 0.13, lvl * 2.4);
      case "snare":
      case "clap":
        noise("highpass", 2600, 0.9, 0.06);
        return tone("square", 330, 300, 0.02, lvl * 0.5);
      case "hat":
      case "shaker":
      case "brush":
        return noise("highpass", 10000, 1.5, 0.014);
      case "openhat":
        return noise("bandpass", 9000, 3, 0.09);
      case "ride":
        return tone("square", 2900, 2850, 0.05, lvl * 0.12);
      case "crash":
        return noise("bandpass", 6000, 1.2, 0.35);
      case "rim":
        return tone("square", 2400, 2300, 0.012, lvl * 0.7);
      case "tomHigh":
        return tone("square", 420, 260, 0.08, lvl * 0.7);
      case "tomLow":
        return tone("square", 260, 150, 0.1, lvl * 0.8);
    }
  }
  switch (d) {
    case "clap":
      return noise("bandpass", 1300, 0.7, 0.12);
    case "kick":
      return tone("sine", 140, 45, 0.3, lvl * 2.2);
    case "snare":
      noise("bandpass", 1900, 0.8, 0.16);
      return tone("triangle", 220, 160, 0.08, lvl * 0.8);
    case "hat":
      return noise("highpass", 7500, 0.7, 0.05);
    case "ride":
      noise("bandpass", 6000, 1.5, 0.45);
      return tone("square", 820, 800, 0.3, lvl * 0.12);
    case "rim":
      return tone("square", 1700, 1600, 0.03, lvl * 0.7);
    case "brush":
      return noise("lowpass", 3500, 0.5, 0.22, 0.05);
    case "shaker":
      return noise("highpass", 6000, 0.8, 0.07, 0.01);
    // D514: the kit's stand-ins till its recordings arrive.
    case "crash":
      return noise("highpass", 4500, 0.6, 1.2);
    case "openhat":
      return noise("highpass", 7000, 0.7, 0.28);
    case "tomHigh":
      return tone("sine", 260, 170, 0.25, lvl * 1.6);
    case "tomLow":
      return tone("sine", 170, 105, 0.3, lvl * 1.8);
  }
}

/**
 * The rhythm section's hits for one beat (the ensemble's groove), scheduled at `at`, a beat lasting
 * `beatS` seconds. D482: D186's layers that grew with the player's run (shaker, clap, kick) gone.
 */
export function groove(self: Chip, at: number, beatS: number, b: number, bar: number, per: number, compound: boolean, cx?: GrooveContext) {
  self.roomTo();
  // D540: a band's echoes follow the beat.
  if (self.chain && beatS > 0) self.chain.setBeat(beatS);
  self.sweep();
  // D514, D526: the friends' DRUMS: the style chosen for the piece (drum-library.ts; else the sound's HOME), in place of
  // any sound's own drums (never two drummers): a written or D514 pattern on a kit, or a band's own drummer.
  const piece = cx?.piece ?? self.drumF;
  self.lastBeatS = beatS;
  // D536: the clock's tick (the studio's registration events land on it).
  if (cx && beatS > 0) self.tickClock = { tick: cx.tick, at, tps: cx.beat / beatS };
  const tickOf = (a: number) => (cx?.tick ?? 0) + a * (cx?.beat ?? 1);
  // D623: the pilot world's effects in this beat (world-sfx.ts; whatever the drums do).
  if (cx && beatS > 0) self.worldBeat(at, beatS, cx);
  if (backingOn() && piece) {
    if (piece !== self.drumF) self.drumsFor(piece);
    const style = drumStyleFor(piece.id);
    const pcx: GrooveContext = { tick: cx?.tick ?? 0, beat: cx?.beat ?? 1, fills: cx?.fills ?? [], end: cx?.end ?? piece.length, dynDb: cx?.dynDb ?? 0, piece };
    switch (styleInfo(style).engine) {
      // D892: NO DRUMS (drum-library.ts NO_DRUMS): nothing struck, and never the sound's own drummer in its place.
      case "none":
        return true;
      case "brushes": {
        const fills = brushFills(piece, pcx.beat, per);
        return (self.brushes(at, beatS, b, per, compound, { ...pcx, fills, dynDb: (cx?.dynDb ?? 0) + brushDb(piece, pcx.tick) }, style), true);
      }
      case "rockBand":
        return (self.rockDrums(ROCK_STYLE[style] ?? "abbey", at, beatS, b, per, compound, pcx), true);
      case "latin":
        return (self.latin(LATIN_STYLE[style] ?? "salsa", at, beatS, { ...pcx, latin: latinPlan(piece, pcx.beat, per) }, style), true);
      case "bossa":
        return (self.bossaDrums(at, beatS, b, per, compound, pcx), true);
      case "pet":
        return (self.petDrums(at, beatS, b, per, compound, pcx), true);
      case "score": {
        // D532: the score-driven orchestral and period styles (score-drums.ts): the plan's strokes in this beat, each
        // logged at the tick it belongs to (a flam's grace a few ms before it).
        if (!isScoreStyle(style)) break;
        for (const h of scoreBeat(piece, style, pcx.tick, pcx.beat, beatS, cx?.dynDb ?? 0)) self.scheduleKitHit({ voice: "kit", style, piece: h.piece, tick: h.tick ?? tickOf(h.at), when: at + h.at * beatS, vel: h.vel, ...(h.role ? { role: h.role } : {}) }, (w, v) => self.kit(style, { ...h, vel: v }, w));
        return true;
      }
    }
    const hits = kitBeat(style, { b, per, compound, beatS, tick: pcx.tick, beat: pcx.beat, form: formOf(piece), dynDb: cx?.dynDb ?? 0, keyAt: keyFor(piece), home: piece.key, piece: piece.id });
    for (const h of hits) self.scheduleKitHit({ voice: "kit", style, piece: h.piece, tick: tickOf(h.at), when: at + h.at * beatS, vel: h.vel, ...(h.role ? { role: h.role } : {}), ...(h.dur !== undefined ? { dur: h.dur } : {}) }, (w, v) => self.kit(style, { ...h, vel: v }, w));
    return true;
  }
  const gr = grooveNow();
  if (!gr) return false;
  // D503: JAZZ QUARTET's brushes: their pattern, Busoni's level and the piece's fills (jazz-drums.ts), recorded.
  if (gr.kit === "brushes") return (self.brushes(at, beatS, b, per, compound, cx), true);
  // D520/D522: SALSA's and CHORINHO's percussion: the piece's plan, Busoni's level, recorded (latin-drums.ts).
  if (gr.kit === "latin" && LATIN_GROOVE[gr.groove] && cx?.latin) return (self.latin(LATIN_GROOVE[gr.groove], at, beatS, cx), true);
  // D523, D525: ABBEY ROAD's and KRAUTROCK's kit: their pattern, the fugue's form and Busoni's level (rock-drums.ts), recorded.
  if (gr.kit === "rock") return (self.rockDrums(ROCK_GROOVES[gr.groove] ?? "abbey", at, beatS, b, per, compound, cx), true);
  // D521: BOSSA NOVA's drums: the bossa on the score's eighths, the piece's form (bossa-drums.ts), recorded.
  if (gr.kit === "bossa") return (self.bossaDrums(at, beatS, b, per, compound, cx), true);
  // D524: PET SOUNDS' drums: the ballad's kit, the tambourine, the timpani on the bass's note; the piece's form (pet-drums.ts).
  if (gr.kit === "pet") return (self.petDrums(at, beatS, b, per, compound, cx), true);
  for (const h of grooveHits(gr.groove, b, bar, per, compound)) self.scheduleKitHit({ voice: "drum", style: gr.groove, piece: h.drum, tick: tickOf(h.at), when: at + h.at * beatS, vel: h.vel }, (w, v) => self.drum(h.drum, w, v, gr.kit));
  return true;
}

/**
 * D514: one stroke of a drum preset: the synthesized kits (CHIP DRUMS on the console's kit, DRUM MACHINE on the analog
 * one, chip.ts drum: the backing's level and its cut under the bass), or a recording (the kit's piece at the layer of
 * its strength, evened by KIT_RMS; the timpani retuned to the key's tonic or dominant by rate) through the kit's way.
 */
export function kit(self: Chip, style: string, h: KitHit, at: number) {
  self.kitLog.push({ style, piece: h.piece, at, vel: h.vel, ...(h.midi !== undefined ? { midi: h.midi } : {}) });
  if (self.kitLog.length > 512) self.kitLog.splice(0, 256);
  const ctx = self.ctx;
  const t = Math.max(at, ctx.currentTime);
  const synth = (k: Kit, v: number) => {
    const STAND: Partial<Record<KitPiece, Drum>> = { tamb: "shaker", triangle: "shaker", castanets: "rim", drumStick: "rim", cymbals: "crash", congaHigh: "tomHigh", bongo: "tomHigh", frameTek: "tomHigh", congaLow: "tomLow", timp: "tomLow", bassDrum: "tomLow", frameDum: "tomLow", sideDrum: "snare", fieldDrum: "snare", tabor: "tomHigh" };
    const d: Drum = STAND[h.piece] ?? (h.piece as Drum);
    // (the low drums' harmonics with the level: D529, a synthesized kit's share against D514's 5)
    self.drum(d, t, v, k, mx.share * (self.phone ? mx.phone : 1), self.phone ? KIT_DRUMS.phoneLow.level * mx.low * 0.25 * (mx.share / 5) : 0);
  };
  const mx = kitMix(style);
  // D567-D572: the synthesized pieces (the slapstick's, the swell's).
  if (TOON_PIECES.has(h.piece)) return self.toon(h.piece, t, h.vel, mx.share * (self.phone ? mx.phone : 1), h.len);
  const sk = synthKitOf(style);
  // D565: a style's layers under its kick and over its snare (weight: the sub and the click, the body and the crack).
  const lay = GRIDS[style]?.layer;
  if (lay) {
    const lg = (sk ? mx.share : mx.share * LAYER_RECORDED) * (self.phone ? mx.phone : 1);
    if (lay.kick && h.piece === "kick") self.layer("kick", t, h.vel * lay.kick, lg);
    if (lay.snare && (h.piece === "snare" || h.piece === "clap")) self.layer("snare", t, h.vel * lay.snare, lg);
  }
  if (sk) return synth(sk, h.vel);
  let set: string;
  let m: number;
  let rate = 1;
  if (h.piece === "timp") {
    const want = h.midi ?? 45;
    m = TIMP_MIDIS.reduce((a, c) => (Math.abs(c - want) < Math.abs(a - want) ? c : a), TIMP_MIDIS[0]);
    rate = 2 ** ((want - m) / 12);
    set = TIMP_SET;
  } else {
    const src = kitSource(style, h.piece);
    const mm = src ? kitMidi(src.set, src.voice, h.vel >= 0.55) : null;
    if (!src || mm === null) return synth("acoustic", h.vel * 0.6);
    set = src.set;
    m = mm;
  }
  const rec = loaded(set, m);
  if (!rec) {
    loadOne(ctx, set, m);
    return synth("acoustic", h.vel * 0.6);
  }
  const bag = new Bag();
  const src = bag.src(ctx.createBufferSource());
  src.buffer = rec.buffer;
  src.playbackRate.value = rate * (h.piece === "timp" ? 1 : (GRIDS[style]?.rate ?? 1));
  const g = bag.add(ctx.createGain());
  const rms = KIT_RMS[`${set}/${fileOf(set, m).replace(/\.mp3$/, "")}`] ?? KIT_DRUMS.ref;
  g.gain.value = KIT_DRUMS.piece[h.piece] * h.vel * 10 ** ((KIT_DRUMS.ref - rms) / 20);
  const hp = bag.add(ctx.createBiquadFilter());
  hp.type = "highpass";
  hp.frequency.value = h.piece === "timp" || h.piece === "bassDrum" ? KIT_DRUMS.timpHp : KIT_DRUMS.hp;
  hp.Q.value = 0.7;
  const out = bag.add(ctx.createGain());
  out.gain.value = KIT_DRUMS.level * mx.share * (self.phone ? KIT_DRUMS.phone * mx.phone : 1);
  src.connect(g).connect(hp);
  // D527: a written style's dulled top (trip-hop's, lo-fi's: a sampled break's colour).
  const lpHz = GRIDS[style]?.lp;
  let pre: AudioNode = hp;
  if (lpHz) {
    const lp = bag.add(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.frequency.value = lpHz;
    lp.Q.value = 0.7;
    pre = hp.connect(lp);
  }
  pre.connect(out);
  // On a phone the low drums' harmonics (their pitch the same: the tonic or the dominant, implied).
  if (self.phone && (h.piece === "timp" || h.piece === "bassDrum" || (isScoreStyle(style) && PHONE_LOW_PIECES.has(h.piece)))) self.lowHarmonics(bag, hp, out, KIT_DRUMS.phoneLow.level * mx.low);
  let last: AudioNode = out;
  if (ctx.createStereoPanner) {
    const p = bag.add(ctx.createStereoPanner());
    p.pan.value = KIT_DRUMS.pan[h.piece];
    last = out.connect(p);
  }
  last.connect(self.drumOut());
  // D566: a dry, close kit's smaller share of the room (LIEBEZEIT).
  self.fxSend(last, GRIDS[style]?.send ?? KIT_DRUMS.send, bag);
  src.start(t, rec.onset);
  halt(src, t + (h.piece === "crash" || h.piece === "ride" || h.piece === "timp" || h.piece === "cymbals" || h.piece === "triangle" ? 3 : h.piece === "bassDrum" ? 2 : 1.6));
}

export function worldBeat(self: Chip, at: number, beatS: number, cx: GrooveContext) {
  const w = self.world;
  if (!w) return;
  const kinds = sfxKindsNow(w.f, w.shown);
  if (!kinds.length) return;
  const f = w.f;
  const t0 = cx.tick;
  const t1 = cx.tick + cx.beat;
  const when = (t: number) => at + ((t - t0) / cx.beat) * beatS;
  for (const e of sfxPlan(f, kinds)) {
    if (e.kind === "swell") {
      if (e.end <= t0 || e.tick >= t1) continue;
      const a = Math.max(t0, e.tick);
      const b = Math.min(t1, e.end);
      const k = swellSurge(Math.round(t0 / cx.beat));
      const k1 = swellSurge(Math.round(t1 / cx.beat));
      const v1 = swellEnv(f, b) * (b === t1 ? k1 : k) * sfxShare(f, b);
      self.scheduleSfx({ kind: "swell", tick: a, end: b, when: when(a), until: when(b), vel: swellEnv(f, a) * k, vel1: v1, since: e.tick }, (x) => self.sfxSound(x));
    } else if (isFlow(e.kind)) {
      // D643: a bed or a climax's shape: this beat's piece, each layer's curve its envelope times its textures,
      // faded in over SWELL_XF from the beat (the last beat's piece fading out over the same), on SWELL_XF past it.
      if (e.end <= t0 || e.tick >= t1) continue;
      const a = Math.max(t0, e.tick);
      const b = Math.min(t1, e.end);
      const tps = cx.beat / beatS;
      const from = when(a);
      const until = when(b);
      const spec = CURVE_SOUND[e.kind]!;
      const nomTps = tpsOf(f);
      const curves: Float32Array[] = [];
      const res: number[] = [];
      for (const L of spec.layers) {
        const n = Math.max(2, Math.ceil((until + SWELL_XF - from) / L.res) + 1);
        const c = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const t = from + i * L.res;
          const tk = Math.min(e.end, a + (t - from) * tps);
          const xf = Math.max(0, Math.min(1, (t - from) / SWELL_XF, (until + SWELL_XF - t) / SWELL_XF));
          c[i] = flowEnv(f, e.kind, tk) * modsAt(f, L, tk, tk / nomTps) * xf;
        }
        c[n - 1] = 0;
        curves.push(c);
        res.push(L.res);
      }
      self.scheduleSfx({ kind: e.kind, tick: a, end: b, when: from, until, vel: flowEnv(f, e.kind, a), vel1: flowEnv(f, e.kind, Math.min(b, e.end - 1)), since: e.tick, curves, res, tps }, (x) => self.sfxSound(x));
    } else if (e.tick >= t0 && e.tick < t1) self.scheduleSfx({ kind: e.kind, tick: e.tick, end: e.tick, when: when(e.tick), until: when(e.tick), vel: e.vel, vel1: 0, since: e.tick, ...(e.seed !== undefined ? { seed: e.seed } : {}) }, (x) => self.sfxSound(x));
  }
}

/** D524: one stroke: the soft or the firm recording by its strength, the timpani's drum nearest its pitch (retuned to it). */
export function petHit(self: Chip, h: PetHit, at: number) {
  self.brushLog.push({ piece: h.piece, at, vel: h.vel });
  if (self.brushLog.length > 512) self.brushLog.splice(0, 256);
  const ctx = self.ctx;
  const t = Math.max(at, ctx.currentTime);
  const firm = h.vel >= 0.45 ? 1 : 0;
  let set: string = ROCK_KIT_SET;
  let m: number;
  let rate = 1;
  // (the timpani's loud recordings only, D514's: their soft layer uneven; a soft stroke the loud one at its level)
  let scale = firm ? 0.56 : 1;
  if (h.piece === "sleigh") return self.sleighBells(t, h.vel, at);
  if (h.piece === "timp") {
    set = TIMP_SET;
    const want = h.midi ?? TIMP_MIDIS[0];
    m = TIMP_MIDIS.reduce((a, x) => (Math.abs(x - want) < Math.abs(a - want) ? x : a), TIMP_MIDIS[0]);
    rate = 2 ** ((want - m) / 12);
    scale = 0.56;
  } else if (h.piece === "tamb") {
    set = "kitClub";
    m = kitMidi("kitClub", "tambourine", firm === 1)!;
  } else m = rockKitMidi(h.piece, firm === 1);
  const rec = loaded(set, m);
  if (!rec) {
    loadOne(ctx, set, m);
    const stand: Record<PetHit["piece"], Drum> = { kick: "kick", snare: "snare", tomHigh: "snare", tomLow: "kick", crash: "ride", tamb: "shaker", timp: "kick", sleigh: "shaker" };
    return self.drum(stand[h.piece], t, h.vel * 0.6);
  }
  const bag = new Bag();
  const src = bag.src(ctx.createBufferSource());
  src.buffer = rec.buffer;
  src.playbackRate.value = rate;
  const g = bag.add(ctx.createGain());
  // The firm recordings are about 5 dB over the soft as recorded: scaled so `vel` alone sets the loudness.
  g.gain.value = PET_DRUMS[h.piece] * h.vel * scale;
  const hp = bag.add(ctx.createBiquadFilter());
  hp.type = "highpass";
  hp.frequency.value = h.piece === "kick" || h.piece === "timp" ? PET_DRUMS.lowHp : PET_DRUMS.hp;
  hp.Q.value = 0.7;
  const lv = bag.add(ctx.createGain());
  lv.gain.value = PET_DRUMS.level * (self.phone ? PET_DRUMS.phone : 1);
  src.connect(g).connect(hp).connect(lv);
  let out: AudioNode = lv;
  if (ctx.createStereoPanner) {
    const p = bag.add(ctx.createStereoPanner());
    p.pan.value = PET_DRUMS.pan[h.piece];
    out = lv.connect(p);
  }
  out.connect(self.drumOut());
  self.fxSend(out, PET_DRUMS.send[h.piece], bag);
  src.start(t, rec.onset);
  halt(src, t + (h.piece === "crash" ? 3 : h.piece === "timp" ? 2.5 : 1.5));
}

/**
 * D179, the swoosh: a note flicked upwards as it is let go flies up (its pitch an octave higher, a
 * filter opening, a breath of air) and comes down bouncing, quicker and quicker, softer and softer,
 * like a ping-pong ball settling, but faster.
 */
export function swoosh(self: Chip, midi: number, v: Voicing, level = 1) {
  const ctx = self.ctx;
  const t = ctx.currentTime;
  const f0 = hz(midi);
  const bag = new Bag();
  const out = bag.add(ctx.createGain());
  out.gain.value = 0.22 * level;
  const pan = ctx.createStereoPanner ? bag.add(ctx.createStereoPanner()) : null;
  if (pan) (pan.pan.value = Math.max(-1, Math.min(1, v.pan)), out.connect(pan).connect(self.bus));
  else out.connect(self.bus);
  // The flight: a sawtooth gliding up an octave through an opening filter, and a whoosh of air.
  const o = bag.src(ctx.createOscillator());
  o.type = "sawtooth";
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f0 * 2, t + 0.18);
  const fl = bag.add(ctx.createBiquadFilter());
  fl.type = "lowpass";
  fl.Q.value = 6;
  fl.frequency.setValueAtTime(400, t);
  fl.frequency.exponentialRampToValueAtTime(7000, t + 0.18);
  const og = bag.add(ctx.createGain());
  og.gain.setValueAtTime(0.9, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
  o.connect(fl).connect(og).connect(out);
  o.start(t);
  halt(o, t + 0.26);
  const n = bag.src(self.noise());
  const nf = bag.add(ctx.createBiquadFilter());
  nf.type = "bandpass";
  nf.Q.value = 3;
  nf.frequency.setValueAtTime(800, t);
  nf.frequency.exponentialRampToValueAtTime(6000, t + 0.2);
  const ng = bag.add(ctx.createGain());
  ng.gain.setValueAtTime(0.0001, t);
  ng.gain.exponentialRampToValueAtTime(0.5, t + 0.06);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  n.connect(nf).connect(ng).connect(out);
  n.start(t);
  halt(n, t + 0.26);
  // The bounces: ever shorter gaps, ever softer.
  let at = t + 0.24;
  let gap = 0.11;
  let gain = 0.7;
  for (let k = 0; k < 9; k++) {
    const b = bag.src(ctx.createOscillator());
    b.type = "triangle";
    b.frequency.value = f0 * 2 * (1 + k * 0.01);
    const bg = bag.add(ctx.createGain());
    bg.gain.setValueAtTime(gain, at);
    bg.gain.exponentialRampToValueAtTime(0.001, at + 0.03);
    b.connect(bg).connect(out);
    b.start(at);
    halt(b, at + 0.035);
    at += gap;
    gap *= 0.72;
    gain *= 0.7;
  }
}
