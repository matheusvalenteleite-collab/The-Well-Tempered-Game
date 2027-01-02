/**
 * The Atlas's LISTEN tab: the game's own listen mode (BenchApp startListen / lsJump / the listen ProtoGame) outside the game's page.
 * Nothing here makes a sound of its own: the Chip, the ProtoGame with `allBand`, the presets, the readings, the tuning, the
 * recorded bands are the game's. What differs from play.html: no Bluetooth delay (a computer: bt off), no score, no screen.
 */
import { swapMix } from "./mix-swap.ts";
import { mixerActive } from "../../touch/chip/mixer.ts";
import { applyDrumChoice } from "./drums.ts";
import { Chip, openingOf } from "../../touch/chip.ts";
import { everyNote, fugueById, loadExtras, loadPiece, type TouchFugue } from "../../touch/fugue.ts";
import { ownPatchIdFor, patchIdFor, pieceLineUp, presetById, setPieceLayout, setPreset, setVoiceMix, voiceMixNow, type PatchId } from "../../touch/sound.ts";
import { setTuning } from "../../touch/tuning.ts";
import { resolveTuning, tuningPrefOf } from "../../touch/instrument-tuning.ts";
import { playReading } from "../../touch/readings.ts";
import { tempoOf } from "../../touch/tempi.ts";
import { ProtoGame } from "../../bench/proto-game.ts";
import { easyOf, protoById } from "../../bench/protos.ts";
import { stageMode } from "../../bench/stages.ts";
import { mineGain, readTools } from "../../bench/practice.ts";
import { CLEAR, clearOn } from "../../touch/chip/player-clear.ts";
import { nextSectionTick, prevSectionTick, rateBpm, sectionsOf } from "../../bench/listen.ts";
import { bpmAtRate, hasTempoRange, nearestStep, rangeOf, usesSteps } from "../../bench/tempo-range.ts";
import { stepTempi } from "../../bench/tempo-steps.ts";
import { tempoMapSpecOf } from "../../bench/tempo-map-flag.ts";
import { continueFrom, handoverOf, type Handover } from "../../bench/game/handover.ts";
import { RecordedBand, loadRecorded, recordedReady, recordedSeconds, recordedUrl } from "../../bench/game/recorded-band.ts";

export interface ListenState {
  piece: string;
  sound: string;
  voice: number;
  rate: number;
  tick: number;
  playing: boolean;
  bpm: number;
}

/** The card's tempo at rate 1, as BenchApp computes it (D-rows in tempo-range.ts): a recorded sound's nearest step, else the centre. */
export function cardBpm(id: string, sound: string): number {
  const centre = tempoOf(id);
  const opens = hasTempoRange(id);
  const stepped = usesSteps(sound) && stepTempi(id) ? nearestStep(id, centre, 1) : null;
  if (stepped) return stepped.bpm;
  return opens ? bpmAtRate(centre, Math.max(rangeOf(id).min, Math.min(rangeOf(id).max, 1))) : centre;
}

export class ListenEngine {
  chip: Chip | null = null;
  game: ProtoGame | null = null;
  f: TouchFugue | null = null;
  sound = "harpsichordSampled";
  voice = 0;
  rate = 1;
  tick = 0;
  /** The listener's drums (drums.ts): null follows the game's own DRUMS switch; a style id (or "none") plays that drummer, this visit only, never stored. */
  drums: string | null = null;
  paused = true;
  private fade = false;
  private raf = 0;
  private jumpT = 0;
  private gen = 0;
  onChange: (s: ListenState) => void = () => {};

  private readonly makeChip: () => Chip;
  /** The frame clock (the page's animation frames; the offline check drives it from an OfflineAudioContext, tools/atlas/listen-check.cjs). */
  frame: (fn: () => void) => number;
  unframe: (h: number) => void;
  constructor(o: { makeChip?: () => Chip; frame?: (fn: () => void) => number; unframe?: (h: number) => void } = {}) {
    this.makeChip = o.makeChip ?? (() => new Chip());
    this.frame = o.frame ?? ((fn) => requestAnimationFrame(fn));
    this.unframe = o.unframe ?? ((h) => cancelAnimationFrame(h));
  }

