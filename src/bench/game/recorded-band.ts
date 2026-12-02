/**
 * D1318-D1319, THE RECORDED BAND (the pilot of D1312: the owner, 2 Dec 2026, on D1317's ceiling page: "Yes, C is by far the best one";
 * "Do pilot"). On a recorded piece and its sound (the Gloria, bwv232-04, on CAPELLA · RECORDED) the band is a recording made in advance
 * (tools/playback/capella/offline_render.py: VSCO 2 CE's orchestra, CAPELLA 2's choir, one recorded church), played in sync with the
 * game's clock; the player's line stays live. One file per tempo step (SLOW, NORMAL, FAST: the owner, "we'll just have the three tempos
 * which the games offer") and per playable voice: the whole band without that voice (a "mix-minus"; LISTEN: the whole band). The file
 * starts PRE_S before tick 0, its time the game's own at that step (the final ritard included), so a tick's place in it is
 * timeAt(tick) - timeAt(0) + PRE_S on the game's clock.
 *
 * Kept in step every frame (`frame`, from step.ts): playing, it is compared with the clock; where the two part by more than DRIFT_S (the
 * clock held: WAIT FOR ME at a note the player has not struck yet; a jump) it fades out (HALT_S: the band's last chord rings away as the
 * live band's would). Stopped, it waits for the clock to run on steadily (two frames with the same anchor) and starts again where the
 * clock is, or where it left off if that is a moment later (the clock moved up to it: no chord struck twice). A pause stops it at once
 * (stopAll); the resume's count starts it at the pause point on the count's last beat. Anything it cannot follow (another tempo, a
 * practice speed, two voices played, a muted voice, the takes of MY FUGUE) is played by the live band as before (recordedUrl: null).
 */
import type { ProtoGame } from "../proto-game.ts";
import type { Chip } from "../../touch/chip.ts";
import { stepTempi, type TempoStep } from "../tempo-steps.ts";

/** A recorded piece (D1318); `prepared` (D1347): the player's line is sung in advance too, its seat's pan and the recording's room. */
export interface RecordedPiece {
  sound: string;
  voices: readonly number[];
  seconds: Readonly<Record<TempoStep, number>>;
  prepared?: { pans: readonly number[]; room: string };
}
/** D1347: Fugue I/1's POP CHOIR files' lengths (public/recorded/wtc1f01/index.json `len`). */
const SECONDS_WTC1F01: Readonly<Record<TempoStep, number>> = { slow: 180.8134375, default: 137.5121875, fast: 98.813 };
/** The recorded pieces: the sound that plays them and the voices a player may take (a file each). */
export const RECORDED_BANDS: Readonly<Record<string, RecordedPiece>> = {
  // `seconds`: each step's files' length (public/recorded/<id>/index.json `len`), against which a browser's untrimmed encoder lead is read.
  "bwv232-04": { sound: "capellaRec", voices: [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], seconds: { slow: 149.536875, default: 112.71429166666667, fast: 83.85208333333334 } },  // D1347: POP CHOIR on Fugue I/1: every line sung in advance (Saiun, Mimosa, Luther, Tiger), the player's too (prepared-line.ts).
  wtc1f01: { sound: "popChoir", voices: [0, 1, 2, 3], seconds: SECONDS_WTC1F01, prepared: { pans: [-0.18, -0.06, 0.06, 0.18], room: "recorded/ir/pop-plate.wav" } },
};
/** A recording's own length (s) at a bpm (0: unknown, no lead read). */
export function recordedSeconds(id: string, bpm: number): number {
  const st = recordedStep(id, bpm);
  return st ? (RECORDED_BANDS[id]?.seconds[st] ?? 0) : 0;
}

/**
 * D1319: the player's live line over a recording a little louder (a static level, D508's kind: CAPELLA 2 measured the live tenor 1.6 dB
 * under the recorded singers on a computer, 0.9 on a phone, D1313), so it sits level with the recorded lines.
 */
