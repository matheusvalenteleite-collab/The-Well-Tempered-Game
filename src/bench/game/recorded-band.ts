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
import { POP_CHOIR_INDEX } from "./pop-choir-pieces.ts";

/**
 * A recorded piece (D1318); `prepared` (D1360, D1364): every line sung in advance and stored as its singer's own track (a "stem":
 * `<step>-solo-v<n>.ogg`, Opus 16 kbps mono, dry and levelled, D1363), the game mixing the band from them as it plays (each line's seat
 * `pans`, one room `room` under them all, the phone's filters: the mix tools/playback/popchoir/build.py made before), the player's line
 * from its own stem (prepared-line.ts).
 */
export interface RecordedPiece {
  sound: string;
  voices: readonly number[];
  seconds: Readonly<Record<TempoStep, number>>;
  prepared?: { pans: readonly number[]; room: string };
  /** D1364: its files' folder under public/recorded (default: the piece's id); POP CHOIR's are popchoir/<id>, beside another sound's. */
  dir?: string;
  /** D1376: other sounds that play the same band with the player's line live on their own instrument (DDSP STRINGS + YOU). */
  also?: readonly string[];
}
/** D1376: Fugue I/2's DDSP STRINGS files' lengths (public/recorded/wtc1f02/index.json `len`; tools/playback/ddsp/build.py). */
const SECONDS_WTC1F02: Readonly<Record<TempoStep, number>> = { slow: 145.549, default: 111.17283333333333, fast: 80.55204166666667 };
/** D1364: POP CHOIR's room, under every piece's singers (made by build.py's first version, D1360). */
export const POP_ROOM = "recorded/ir/pop-plate.wav";
/** D1364: SOLO VOICES' row by the number of lines (presets.ts soloVoices `by`; five: the continuo, Tiger's second colour, near the middle). */
export const POP_PANS: Readonly<Record<number, readonly number[]>> = {
  2: [-0.1, 0.1],
  3: [-0.15, 0, 0.15],
  4: [-0.18, -0.06, 0.06, 0.18],
  5: [-0.2, -0.08, 0.04, 0.16, 0.06],
};
/** D1364: a POP CHOIR piece: every line playable, sung at the three steps (seconds: index.json `len`), its files in popchoir/<id>. */
const pop = (id: string, lines: number, seconds: Readonly<Record<TempoStep, number>>): RecordedPiece => ({
  sound: "popChoir",
  dir: `popchoir/${id}`,
  voices: Array.from({ length: lines }, (_, k) => k),
  seconds,
  prepared: { pans: POP_PANS[lines], room: POP_ROOM },
});
/** The recorded pieces: the sound that plays them and the voices a player may take (a file each). */
export const RECORDED_BANDS: Readonly<Record<string, RecordedPiece>> = {
  // `seconds`: each step's files' length (public/recorded/<id>/index.json `len`), against which a browser's untrimmed encoder lead is read.
  "bwv232-04": { sound: "capellaRec", voices: [0, 1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], seconds: { slow: 149.536875, default: 112.71429166666667, fast: 83.85208333333334 } },
  // D1376: DDSP STRINGS: every line of Fugue I/2 rendered by MIDI-DDSP (violin, viola, cello), the player's too; DDSP STRINGS + YOU: the same band, the player's line live.
  wtc1f02: { sound: "ddspStrings", also: ["ddspYou"], voices: [0, 1, 2], seconds: SECONDS_WTC1F02, prepared: { pans: POP_PANS[3], room: POP_ROOM } },
};
/** D1360, D1364: POP CHOIR (Saiun, Mimosa, Luther, Tiger) on each piece it sings: every line sung in advance, the player's too (prepared-line.ts). */
export const POP_BANDS: Readonly<Record<string, RecordedPiece>> = Object.fromEntries(Object.entries(POP_CHOIR_INDEX).map(([id, x]) => [id, pop(id, x.lines, x.seconds)]));
/** D1364: a piece's recorded band on a sound (a piece may have POP CHOIR and another recorded sound), or undefined. */
export function bandFor(id: string, sound: string): RecordedPiece | undefined {
  const r = RECORDED_BANDS[id];
  if (r && (r.sound === sound || r.also?.includes(sound))) return r;
  const p = POP_BANDS[id];
  return p && p.sound === sound ? p : undefined;
}
/** A band by its folder. */
const byDir = (dir: string): RecordedPiece | undefined =>
  [...Object.entries(RECORDED_BANDS), ...Object.entries(POP_BANDS)].find(([id, r]) => (r.dir ?? id) === dir)?.[1];