  state(): ListenState {
    const g = this.game;
    const tick = g && !this.paused ? Math.max(this.tick, Math.round(g.now)) : this.tick;
    return { piece: this.f?.id ?? "", sound: this.sound, voice: this.voice, rate: this.rate, tick, playing: !this.paused, bpm: this.bpm() };
  }

  bpm(): number {
    return this.f ? rateBpm(cardBpm(this.f.id, this.sound), this.rate) : 0;
  }

  private ensureChip(): Chip {
    if (!this.chip) {
      this.chip = this.makeChip();
      this.chip.lag = 0;
    }
    void this.wake();
    return this.chip;
  }

  /** The browser's sound started (an offline context, the check's, starts with its rendering instead). */
  private wake(): Promise<unknown> {
    const ch = this.chip;
    return !ch || ch.ctx instanceof OfflineAudioContext ? Promise.resolve() : Promise.resolve(ch.resume());
  }

  /** The piece's notes and the sound's recordings, as BenchApp's prepareSound and prepareRecorded. */
  private prepare(): Promise<void> {
    const ch = this.chip;
    const f = this.f;
    if (!ch || !f) return Promise.resolve();
    const p = ch.prepare(
      everyNote(f).map((n) => n[2]),
      (f.voices[this.voice] ?? []).map((n) => n[2]),
      openingOf(f),
    );
    const ir = presetById(this.sound).ir;
    if (ir) void ch.loadRoom(ir);
    const u = voiceMixNow() || mixerActive() || this.drums !== null ? null : recordedUrl(f.id, this.sound, this.bpm(), null, ch.phone);
    if (u) void loadRecorded(u, ch.ctx, ch.phone);
    return Promise.resolve(p).then(() => undefined);
  }

  private applySound(): void {
    if (!this.f) return;
    setPreset(presetById(this.sound).id);
    // The piece's own line-up on the sound, as Chip.prepare sets it (here before the first ▶ too: the voices' names read it).
    setPieceLayout(pieceLineUp(presetById(this.sound).id, this.f));
    const t = resolveTuning(tuningPrefOf(null), this.sound, this.f.id);
    setTuning(t.id, t.a);
    applyDrumChoice(this.f.id, this.drums);
  }

  async setPiece(id: string, sound: string, voice = 0): Promise<void> {
    this.stop();
    await loadExtras().catch(() => undefined);
    await loadPiece(id);
    const f = fugueById(id);
    this.f = f;
    this.sound = sound;
    this.voice = f.voices.some((_, i) => i === voice) ? voice : 0;
    this.rate = 1;
    setVoiceMix(null);
    this.tick = f.bars[0]?.on ?? 0;
    this.paused = true;
    this.applySound();
    if (this.chip) await this.prepare();
    this.emit();
  }

  /** ▶: from where it stands (the first press starts the sound; the browser asks a gesture). */
  async play(): Promise<boolean> {
    if (!this.f) return false;
    const ch = this.ensureChip();
    this.applySound();
    await this.prepare();
    await this.wake();
    if (ch.ctx.state !== "running" && !(ch.ctx instanceof OfflineAudioContext)) return false;
    this.paused = false;
    this.build();
    return true;
  }

  pause(): void {
    const g = this.game;
    if (!g || this.paused) return;
    this.tick = Math.max(this.tick, Math.round(g.now));
    this.paused = true;
    g.stopAll();
    this.game = null;
    this.unframe(this.raf);
    this.emit();
  }

  toggle(): Promise<boolean> | void {
    return this.paused ? this.play() : this.pause();
  }

  stop(): void {
    this.gen++;
    window.clearTimeout(this.jumpT);
    this.unframe(this.raf);
    this.game?.stopAll();
    this.game = null;
    this.paused = true;
  }

  private here(): number {
    const g = this.game;
    return this.paused || !g ? this.tick : Math.max(this.tick, Math.round(g.now));
  }

  /** BenchApp lsJump: paused, only the place moves; playing, the output faded out, the game built anew there, faded back in. */
  seek(tick: number): void {
    const f = this.f;
    if (!f) return;
    this.tick = Math.max(f.bars[0]?.on ?? 0, Math.min(f.length - 1, Math.round(tick)));
    if (this.paused || !this.chip) return this.emit();
    const ch = this.chip;
    this.game?.stopAll();
    this.game = null;
    this.unframe(this.raf);
    ch.jumpOut(0.06);
    const gen = ++this.gen;
    window.clearTimeout(this.jumpT);
    this.jumpT = window.setTimeout(() => {
      if (gen !== this.gen || this.paused) return;
      this.fade = true;
      // D-seek: the old game's strokes scheduled ahead (up to a look-ahead) are not the new place's: cut while the output is shut.
      ch.cutDrums();
      this.build();
    }, 60);
    this.emit();
  }