export const PLAYER_LIFT_DB = 1.2;
/** Where the recording and the clock may part before it stops (s). */
export const DRIFT_S = 0.025;
/** The fade when it stops for the clock (s): the last chord rings away. */
export const HALT_S = 0.3;
/** Every file starts this long before tick 0 (the singers' breaths and consonants before the first beat, the strings' attacks). */
export const PRE_S = 0.5;
/** At the piece's end the recording rings on this long (its last chord, the church's tail), then fades out. */
export const END_RING_S = 3.5;
/** How far ahead a start is scheduled (s). */
const LEAD_S = 0.04;

/** The tempo step a bpm is on a piece (its three tempi, tempo-steps.ts), or null. */
export function recordedStep(id: string, bpm: number): TempoStep | null {
  const st = stepTempi(id);
  if (!st) return null;
  return (Object.keys(st) as TempoStep[]).find((k) => Math.abs(st[k] - bpm) < 1e-6) ?? null;
}

/**
 * The recording for a run, or null (the live band plays): the piece recorded on this sound, the tempo one of its steps, one playable
 * voice played (or none: LISTEN, "all"), nothing muted, no takes behind. `phone`: the phone's mix.
 */
export function recordedUrl(id: string, sound: string, bpm: number, played: readonly number[] | null, phone: boolean, o: { mute?: readonly number[]; backs?: number } = {}): string | null {
  const r = RECORDED_BANDS[id];
  if (!r || r.sound !== sound || o.mute?.length || o.backs) return null;
  const step = recordedStep(id, bpm);
  if (!step) return null;
  const who = played === null || played.length === 0 ? "all" : played.length === 1 && r.voices.includes(played[0]) ? `v${played[0]}` : null;
  if (!who) return null;
  return `recorded/${id}/${step}-${who}-${phone ? "phone" : "computer"}.mp3`;
}

/** D1347: the player's line sung in advance for a run (one voice played on a `prepared` piece at one of its steps), or null. */
export function preparedUrl(id: string, sound: string, bpm: number, played: readonly number[] | null): string | null {
  const r = RECORDED_BANDS[id];
  if (!r?.prepared || r.sound !== sound || !played || played.length !== 1 || !r.voices.includes(played[0])) return null;
  const step = recordedStep(id, bpm);
  return step ? `recorded/${id}/${step}-solo-v${played[0]}.mp3` : null;
}

/** The recordings fetched and decoded, by url (one kept: a new one lets the last go). */
let cache: { url: string; buf: Promise<AudioBuffer | null>; ready: AudioBuffer | null } | null = null;

/**
 * Fetch and decode a recording (once; the last one's memory let go). A phone decodes it at 24 kHz (as BAND_SLIM keeps the band's own
 * recordings there: a slow Gloria then about 38 MB, not 77), a computer at its own rate.
 */
export function loadRecorded(url: string, ctx: BaseAudioContext, phone: boolean): Promise<AudioBuffer | null> {
  if (cache?.url === url) return cache.buf;
  const entry: { url: string; buf: Promise<AudioBuffer | null>; ready: AudioBuffer | null } = { url, buf: Promise.resolve(null), ready: null };
  entry.buf = fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((ab) => (phone && typeof OfflineAudioContext !== "undefined" ? new OfflineAudioContext(2, 1, 24000) : ctx).decodeAudioData(ab))
    .then((b) => ((entry.ready = b), b))
    .catch(() => (FAILED.add(url), null));
  cache = entry;
  return entry.buf;
}
/** A recording asked for that could not be had (fetched or decoded): the live band plays. */
const FAILED = new Set<string>();
export const recordedFailed = (url: string): boolean => FAILED.has(url);
/** A recording already decoded (null: not yet, or never asked for). */
export function recordedReady(url: string): AudioBuffer | null {
  return cache?.url === url ? cache.ready : null;
}

/** The encoder's lead (LAME: 576 + 529 samples at the file's 48 kHz) where the browser has left it in (s); 0 where it trims it. */
export function encoderLead(buf: AudioBuffer, seconds: number): number {
  return seconds > 0 && buf.duration - seconds > 0.02 ? 1105 / 48000 : 0;
}

