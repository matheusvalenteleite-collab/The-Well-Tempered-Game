/**
 * The 8-bit sound: pulse- and triangle-wave notes and a ticking metronome on Web Audio, scheduled on
 * the audio clock so the beat stays steady whatever the screen does.
 * D167, a little warmer: each note has an attack, a short fall to its sustain and a release; long notes
 * take a gentle vibrato after a moment; the player can bend a held note (engine.ts); the voices stand
 * apart left to right; a soft filter takes the edge off and a small room (a generated reverb) carries
 * them; the metronome is a quiet tick.
 */
import { backingOn, chipMeter, chipVolume, type Drum, DUTY_UP_DB, dutyStep, expressiveAll, type FxKind, type GiveWay, harmonicsOf, isShaped, type Kit, type Patch, PATCHES, pieceLayoutNow, pieceLevel, pieceLineUp, preset, sampledNow, setPieceLayout, type ShapedWave, SHAPES, TONE_DB_SPAN, toneLevelDb, VIB_F_CENTS, VIB_F_MIN_S, VOLUME_MID, type Wave } from "./sound.ts";
import { HANDS_OF } from "./synth-hands.ts";
import { vcfLoad } from "./chip/vcf.ts";
import { emitMusic, setOutputLevel } from "./music-events.ts";
import { type BandChain } from "./band-fx.ts";
import { SmoothClock } from "./headphones.ts";
import { heldChange, isPedal, liveRegistration, onLiveRegistration, organPatchOf, type Registration } from "./registration.ts";
import { bandRegistration } from "./colour.ts";
import { loadConsCuts } from "./chip/vox-cons-load.ts";
import { BOSSA_KIT_FILES, BOSSA_KIT_SET, BRUSH_FILES, BRUSH_SET, LATIN_FILES, LATIN_SET, loaded, type Loaded, loadedMidis, loadOne, loadPlanStaged, missingSets, MAX_SHIFT_ANY, nearestSample, ROCK_KIT_RMS, ROCK_KIT_SET, rockKitMidi, SAMPLED, type SampledInstrument, setVowelsWanted, TAMB_FILES } from "./sampled.ts";
import { bowGain, bowTone, brassMix, breathGain, breathTone, breathVib, freeBreathDb, freeBreathTone, type BreathRange, BRIGHT_SPAN, fingerVib, holdMode, landing, messaGain, pulseWave, swellBrass, swellGain, TOUCH_NEUTRAL, TOUCH_TAU, touchKind, touchLevelDb, tremRate, vibDepth, wahAt, widthOf } from "./touch-expr.ts";
import { fuzzCurve, isGuitarSample, pickLanding } from "./guitar.ts";
import { lipVib, swayHold, TREMULANT_SWAY, tremulantAt } from "./shake-voice.ts";
import { type RoomId } from "./room.ts";
import { drumPiece, drumStyleFor } from "./drum-library.ts";
import { type KitHit, type KitPiece } from "./drum-presets.ts";
import { CHORO_MODES, CHORO_TODAY, type LatinBand, latinBeat, type LatinPiece, LOUD_FROM } from "./latin-drums.ts";
import { MECH } from "../bench/mechanics.ts";
import { BandRoom } from "./room-make.ts";
import { BREAKS_OFF } from "./tempi.ts";
import type { TouchFugue } from "./fugue.ts";
import { tailorBrushes } from "./drum-tailor.ts";
import { brushBeat, type BrushSweep } from "./jazz-drums.ts";
import { formOf as rockFormOf, type KitPiece as RockPiece, rockBeat, type RockStyle } from "./rock-drums.ts";
import { bossaBeat, bossaPlan } from "./bossa-drums.ts";
import { petBeat, type PetHit, petPlan } from "./pet-drums.ts";
import { halt, isPhone, ROOM_S, softClipCurve, soundingPitch, sustainedSampled, TICK, VOICE_CAP } from "./chip/basics.ts";
import { type Live, type Play, together, type Voicing } from "./chip/play-types.ts";
import { impulse, silentWav, stairCurve } from "./chip/curves.ts";
import { METER_FALL_S, METER_FFT, METER_FLOOR_DB, METER_RISE_S, musicKindOf, musicLive, REG_NEW_S } from "./chip/meters.ts";
import { roomOf, type Timbre, type TremulantParts } from "./chip/timbre.ts";
import { irReady, loadIR } from "./chip/ir.ts";
import { type Held, retarget, type Sounding } from "./chip/damping.ts";
import { Bag } from "./chip/bag.ts";
import { BAND_ECHO, SWEEP_EVERY_S } from "./chip/envelopes.ts";
import { type Opening, soundPlans } from "./chip/plans.ts";
import { BOSSA_DRUMS, BRUSH_RMS, type BrushKit, type GrooveContext, JAZZ_DRUMS, KIT_DRUMS, PET_DRUMS } from "./chip/drum-kits.ts";
import { drumFilesFor, type KitEvent, PHONE_LOW_CURVE, type SfxScheduled } from "./chip/kit-mix.ts";
import { CHORO_ENSEMBLE, LATIN_HP, LATIN_KIT, LATIN_LP, PD_AROUND_SOFTEN, PD_SLIM_SHELF, ROCK_DRUMS, TAMB_NEW } from "./chip/band-kits.ts";
import type { KitBus } from "./psych-drums.ts";
import { ACCENT_MAX, firstOnset, lastOnset, RING_SHARE, ROLL_SHARE, sfxShare, textureGain } from "./chip/texture.ts";
import { sampledNote } from "./chip/sampled-note.ts";
import { patchNote } from "./chip/patch-note.ts";
import { singNote } from "./chip/sing-note.ts";
import { voiceNote, noteNow } from "./chip/voice-note.ts";
import { drum, groove, kit, worldBeat, petHit, swoosh } from "./chip/drums.ts";
import { DRUMS, StripNode, mixerActive, onMixer } from "./chip/mixer.ts";
import { sfxSound, curveSound, toon, layer } from "./chip/sfx.ts";
import { bandChain, chainOn, fxInput, guitarStage, touchStage } from "./chip/chains.ts";
import { type ClearChain, clearChain, clearFor, type ClearSpec } from "./chip/player-clear.ts";
/** D1010: the Q of a sound's own top (Preset.top): band-fx.ts TOP_Q, a Butterworth's. */
export { TOP_Q } from "./band-fx.ts";
export { type Timbre } from "./chip/timbre.ts";
export { soundingPitch, leadOf, oneInstrument, scoopShift, isPhone, VOICE_CAP, CHAIN, sustainedSampled, organSwell, PLENO_SCALE, CEILING, softClipCurve, TICK, PHONE_VOICES, ROOM_S, PHONE_BASS_GAIN, CHIP_PAN } from "./chip/basics.ts";
export { CHIP_TRIANGLE, SPC_ECHO, FM_ECHO, ECHOES, type Reverb, REVERBS } from "./chip/rooms.ts";
export { JAZZ_DRUMS, PET_DRUMS, BOSSA_DRUMS, type BrushKit, BRUSH_RMS, type GrooveContext, KIT_DRUMS } from "./chip/drum-kits.ts";
export { firstOnset, TEXTURE_S, TEXTURE_FLOOR, TEXTURE_SILENT, HELD_S, HELD_MIN, TEXTURE_EXP, BASS_TEXTURE, ROLL_SHARE, ACCENT_MAX, RING_SHARE, lastOnset, textureGain, sfxShare } from "./chip/texture.ts";
export { SWELL_WARM, SWELL_XF, type SfxScheduled, KIT_RMS, kitSource, kitVoiceOf, synthKitOf, kitMix, SCORE_MIX, TOON_PIECES, TOON_LEVEL, LAYER_MIX, LAYER_RECORDED, kitFiles, LATIN_STYLE, ROCK_STYLE, drumFilesFor, type KitEvent } from "./chip/kit-mix.ts";
export { REG_NEW_S, METER_FFT, METER_FLOOR_DB, METER_RISE_S, METER_FALL_S, musicKindOf, musicLive } from "./chip/meters.ts";
export { LATIN_KIT, LATIN_GROOVE, ROCK_DRUMS, ROCK_GROOVES } from "./chip/band-kits.ts";
export { BAND_ECHO, HALL, CHIP_ENV, tameAt, SWEEP_GRACE_S, SWEEP_EVERY_S } from "./chip/envelopes.ts";
export { Bag } from "./chip/bag.ts";
export { type Voicing, type Envelope, type Play } from "./chip/play-types.ts";
export { CONTINUO_OCTAVE, LIFT_TAU, UNDAMPED_TAU, DAMP_MUL_MAX, DAMP_MUL_HIGH, DAMP_HIGH_FROM, RELEASE_MAX_S, dampMulFor, SING_GAIN, type Sounding, type BowCmd, type TrimParam, rampTrim } from "./chip/damping.ts";
export { soundPlans, type Opening, openingOf } from "./chip/plans.ts";
export { voicing, darkHall, clocked, stairCurve } from "./chip/curves.ts";



/** D1318: the output chain's gain on a recorded band's level (compressor makeup, limiter, trims), measured: a file at the output's level comes out x1.47. */
export const REC_CHAIN = 1.47;