/** A recording's own length (s) at a bpm (0: unknown, no lead read); `sound`: the band on that sound (else the piece's first). */
export function recordedSeconds(id: string, bpm: number, sound?: string): number {
  const st = recordedStep(id, bpm);
  const r = sound ? bandFor(id, sound) : (RECORDED_BANDS[id] ?? POP_BANDS[id]);
  return st ? (r?.seconds[st] ?? 0) : 0;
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
 * voice played (or none: LISTEN, "all"), nothing muted, no takes behind. `phone`: the phone's mix. D1364: a piece of stems answers
 * `recorded/<id>/<step>-<who>.stems`, a name for its set of singers' tracks (stemUrls), the phone's mix made live.
 */
export function recordedUrl(id: string, sound: string, bpm: number, played: readonly number[] | null, phone: boolean, o: { mute?: readonly number[]; backs?: number } = {}): string | null {
  const r = bandFor(id, sound);
  if (!r || o.mute?.length || o.backs) return null;
  const step = recordedStep(id, bpm);
  if (!step) return null;
  const who = played === null || played.length === 0 ? "all" : played.length === 1 && r.voices.includes(played[0]) ? `v${played[0]}` : null;
  if (!who) return null;
  const dir = r.dir ?? id;
  if (r.prepared) return `recorded/${dir}/${step}-${who}.stems`;
  return `recorded/${dir}/${step}-${who}-${phone ? "phone" : "computer"}.mp3`;
}

/** D1364: a set's files (every line's stem at that step), or null (not a set). Pure. */
export function stemUrls(url: string): { base: string; urls: string[]; skip: number | null; band: RecordedPiece; step: TempoStep } | null {
  const m = /^recorded\/(.+)\/([a-z]+)-(all|v(\d+))\.stems$/.exec(url);
  const r = m ? byDir(m[1]) : undefined;
  if (!m || !r?.prepared) return null;
  const urls = r.prepared.pans.map((_, k) => `recorded/${m[1]}/${m[2]}-solo-v${k}.ogg`);
  return { base: `recorded/${m[1]}/${m[2]}.stems`, urls, skip: m[4] === undefined ? null : +m[4], band: r, step: m[2] as TempoStep };
}

/**
 * D1381: does this sound play the player's line from the recording (POP CHOIR, DDSP STRINGS), or live over the recorded band
 * (an `also` sound: DDSP STRINGS + YOU)? The game's gate for PreparedLine (BenchApp); before D1381 any set of stems made one, so
 * DDSP STRINGS + YOU sounded the recording for the player's line once its files had come. Pure.
 */
export function playsPreparedLine(id: string, sound: string): boolean {
  const r = bandFor(id, sound);
  return !!r?.prepared && r.sound === sound;
}

/** D1360: the player's line sung in advance for a run (one voice played on a `prepared` piece at one of its steps), or null. */
export function preparedUrl(id: string, sound: string, bpm: number, played: readonly number[] | null): string | null {
  const r = bandFor(id, sound);
  if (!r?.prepared || r.sound !== sound || !played || played.length !== 1 || !r.voices.includes(played[0])) return null;
  const step = recordedStep(id, bpm);
  return step ? `recorded/${r.dir ?? id}/${step}-solo-v${played[0]}.ogg` : null;
}

/**
 * D1364: a band of stems, ready: every line's track (the player's among them: `skip`, not in the band; null on LISTEN), each line's
 * seat, the room (null: dry), the phone's mix or the computer's, the lowest line (the phone's shelf).
 */
export interface Stems {
  kind: "stems";
  bufs: readonly AudioBuffer[];
  skip: number | null;
  pans: readonly number[];
  ir: AudioBuffer | null;
  phone: boolean;
  /** Each track's own length (s), against which an untrimmed encoder lead is read. */
  seconds: number;
}
/** What a recording decodes to: one mixed file (the Gloria), or a set of stems (POP CHOIR). */
export type BandAudio = AudioBuffer | Stems;
export const isStems = (b: BandAudio): b is Stems => (b as Stems).kind === "stems";

/** The recordings fetched and decoded, by url (one kept: a new one lets the last go). A set of stems is kept by its step (every voice). */
let cache: { url: string; buf: Promise<readonly AudioBuffer[] | null>; ready: readonly AudioBuffer[] | null } | null = null;
/** The rooms (one per url). */
const rooms = new Map<string, { p: Promise<AudioBuffer | null>; ready: AudioBuffer | null | undefined }>();
/** A recording's room fetched and decoded (once). */
export function loadRoom(url: string, ctx: BaseAudioContext): Promise<AudioBuffer | null> {
  let e = rooms.get(url);
  if (!e) {
    const entry: { p: Promise<AudioBuffer | null>; ready: AudioBuffer | null | undefined } = { p: Promise.resolve(null), ready: undefined };
    entry.p = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((ab) => ctx.decodeAudioData(ab))
      .catch(() => null)
      .then((b) => ((entry.ready = b), b));
    rooms.set(url, entry);
    e = entry;
  }
  return e.p;
}

/** The set's view for a url (its tracks decoded): the player's line left out, the piece's seats and room. */
function view(url: string, bufs: readonly AudioBuffer[], phone: boolean): Stems {
  const st = stemUrls(url)!;
  const r = st.band;
  return { kind: "stems", bufs, skip: st.skip, pans: r.prepared!.pans, ir: rooms.get(r.prepared!.room)?.ready ?? null, phone, seconds: r.seconds[st.step] ?? 0 };
}

const decoder = (ctx: BaseAudioContext, phone: boolean, ch: number): BaseAudioContext =>
  phone && typeof OfflineAudioContext !== "undefined" ? new OfflineAudioContext(ch, 1, 24000) : ctx;
const fetchDecode = (url: string, ctx: BaseAudioContext): Promise<AudioBuffer> =>
  fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((ab) => ctx.decodeAudioData(ab));

/**
 * Fetch and decode a recording (once; the last one's memory let go). A phone decodes it at 24 kHz (as BAND_SLIM keeps the band's own
 * recordings there: a slow Gloria then about 38 MB, not 77), a computer at its own rate. D1364: a set of stems fetches every line's
 * track and the room; if any cannot be had (a browser that cannot decode Opus), the live band plays (recordedFailed).
 */
export function loadRecorded(url: string, ctx: BaseAudioContext, phone: boolean): Promise<BandAudio | null> {
  const st = stemUrls(url);
  const key = st ? st.base : url;
  if (cache?.url !== key) {
    const entry: { url: string; buf: Promise<readonly AudioBuffer[] | null>; ready: readonly AudioBuffer[] | null } = { url: key, buf: Promise.resolve(null), ready: null };
    const room = st ? st.band.prepared!.room : null;
    entry.buf = (st
      ? Promise.all([...st.urls.map((u) => fetchDecode(u, decoder(ctx, phone, 1))), loadRoom(room!, ctx)]).then((bs) => bs.slice(0, -1) as AudioBuffer[])
      : fetchDecode(url, decoder(ctx, phone, 2)).then((b) => [b])
    )
      .then((b) => ((entry.ready = b), b))
      .catch(() => (FAILED.add(key), null));
    cache = entry;
  }
  return cache.buf.then((b) => (b ? (st ? view(url, b, phone) : b[0]) : null));
}
/** A recording asked for that could not be had (fetched or decoded): the live band plays. */
const FAILED = new Set<string>();
export const recordedFailed = (url: string): boolean => FAILED.has(stemUrls(url)?.base ?? url);
/** A recording already decoded (null: not yet, or never asked for). `phone`: a set's mix. */
export function recordedReady(url: string, phone = false): BandAudio | null {
  const st = stemUrls(url);
  const b = cache?.url === (st ? st.base : url) ? cache.ready : null;
  return b ? (st ? view(url, b, phone) : b[0]) : null;
}

/**
 * The encoder's lead where the browser has left it in (s); 0 where it trims it: LAME's 576 + 529 samples at the file's 48 kHz, Opus's
 * pre-skip (312 samples at 48 kHz, D1364).
 */
export function encoderLead(buf: AudioBuffer, seconds: number, opus = false): number {
  return seconds > 0 && buf.duration - seconds > (opus ? 0.004 : 0.02) ? (opus ? 312 : 1105) / 48000 : 0;
}

/** D1364: the phone's mix: high-passed here (Hz); the bass line's upper partials lifted (shelf from Hz, dB) (build.py's first mixes). */
export const PHONE_HP_HZ = 120;
export const PHONE_BASS_SHELF = { hz: 700, db: 6 } as const;
/** The room under the dry (dB, energy), as the recordings' first mix (tools/playback/popchoir/build.py WET_DB). */
export const WET_DB = { computer: 13, phone: 15 } as const;

/** D1364: a line's way to `out`: the phone's filters (the shelf on the bass), its seat; and, filtered, into `send` (the room). */
export function lineChain(ctx: BaseAudioContext, out: AudioNode, pan: number, phone: boolean, bass: boolean, send: AudioNode | null): { inp: AudioNode; nodes: AudioNode[] } {
  const inp = ctx.createGain();
  const nodes: AudioNode[] = [inp];
  let x: AudioNode = inp;
  if (phone) {
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = PHONE_HP_HZ;
    x.connect(hp);
    x = hp;
    nodes.push(hp);
    if (bass) {
      const sh = ctx.createBiquadFilter();
      sh.type = "highshelf";
      sh.frequency.value = PHONE_BASS_SHELF.hz;
      sh.gain.value = PHONE_BASS_SHELF.db;
      x.connect(sh);
      x = sh;
      nodes.push(sh);
    }
  }
  const p = ctx.createStereoPanner();
  p.pan.value = pan;
  x.connect(p).connect(out);
  nodes.push(p);
  if (send) x.connect(send);
  return { inp, nodes };
}
/** D1364: the room: a mono send into the convolver (the IR's two channels), the wet under the dry by WET_DB. */
export function roomSend(ctx: BaseAudioContext, out: AudioNode, ir: AudioBuffer, phone: boolean): { inp: AudioNode; nodes: AudioNode[] } {
  const inp = ctx.createGain();
  inp.channelCount = 1;
  inp.channelCountMode = "explicit";
  const conv = ctx.createConvolver();
  conv.normalize = false;
  conv.buffer = ir;
  const wet = ctx.createGain();
  const d = ir.getChannelData(0);
  let e = 0;
  for (let i = 0; i < d.length; i++) e += d[i] * d[i];
  wet.gain.value = 10 ** (-(phone ? WET_DB.phone : WET_DB.computer) / 20) / Math.sqrt(Math.max(1e-9, e));
  inp.connect(conv).connect(wet).connect(out);
  return { inp, nodes: [inp, conv, wet] };
}

export class RecordedBand {
  /** The playing sources (one per track) and their fades. */
  private srcs: AudioBufferSourceNode[] = [];
  private gains: GainNode[] = [];
  /** The playing sources' start: its time on the audio clock and its place in the file (s, the file's own: lead excluded). */
  private at = { when: 0, offset: 0 };
  /** Where it stopped for the clock (the file's s), so a start a moment earlier does not strike its chord again. */
  private lastPos: number | null = null;
  private key = "";
  /** The tracks it plays (one mixed file, or the band's stems), each one's encoder lead and its way in. */
  private readonly bufs: AudioBuffer[] = [];
  private readonly leads: number[] = [];
  private readonly ins: AudioNode[] = [];
  /** The game's band notes from this tick on are the recording's (a recording that arrived late: the notes before were scheduled). */
  readonly fromTick: number;
  ended = false;

  private readonly chip: Chip;
  /**
   * `seconds`: the recording's own length (s; recordedSeconds), its encoder's lead read against it. D1364: a set of stems is mixed here
   * as build.py mixed it: each line but the player's in its seat (the phone's filters first), one room under them all.
   */
  constructor(chip: Chip, audio: BandAudio, seconds: number, fromTick = -Infinity) {
    this.chip = chip;
    this.fromTick = fromTick;
    const out = chip.recordedIn();
    if (!isStems(audio)) {
      this.bufs.push(audio);
      this.leads.push(encoderLead(audio, seconds));
      this.ins.push(out);
      return;
    }
    const ctx = chip.ctx;
    const room = audio.ir ? roomSend(ctx, out, audio.ir, audio.phone) : null;
    const low = audio.bufs.length - 1;
    audio.bufs.forEach((b, k) => {
      if (k === audio.skip) return;
      const c = lineChain(ctx, out, audio.pans[k] ?? 0, audio.phone, k === low, room?.inp ?? null);
      this.bufs.push(b);
      this.leads.push(encoderLead(b, audio.seconds || seconds, true));
      this.ins.push(c.inp);
    });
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
    if (this.srcs.length) {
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
    // (No track left: the player's own line alone, or the end.)
    if (!this.bufs.length || offset >= this.bufs[0].duration - this.leads[0] - 0.05) return void (this.ended = true);
    this.start(when, offset);
  }

  private start(when: number, offset: number) {
    const ctx = this.chip.ctx;
    const srcs: AudioBufferSourceNode[] = [];
    const gains: GainNode[] = [];
    this.bufs.forEach((b, k) => {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(1, when + 0.008);
      const src = ctx.createBufferSource();
      src.buffer = b;
      src.connect(gain).connect(this.ins[k]);
      src.start(when, offset + this.leads[k]);
      srcs.push(src);
      gains.push(gain);
    });
    srcs[0].onended = () => {
      srcs.forEach((s, k) => (s.disconnect(), gains[k].disconnect()));
      if (this.srcs === srcs) (this.srcs = []), (this.gains = []), (this.ended = true);
    };
    this.srcs = srcs;
    this.gains = gains;
    this.at = { when, offset };
  }

  /** Stopped for the clock (or for good: `stop`), faded over `fadeS`. */
  halt(fadeS: number) {
    const srcs = this.srcs, gains = this.gains;
    if (!srcs.length) return;
    this.srcs = [];
    this.gains = [];
    srcs[0].onended = null;
    const t = this.chip.ctx.currentTime;
    srcs.forEach((src, k) => {
      const g = gains[k].gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + fadeS);
      try {
        src.stop(t + fadeS + 0.01);
      } catch {
        /* not started */
      }
    });
    setTimeout(() => srcs.forEach((s, k) => (s.disconnect(), gains[k].disconnect())), (fadeS + 0.1) * 1000);
  }

  /** A pause, a quit, a jump: stopped over `fadeS` (a resume starts it again at the pause point). */
  stopAll(fadeS = 0.05) {
    this.halt(fadeS);
    this.lastPos = null;
    this.key = "";
  }
}