  setRate(rate: number): void {
    this.rate = rate;
    this.restartHere();
  }

  setVoice(v: number): void {
    this.voice = v;
    this.restartHere();
  }

  /**
   * D2009: a change of sound, mix, voice or tempo while it plays: one transport. The game is built anew for the
   * new sound on the playing one's clock (handover.ts): its first beat where the old one would have struck it, its voices from the first
   * note not yet scheduled; what was scheduled plays out. No fade, no gap, the drums never restarted or moved. Where the clock cannot be
   * handed on (a band that waits, a repeat), a jump as before.
   */
  private carryOn(): void {
    const old = this.game;
    // Paused, or a jump under way (its build reads the new settings): nothing to hand on.
    if (this.paused || !old || !this.chip) return this.emit();
    const h = handoverOf(old);
    if (!h || !this.build(h)) this.seek(this.here());
  }

  /**
   * D2031 (the coordinator, same pattern as the mix): a new sound or drummer is put in (sound, mix, drums, the game's
   * global preset) only for the moment its load is planned; the old state sounds while the files arrive; then the switch and the handover
   * in one turn. A later pick supersedes an earlier one (nothing changes for the earlier).
   */
  private soundGen = 0;
  private async swapSound(next: { sound: string; drums: string | null; mix: ReturnType<typeof voiceMixNow> }): Promise<void> {
    const f = this.f;
    const at = this.here();
    const gen = ++this.soundGen;
    const port = {
      get: () => ({ sound: this.sound, drums: this.drums, mix: voiceMixNow() }),
      set: (m: { sound: string; drums: string | null; mix: ReturnType<typeof voiceMixNow> }) => {
        this.sound = m.sound;
        this.drums = m.drums;
        setVoiceMix(m.mix);
        this.applySound();
      },
    };
    const ok = await swapMix(port, next, () => (this.chip ? this.prepare() : Promise.resolve()), () => gen === this.soundGen && this.f === f);
    if (!ok) return;
    this.tick = at;
    this.carryOn();
  }

  async setSound(sound: string): Promise<void> {
    if (!this.f) {
      this.sound = sound;
      setVoiceMix(null);
      return;
    }
    await this.swapSound({ sound, drums: this.drums, mix: null });
  }

  /** The listener's mixer changed between default and not (or back): rebuild the band on the playing clock, live band when off default. Level/pan/mute/solo moves within an active mixer need no rebuild. */
  private mixWas = false;
  mixerChanged(): void {
    const a = mixerActive();
    if (a !== this.mixWas) {
      this.mixWas = a;
      if (this.f) this.carryOn();
    }
  }
  /**
   * D2004, the mixer: each voice's instruments (null: the sound's own), heard from here. Under a mix the band is
   * the live band (a recording holds the sound's own line-up only).
   */
  private mixGen = 0;
  async setMix(voices: readonly (readonly PatchId[] | null)[] | null): Promise<void> {
    const f = this.f;
    if (!f) return;
    const next = voices && voices.some((v) => v && v.length) ? { preset: presetById(this.sound).id, count: f.voices.length, voices } : null;
    // D2027: the old mix keeps sounding until the new instruments are loaded; then the switch and the handover in one turn.
    const gen = ++this.mixGen;
    const ok = await swapMix({ get: voiceMixNow, set: setVoiceMix }, next, () => (this.chip ? this.prepare() : Promise.resolve()), () => gen === this.mixGen && this.f === f);
    if (!ok) return;
    this.tick = this.here();
    this.carryOn();
  }

  /**
   * The drums (drums.ts): null as the game's own DRUMS switch has it, else a library style or "none" under any sound. Heard from here on the
   * playing clock; a recorded take (which carries the sound's own drummer) gives way to the live band whenever the choice is not the game's.
   */
  async setDrums(choice: string | null): Promise<void> {
    if (choice === this.drums) return;
    if (!this.f) {
      this.drums = choice;
      return;
    }
    await this.swapSound({ sound: this.sound, drums: choice, mix: voiceMixNow() });
  }