export class Chip {
  readonly ctx: AudioContext;
  master: GainNode;
  /** D1293: the output's last stage (gain 1), for LISTEN's jumps only: everything, room and recordings included, faded out and back in. */
  gate!: GainNode;
  /** D1293: a jump begins: the whole output faded out over `s` seconds (no click); the time (audio clock) it is silent. */
  jumpOut(s = 0.06): number {
    const g = this.gate.gain;
    const t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + s);
    return t + s;
  }
  /** D1293: a jump lands: the output faded back in from `at` (audio clock) over `s` seconds. */
  jumpIn(at = this.ctx.currentTime, s = 0.03) {
    const g = this.gate.gain;
    const t = Math.max(at, this.ctx.currentTime);
    g.cancelScheduledValues(this.ctx.currentTime);
    g.setValueAtTime(0, this.ctx.currentTime);
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(1, t + s);
  }
  /** D1176: the master's level past its soften (a sound with its own top: the new pandeiro). */
  private afterSoften: GainNode;
  bus: AudioNode;
  /** D213: the reverb's input, for a note's own send (Play.room). */
  private roomIn: AudioNode;
  private waves = new Map<string, PeriodicWave>();
  private keepAlive: HTMLAudioElement | null = null;
  /** D381: the silent keep-alive <audio> (iPhone), watched for the system's pause when the headphones go. */
  get keepAliveAudio(): HTMLAudioElement | null {
    return this.keepAlive;
  }
  private wet: GainNode;
  /** D297: the shared room (unwired from the master while a preset with `room: 0` plays). */
  private room: ConvolverNode;
  /** D237: the volume (0..1) over the master's own level (0.4, D181). */
  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    this.levelNow();
  }
  private volume = 1;
  /** D593: the piece's own level on the sound now (sound.ts pieceLevel), the whole mix's. */
  private pieceK = 1;
  /**
   * D593: a fugue's own level on the sound (Preset.levels), set as the piece starts (proto-game.ts) and when its
   * recordings are planned with its opening: at the master, so the band, the player, the rooms and the drums move alike.
   */
  pieceLevel(f: { id: string }) {
    this.pieceK = pieceLevel(preset().id, f.id, this.phone);
    this.levelNow();
  }
  private levelNow() {
    const k = this.volume * this.pieceK;
    this.master.gain.value = 0.4 * k;
    this.afterSoften.gain.value = 0.4 * k;
    // D249: the notes' own sends to the room follow the volume too (they bypassed it).
    this.sends.gain.value = k;
    // D593: and a recording's way in (past the master) the piece's level.
    this.recIn.gain.value = this.pieceK;
  }
  /** D249: the notes' own room sends (Play.room), through the volume, into the room. */
  private sends: GainNode;
  /** D249: the true ceiling at the end of the chain (a tanh soft clip, 4x oversampled). */
  readonly ceiling: WaveShaperNode;
  readonly phone = isPhone();
  /**
   * The delay between the audio clock and what the player hears and does, in seconds, measured by
   * tapping along (D173: Bluetooth headphones add a fifth of a second or more, which the system often
   * does not report). Null: none (D494: wired, 0 ms; the system's own figure, `outputLatency`, is never
   * taken off by itself: nothing compensates for Bluetooth unless the player taps a delay).
   */
  lag: number | null = null;
  /**
   * D223: the delay between drawing and what the player sees and does, in seconds, measured by tapping
   * along to a gem crossing a line (the screen's and the touch's own delay): the box and the road are
   * drawn this far ahead of the clock as heard. 0: none.
   */
  visual = 0;
  /** D210: the notes not yet ended (oldest first), and how many may sound at once. */
  private voices: Live[] = [];
  /** D1096: a big chorus (10+ lines, TouchFugue.families) playing: on a phone a larger cap (VOICE_CAP.phoneChorus). */
  bigChorus = false;
  get cap(): number {
    // D1096: a big chorus's sung lines, continuo and the player's own alone pass 18 at times (an organ's note counts its pipes):
    // for those pieces alone a phone holds 28 sustained notes; every other piece as before.
    // D1164: and the full organ (its recorded plenum: each note three pipes, the note, its 4' and its 16'): four lines and the pedal reached 18
    // with nothing ringing on, and each new note cut one still sounding (BWV 578's trill cut at every note of the other lines).
    return this.phone ? (sustainedSampled() ? (this.bigChorus || sampledNow().includes("organPleno") ? VOICE_CAP.phoneChorus : VOICE_CAP.phoneSustained) : VOICE_CAP.phone) : VOICE_CAP.computer;
  }
  /** D210: how many notes were let go early to keep within the cap (for the measurements); D211: how many failed to start. */
  stolen = 0;
  /** D1088: of those, notes that were not a doubling instrument's (Play.spare); D1096: nor an accompanying instrument's of a big chorus: a sung voice's, the continuo's, a small piece's. */
  stolenOwn = 0;
  /** D1270: own notes (a voice's, the continuo's) cut before their written end. */
  stolenSounding = 0;
  /** D1270: any note cut before its written end. */
  stolenAnySounding = 0;
  failed = 0;

  /** D722: `offline`, a render's context (RECORD YOUR FUGUE's MP3): the chip plays into it, faster than real time. */
  constructor(offline?: OfflineAudioContext) {
    // iOS: play through the silent switch (Safari 16.4+), as a game should.
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    try {
      if (nav.audioSession) nav.audioSession.type = "playback";
    } catch {
      /* not supported */
    }
    this.ctx = offline ? (offline as unknown as AudioContext) : new AudioContext({ latencyHint: "interactive" });
    const ctx = this.ctx;
    this.master = ctx.createGain();
    // D181: lower, and a limiter at the end, so many voices, a band and the room never clip (as they
    // did on an iPhone: the ensembles' voices and the drums add up past full scale).
    this.master.gain.value = 0.4;
    // The master's brightness, fixed. D482: no longer moved by the zones (ORGANO PLENO, CON FUOCO):
    // no sound depends on the streak, the combo, the accuracy or the hits.
    const soften = ctx.createBiquadFilter();
    soften.type = "lowpass";
    soften.frequency.value = 6500;
    soften.Q.value = 0.5;
    const squeeze = ctx.createDynamicsCompressor();
    squeeze.threshold.value = -18;
    squeeze.ratio.value = 4;
    squeeze.attack.value = 0.005;
    squeeze.release.value = 0.2;
    // D249: the limiter lower and slower to let go (it clipped on an iPhone: the compressors' makeup
    // gain and no true ceiling), the trim lower, and a soft clip at the very end as the ceiling.
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.knee.value = 0;
    limit.ratio.value = 20;
    limit.attack.value = 0.003;
    limit.release.value = 0.25;
    const trim = ctx.createGain();
    trim.gain.value = 0.7;
    const ceilIn = ctx.createGain();
    ceilIn.gain.value = 0.5;
    const ceiling = (this.ceiling = ctx.createWaveShaper());
    ceiling.curve = softClipCurve();
    ceiling.oversample = "4x";
    // D1293: the very last stage a gate at 1 (nothing heard changes), closed and opened only by LISTEN's jumps (jumpOut, jumpIn).
    const gate = (this.gate = ctx.createGain());
    gate.gain.value = 1;
    this.master.connect(soften).connect(squeeze).connect(limit).connect(trim).connect(ceilIn).connect(ceiling).connect(gate).connect(ctx.destination);
    // D1176: the way in after the master's soften (the room's return comes in there too): a sound with its own top (the new pandeiro's jingles).
    this.afterSoften = ctx.createGain();
    this.afterSoften.gain.value = this.master.gain.value;
    this.afterSoften.connect(squeeze);
    // D536: the output's meter (sound.ts outputLevel, the studio's music-events.ts): read only when asked for.
    chipMeter(() => this.meterLevel(), setOutputLevel);
    // The room: a second of decaying noise, a little of it under everything (more for the bands).
    const room = (this.room = ctx.createConvolver());
    room.buffer = impulse(ctx, this.phone ? ROOM_S.phone : ROOM_S.computer);
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.16;
    this.master.connect(room).connect(this.wet).connect(squeeze);
    this.sends = ctx.createGain();
    this.sends.connect(room);
    this.roomIn = this.sends;
    // D482: CON FUOCO's warm drive (D249) gone: a streak never changes the sound.
    // D540: the notes join the band's way in (straight to the master, or through a band's chain: Chip.period).
    this.bandIn = ctx.createGain();
    this.bandIn.connect(this.master);
    this.bus = this.bandIn;
    // D216: the player's own notes (lead) through their own level (KIMIKO: YOUR VOICE ON / SOFT / OFF),
    // and a recording's way in, past the room and the compressor (it has its own room), into the limiter.
    this.mine = ctx.createGain();
    this.mine.connect(this.bandIn);
    this.roomMaker = new BandRoom(ctx);
    this.recIn = ctx.createGain();
    this.recIn.connect(limit);
  }

  /**
   * D1318: a recorded band's way in (recorded-band.ts): after the master's soften, at the master's level (the volume, the piece's level),
   * into the compressor with the band's own notes. A file is made at the live band's level as heard at the output: x 1/0.4 here undoes
   * the master's 0.4, and 1/REC_CHAIN the chain's own gain past it (the compressor's makeup, the trims: measured, the Gloria's band
   * rendered through it, +3.3 dB), so the two meet at the same loudness.
   */
  /** D1319: a sound's recorded room fetched (chip/ir.ts; its effect built on it once it has arrived). */
  loadRoom(url: string): Promise<void> {
    return loadIR(this.ctx, url);
  }
  recordedIn(): AudioNode {
    if (!this.recBus) {
      this.recBus = this.ctx.createGain();
      this.recBus.gain.value = 1 / 0.4 / REC_CHAIN;
      this.recBus.connect(this.afterSoften);
    }
    return this.recBus;
  }
  private recBus: GainNode | null = null;

  /** D536: the meter on the output (post-limiter, past the soft clip), made on the first reading: none, no cost. */
  private meter: { an: AnalyserNode; buf: Float32Array<ArrayBuffer>; level: number; at: number } | null = null;
  /**
   * D536: the output's level now, 0..1 (the RMS of the last METER_FFT samples after the limiter and the ceiling, on a
   * dB scale from METER_FLOOR_DB to full scale; smoothed: quick to rise, METER_FALL_S to fall).
   */
  meterLevel(): number {
    if (!this.meter) {
      if (!this.ctx.createAnalyser) return 0;
      const an = this.ctx.createAnalyser();
      an.fftSize = METER_FFT;
      this.ceiling.connect(an);
      this.meter = { an, buf: new Float32Array(METER_FFT), level: 0, at: this.ctx.currentTime };
    }
    const m = this.meter;
    let sum = 0;
    if (m.an.getFloatTimeDomainData) {
      m.an.getFloatTimeDomainData(m.buf);
      for (let i = 0; i < m.buf.length; i++) sum += m.buf[i] * m.buf[i];
    }
    const rms = Math.sqrt(sum / m.buf.length);
    const db = rms > 0 ? 20 * Math.log10(rms) : -Infinity;
    const now = Math.max(0, Math.min(1, (db - METER_FLOOR_DB) / -METER_FLOOR_DB));
    const t = this.ctx.currentTime;
    const dt = Math.max(0, t - m.at);
    m.at = t;
    m.level = now >= m.level ? m.level + (now - m.level) * Math.min(1, dt / METER_RISE_S + 0.5) : m.level + (now - m.level) * Math.min(1, dt / METER_FALL_S);
    return Number.isFinite(m.level) ? m.level : 0;
  }

  /** D216: the player's own notes' level (1: as they are). */
  readonly mine: GainNode;
  /** D1223: CLEAR VOICE now (null: off, the player's bus exactly as before), and its copies (the bus's, each lane's). */
  private clear: ClearSpec | null = null;
  private clears = new Map<AudioNode, { chain: ClearChain; dest: AudioNode }>();
  /** D1223: where a copy of the player's bus joins `dest`: through CLEAR VOICE's chain while it is on. */
  private clearInto(src: AudioNode, dest: AudioNode): AudioNode {
    if (!this.clear) return dest;
    const c = clearChain(this.ctx, dest);
    c.set(this.clear);
    this.clears.set(src, { chain: c, dest });
    return c.input;
  }
  /**
   * D1223, CLEAR VOICE: the player's own line a little more distinct (chip/player-clear.ts), set before a run and from the
   * pause; `lowest`, the player's seat is the piece's lowest line (no low shelf). Null: off (the bus rewired as it was).
   */
  setClear(spec: ClearSpec | null, lowest = false) {
    const s = spec ? clearFor(spec, lowest, this.phone) : null;
    if (s && this.clear) {
      this.clear = s;
      for (const { chain } of this.clears.values()) chain.set(s);
      return;
    }
    if (!s && !this.clear) return;
    const pairs: [AudioNode, AudioNode][] = [[this.mine, this.bandIn], ...[...this.laneMine].map(([lane, m]) => [m, lane] as [AudioNode, AudioNode])];
    for (const [src, dest] of pairs) {
      src.disconnect();
      const was = this.clears.get(src);
      if (was) was.chain.disconnect(), this.clears.delete(src);
      this.clear = s;
      src.connect(this.clearInto(src, dest));
    }
    this.clear = s;
  }
  /** D1223: CLEAR VOICE's treatment now (null: off). */
  get clearNow(): ClearSpec | null {
    return this.clear;
  }
  /** D215: where a recording joins the sound (past the room and the compressor). */
  readonly recIn: GainNode;
  /**
   * Where a note joins the sound: the player's own (lead) through their level, the others straight to the master. D540: a
   * band's note into its patch's lane of the band's chain (Patch.lane, Preset.lanes), the player's through the lane's
   * own copy of their level.
   */
  busOf(p: Play, pt?: Patch | null, midi?: number): AudioNode {
    if (p.into) return p.into;
    // Atlas LISTEN's mixer: a band note of voice v through that voice's strip (only while the mixer is off its default).
    if (p.mixVoice !== undefined && mixerActive()) return this.stripFor(p.mixVoice, this.busOfRoom(p, pt, midi)).input;
    return this.busOfRoom(p, pt, midi);
  }
  private busOfRoom(p: Play, pt?: Patch | null, midi?: number): AudioNode {
    // D1750 (MECH.bandRoom): a band note through its register's room gain, the player's through the presence dip.
    if (MECH.bandRoom && midi !== undefined) {
      const to = this.busOfPlain(p, pt);
      return !p.lead || p.asBand ? this.roomMaker.band(to, midi) : this.roomMaker.lead(to);
    }
    return this.busOfPlain(p, pt);
  }
  /** Atlas LISTEN's mixer: one strip per (voice, destination), made at first use. */
  readonly strips = new Map<number, Map<AudioNode, StripNode>>();
  private mixOff: (() => void) | null = null;
  stripFor(v: number, to: AudioNode): StripNode {
    let m = this.strips.get(v);
    if (!m) this.strips.set(v, (m = new Map()));
    let st = m.get(to);
    if (!st) {
      m.set(to, (st = new StripNode(this.ctx, v, to)));
      this.mixOff ??= onMixer(() => {
        const t = this.ctx.currentTime;
        for (const mm of this.strips.values()) for (const x of mm.values()) x.sync(t);
      });
    }
    return st;
  }
  /** The loudest strip peak of voice v (-1: the drums), 0..1, for the meter. */
  meterOf(v: number): number {
    let m = 0;
    for (const x of this.strips.get(v)?.values() ?? []) m = Math.max(m, x.peak());
    return m;
  }
  /** Where a drum hit joins: the master, or (mixer off its default) the drums' strip. */
  drumOut(): AudioNode {
    return mixerActive() ? this.stripFor(DRUMS, this.master).input : this.master;
  }
  /** D1750: THE BAND MAKES ROOM's controller (room-make.ts), this chip's own. */
  readonly roomMaker: BandRoom;
  private busOfPlain(p: Play, pt?: Patch | null): AudioNode {
    const lane = this.chain && pt ? this.laneOf(pt) : null;
    if (lane) {
      if (!p.lead || p.asBand) return lane;
      let m = this.laneMine.get(lane);
      if (!m) {
        m = this.ctx.createGain();
        // D1223: CLEAR VOICE on this lane's copy of the player's bus too.
        m.connect(this.clearInto(m, lane));
        this.laneMine.set(lane, m);
        this.chain!.nodes.push(m);
      }
      m.gain.value = this.mine.gain.value;
      return m;
    }
    return p.lead && !p.asBand ? this.mine : this.bus;
  }
  /** D540: the band's chain playing now (a band preset's `chain`), built at its first note; its lanes' copies of `mine`. */
  chain: BandChain | null = null;
  laneMine = new Map<AudioNode, GainNode>();
  /** D540: where every note joins (the master, or the chain's input). */
  bandIn: GainNode;
  /** D540: a patch's lane in the preset now (Preset.lanes by its id, else Patch.lane). */
  private laneOf(pt: Patch): AudioNode | null {
    const pr = preset();
    let name = pt.lane;
    if (pr.lanes) for (const [id, l] of Object.entries(pr.lanes)) if (PATCHES[id as keyof typeof PATCHES] === pt) name = l;
    return this.chain?.lane(name) ?? null;
  }
  /** D540: the band chain the preset now asks for, built or taken down (its tail let ring out, then disconnected). */
  private bandChain() {
    return bandChain(this);
  }
  /** D1010: the sound's own top (Preset.top) now, 0 for none; its lowpass, made the first time a sound asks for one. */
  topHz = 0;
  top: BiquadFilterNode | null = null;

  /** Where a voice of one's own joins the sound (the testbench's instruments, D170). */
  get input(): AudioNode {
    return this.bus;
  }

  /** A pulse of the given duty (as on the NES), built once. */
  wave(timbre: Timbre): PeriodicWave | "triangle" {
    if (timbre === "triangle") return "triangle";
    let w = this.waves.get(timbre);
    if (!w) {
      const duty = timbre === "pulse12" ? 0.125 : timbre === "pulse25" ? 0.25 : 0.5;
      const N = 48;
      const real = new Float32Array(N);
      const imag = new Float32Array(N);
      for (let n = 1; n < N; n++) imag[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
      w = this.ctx.createPeriodicWave(real, imag);
      this.waves.set(timbre, w);
    }
    return w;
  }

  /**
   * Call from a finished tap, a click or a key: browsers start audio only then. On an iPhone it also
   * starts a silent looping <audio>, which moves the page's sound to the media channel, so the ring/
   * silent switch does not mute the game (older iOS, without audioSession).
   */
  resume(): Promise<void> {
    if (!this.keepAlive && typeof Audio !== "undefined" && navigator.maxTouchPoints > 0) {
      try {
        const a = new Audio(silentWav());
        a.loop = true;
        a.setAttribute("playsinline", "");
        void a.play().catch(() => {});
        this.keepAlive = a;
      } catch {
        /* no <audio>: the switch may mute the game */
      }
    } else if (this.keepAlive?.paused) {
      // D191: iOS pauses it at an interruption (a call, Siri, the app in the background); played
      // again from the next gesture, or the switch would mute the game from then on.
      void this.keepAlive.play().catch(() => {});
    }
    return this.ctx.state === "running" ? Promise.resolve() : this.ctx.resume();
  }

  /** The audio clock as the ear hears it (the output's latency taken off), for drawing in sync. */
  heard(): number {
    return (this.smooth ? this.clock() : this.ctx.currentTime) - (this.lag ?? 0);
  }

  /**
   * D299: `heard()` on the smoothed clock (BLUETOOTH MODE sets it for its game). `currentTime` moves in
   * steps, one per block the system takes (larger and less regular on a Bluetooth route), so a picture
   * drawn from it each frame judders and a touch's time is off by up to a block.
   */
  smooth = false;
  private readonly smoothed = new SmoothClock();
  /** D299: the audio clock read smoothly (headphones.ts SmoothClock), for drawing and for timing touches. */
  clock(nowMs = performance.now()): number {
    return this.smoothed.read(this.ctx.currentTime, nowMs, this.ctx.state === "running");
  }

  /** A note from `at` for `dur` seconds; stop() cuts it short (the thumb let go). */
  /**
   * D252, the coupling (a prelude's LIFT, arc.ts): notes from `split` up doubled an octave above at `up`
   * (a 4′), notes below it an octave below at `down` (a 16′); 0 off. Set by the game as the music grows.
   */
  coupling = { up: 0, down: 0, split: 48 };

  /** D420: the organ notes sounding that a registration change reaches (the player's; every voice's under TUTTI). */
  private held: Held[] = [];
  private heldWatch: (() => void) | null = null;

  note(midi: number, at: number, dur: number, v: Voicing, p: Play = {}): Sounding {
    // D436: the sound's own level (Preset.gain, phoneGain: the quiet sounds matched), on every note.
    const pr = preset();
    const pg = (pr.gain ?? 1) * (this.phone ? (pr.phoneGain ?? 1) : 1);
    if (pg !== 1) v = { ...v, gain: v.gain * pg };
    // D631: the written pitch, on every patch (D504's compass no longer folds a note an octave nearer: trio.ts chooses the layout).
    midi = soundingPitch(v.patch, midi);
    const sd = this.noteNow(midi, at, dur, v, p);
    // D420: on the organ a registration changed under a held key reaches it (thumb pistons): the note kept to be taken up again.
    const id = preset().id;
    if (id !== "chamberOrgan" || p.couple === false || p.retake || !organPatchOf(v.patch)) return sd;
    const live = liveRegistration(id);
    if (!p.lead && !live.tutti) return sd;
    const h: Held = { midi, at, end: at + dur, v, p, sd, reg: bandRegistration(live, p), done: false };
    const now = this.ctx.currentTime;
    this.held = this.held.filter((x) => !x.done && x.end > now);
    this.held.push(h);
    this.heldWatch ??= onLiveRegistration((pid, reg) => {
      if (pid !== preset().id) return;
      const t = this.ctx.currentTime;
      this.held = this.held.filter((x) => !x.done && x.end > t);
      for (const x of this.held) {
        // A note scheduled ahead and not yet begun keeps what it was given (as every note did before; the lookahead is short).
        if (x.at > t) continue;
        const after = bandRegistration(reg, x.p);
        if (heldChange(pid, x.reg, after, x.v.patch, !!x.p.lead, x.midi)?.retake) this.retake(x);
        x.reg = after;
      }
    });
    return {
      stop: (t, how) => ((h.done = true), h.sd.stop(t, how)),
      bend: (c) => ((h.bend = c), h.sd.bend(c)),
      glide: sd.glide && ((m, tau, at) => ((h.midi = m), h.sd.glide?.(m, tau, at))),
      muffle: () => ((h.muffled = true), h.sd.muffle?.()),
      dyn: (l) => ((h.dyn = l), h.sd.dyn?.(l)),
      shape: (s) => ((h.shape = s), h.sd.shape?.(s)),
      trim: (l, a, u) => h.sd.trim?.(l, a, u),
      bow: (c) => h.sd.bow?.(c),
    };
  }

  /**
   * D420: a held organ note under its new registration: the old pipes let go (their short release), the
   * new registration's pipes speaking from now, joined (Play.retake: no new chiff), the thumb's bend,
   * the note's dynamic and shape carried over.
   */
  private retake(h: Held) {
    const now = this.ctx.currentTime;
    if (h.done || now >= h.end) return;
    h.sd.stop(now);
    const sd = this.noteNow(h.midi, now, h.end - now, h.v, { ...h.p, retake: true });
    if (h.bend) sd.bend(h.bend);
    if (h.dyn !== undefined) sd.dyn?.(h.dyn);
    if (h.shape !== undefined) sd.shape?.(h.shape);
    if (h.muffled) sd.muffle?.();
    h.sd = sd;
  }

  noteNow(midi: number, at: number, dur: number, v: Voicing, p: Play): Sounding {
    return noteNow(this, midi, at, dur, v, p);
  }

  /** D252: a note with the coupling's octave where it is on (a prelude's LIFT). */
  coupled(midi: number, at: number, dur: number, v: Voicing, p: Play): Sounding {
    const c = this.coupling;
    const g = p.couple === false ? 0 : midi >= c.split ? c.up : c.down;
    if (g > 0.01) {
      const main = this.single(midi, at, dur, v, p);
      const twin = this.single(midi >= c.split ? midi + 12 : midi - 12, at, dur, v, { ...p, couple: false, level: (p.level ?? 1) * g });
      return together([main, twin], midi >= c.split ? 12 : -12);
    }
    return this.single(midi, at, dur, v, p);
  }

  /**
   * TRIAL (sound.ts toneAll, EXPRESSIVE_ALL): a reading's planned level (dB) on a chip, console or synthesizer
   * made its tone, by family, through the touch's own parameters (touch-expr.ts landing at a strength moved
   * by dB / TONE_DB_SPAN): (D432: CLASSIC CHIP and GAME BOY now by Chip.stepped; the trials gave them the pulse width, 12.5, 25, 50% as p to f, and, louder, a
   * little vibrato); SID 64 its PWM width and its filter's cutoff; MEGA FM the FM index (×0.62-1.62); SWITCHED-ON
   * and TOMITA the filter's cutoff and its envelope's opening (Play.bright); SUPER 16-BIT, NOCTURNE 32-BIT and
   * TRACKER a brightness and the echo's send; BLEEPS AND BLOOPS the mallet's hardness. Its loudness a quarter of
   * the plan's (within ±2 dB). The player's note: its landing moved so (the touch kept); the band's: the plan's
   * dB alone (Play.vel, phrasing.ts) as a landing.
   */
  toned(midi: number, v: Voicing, p: Play): [Play, Voicing] {
    const id = preset().id;
    const kind = touchKind(id);
    const db = p.touch !== undefined ? p.lineDb : p.vel;
    if (!kind || db === undefined || !Number.isFinite(db)) return [p, v];
    const x = Math.max(0, Math.min(1, (p.touch ?? TOUCH_NEUTRAL) + db / TONE_DB_SPAN));
    const pt = v.patch ?? null;
    let q: Play = { ...p };
    // The band's level already carries its quarter (phrasing.ts); the player's line here.
    if (p.touch !== undefined) q.level = (p.level ?? 1) * 10 ** (toneLevelDb(db) / 20);
    if (kind === "chip" && !pt?.fm) q.vib = (q.vib ?? 0) + Math.max(0, Math.min(8, db)) * 1.2;
    if (id === "sid64") q.bright = BRIGHT_SPAN.chip * (x - 0.5);
    if (kind === "console") q.roomMul = (q.roomMul ?? 1) * Math.max(0.6, Math.min(1.5, 1 + db / 24));
    if (p.touch !== undefined) return [{ ...q, touch: x }, v];
    const l = landing(kind, x, midi, pt, !pt && v.timbre !== "triangle");
    for (const k of ["bright", "pw", "pwContinuous", "fmScale", "strike"] as const) if (l[k] !== undefined) (q as Record<string, unknown>)[k] = l[k];
    if (!pt && v.timbre !== "triangle" && l.pw !== undefined) v = { ...v, timbre: pulseWave(l.pw) };
    return [q, v];
  }

  /**
   * D432 (sound.ts STEPPED_SOUNDS): Busoni's planned level on CLASSIC CHIP and GAME BOY as a chip composer writes
   * it: the channel's volume step (chipVolume: the level quantised to the 4-bit register), the duty a step wider
   * at f and narrower at p (dutyStep: CLASSIC CHIP's pulse voicing, GAME BOY's pulse patches' Play.pw), and a
   * vibrato (VIB_F_CENTS) on a long note at f. The bass is left as it is (the triangle has no volume). The
   * band's notes' level (Play.vel) and the player's line (Play.lineDb), the player's own landing kept.
   */
  stepped(dur: number, v: Voicing, p: Play): [Play, Voicing] {
    const db = p.touch !== undefined ? p.lineDb : p.vel;
    if (db === undefined || !Number.isFinite(db) || v.bass) return [p, v];
    const q: Play = { ...p, level: (p.level ?? 1) * (chipVolume(db) / VOLUME_MID) };
    const pt = v.patch ?? null;
    if (!pt && v.timbre !== "triangle") v = { ...v, timbre: pulseWave(dutyStep(widthOf(v.timbre) ?? 0.25, db)) };
    else if (pt && !pt.pwm) {
      const w = pt.osc.find((o) => o.wave === "pulse12" || o.wave === "pulse25" || o.wave === "pulse50")?.wave;
      if (w) q.pw = dutyStep(q.pw ?? widthOf(w) ?? 0.25, db);
    }
    if (db >= DUTY_UP_DB && dur >= VIB_F_MIN_S) q.vib = Math.max(q.vib ?? 0, VIB_F_CENTS);
    return [q, v];
  }

  /**
   * D311: a landing turned into the note's attack (touch-expr.ts landing: the piano's layer and level,
   * the lute stop, the echo manual, the vowel, the pulse width, the FM index, the filter's brightness,
   * the mallet's hardness) and how it will answer a sideways move (`hold`). The brightness replaces the
   * touch's (D293 left it at the neutral dynamic's); the level and tone multiply and add.
   */
  landed(midi: number, v: Voicing, p: Play, own = p.touch): [Play, Voicing] {
    const kind = touchKind(preset().id);
    if (!kind) return [{ ...p, hold: "none" }, v];
    const pt = v.patch ?? null;
    const pulse = !pt && v.timbre !== "triangle";
    // D1061 (Play.guitar): a guitar's landing the pick's place (guitar.ts pickLanding), its sideways hold the bend (D1062, Sounding.bend).
    const gtr = !!p.guitar && isGuitarSample(pt?.sample);
    const l0 = gtr ? pickLanding(p.touch ?? TOUCH_NEUTRAL, { lineDb: p.lineDb, accentDb: p.accentDb }) : landing(kind, p.touch ?? TOUCH_NEUTRAL, midi, pt, pulse, { lineDb: p.lineDb, accentDb: p.accentDb, ...(p.hairpin ? { hairpin: true } : {}) });
    // D349: the pedal has no echo manual (an organist's feet stay on the one pedalboard); D511: the swell box's brightness it has.
    const l = kind === "organ" && isPedal(pt) ? (l0.tone ? { tone: l0.tone } : {}) : l0;
    const inst = pt?.sample ? SAMPLED[pt.sample] : null;
    const plucked = inst ? inst.plucked : pt ? pt.amp.s === 0 : false;
    const q: Play = { ...p, hold: gtr ? "bend" : p.hands ? "hands" : swayHold(kind, holdMode(kind, pt, plucked, preset().id)) };
    if (l.level !== undefined) q.level = (p.level ?? 1) * l.level;
    // D511: the landing's level on every offered sound (TOUCH_LEVEL_DB), from where the thumb landed (`own`: not moved by the reading's tone).
    const tl = touchLevelDb(preset().id, own ?? TOUCH_NEUTRAL);
    if (tl) q.level = (q.level ?? p.level ?? 1) * 10 ** (tl / 20);
    // TRIAL (sound.ts EXPRESSIVE_ALL): the reading's line level on a sustaining sound (the piano's own is in its landing, pianoDb).
    // (D503: JAZZ QUARTET's landing has the line's level in it, as the piano's.)
    if (kind !== "piano" && kind !== "jazz" && p.lineDb !== undefined && expressiveAll(preset().id)) q.level = (q.level ?? p.level ?? 1) * 10 ** (p.lineDb / 20);
    if (l.tone) q.tone = (p.tone ?? 0) + l.tone;
    if (l.bright !== undefined) q.bright = l.bright;
    // D385: the piano's colour by the level struck (the line's and the zone's), when the note has none of its own.
    if (l.vel !== undefined && p.vel === undefined) q.vel = l.vel + 20 * Math.log10(Math.max(1e-3, p.level ?? 1));
    for (const k of ["layer", "lp", "lute", "pw", "pwContinuous", "fmScale", "strike", "open", "echo", "soft", "brass", "pick"] as const) if (l[k] !== undefined) (q as Record<string, unknown>)[k] = l[k];
    // The classic chip: the pulse of that width (its level by the chip's own table: voiceNote).
    if (pulse && l.pw !== undefined) v = { ...v, timbre: pulseWave(l.pw) };
    return [q, v];
  }

  /**
   * D349, an organ's pipe (Patch.pipe): the note placed by its key in the case (the C side left of the
   * voice's place, the C♯ side right), its pipe a fixed fraction of a cent from true (by key: the same
   * pipe whoever plays it), on a phone the patch's upper ranks added; and a joined note's pipe speaking
   * anew (its own attack and chiff: another pipe; the organist's legato is in the release, Play.tie).
   */
  piped(midi: number, v: Voicing, pt: Patch, p: Play): [Voicing, Patch, Play] {
    const pp = pt.pipe!;
    const side = p.pipeSide ?? ((((midi % 12) + 12) % 12) % 2 === 0 ? -1 : 1);
    const h = Math.sin(midi * 12.9898 + 4.1414) * 43758.5453;
    const cents = ((h - Math.floor(h)) * 2 - 1) * pp.cents;
    const pt2 = this.phone && pp.phoneOsc ? { ...pt, osc: [...pt.osc, ...pp.phoneOsc] } : pt;
    return [{ ...v, pan: Math.max(-1, Math.min(1, v.pan + side * pp.case)) }, pt2, { ...p, legato: !!p.retake, detune: (p.detune ?? 0) + cents }];
  }

  /**
   * D357, a reed's body (Patch.reed): its formant (a peak), its compass (a low shelf at twice the note,
   * fuller low, thinner high) and, on a new note, the tongue's rattle (the level beaten by a square wave
   * for a moment). The gestures scaled by the reed's share of the chorus.
   */
  reedBody(src: AudioNode, r: NonNullable<Patch["reed"]>, f0: number, midi: number, t: number, joined: boolean, bag: Bag): AudioNode {
    const ctx = this.ctx;
    const k = r.share ?? 1;
    const pk = bag.add(ctx.createBiquadFilter());
    pk.type = "peaking";
    pk.frequency.value = r.formant;
    pk.Q.value = r.q;
    pk.gain.value = r.db * k;
    const sh = bag.add(ctx.createBiquadFilter());
    sh.type = "lowshelf";
    sh.frequency.value = Math.min(4000, f0 * 2);
    const x = Math.max(0, Math.min(1, (midi - 36) / 48));
    sh.gain.value = (r.compass.low + (r.compass.high - r.compass.low) * x) * k;
    let out: AudioNode = src.connect(pk).connect(sh);
    if (!joined && r.rattle.depth > 0) {
      const rg = bag.add(ctx.createGain());
      rg.gain.value = 1;
      const lfo = bag.src(ctx.createOscillator());
      lfo.type = "square";
      lfo.frequency.value = r.rattle.rate;
      const d = bag.add(ctx.createGain());
      d.gain.setValueAtTime((r.rattle.depth * k) / 2, t);
      d.gain.setTargetAtTime(0, t + 0.004, r.rattle.time / 3);
      lfo.connect(d).connect(rg.gain);
      lfo.start(t);
      halt(lfo, t + r.rattle.time * 1.5 + 0.02);
      out = out.connect(rg);
    }
    return out;
  }

  /** D1065: the feedback's tone: harmonic-rich (partials at 1/n^1.4), built once. */
  private fbWave: PeriodicWave | null = null;
  feedbackWave(): PeriodicWave {
    if (this.fbWave) return this.fbWave;
    const n = 14;
    const real = new Float32Array(n);
    const imag = new Float32Array(n);
    for (let k = 1; k < n; k++) imag[k] = 1 / k ** 1.4;
    return (this.fbWave = this.ctx.createPeriodicWave(real, imag));
  }
  /** D1065: the fuzz's and the boost's curves, built once. */
  private curves = new Map<string, Float32Array<ArrayBuffer>>();
  curveOf(drive: number, bias: number): Float32Array<ArrayBuffer> {
    const k = `${drive}:${bias}`;
    let c = this.curves.get(k);
    if (!c) this.curves.set(k, (c = fuzzCurve(drive, bias)));
    return c;
  }
  /**
   * D1061-D1065, a guitar note's own stage (Play.guitar; guitar.ts): `fbIn` where the amp's feedback joins the string; the pick's
   * place (a high shelf, the bridge's twang, the neck's warmth: pickTone; the middle no change); the snap (a high shelf at 0 dB,
   * raised by a hard pick, Sounding.guitar, and a pull-off's own); `acc` the hard pick's little accent; PSYCH's stompbox
   * (Play.guitar.stomp: the vibe's four swept phase stages, the fuzz's clip, on the fuzz guitar the treble boost), each levelled.
   */
  guitarStage(src: AudioNode, p: Play, pt: Patch, t: number, bag: Bag): { out: AudioNode; fbIn: GainNode; snap: BiquadFilterNode; acc: GainNode; oscs: AudioScheduledSourceNode[] } {
    return guitarStage(this, src, p, pt, t, bag);
  }

  /** D311: the player's note's expression stage: the landing's lowpass, and for holding a swell (messa di voce) or a wah's peak (at rest, none). */
  touchStage(src: AudioNode, p: Play, f0: number, bag: Bag): { out: AudioNode; messa?: GainNode; wah?: { node: BiquadFilterNode; f0: number }; breath?: { gain: GainNode; shelf: BiquadFilterNode }; bowed?: boolean } {
    return touchStage(this, src, p, f0, bag);
  }

  /** D311: the player's vibrato (in place of the voice's own): `base` cents after `delay`, its depth then the thumb's (vibDepth). */
  touchVibrato(params: AudioParam[], t: number, base: number, delay: number, rate: number, bag: Bag, lfos: AudioScheduledSourceNode[]): GainNode | null {
    if (!params.length) return null;
    const lfo = bag.src(this.ctx.createOscillator());
    lfos.push(lfo);
    lfo.frequency.value = rate;
    const depth = bag.add(this.ctx.createGain());
    depth.gain.setValueAtTime(0, t);
    if (base > 0) {
      depth.gain.setValueAtTime(0, t + delay);
      depth.gain.linearRampToValueAtTime(base, t + delay + 0.25);
    }
    lfo.connect(depth);
    for (const p of params) depth.connect(p);
    lfo.start(t);
    return depth;
  }

  /**
   * D1076: the organ's tremulant under the thumb's sway (shake-voice.ts "tremulant"): an LFO at the tremulant's rate shaking the
   * level about its own (the gain's mean stays 1) and the pitch a little, both at depth 0 until the thumb sways (touchShape).
   * Returns the chain's new end and the two depth gains; the LFO is for `lfos` (stopped with the note).
   */
  touchTremulant(src: AudioNode, t: number, bag: Bag): TremulantParts {
    const lfo = bag.src(this.ctx.createOscillator());
    lfo.frequency.value = TREMULANT_SWAY.rate;
    const amp = bag.add(this.ctx.createGain());
    const tg = bag.add(this.ctx.createGain());
    const pitch = bag.add(this.ctx.createGain());
    amp.gain.value = 0;
    tg.gain.value = 1;
    pitch.gain.value = 0;
    lfo.connect(amp).connect(tg.gain);
    lfo.connect(pitch);
    lfo.start(t);
    return { out: src.connect(tg), lfo, amp, pitch };
  }

  /** D311: a held note's answer to the thumb's sideways move (Sounding.shape), from the parts it has. */
  touchShape(parts: { messa?: GainNode; wah?: { node: BiquadFilterNode; f0: number }; vib?: { depth: GainNode; base: number; finger?: boolean; lip?: boolean }; tremulant?: { amp: GainNode; pitch: GainNode }; trem?: { lfo: OscillatorNode; rate: number }; breath?: { gain: GainNode; shelf: BiquadFilterNode }; bowed?: boolean; freeBreath?: { range: BreathRange; report?: (db: number) => void }; breathVib?: GainNode; swell?: boolean; blend?: { forte: GainNode; piano: GainNode; b0: number } }, live: () => boolean): (s: number) => void {
    const ctx = this.ctx;
    return (s: number) => {
      if (!live()) return;
      const now = ctx.currentTime;
      // D502: BACH BRASS's swell: its own range (±BRASS_SWELL_DB), the layers' crossfade following (brighter as it swells).
      if (parts.messa) parts.messa.gain.setTargetAtTime(parts.swell ? swellGain(s) : messaGain(s), now, TOUCH_TAU);
      if (parts.blend) {
        const mx = brassMix(swellBrass(parts.blend.b0, s));
        parts.blend.forte.gain.setTargetAtTime(mx.forte, now, TOUCH_TAU);
        parts.blend.piano.gain.setTargetAtTime(mx.piano, now, TOUCH_TAU);
      }
      if (parts.breath) {
        // D1751 (MECH.freeBreath): the winds' free breath, its level reported to THE BAND MAKES ROOM (D1750).
        const fr = parts.bowed ? undefined : parts.freeBreath;
        const fdb = fr ? freeBreathDb(fr.range, s) : 0;
        parts.breath.gain.gain.setTargetAtTime(parts.bowed ? bowGain(s) : fr ? 10 ** (fdb / 20) : breathGain(s), now, TOUCH_TAU);
        parts.breath.shelf.gain.setTargetAtTime(parts.bowed ? bowTone(s) : fr ? freeBreathTone(fr.range, s) : breathTone(s), now, TOUCH_TAU);
        fr?.report?.(fdb);
      }
      if (parts.breathVib) retarget(parts.breathVib.gain, breathVib(0, s), now);
      if (parts.wah) {
        const w = wahAt(s, parts.wah.f0);
        parts.wah.node.frequency.setTargetAtTime(w.hz, now, TOUCH_TAU);
        parts.wah.node.gain.setTargetAtTime(w.db, now, TOUCH_TAU);
      }
      if (parts.vib) retarget(parts.vib.depth.gain, parts.vib.lip ? lipVib(s) : parts.vib.finger ? fingerVib(s) : vibDepth(parts.vib.base, s), now);
      // D1076: the organ's tremulant brought in by the sway (the level shaken about its own, a slight pitch wobble with it).
      if (parts.tremulant) {
        const k = tremulantAt(s);
        parts.tremulant.amp.gain.setTargetAtTime(TREMULANT_SWAY.depth * 0.5 * k, now, TOUCH_TAU);
        parts.tremulant.pitch.gain.setTargetAtTime(TREMULANT_SWAY.cents * k, now, TOUCH_TAU);
      }
      if (parts.trem) parts.trem.lfo.frequency.setTargetAtTime(tremRate(parts.trem.rate, s), now, TOUCH_TAU);
    };
  }

  single(midi: number, at: number, dur: number, v: Voicing, p: Play): Sounding {
    // D210: within the cap (the oldest let go first), and every node disconnected once the note has ended.
    const t = Math.max(at, this.ctx.currentTime);
    this.makeRoom(t);
    this.sweep();
    const bag = Bag.of("voice");
    let sd: Sounding;
    try {
      this.period();
      sd = this.voiceNote(midi, at, dur, v, p, bag);
    } catch {
      // D211: one note's failure is never the others' (the scheduler goes on to the next).
      this.failed++;
      // D345: and what it had built is let go (a source never started never reports an end).
      bag.release();
      return { stop: () => {}, bend: () => {} };
    }
    if (bag.done) return sd;
    // D211: a note counts against the cap only until its written end (and a moment of its tail), not
    // until its nodes report their end: where a browser is slow to report it (or never does), the
    // count grew past the cap and every new note cut the oldest still sounding: the long notes of
    // the other voices went silent and the fugue sounded as if on one monophonic instrument.
    const entry: Live = { at: t, end: Math.max(t, at + dur), until: Math.max(t, at + dur) + 0.4, lead: !!p.lead, stolen: false, sd, w: bag.weight, ...(p.spare ? { spare: p.spare } : {}) };
    this.voices.push(entry);
    bag.onDone = () => {
      const i = this.voices.indexOf(entry);
      if (i >= 0) this.voices.splice(i, 1);
    };
    const stop = sd.stop;
    sd.stop = (when?: number, how?: GiveWay) => {
      entry.until = Math.min(entry.until, (when ?? this.ctx.currentTime) + 0.4);
      stop(when, how);
    };
    return sd;
  }

  private sweptAt = -Infinity;
  /** D345: every sound past its own schedule let go, reported ended or not (Bag.sweep), twice a second at most. */
  sweep() {
    const now = this.ctx.currentTime;
    if (now - this.sweptAt < SWEEP_EVERY_S) return;
    this.sweptAt = now;
    Bag.sweep(this.ctx);
  }

  /** D210: the notes sounding (not let go to make room, not past their end). */
  sounding(t = this.ctx.currentTime): number {
    let n = 0;
    for (const v of this.voices) if (!v.stolen && v.until > t) n += v.w;
    return n;
  }

  /**
   * D2081: the cap counts only the notes already started at `t` (and only they can be let go): the band's notes are
   * scheduled up to half a second ahead, and a note still to start is not sounding, so it takes no room from one that is (nor is it cut
   * before it begins). On for the staged sound alone (ORCHESTRA & ORGAN, set by ProtoGame); every other sound keeps the count it had.
   */
  startedCap = false;
  private startedAt(t: number): number {
    let n = 0;
    for (const v of this.voices) if (!v.stolen && v.at <= t && v.until > t) n += v.w;
    return n;
  }

  /**
   * D213: the subject's high shelf (Play.tone, dB) and its crisp attack (Play.crisp: the shelf lifted a
   * few dB more for the first 50 ms), one filter; none when neither is asked for.
   */
  shelf(src: AudioNode, hzAt: number, t: number, db: number, crisp: number, bag: Bag): AudioNode {
    if (!db && !crisp) return src;
    const sh = bag.add(this.ctx.createBiquadFilter());
    sh.type = "highshelf";
    sh.frequency.value = hzAt;
    if (crisp > 0) {
      sh.gain.setValueAtTime(db + crisp * 6, t);
      sh.gain.setTargetAtTime(db, t + 0.004, 0.045);
    } else sh.gain.value = db;
    return src.connect(sh);
  }
  /** D213: a vibrato of `cents` on the pitches given, after a moment (Play.vib); two nodes, stopped with the note. */
  vibrato(params: AudioParam[], t: number, end: number, cents: number, bag: Bag, lfos: AudioScheduledSourceNode[]) {
    if (!cents || !params.length || end - t < 0.3) return;
    const lfo = bag.src(this.ctx.createOscillator());
    lfos.push(lfo);
    lfo.frequency.value = 5.3;
    const depth = bag.add(this.ctx.createGain());
    depth.gain.setValueAtTime(0, t);
    depth.gain.setValueAtTime(0, t + 0.15);
    depth.gain.linearRampToValueAtTime(cents, t + 0.4);
    lfo.connect(depth);
    for (const p of params) depth.connect(p);
    lfo.start(t);
  }
  /** D213: a note's own send to the room (Play.room), one gain. */
  send(from: AudioNode, amount: number | undefined, bag: Bag) {
    if (!amount) return;
    const g = bag.add(this.ctx.createGain());
    g.gain.value = amount;
    // D339: where the shared room is off (a preset with its own reverb, as the piano's salon), into that reverb.
    from.connect(g).connect((this.dry ? this.fxInput() : null) ?? this.roomIn);
  }

  /** D297: a note's send to its preset's own effect (Patch.send), one gain; nothing where the preset has none. */
  fxSend(from: AudioNode, amount: number | undefined, bag: Bag): GainNode | null {
    if (!amount) return null;
    const into = this.fxInput();
    if (!into) return null;
    const g = bag.add(this.ctx.createGain());
    g.gain.value = amount;
    from.connect(g).connect(into);
    return g;
  }

  /** D297: the period presets' effect now (Preset.fx), built at its first note, its nodes (the input first, the return last). */
  fx: { kind: FxKind; nodes: AudioNode[]; room: RoomId | null; seconds: number; ir?: boolean } | null = null;
  /** D297: whether the shared room is off (a preset with `room: 0`). */
  private dry = false;
  /**
   * D297, at every note: the period presets' state set from the preset now. A preset with `room: 0`
   * plays without the shared room (its input unwired: the convolver idles); the effect of another
   * preset is taken down (its nodes disconnected) once a note of a preset without it is played.
   */
  private period() {
    const pr = preset();
    this.bandChain();
    const dry = pr.room === 0;
    if (dry !== this.dry) {
      this.dry = dry;
      const t = this.ctx.currentTime;
      this.wet.gain.cancelScheduledValues(t);
      this.wet.gain.setValueAtTime(dry ? 0 : 0.16, t);
      this.roomGoal = NaN;
      if (dry) this.master.disconnect(this.room);
      else this.master.connect(this.room);
    }
    if (this.fx && this.fx.kind !== pr.fx) {
      for (const n of this.fx.nodes)
        try {
          n.disconnect();
        } catch {
          /* already */
        }
      this.fx = null;
    } else if (this.fx && (this.fx.room !== roomOf(pr.id) || !!this.fx.ir !== irReady(pr.ir))) {
      // D1319: or the sound's recorded room arrived (Preset.ir): the effect built again on it, the old one's tail left to ring.
      // D357: another ROOM: no new sound into the old one, its tail left to ring out, then taken down.
      const old = this.fx;
      this.fx = null;
      const t = this.ctx.currentTime;
      const input = old.nodes[0] as GainNode;
      input.gain.setTargetAtTime(0, t, 0.01);
      setTimeout(() => {
        for (const n of old.nodes)
          try {
            n.disconnect();
          } catch {
            /* already */
          }
      }, (old.seconds + 0.5) * 1000);
    }
  }

  /** D297: the input of the preset's own effect (built once, kept while the preset plays), or null. */
  private fxInput(): AudioNode | null {
    return fxInput(this);
  }

  /** D302, MEGA FM: a modulator fed back on itself by `fb` (sin(x + fb·sin(x + fb·sin x)): the YM2612's operator feedback, nearer a sawtooth as fb grows), built once per amount. */
  feedback(fb: number): PeriodicWave {
    const key = `fb${fb}`;
    let pw = this.waves.get(key);
    if (!pw) {
      const { real, imag } = harmonicsOf((x) => Math.sin(2 * Math.PI * x + fb * Math.sin(2 * Math.PI * x + fb * Math.sin(2 * Math.PI * x))));
      pw = this.ctx.createPeriodicWave(real, imag);
      this.waves.set(key, pw);
    }
    return pw;
  }

  /** D297: a staircase of 2^bits levels over -1..1 for a WaveShaper (Patch.bits), built once per depth. */
  private stairCurves = new Map<number, Float32Array<ArrayBuffer>>();
  stairs(bits: number): Float32Array<ArrayBuffer> {
    let c = this.stairCurves.get(bits);
    if (!c) this.stairCurves.set(bits, (c = stairCurve(bits)));
    return c;
  }

  /** D210: at the cap, the oldest notes (never the player's own) let go at `t`, quickly. */
  private makeRoom(t: number) {
    // Entries long past their end (their end never reported) are forgotten.
    if (this.voices.length > 4 * this.cap) this.voices = this.voices.filter((v) => v.until > t - 2);
    const sk = this.startedCap;
    let n = sk ? this.startedAt(t) : this.sounding(t);
    while (n >= this.cap) {
      let old: Live | null = null;
      // D1164: first a note already past its written end (in its release, counted 0.4 s on), the oldest: never a note still sounding while one is only ringing out.
      for (const v of this.voices) if (!v.stolen && !v.lead && (!sk || v.at <= t) && v.until > t && v.end <= t && (!old || v.at < old.at)) old = v;
      // D1088: a doubling instrument's note first (the oldest); D1096: then an accompanying instrument's in a big chorus (spare 1);
      // then the oldest of the others (a sung voice, the continuo), never the player's own.
      if (!old) for (const v of this.voices) if (!v.stolen && v.spare && (!sk || v.at <= t) && v.until > t && (!old || v.spare > old.spare! || (v.spare === old.spare && v.at < old.at))) old = v;
      if (!old) for (const v of this.voices) if (!v.stolen && !v.lead && (!sk || v.at <= t) && v.until > t && (!old || v.at < old.at)) old = v;
      if (!old) return;
      old.stolen = true;
      if (!old.spare) this.stolenOwn++;
      // D1270: a sung voice's or the continuo's note cut while it still sounds (not in its release): what the cap really costs.
      if (!old.spare && old.end > t) this.stolenSounding++;
      if (old.end > t) this.stolenAnySounding++;
      try {
        old.sd.stop(t);
      } catch {
        /* D211: never break off the new note */
      }
      this.stolen++;
      n -= old.w;
    }
  }

  private voiceNote(midi: number, at: number, dur: number, v: Voicing, p: Play, bag: Bag): Sounding {
    return voiceNote(this, midi, at, dur, v, p, bag);
  }

  /**
   * D190: load the recordings the ensemble needs for a piece: every voice's pitches, and the player's
   * own an octave either side (ORGANO PLENO). A phone keeps less (sampled.ts BUDGET). Notes played
   * before their recording arrives are synthesized. D2172: answers with the sets that could not be had (sampled.ts missingSets).
   */
  prepare(pitches: number[], lead: number[] = [], opening?: Opening): Promise<string[]> {
    // D1170: SWITCHED-ON's analog filters (an audio worklet) loaded where the sound has hands (used only under MECH.synth).
    const vcf = HANDS_OF[preset().id] ? vcfLoad(this.ctx) : Promise.resolve(false);
    const phone = typeof navigator !== "undefined" && navigator.maxTouchPoints > 0;
    // D578: a piece's own line-up on the sound (Preset.pieces) before its recordings are planned (its own alone loaded);
    // another piece's let go.
    if (opening?.piece) {
      const own = pieceLineUp(preset().id, { id: opening.piece, voices: { length: opening.count } as unknown[] }, opening.seats);
      if (own) setPieceLayout(own);
      else if (pieceLayoutNow()?.only) setPieceLayout(null);
      this.pieceLevel({ id: opening.piece });
    }
    // D1273: a singer's vowel sets only for the vowels this piece sings.
    setVowelsWanted(opening?.vowels);
    const plans = soundPlans(pitches, lead, backingOn() ? this.drumStyle() : null, opening);
    const staged = plans.map((plan) => loadPlanStaged(this.ctx, plan, phone));
    // D542: the opening's zones (the first bars' recordings) awaited apart: the first notes with real samples.
    this.openingReady = Promise.all(staged.map((x) => x.first)).then(() => {});
    // D1273: the singers' recorded consonants, for a sound with singers who sing the words (Patch.vox).
    const cons = [...new Set(Object.values(PATCHES).filter((pt) => pt.vox && pt.sample && SAMPLED[pt.sample as keyof typeof SAMPLED]?.cons).map((pt) => SAMPLED[pt.sample as keyof typeof SAMPLED].cons!))];
    const wantCons = (preset()?.slots ?? []).some((id) => !!id && !!(PATCHES[id as keyof typeof PATCHES] as Patch | null | undefined)?.vox);
    return Promise.all([...staged.map((x) => x.all), vcf, ...(wantCons ? cons.map((f) => loadConsCuts(this.ctx, f)) : [])]).then(() => [...new Set(plans.flatMap(missingSets))]);
  }
  /** D542: the last prepare's opening zones loaded (resolved at once where no `opening` was given). */
  openingReady: Promise<void> = Promise.resolve();

  /**
   * The recording to play for pitch `m` of a set: its own if loaded (else asked for), or the nearest loaded within
   * MAX_SHIFT_ANY, retuned. D505: it took the nearest loaded within an octave: the harpsichord's 4' (and second 8')
   * choir could read a string up to twelve semitones fast, a glassy ring an octave over the note.
   */
  nearestLoaded(set: string, m: number): { set: string; m: number; rec: Loaded } | null {
    const own = nearestSample(set, m);
    if (own === null || Math.abs(own - m) > 2) return null;
    const rec = loaded(set, own);
    if (rec) return { set, m: own, rec };
    loadOne(this.ctx, set, own);
    const alt = nearestSample(set, m, (x) => loadedMidis(set).includes(x) && Math.abs(x - m) <= MAX_SHIFT_ANY);
    const altRec = alt === null ? undefined : loaded(set, alt);
    return alt !== null && altRec ? { set, m: alt, rec: altRec } : null;
  }

  /**
   * D313, SOLO VOICES (sampled.ts Bake.chain): a note longer than its recording is not looped (D305's
   * 2 s loop, heard again and again, was the owner's "copy paste") but goes on with passages of the same
   * recording from places within its steady stretch `chain` that differ each time (a hash of the note's
   * pitch and time, so a render repeats), each crossfaded into the one before over CHAIN.xf before the
   * one before runs out (its rate allowing for a bend of 150 cents). A held straight tone is nearly
   * periodic, so two passages of it are correlated by their phase (D313 measured the sine law swelling
   * and sagging a crossfade by up to ±3 dB: a slow tremolo): each passage starts where its waveform
   * best matches the outgoing one's (`align`, within one period of the place drawn), and the crossfade's
   * gains are held to constant power for the two passages' correlation measured at each of its points
   * (`rho`; the recording's own samples); the first passage's place allows for the syllable's scoop or
   * glide (`scoop`: s of the recording gained or lost by it, scoopShift). Two nodes a passage (a source and its gain), only past the
   * recording's length (in the fugues 1% of notes outlast 3 s); after CHAIN.max passages the last loops.
   */
  chainOn(first: AudioBufferSourceNode, g0: GainNode, gain: number, r: Loaded, chain: [number, number], t: number, from: number, until: number, midi: number, fileHz: number, scoop: number, out: AudioNode, bag: Bag, add: (s: AudioBufferSourceNode) => void) {
    return chainOn(this, first, g0, gain, r, chain, t, from, until, midi, fileHz, scoop, out, bag, add);
  }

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
  sampledNote(midi: number, at: number, dur: number, v: Voicing, pt: Patch, p: Play, inst: SampledInstrument, set: string, near: number, rec: Loaded, bag: Bag): Sounding {
    return sampledNote(this, midi, at, dur, v, pt, p, inst, set, near, rec, bag);
  }

  /** An oscillator of a wave (D177): the native shapes, the NES pulses, and three of our own. */
  osc(w: Wave): OscillatorNode {
    const o = this.ctx.createOscillator();
    if (w === "saw") o.type = "sawtooth";
    else if (w === "square" || w === "triangle" || w === "sine") o.type = w;
    else if (w === "pulse12" || w === "pulse25" || w === "pulse50") o.setPeriodicWave(this.wave(w) as PeriodicWave);
    else if (isShaped(w)) o.setPeriodicWave(this.shaped(w));
    else o.setPeriodicWave(this.custom(w));
    return o;
  }

  /** D209: a console's wave shape (the NES triangle's stair, a Game Boy wave sample, the VRC6 saw, FM), built once. */
  private shaped(w: ShapedWave): PeriodicWave {
    let pw = this.waves.get(w);
    if (!pw) {
      const { real, imag } = harmonicsOf(SHAPES[w]);
      pw = this.ctx.createPeriodicWave(real, imag);
      this.waves.set(w, pw);
    }
    return pw;
  }

  /** The organ (drawbars 8', 4', 2 2/3', 2'), the reed (strong odd and some even partials, nasal), the bell (inharmonic-ish upper partials). */
  private custom(w: "organ" | "reed" | "bell"): PeriodicWave {
    let pw = this.waves.get(w);
    if (pw) return pw;
    const amps: Record<string, number[]> = {
      organ: [0, 1, 0.8, 0.6, 0.5, 0, 0.3, 0, 0.25],
      reed: [0, 1, 0.35, 0.8, 0.3, 0.6, 0.25, 0.45, 0.2, 0.3, 0.15, 0.2],
      bell: [0, 1, 0, 0, 0.5, 0, 0, 0.35, 0, 0, 0.2, 0, 0.15],
    };
    const a = amps[w];
    const real = new Float32Array(a.length);
    const imag = new Float32Array(a);
    pw = this.ctx.createPeriodicWave(real, imag);
    this.waves.set(w, pw);
    return pw;
  }

  private noiseBuf: AudioBuffer | null = null;
  noise(): AudioBufferSourceNode {
    if (!this.noiseBuf) {
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      let seed = 99;
      for (let i = 0; i < len; i++) d[i] = (((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1);
    }
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuf;
    n.loop = true;
    return n;
  }

  /**
   * A note on an instrument of the ensemble (D177): its oscillators, breath, drive, filter (or vowel),
   * envelope, vibrato and tremolo; shaped by the touch (brightness, a soft or accented attack, level).
   */
  patchNote(midi: number, at: number, dur: number, v: Voicing, pt: Patch, p: Play, bag: Bag): Sounding {
    return patchNote(this, midi, at, dur, v, pt, p, bag);
  }

  /**
   * D302, VOCAL SYNTH: a sung note (Patch.sing; sound.ts Sing, VOWELS, CONSONANTS): the glottal source
   * and breath through five formant band-passes in parallel, a new syllable's consonant (the formants
   * moving from the consonant's into the vowel's, a burst or a murmur), the pitch's scoop and overshoot
   * at the onset (or, joined, its glide from the note before: the vowel goes on, no consonant), the
   * late vibrato, the fall at a phrase's end; the bright "ring" a lift at 3 kHz. About 23 nodes a
   * note (two sources and an LFO).
   */
  singNote(midi: number, at: number, dur: number, v: Voicing, pt: Patch, p: Play, bag: Bag): Sounding {
    return singNote(this, midi, at, dur, v, pt, p, bag);
  }

  /**
   * D179, the swoosh: a note flicked upwards as it is let go flies up (its pitch an octave higher, a
   * filter opening, a breath of air) and comes down bouncing, quicker and quicker, softer and softer,
   * like a ping-pong ball settling, but faster.
   */
  swoosh(midi: number, v: Voicing, level = 1) {
    return swoosh(this, midi, v, level);
  }

  /** The rhythm section (D177; D181): a synthesized kit (a band's, a console's, an analog machine's), quiet under the music. */
  drum(d: Drum, at: number, vel: number, kit: Kit = "acoustic", gain = 1, low = 0) {
    return drum(this, d, at, vel, kit, gain, low);
  }

  /**
   * The rhythm section's hits for one beat (the ensemble's groove), scheduled at `at`, a beat lasting
   * `beatS` seconds. D482: D186's layers that grew with the player's run (shaker, clap, kick) gone.
   */
  groove(at: number, beatS: number, b: number, bar: number, per: number, compound: boolean, cx?: GrooveContext) {
    const was = Bag.tag;
    Bag.tag = "drum";
    try {
      return groove(this, at, beatS, b, bar, per, compound, cx);
    } finally {
      Bag.tag = was;
    }
  }
  /** D-seek: the drummer's strokes still scheduled (or ringing) stopped: a jump of LISTEN, the output closed (and the notes scheduled ahead with them). */
  cutDrums(): number {
    return Bag.cut(this.ctx, "drum") + Bag.cut(this.ctx, "voice");
  }

  /** D526: every stroke scheduled (the tests, and the studio's music events later: the tick and the velocity played). */
  readonly kitEvents: KitEvent[] = [];
  /**
   * D526, THE SINGLE CHOKE POINT: every drummer's every stroke (the library's styles, the bands' own drummers, CLASSIC
   * CHIP's loop; the rolls, fills and landings too) is scheduled here, with the fugue's tick it falls on, its time on the
   * audio clock and the velocity it is played at; `sound` then strikes it.
   */
  scheduleKitHit(e: KitEvent, sound: (when: number, vel: number) => void) {
    // D601: never over silence: no stroke before the fugue's first note (a style's bar begun before an upbeat subject:
    // I/3's kit, I/5's march struck alone a beat or more before the music; the drums sit under the band, and there is none).
    const f = this.drumF;
    if (f && e.tick < firstOnset(f) - 1) return;
    // D601: and under the band's texture: a stroke as soft as the voices sounding over the 400 ms after it are few (the
    // energy with the share of the voices sounding: one voice of four 6 dB under the four), none where none sounds.
    // The rolls' and fills' dense strokes a share under their written level, an accent at most ACCENT_MAX; past the last
    // chord's attack (and with it, but its accent) the drums let it ring (RING_SHARE).
    // D710: a piece that breaks off (Contrapunctus 14): no flourish where the text stops (no roll, fill, accent or landing in
    // its last bar, nothing past its last attack): the drums do not close what Bach did not.
    if (f && BREAKS_OFF.has(f.id)) {
      if (e.tick > lastOnset(f) + f.tpq / 4) return;
      if (e.tick >= (f.bars.at(-1)?.on ?? f.length) && (e.role === "roll" || e.role === "fill" || e.role === "accent" || e.role === "land")) return;
    }
    if (f) {
      let g = textureGain(f, e.tick);
      if (g <= 0) return;
      if (e.role === "roll" || e.role === "fill") g *= ROLL_SHARE;
      if (e.tick > lastOnset(f) + f.tpq / 4) {
        // past the last chord: only a roll dying under it (the timpani's), softly; no groove on a chord left to ring
        if (e.role !== "roll") return;
        g *= RING_SHARE;
      }
      else if (e.tick >= lastOnset(f) - 1 && e.role !== "accent") g *= RING_SHARE * RING_SHARE;
      let v = e.vel * g;
      if (e.role === "accent") v = Math.min(v, ACCENT_MAX);
      if (v !== e.vel) e = { ...e, vel: v };
    }
    this.kitEvents.push(e);
    if (this.kitEvents.length > 1024) this.kitEvents.splice(0, 512);
    sound(e.when, e.vel);
    // D536: the studio's live events (music-events.ts): the stroke as played, its level the velocity; a roll its length.
    if (musicLive()) {
      const kind = musicKindOf(e);
      if (kind) emitMusic({ tick: e.tick, kind, level: Math.max(0, Math.min(1, e.vel)), piece: e.piece, ...(e.dur !== undefined ? { dur: e.dur } : kind === "roll" ? { dur: 0 } : {}) });
    }
  }
  /**
   * D623, THE PILOT WORLDS' EFFECTS (world-sfx.ts): the game names the piece whose world its box shows (ProtoGame; null:
   * none, the tutorial's box, Kimiko's recording); each beat its effects falling in the beat are scheduled through
   * scheduleSfx. The swell is cut into the beats (each a piece of one noise, ramped beat to beat), so nothing outlasts
   * the schedule's horizon (a pause stops it within the beat).
   */
  world: { f: TouchFugue; shown: boolean } | null = null;
  worldFor(f: TouchFugue | null, shown = true) {
    this.world = f ? { f, shown } : null;
  }
  /** D623: every effect scheduled (the tests): its kind, tick, time, velocity as played (the swell: each beat's piece, its end's too). */
  readonly sfxEvents: SfxScheduled[] = [];
  worldBeat(at: number, beatS: number, cx: GrooveContext) {
    return worldBeat(this, at, beatS, cx);
  }
  /**
   * D623, THE EFFECTS' CHOKE POINT, beside the drums' (scheduleKitHit) with its thinning: none before the first note, none
   * past the last chord's attack (an effect never rings on it), at the band's texture over the 400 ms after it
   * (textureGain: none in a general rest).
   */
  scheduleSfx(e: SfxScheduled, sound: (e: SfxScheduled) => void) {
    const f = this.world?.f;
    if (!f) return;
    const g = sfxShare(f, e.tick);
    if (g <= 0 && !e.curves) return;
    if (e.curves && e.tps) {
      // D705: a flowing effect thinned point by point (a general rest inside the beat dips it to nothing).
      const tps = e.tps;
      const curves = e.curves.map((c, li) => {
        const r = e.res![li];
        const out = new Float32Array(c.length);
        for (let i = 0; i < c.length; i++) out[i] = c[i] * sfxShare(f, Math.min(e.end, e.tick + i * r * tps));
        return out;
      });
      e = { ...e, curves, vel: e.vel * g, vel1: e.vel1 * sfxShare(f, e.end) };
      if (curves.every((c) => c.every((x) => x <= 1e-5))) return;
    } else e = { ...e, vel: e.vel * g };
    if (e.vel <= 1e-4 && e.vel1 <= 1e-4 && !e.curves) return;
    this.sfxEvents.push(e);
    if (this.sfxEvents.length > 1024) this.sfxEvents.splice(0, 512);
    sound(e);
  }
  /** D623: the effects' own noise (7.3 s, not the drums' one-second loop: a swell's repeats unheard), made once. */
  sfxNoiseBuf: AudioBuffer | null = null;
  /** D624: the swell's noise read by the audio clock from its first beat's piece (so the beats' pieces are one noise). */
  swellAnchor: { since: number; at: number } | null = null;
  sfxNoise(): AudioBufferSourceNode {
    if (!this.sfxNoiseBuf) {
      const len = Math.round(this.ctx.sampleRate * 7.3);
      this.sfxNoiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.sfxNoiseBuf.getChannelData(0);
      let seed = 4242;
      for (let i = 0; i < len; i++) d[i] = ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    }
    const n = this.ctx.createBufferSource();
    n.buffer = this.sfxNoiseBuf;
    n.loop = true;
    return n;
  }
  /** D624-D627: an effect sounded (world-sfx.ts SFX_SOUND: noise through low-Q filters), into the master as the drums are. */
  sfxSound(e: SfxScheduled) {
    return sfxSound(this, e);
  }
  /** D643: the flowing effects' noise read on by the audio clock from each effect's first piece (one noise across its beats). */
  flowAnchor = new Map<string, number>();
  /**
   * D706, D644, D704-D706, THE SECOND BATCH's sounds (world-sfx.ts CURVE_SOUND): per layer the effects' noise through its low-Q filters,
   * its gain the layer's curve (a flowing effect's: the choke point's, warmed SWELL_WARM before the piece; a one-shot's: its
   * envelope times its textures, at the velocity played), into the master as the drums are.
   */
  curveSound(e: SfxScheduled) {
    return curveSound(this, e);
  }
  /** D536: the fugue's tick at a time on the audio clock (from the last beat the rhythm section was given), or null. */
  tickClock: { tick: number; at: number; tps: number } | null = null;
  tickAtTime(t: number): number | null {
    const c = this.tickClock;
    return c ? Math.round(c.tick + (t - c.at) * c.tps) : null;
  }
  /** D536: the registrations last heard (a key of the stops: the time last used), to report a change once. */
  private regSeen = new Map<string, number>();
  /** D536: a note's registration (the organ's, the harpsichord's), reported to the studio when it is new (not heard in REG_NEW_S). */
  noteRegistration(id: string, live: Registration, lead: boolean, at: number) {
    if (!musicLive()) return;
    const key = `${id}:${lead ? "L" : "B"}:${live.tutti ? "T" : ""}${live.stops ? live.stops.join("+") : "-"}`;
    const last = this.regSeen.get(key);
    this.regSeen.set(key, at);
    if (last !== undefined && at - last < REG_NEW_S) return;
    // The first registration of a run is no change.
    const first = ![...this.regSeen.entries()].some(([k, t]) => k !== key && k.startsWith(`${id}:${lead ? "L" : "B"}:`) && at - t < REG_NEW_S * 4);
    if (first) return;
    const tick = this.tickAtTime(at);
    if (tick !== null) emitMusic({ tick, kind: "registration", level: lead ? 1 : 0.6, piece: live.stops ? live.stops.join(" ") : live.tutti ? "tutti" : "default" });
  }

  /** D514: the piece the drums play for (set as a piece starts, proto-game.ts; else from the first beat's context). */
  drumF: TouchFugue | null = null;
  /** D514: the drums of a piece: its chosen drummer's recordings asked for now (when DRUMS is on), ahead of its first beat. */
  drumsFor(f: TouchFugue) {
    this.drumF = f;
    if (!backingOn()) return;
    for (const plan of drumFilesFor(drumStyleFor(f.id))) for (const m of plan.notes) loadOne(this.ctx, plan.set, m);
  }
  /** D514: the style the drums play now: for the piece playing, else the piece last chosen on the selection screen. */
  private drumStyle(): string | null {
    const id = this.drumF?.id ?? drumPiece();
    return id ? drumStyleFor(id) : null;
  }
  /** D514: the drum hits asked for (the tests: the style, the piece, its time, its level, a timpani's pitch). */
  readonly kitLog: { style: string; piece: KitPiece; at: number; vel: number; midi?: number }[] = [];
  /**
   * D514: one stroke of a drum preset: the synthesized kits (CHIP DRUMS on the console's kit, DRUM MACHINE on the analog
   * one, chip.ts drum: the backing's level and its cut under the bass), or a recording (the kit's piece at the layer of
   * its strength, evened by KIT_RMS; the timpani retuned to the key's tonic or dominant by rate) through the kit's way.
   */
  kit(style: string, h: KitHit, at: number) {
    return kit(this, style, h, at);
  }
  /**
   * D565: a synthesized layer under a style's kick or over its snare (drum-grids.ts `layer`): the kick's SUB (a sine from
   * 62 to 40 Hz) and its CLICK (the beater's tick, noise at 3-6 kHz and a 1.8 kHz blip), the snare's BODY (the shell's
   * thump, a triangle at 195 Hz falling) and its CRACK (noise at 3.5 kHz and a hiss over 6 kHz); behind the band as a
   * backing (the bass's room kept clear: BACKING_HIGHPASS_HZ, the sub's harmonics on a phone).
   */
  layer(what: "kick" | "snare", at: number, vel: number, gain: number) {
    return layer(this, what, at, vel, gain);
  }
  /**
   * D567-D572: the synthesized pieces of STOOGES (the temple blocks' wooden knock, the ratchet's click, the slapstick's
   * two boards, the whistle-like noise sweeps, the cartoon bonk) and of SWELL (mallets on the toms, a cymbal swelled with
   * mallets, a brush). All noise through filters or a membrane's thump: unpitched (the owner: "Percussion is unpitched").
   * `len` a swell's or a whistle's length (s).
   */
  toon(piece: KitPiece, at: number, vel: number, gain: number, len?: number) {
    return toon(this, piece, at, vel, gain, len);
  }
  /**
   * D514: a phone's speaker plays nothing under about 600 Hz: a low drum's harmonics made (a soft clip, as a phone's own
   * "bass enhancer" implies a fundamental it cannot play), kept between phoneLow.hp and .lp, added at `level` from
   * `from` into `to`. Above the speaker's floor only: through headphones the drum's own low end is as before.
   */
  lowHarmonics(bag: Bag, from: AudioNode, to: AudioNode, level: number) {
    const ctx = this.ctx;
    const L = KIT_DRUMS.phoneLow;
    const pre = bag.add(ctx.createGain());
    pre.gain.value = L.drive;
    const ws = bag.add(ctx.createWaveShaper());
    ws.curve = PHONE_LOW_CURVE;
    const bh = bag.add(ctx.createBiquadFilter());
    bh.type = "highpass";
    bh.frequency.value = L.hp;
    bh.Q.value = 0.7;
    const bl = bag.add(ctx.createBiquadFilter());
    bl.type = "lowpass";
    bl.frequency.value = L.lp;
    bl.Q.value = 0.7;
    const xg = bag.add(ctx.createGain());
    xg.gain.value = level / L.drive;
    from.connect(pre).connect(ws).connect(bh).connect(bl).connect(xg).connect(to);
  }
  /**
   * D645: a bass's harmonics on a phone (Patch.phoneExcite; D514's lowHarmonics for an instrument): the note's low band
   * (`from` through a lowpass at x.lp) driven through the soft clip, its new upper harmonics high-passed (2 poles at x.hp:
   * nothing of it under the small speaker's band), mixed in x.db under the note (`main`): the line's fundamentals, which
   * the speaker cannot give, implied by their harmonics where it can. A constant of the patch: the band's notes and the player's alike.
   */
  /** D365, D645: a phone's lift of a low instrument's upper partials (Patch.phoneLift: a high shelf, and a high-pass under them where `cut`). */
  phoneLift(bag: Bag, src: AudioNode, l: NonNullable<Patch["phoneLift"]>): AudioNode {
    const lift = bag.add(this.ctx.createBiquadFilter());
    lift.type = "highshelf";
    lift.frequency.value = l.hz;
    lift.gain.value = l.db;
    src = src.connect(lift);
    if (l.cut) {
      const cut = bag.add(this.ctx.createBiquadFilter());
      cut.type = "highpass";
      cut.frequency.value = l.cut;
      cut.Q.value = 0.7;
      src = src.connect(cut);
    }
    return src;
  }
  excite(bag: Bag, from: AudioNode, main: AudioNode, x: NonNullable<Patch["phoneExcite"]>): AudioNode {
    const ctx = this.ctx;
    const lp = bag.add(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.frequency.value = x.lp;
    lp.Q.value = 0.7071;
    const pre = bag.add(ctx.createGain());
    pre.gain.value = x.drive;
    const ws = bag.add(ctx.createWaveShaper());
    ws.curve = PHONE_LOW_CURVE;
    const hp1 = bag.add(ctx.createBiquadFilter());
    const hp2 = bag.add(ctx.createBiquadFilter());
    for (const h of [hp1, hp2]) ((h.type = "highpass"), (h.frequency.value = x.hp), (h.Q.value = 0.7071));
    const wet = bag.add(ctx.createGain());
    wet.gain.value = 10 ** (x.db / 20) / x.drive;
    const sum = bag.add(ctx.createGain());
    main.connect(sum);
    from.connect(lp).connect(pre).connect(ws).connect(hp1).connect(hp2).connect(wet).connect(sum);
    return sum;
  }
  /** D503: the brushes asked for (the tests: each piece, its time in the context's clock, its level). */
  readonly brushLog: { piece: string; at: number; vel: number; len?: number }[] = [];
  /** D503: where the stir and the flutter loops have got to (s into the recording): one brush going on, beat to beat. */
  private brushPos = { stir: 0, flutter: 0 };
  private brushRr = 0;
  /**
   * D503: one beat of JAZZ QUARTET's brushes (jazz-drums.ts brushBeat) on its recordings (sampled.ts BRUSH_FILES): the
   * taps, the ride and the foot struck; the stir and the flutter swept, each beat's stretch taken on from where the last
   * left off (one brush circling, one roll) and shaped by its swell, crossfaded 30 ms into the next. Behind the band
   * (JAZZ_DRUMS: seated behind, a little left; under 150 Hz nothing, the bass's room), in the club at a little of its send.
   */
  brushes(at: number, beatS: number, b: number, per: number, compound: boolean, cx?: GrooveContext, style = "brushes") {
    // D573: a fugue's own tailoring of the brushes (drum-tailor.ts: I/6's subject on the taps).
    const bb = tailorBrushes(cx?.piece ?? this.drumF, cx?.tick ?? 0, cx?.beat ?? 1, beatS, brushBeat(b, per, compound, cx?.tick ?? 0, cx?.beat ?? 1, cx?.fills ?? [], cx?.dynDb ?? 0, cx?.end ?? Infinity, beatS));
    const tk = (a: number) => (cx?.tick ?? 0) + a * (cx?.beat ?? 1);
    for (const h of bb.hits) this.scheduleKitHit({ voice: "brush", style, piece: h.piece, tick: tk(h.at), when: at + h.at * beatS, vel: h.vel, ...(h.role ? { role: h.role } : {}), ...(h.dur !== undefined ? { dur: h.dur } : {}) }, (w, v) => this.brushHit(h.piece, w, v));
    for (const s of bb.sweeps) this.scheduleKitHit({ voice: "sweep", style, piece: s.piece, tick: tk(s.at), when: at + s.at * beatS, vel: s.peak }, (w, v) => this.brushSweep({ ...s, peak: v }, w, s.len * beatS)); // D607: at the level the choke point gives it
  }

  /** D503: the brush kit's output for one sound: its level, its seat, the cut under the bass, and its share of the club. */
  private brushOut(bag: Bag, pan: number, kit: BrushKit = JAZZ_DRUMS, hpHz = kit.hp): AudioNode {
    const ctx = this.ctx;
    const hp = bag.add(ctx.createBiquadFilter());
    hp.type = "highpass";
    hp.frequency.value = hpHz;
    hp.Q.value = 0.7;
    const g = bag.add(ctx.createGain());
    g.gain.value = kit.level * (this.phone ? kit.phone : 1);
    hp.connect(g);
    let out: AudioNode = g;
    if (ctx.createStereoPanner) {
      const p = bag.add(ctx.createStereoPanner());
      p.pan.value = pan;
      out = g.connect(p);
    }
    out.connect(this.drumOut());
    this.fxSend(out, kit.send, bag);
    return hp;
  }

  private brushHit(piece: "tap" | "ride" | "foot", at: number, vel: number, kit: BrushKit = JAZZ_DRUMS) {
    this.brushLog.push({ piece, at, vel });
    if (this.brushLog.length > 512) this.brushLog.splice(0, 256);
    const ctx = this.ctx;
    const t = Math.max(at, ctx.currentTime);
    const rr = this.brushRr++ % 2;
    // The recording of that strength (its colour), its level set by `vel` (the recordings evened: BRUSH_RMS).
    const m = piece === "tap" ? BRUSH_FILES.tap[Math.min(3, Math.floor(vel / 0.22))][rr] : piece === "ride" ? BRUSH_FILES.ride[vel < 0.38 ? 0 : vel < 0.6 ? 1 : 2] : BRUSH_FILES.foot[vel < 0.42 ? 0 : 1][rr];
    const rec = loaded(BRUSH_SET, m);
    if (!rec) {
      loadOne(ctx, BRUSH_SET, m);
      return this.drum(piece === "tap" ? "brush" : piece === "ride" ? "ride" : "hat", t, vel * 0.6);
    }
    const bag = new Bag();
    const src = bag.src(ctx.createBufferSource());
    src.buffer = rec.buffer;
    const g = bag.add(ctx.createGain());
    g.gain.value = kit[piece] * vel * 10 ** ((JAZZ_DRUMS.ref - (BRUSH_RMS[m] ?? JAZZ_DRUMS.ref)) / 20);
    src.connect(g).connect(this.brushOut(bag, kit.pan[piece], kit));
    src.start(t, rec.onset);
    halt(src, t + (piece === "ride" ? 2.4 : 0.9));
  }

  private brushSweep(s: BrushSweep, at: number, len: number, kit: BrushKit = JAZZ_DRUMS) {
    this.brushLog.push({ piece: s.piece, at, vel: s.peak, len });
    if (this.brushLog.length > 512) this.brushLog.splice(0, 256);
    const ctx = this.ctx;
    const t = Math.max(at, ctx.currentTime);
    const m = BRUSH_FILES[s.piece][s.firm ? 1 : 0];
    const rec = loaded(BRUSH_SET, m);
    if (!rec) {
      loadOne(ctx, BRUSH_SET, m);
      if (s.piece === "flutter") this.drum("brush", t, s.peak * 0.5);
      return;
    }
    const xf = 0.03;
    const loopLen = (s.piece === "stir" ? 4 : 3) - 0.3;
    let pos = this.brushPos[s.piece];
    if (pos + len + xf > loopLen) pos = 0.05 + ((pos * 7.31) % 0.5);
    this.brushPos[s.piece] = pos + len;
    const bag = new Bag();
    const src = bag.src(ctx.createBufferSource());
    src.buffer = rec.buffer;
    const g = bag.add(ctx.createGain());
    const k = kit[s.piece] * 10 ** ((JAZZ_DRUMS.ref - (BRUSH_RMS[m] ?? JAZZ_DRUMS.ref)) / 20);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(k * s.from, t + xf);
    g.gain.linearRampToValueAtTime(k * s.peak, t + Math.max(xf * 1.5, s.peakAt * len));
    g.gain.linearRampToValueAtTime(k * s.to, t + len);
    g.gain.linearRampToValueAtTime(0, t + len + xf);
    src.connect(g).connect(this.brushOut(bag, kit.pan[s.piece], kit));
    src.start(t, pos);
    halt(src, t + len + xf + 0.01);
  }

  /** D520/D522: the percussion asked for (the tests: each piece, its time, its level). */
  readonly latinLog: { piece: LatinPiece; at: number; vel: number }[] = [];
  private latinRr = 0;
  /**
   * D520/D522: one beat of SALSA's or CHORINHO's percussion (latin-drums.ts latinBeat) on its recordings (sampled.ts
   * LATIN_FILES): each stroke the louder recording from LOUD_FROM, the round robins alternating, its level by `vel`; a
   * muted stroke (`damp`: the surdo's left hand, the pandeiro's thumb pressed) damped after that long. Seated by
   * LATIN_KIT, under its cut, in the band's room at a little of its send.
   */
  latin(band: LatinBand, at: number, beatS: number, cx: GrooveContext, style: string = band === "salsa" ? "salsa" : "choro") {
    // MECH.choroPerc (the game's "pandeiro", D1183): CHORINHO's real pandeiro (latin-drums.ts choroPulse).
    const opts = band === "chorinho" ? (CHORO_MODES[MECH.choroPerc] ?? CHORO_TODAY) : CHORO_TODAY;
    for (const h of latinBeat(band, cx.latin!, cx.tick, cx.beat, cx.dynDb ?? 0, beatS, opts)) {
      // D1184: the real tamborim's stroke muted (the finger behind the head) on a beat's second and fourth sixteenths, open elsewhere.
      const q = h.at * 4;
      const muted = Math.abs(q - Math.round(q)) < 0.2 && Math.round(q) % 2 !== 0;
      this.scheduleKitHit({ voice: "latin", style, piece: h.piece, tick: cx.tick + h.at * cx.beat, when: at + h.at * beatS, vel: h.vel, ...(h.role ? { role: h.role } : {}), ...(h.dur !== undefined ? { dur: h.dur } : {}) }, (w, v) => this.latinHit(h.piece, w, v, h.damp, LATIN_KIT.band[band], muted));
    }
  }

  private latinHit(piece: LatinPiece, at: number, vel: number, damp?: number, share = 1, muted = false) {
    this.latinLog.push({ piece, at, vel });
    if (this.latinLog.length > 1024) this.latinLog.splice(0, 512);
    const ctx = this.ctx;
    const t = Math.max(at, ctx.currentTime);
    // D1184 (MECH.choroTamborim "new", with the "pandeiro" percussion): the real tamborim, open or muted.
    const tamb = piece === "tamborim" && MECH.choroPerc === "pandeiro" && MECH.choroTamborim === "new";
    const layers = tamb ? TAMB_FILES[muted ? "muted" : "open"] : LATIN_FILES[piece];
    const row = layers[vel >= LOUD_FROM ? layers.length - 1 : 0];
    if (!row?.length) return;
    const m = row[this.latinRr++ % row.length];
    const rec = loaded(LATIN_SET, m);
    if (!rec) {
      loadOne(ctx, LATIN_SET, m);
      return;
    }
    const [lv, pan] = tamb ? TAMB_NEW : LATIN_KIT.pieces[piece];
    const bag = new Bag();
    const src = bag.src(ctx.createBufferSource());
    src.buffer = rec.buffer;
    const g = bag.add(ctx.createGain());
    // D1181: the "pandeiro" choice's balance (CHORO_ENSEMBLE: the pandeiro and the surdo under the band, the light parts heard).
    const ens = MECH.choroPerc === "pandeiro" ? CHORO_ENSEMBLE : undefined;
    const k = LATIN_KIT.level * (this.phone ? LATIN_KIT.phone : 1) * share * lv * vel * 10 ** ((ens?.db[piece] ?? 0) / 20);
    g.gain.setValueAtTime(k, t);
    if (damp) g.gain.setTargetAtTime(0, t + damp, 0.03);
    const hp = bag.add(ctx.createBiquadFilter());
    hp.type = "highpass";
    hp.frequency.value = LATIN_HP[piece] ?? LATIN_KIT.hp;
    hp.Q.value = 0.7;
    src.connect(g).connect(hp);
    let out: AudioNode = hp;
    // MECH.choroPerc "pandeiro" (D1176): the new pandeiro's top under its own LATIN_LP, around the master's soften (PD_AROUND_SOFTEN).
    const top = LATIN_LP[piece] ?? ens?.lp[piece];
    if (top) {
      const lp = bag.add(ctx.createBiquadFilter());
      lp.type = "lowpass";
      lp.frequency.value = top;
      lp.Q.value = 0.6;
      out = out.connect(lp);
    }
    // D1176: a slimmed band's recordings (BAND_SLIM: decoded at 24 kHz, played back by linear interpolation) lose the jingles'
    // octave (measured: a fingertip's 8-12 kHz 24 % of its energy whole, 4 % slimmed); the shelf gives the pandeiro it back.
    if (top && rec.buffer.sampleRate < 30000) {
      const sh = bag.add(ctx.createBiquadFilter());
      sh.type = "highshelf";
      sh.frequency.value = PD_SLIM_SHELF.hz;
      sh.gain.value = PD_SLIM_SHELF.db;
      out = out.connect(sh);
    }
    if (ctx.createStereoPanner) {
      const p = bag.add(ctx.createStereoPanner());
      p.pan.value = pan;
      out = out.connect(p);
    }
    out.connect(top && PD_AROUND_SOFTEN ? (mixerActive() ? this.stripFor(DRUMS, this.afterSoften).input : this.afterSoften) : this.drumOut());
    this.fxSend(out, LATIN_KIT.send, bag);
    src.start(t, rec.onset);
    halt(src, t + (damp ? damp + 0.2 : 1.5));
  }

  /** D525: the beat's length as it last sounded (s): BAND_ECHO's time. */
  lastBeatS = 0;
  /** D523: the kit's strokes asked for (the tests: each piece, its time in the context's clock, its level). */
  readonly rockLog: { piece: RockPiece; at: number; vel: number }[] = [];
  /**
   * D523, D525: one beat of a rock band's drums (rock-drums.ts rockBeat, by the fugue's form: formOf) on the rock kit's
   * recordings (sampled.ts ROCK_KIT: Big Rusty Drums), each stroke from the recording of its strength, evened
   * (ROCK_KIT_RMS) and set by its level, a little varied; behind the band (ROCK_DRUMS), in the preset's room at a little of its send.
   */
  rockDrums(style: RockStyle, at: number, beatS: number, b: number, per: number, compound: boolean, cx?: GrooveContext) {
    const f = cx?.piece;
    const beat = cx?.beat ?? 1;
    const form = f ? rockFormOf(f, beat, style) : { intro: 0, moments: [], episodes: [], finalAt: Infinity };
    for (const h of rockBeat(style, b, per, compound, cx?.tick ?? 0, beat, beatS, form, cx?.dynDb ?? 0)) this.scheduleKitHit({ voice: "rock", style, piece: h.piece, tick: (cx?.tick ?? 0) + h.at * beat, when: at + h.at * beatS, vel: h.vel, ...(h.role ? { role: h.role } : {}), ...(h.dur !== undefined ? { dur: h.dur } : {}) }, (w, v) => this.kitHit(style, h.piece, w, v, h));
  }

  /** D2034: the kit's buses (one a setting) and the open hat still ringing (a closed hat chokes it). */
  private kitBuses = new Map<KitBus, { input: AudioNode; dest: AudioNode }>();
  private openHat: { g: GainNode; t: number } | null = null;
  private kitBus(B: KitBus): AudioNode {
    const dest = this.drumOut();
    const bus = this.kitBuses.get(B);
    if (bus && bus.dest === dest) return bus.input;
    const ctx = this.ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = B.threshold;
    comp.ratio.value = B.ratio;
    comp.attack.value = B.attack;
    comp.release.value = B.release;
    comp.knee.value = 6;
    const low = ctx.createBiquadFilter();
    low.type = "lowshelf";
    low.frequency.value = B.lowHz;
    low.gain.value = B.lowDb;
    const shelf = ctx.createBiquadFilter();
    shelf.type = "highshelf";
    shelf.frequency.value = B.shelfHz;
    shelf.gain.value = B.shelfDb;
    const dip = ctx.createBiquadFilter();
    dip.type = "peaking";
    dip.frequency.value = B.dipHz;
    dip.Q.value = B.dipQ;
    dip.gain.value = B.dipDb;
    const make = ctx.createGain();
    make.gain.value = 10 ** (B.makeupDb / 20);
    comp.connect(low).connect(shelf).connect(dip).connect(make).connect(dest);
    this.kitBuses.set(B, { input: comp, dest });
    return comp;
  }

  private kitHit(style: RockStyle, piece: RockPiece, at: number, vel: number, x?: { pitch?: number; cut?: number }) {
    this.rockLog.push({ piece, at, vel });
    if (this.rockLog.length > 512) this.rockLog.splice(0, 256);
    const ctx = this.ctx;
    const t = Math.max(at, ctx.currentTime);
    const m = rockKitMidi(piece, vel >= 0.5);
    const rec = loaded(ROCK_KIT_SET, m);
    if (!rec) {
      loadOne(ctx, ROCK_KIT_SET, m);
      const syn: Drum = piece === "kick" ? "kick" : piece === "snare" || piece === "tomHigh" || piece === "tomLow" ? "snare" : piece === "rim" ? "rim" : piece === "crash" || piece === "ride" ? "ride" : "hat";
      return this.drum(syn, t, vel * 0.6);
    }
    const S = ROCK_DRUMS.styles[style];
    const h = Math.sin(at * 91.137 + m * 12.9898) * 43758.5453;
    const r = h - Math.floor(h) - 0.5;
    const bag = new Bag();
    const src = bag.src(ctx.createBufferSource());
    src.buffer = rec.buffer;
    src.playbackRate.value = 2 ** ((ROCK_DRUMS.vary.cents * 2 * r + (x?.pitch ?? 0) * 100) / 1200);
    const g = bag.add(ctx.createGain());
    g.gain.value = S.level * (this.phone ? S.phone : 1) * ROCK_DRUMS.pieces[piece] * vel * 10 ** ((ROCK_DRUMS.ref - (ROCK_KIT_RMS[m] ?? ROCK_DRUMS.ref) + ROCK_DRUMS.vary.db * 2 * r) / 20);
    const hp = bag.add(ctx.createBiquadFilter());
    hp.type = "highpass";
    hp.frequency.value = ROCK_DRUMS.hp;
    hp.Q.value = 0.7;
    src.connect(g).connect(hp);
    let out: AudioNode = hp;
    if (ctx.createStereoPanner) {
      const p = bag.add(ctx.createStereoPanner());
      p.pan.value = ROCK_DRUMS.pan[piece];
      out = hp.connect(p);
    }
    // D2034: the Ringo drummers' kit through its bus (compressed, darker, a dip where the voices speak),
    // then where every drum joins (D2032: the DRUMS fader moves it too).
    out.connect(S.bus ? this.kitBus(S.bus) : this.drumOut());
    this.fxSend(out, S.send, bag);
    src.start(t, rec.onset);
    if (S.choke) {
      // A closed hat chokes the open one ringing; a half-open ("sloshy") hat let go after its `cut`.
      if (piece === "hat" && this.openHat && this.openHat.t < t) {
        this.openHat.g.gain.setTargetAtTime(0, t, 0.012);
        this.openHat = null;
      }
      if (piece === "openhat") this.openHat = { g, t };
    }
    if (x?.cut) g.gain.setTargetAtTime(0, t + x.cut, 0.04);
    // D2034: a damped drum (a tea towel on it, EMI 1967-69) let die after `damp` seconds.
    const damp = S.damp?.[piece];
    if (damp) g.gain.setTargetAtTime(0, t + damp, damp * 0.3);
    // A closed hat or a stroke soon choked by the next is let go short; the cymbals ring.
    halt(src, t + (damp ? damp * 2.5 : piece === "crash" || piece === "ride" ? 3 : piece === "openhat" ? 1.2 : piece === "tomLow" || piece === "tomHigh" ? 1.5 : 0.9));
  }

  /** D525: the band's echo (BAND_ECHO), built at its first send; its delay follows the beat as it sounds. */
  private echoBus: { input: GainNode; delay: DelayNode } | null = null;
  echoSend(from: AudioNode, amount: number, bag: Bag) {
    const ctx = this.ctx;
    const len = Math.max(BAND_ECHO.min, Math.min(BAND_ECHO.max, this.lastBeatS ? BAND_ECHO.beats * this.lastBeatS : BAND_ECHO.fallback));
    if (!this.echoBus) {
      const E = BAND_ECHO;
      const input = ctx.createGain();
      const sat = ctx.createWaveShaper();
      const n = 1024;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * 2 - 1;
        curve[i] = Math.tanh(E.drive * x) / E.drive;
      }
      sat.curve = curve;
      const sum = ctx.createGain();
      const delay = ctx.createDelay(2);
      delay.delayTime.value = len;
      const lfo = (rate: number, depth: number) => {
        const o = ctx.createOscillator();
        o.frequency.value = rate;
        const d = ctx.createGain();
        d.gain.value = depth;
        o.connect(d).connect(delay.delayTime);
        o.start();
      };
      lfo(E.wow.rate, E.wow.depth);
      lfo(E.flutter.rate, E.flutter.depth);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = E.hp;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = E.lp;
      const fb = ctx.createGain();
      fb.gain.value = E.feedback;
      const wet = ctx.createGain();
      wet.gain.value = E.wet;
      input.connect(hp).connect(sum).connect(sat).connect(delay).connect(lp);
      lp.connect(fb).connect(sum);
      let out: AudioNode = lp.connect(wet);
      if (ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = E.pan;
        out = wet.connect(p);
      }
      out.connect(this.master);
      this.echoBus = { input, delay };
    } else if (Math.abs(this.echoBus.delay.delayTime.value - len) > 0.01) this.echoBus.delay.delayTime.setTargetAtTime(len, ctx.currentTime, 0.05);
    const g = bag.add(ctx.createGain());
    g.gain.value = amount;
    from.connect(g).connect(this.echoBus.input);
  }

  /**
   * D521: one beat of BOSSA NOVA's drums (bossa-drums.ts bossaBeat, the piece's plan) on the brush kit (taps, stir, flutter,
   * ride, the hi-hat's foot: jazz's recordings and their sweeps) and Big Rusty's cross-stick and bass drum, at BOSSA_DRUMS'
   * levels and seats. Without the piece (a test's bare call): the plan of no form, the pattern alone.
   */
  bossaDrums(at: number, beatS: number, b: number, per: number, compound: boolean, cx?: GrooveContext) {
    const beat = cx?.beat ?? 1;
    const f = cx?.piece;
    const plan = f ? bossaPlan(f, beat, per) : { moments: [], quiet: [], bars: [0], end: Infinity };
    const bb = bossaBeat(b, per, compound, cx?.tick ?? 0, beat, f?.tpq ?? beat, plan, cx?.dynDb ?? 0, beatS);
    const tk = (a: number) => (cx?.tick ?? 0) + a * beat;
    for (const h of bb.hits) {
      const t = at + h.at * beatS;
      this.scheduleKitHit({ voice: "bossa", style: "bossa", piece: h.piece, tick: tk(h.at), when: t, vel: h.vel, ...(h.role ? { role: h.role } : {}), ...(h.dur !== undefined ? { dur: h.dur } : {}) }, (w, v) => (h.piece === "kick" || h.piece === "rim" ? this.bossaHit(h.piece, w, v) : this.brushHit(h.piece, w, v, BOSSA_DRUMS)));
    }
    for (const s of bb.sweeps) this.scheduleKitHit({ voice: "sweep", style: "bossa", piece: s.piece, tick: tk(s.at), when: at + s.at * beatS, vel: s.peak }, (w, v) => this.brushSweep({ ...s, peak: v }, w, s.len * beatS, BOSSA_DRUMS));
  }

  /** D521: the cross-stick or the bass drum (Big Rusty's, as recorded: the soft or the firm stroke by `vel`). */
  private bossaHit(piece: "kick" | "rim", at: number, vel: number) {
    this.brushLog.push({ piece, at, vel });
    if (this.brushLog.length > 512) this.brushLog.splice(0, 256);
    const ctx = this.ctx;
    const t = Math.max(at, ctx.currentTime);
    const m = BOSSA_KIT_FILES[piece][vel < 0.45 ? 0 : 1];
    const rec = loaded(BOSSA_KIT_SET, m);
    if (!rec) {
      loadOne(ctx, BOSSA_KIT_SET, m);
      return this.drum(piece, t, vel * 0.6);
    }
    const bag = new Bag();
    const src = bag.src(ctx.createBufferSource());
    src.buffer = rec.buffer;
    const g = bag.add(ctx.createGain());
    // The firm recording is about 5 dB over the soft as recorded: its level scaled so `vel` alone sets the loudness.
    g.gain.value = BOSSA_DRUMS[piece] * vel * (m === BOSSA_KIT_FILES[piece][1] ? 0.56 : 1);
    src.connect(g).connect(this.brushOut(bag, BOSSA_DRUMS.pan[piece], BOSSA_DRUMS, piece === "kick" ? BOSSA_DRUMS.kickHp : BOSSA_DRUMS.hp));
    src.start(t, rec.onset);
    halt(src, t + 0.9);
  }

  /** D524: one beat of PET SOUNDS' drums (pet-drums.ts petBeat, the piece's plan); without the piece the pattern alone. */
  petDrums(at: number, beatS: number, b: number, per: number, compound: boolean, cx?: GrooveContext) {
    const beat = cx?.beat ?? 1;
    const f = cx?.piece;
    const plan = f ? petPlan(f, beat, per) : { moments: [], quiet: [], bass: [], end: Infinity };
    for (const h of petBeat(b, per, compound, cx?.tick ?? 0, beat, plan, cx?.dynDb ?? 0, beatS)) this.scheduleKitHit({ voice: "pet", style: "pet", piece: h.piece, tick: (cx?.tick ?? 0) + h.at * beat, when: at + h.at * beatS, vel: h.vel, ...(h.role ? { role: h.role } : {}), ...(h.dur !== undefined ? { dur: h.dur } : {}) }, (w, v) => this.petHit({ ...h, vel: v }, w));
  }

  /** D524: one stroke: the soft or the firm recording by its strength, the timpani's drum nearest its pitch (retuned to it). */
  private petHit(h: PetHit, at: number) {
    return petHit(this, h, at);
  }

  /**
   * D581: a shake of sleigh bells, synthesised (unpitched: no recording, no pitch of its own): noise through three narrow
   * bands where small bells ring (5.4, 7.3, 9.6 kHz), its level in four jingles 14 ms apart (the bells striking as the
   * strap is shaken, each softer), then a short ring (90 ms). Each shake a little different (its time on the clock).
   */
  sleighBells(t: number, vel: number, at: number) {
    const ctx = this.ctx;
    const bag = new Bag();
    const nz = bag.src(this.noise());
    const env = bag.add(ctx.createGain());
    env.gain.value = 0;
    const k = PET_DRUMS.sleigh * vel * PET_DRUMS.level * (this.phone ? PET_DRUMS.phone : 1);
    const wob = Math.sin(at * 37.7) * 0.5 + 0.5;
    for (let j = 0; j < 4; j++) {
      const tj = t + j * (0.012 + 0.004 * wob);
      const pk = k * (j === 0 ? 1 : 0.75 - 0.15 * j);
      env.gain.setValueAtTime(0.0001, tj);
      env.gain.linearRampToValueAtTime(pk, tj + 0.002);
      env.gain.setTargetAtTime(pk * 0.25, tj + 0.002, 0.006);
    }
    env.gain.setTargetAtTime(0, t + 0.06, 0.09);
    const out = bag.add(ctx.createGain());
    for (const [hz, g] of [[5400, 0.8], [7300, 1], [9600, 0.7]] as const) {
      const bp = bag.add(ctx.createBiquadFilter());
      bp.type = "bandpass";
      bp.frequency.value = hz * (0.98 + 0.04 * wob);
      bp.Q.value = 9;
      const bg = bag.add(ctx.createGain());
      bg.gain.value = g * 3;
      env.connect(bp).connect(bg).connect(out);
    }
    nz.connect(env);
    let o: AudioNode = out;
    if (ctx.createStereoPanner) {
      const p = bag.add(ctx.createStereoPanner());
      p.pan.value = PET_DRUMS.pan.sleigh;
      o = out.connect(p);
    }
    o.connect(this.drumOut());
    this.fxSend(o, PET_DRUMS.send.sleigh, bag);
    nz.start(t);
    halt(nz, t + 0.6);
  }

  roomTo() {
    const base = preset().room ?? 0.16;
    // D482: the preset's own room, never more for a zone earned by right notes.
    const room = base;
    // D345: asked again only when it changes (it was asked every beat: an automation event a beat, never
    // let go where the room idles, as under a period preset, 1,350 over a 15-minute piece). The same
    // value approached again is the same sound.
    if (room === this.roomGoal) return;
    this.roomGoal = room;
    this.wet.gain.setTargetAtTime(room, this.ctx.currentTime, 0.4);
  }
  /** D345: the room's level last asked for (NaN: set directly since, by `period`). */
  private roomGoal = NaN;

  /**
   * A metronome tick: a short, soft click, brighter on the bar's first beat. D505: no longer a pitch: it was a
   * square wave at C7 (2093 Hz) or G6 dying over 30 ms, a tiny struck bell (partials at 2.1, 6.3, 10.5 kHz, as a
   * glockenspiel's bar), heard as one over the count-in and after a pause; now a wooden click, a burst of noise
   * through a broad band-pass (Q 1.2, 1.4 or 2 kHz), gone in 15 ms: no narrow partial anywhere.
   */
  tick(at: number, accent: boolean, gain = 0.1) {
    const ctx = this.ctx;
    const bag = new Bag();
    const n = bag.src(this.noise());
    const bp = bag.add(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.value = accent ? TICK.accentHz : TICK.hz;
    bp.Q.value = TICK.q;
    const g = bag.add(ctx.createGain());
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain * TICK.gain, at + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, at + TICK.decay);
    n.connect(bp).connect(g).connect(this.master);
    n.start(at, (at * 7.31) % 0.9);
    halt(n, at + TICK.decay + 0.01);
  }

}