export class RecordedBand {
  private src: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  /** The playing source's start: its time on the audio clock and its place in the file (s, the file's own: lead excluded). */
  private at = { when: 0, offset: 0 };
  /** Where it stopped for the clock (the file's s), so a start a moment earlier does not strike its chord again. */
  private lastPos: number | null = null;
  private key = "";
  private readonly lead: number;
  /** The game's band notes from this tick on are the recording's (a recording that arrived late: the notes before were scheduled). */
  readonly fromTick: number;
  ended = false;

  private readonly chip: Chip;
  private readonly buf: AudioBuffer;
  /** `seconds`: the recording's own length (s; recordedSeconds), its encoder's lead read against it. */
  constructor(chip: Chip, buf: AudioBuffer, seconds: number, fromTick = -Infinity) {
    this.chip = chip;
    this.buf = buf;
    this.lead = encoderLead(buf, seconds);
    this.fromTick = fromTick;
  }

  /** Is this band note the recording's (not to be sounded live)? */
  covers(on: number): boolean {
    return !this.ended && on >= this.fromTick;
  }

  /** The file's place (s) at a tick, on the game's clock now. */
  private fileAt(g: ProtoGame, tick: number): number {
    return g.timeAt(tick) - g.timeAt(0) + PRE_S;
  }

  /** Each frame (step.ts, once the clock is read): kept with the clock, stopped where it holds, started where it runs on. */
  frame(g: ProtoGame) {
    if (this.ended) return;
    const now = this.chip.ctx.currentTime;
    const key = `${g.anchorAt}:${g.anchorTick}:${g.holdTick}`;
    const steady = key === this.key;
    this.key = key;
    if (this.src) {
      if (now < this.at.when) {
        if (!steady) this.halt(0.02);
        return;
      }
      const pos = this.at.offset + (now - this.at.when);
      const want = this.fileAt(g, g.tickAt(now));
      if (Math.abs(pos - want) > DRIFT_S) {
        this.halt(HALT_S);
        this.lastPos = pos;
      }
      return;
    }
    if (!steady) return;
    let when = now + LEAD_S;
    const tick = Math.max(this.fromTick, g.tickAt(when));
    when = Math.max(when, g.timeAt(tick));
    let offset = this.fileAt(g, tick);
    // Before the file begins (the count-in): it starts on time with its first sample.
    if (offset < 0) (when -= offset), (offset = 0);
    if (this.lastPos !== null && offset < this.lastPos && this.lastPos - offset < 1) {
      // Started a moment before where it stopped: from there, the clock moved up to it (a few ms: the player's late note is the beat).
      const d = this.lastPos - offset;
      g.anchorAt -= d;
      offset = this.lastPos;
    }
    this.lastPos = null;
    if (offset >= this.buf.duration - this.lead - 0.05) return void (this.ended = true);
    this.start(when, offset);
  }

  private start(when: number, offset: number) {
    const ctx = this.chip.ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(1, when + 0.008);
    const src = ctx.createBufferSource();
    src.buffer = this.buf;
    src.connect(gain).connect(this.chip.recordedIn());
    src.start(when, offset + this.lead);
    src.onended = () => {
      src.disconnect();
      gain.disconnect();
      if (this.src === src) (this.src = null), (this.ended = true);
    };
    this.src = src;
    this.gain = gain;
    this.at = { when, offset };
  }

  /** Stopped for the clock (or for good: `stop`), faded over `fadeS`. */
  halt(fadeS: number) {
    const src = this.src, gain = this.gain;
    if (!src || !gain) return;
    this.src = null;
    this.gain = null;
    src.onended = null;
    const t = this.chip.ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + fadeS);
    try {
      src.stop(t + fadeS + 0.01);
    } catch {
      /* not started */
    }
    setTimeout(() => {
      src.disconnect();
      gain.disconnect();
    }, (fadeS + 0.1) * 1000);
  }

  /** A pause, a quit, a jump: stopped over `fadeS` (a resume starts it again at the pause point). */
  stopAll(fadeS = 0.05) {
    this.halt(fadeS);
    this.lastPos = null;
    this.key = "";
  }
}