  /** Each voice's instrument now (the mixer's first, else the sound's own; null: the classic chip). */
  instruments(): (PatchId | null)[] {
    const f = this.f;
    return f ? f.voices.map((_, v) => patchIdFor(v, f.voices.length)) : [];
  }

  /** Each voice's instrument on the sound itself. */
  ownInstruments(): (PatchId | null)[] {
    const f = this.f;
    return f ? f.voices.map((_, v) => ownPatchIdFor(v, f.voices.length)) : [];
  }

  private restartHere(): void {
    if (this.chip && !this.paused) void this.prepare();
    this.tick = this.here();
    this.carryOn();
  }

  prev(): void {
    const f = this.f;
    if (!f) return;
    const g = this.game;
    this.seek(prevSectionTick(f, sectionsOf(f), this.here(), g ? g.tpsNow : 1));
  }

  next(): void {
    const f = this.f;
    if (!f) return;
    const t = nextSectionTick(sectionsOf(f), this.here());
    if (t !== null) this.seek(t);
  }

  /**
   * The listen ProtoGame (BenchApp's options for `ls`). `h`: on the playing game's clock (carryOn); false where the new game cannot
   * run on it (nothing changed then).
   */
  private build(h?: Handover): boolean {
    const f = this.f;
    const ch = this.chip;
    if (!f || !ch) return false;
    const old = this.game;
    const proto = protoById(stageMode(f, "mobile", "ladder"));
    const bpm = this.bpm();
    const reading = playReading(f.id, this.sound);
    const spec = tempoMapSpecOf(f.id);
    const g = new ProtoGame(
      f,
      [this.voice],
      h ? h.from : this.tick,
      proto,
      {
        bpm,
        legato: false,
        easy: easyOf(proto.id),
        her: false,
        bt: false,
        scale: false,
        reading,
        ...(spec ? { tempoMap: { spec, defaultBpm: (hasTempoRange(f.id) && stepTempi(f.id)?.default) || tempoOf(f.id) } } : {}),
        allBand: true,
        // The notes sounding at a jump carried in (D1292); at a handover they are the old game's, ringing on.
        carry: !h,
        fail: false,
        ornHint: false,
      },
      ch,
    );
    if (h) {
      if (!continueFrom(g, h)) return false;
      // The old game's scheduled notes and strokes play out; only its recording stops (the new sound's, if any, starts on the clock).
      old?.recBand?.stopAll(0.05);
      if (old) old.recBand = null;
      this.unframe(this.raf);
    } else old?.stopAll();
    ch.mine.gain.value = mineGain(readTools(f).balance, null) * g.lift;
    ch.setClear(clearOn(f.id, f.voices.length) ? CLEAR.spec : null, this.voice === f.voices.length - 1);
    this.game = g;
    if (this.fade) {
      ch.jumpIn(g.timeAt(this.tick) - 0.04, 0.03);
      this.fade = false;
    }
    // D1318: the band as a recording where the sound has one at this tempo (else the live band, as in the game).
    const rurl = !spec && !voiceMixNow() && !mixerActive() && this.drums === null ? recordedUrl(f.id, presetById(this.sound).id, g.bpm, null, ch.phone, { mute: g.o.mute }) : null;
    if (rurl) {
      const take = (buf: Awaited<ReturnType<typeof loadRecorded>>, late: boolean) => {
        if (!buf || this.game !== g || g.recBand) return;
        g.recBand = new RecordedBand(ch, buf, recordedSeconds(f.id, g.bpm, presetById(this.sound).id), late ? g.tickAt(ch.ctx.currentTime + g.lookS()) : -Infinity);
      };
      const ready = recordedReady(rurl, ch.phone);
      if (ready) take(ready, false);
      else void loadRecorded(rurl, ch.ctx, ch.phone).then((b) => take(b, true));
    }
    const loop = () => {
      if (this.game !== g || this.paused) return;
      const ended = g.step();
      if (ended) {
        this.tick = f.bars[0]?.on ?? 0;
        this.paused = true;
        this.game = null;
        this.emit();
        return;
      }
      this.emit();
      this.raf = this.frame(loop);
    };
    this.raf = this.frame(loop);
    this.emit();
    return true;
  }

  private emit(): void {
    this.onChange(this.state());
  }
}
