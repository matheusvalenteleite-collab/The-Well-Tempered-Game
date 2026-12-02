/**
 * D1360, POP CHOIR'S PREPARED LINE (D1342-D1345: the owner, "DEFINITELY A" for every line sung in advance; on D1343's page "your
 * recommendation C"; "smooth seems fine"). On a recorded piece whose sound sings every line in advance (RECORDED_BANDS `prepared`: POP
 * CHOIR on Fugue I/1) the band is the recording without the player's line (recorded-band.ts) and the player's own line is its singer's
 * recording too, sounded note by note by the thumbs: each note a slice of that recording, from its consonant (CONS_S before the beat) to
 * the next note's consonant (or its own end and a short tail before a rest).
 *
 * Way C (D1344): a touch before the slice's start waits for it (the singer on the beat, never ahead of the choir); up to JOIN_LATE_S late
 * it joins the recording where it is; later it sings the note from its start (its vowel FRESH_BACK_S before the onset), a little late.
 * The next note's slice takes over with a XFADE_S crossfade (both in place: seamless). An early lift lets go smoothly (D1345: a curved
 * fade of RELEASE_S, never past the note's own end). A wrong or missed note is silent (the game's rule; play.ts). The slices sound in the
 * recording's room (the band's, baked into its files: here a convolver on the same IR at the same level under the dry) and the phone's
 * filters as its mix, through the recording's way in (Chip.recordedIn): the player's line level with the band's.
 */
import type { Chip } from "../../touch/chip.ts";
import type { Sounding } from "../../touch/chip/damping.ts";
import { PRE_S, encoderLead } from "./recorded-band.ts";

/** The consonant before the beat (s): a slice starts this far before its note. */
export const CONS_S = 0.07;
/** A touch up to this late (s) joins the recording where it is. */
export const JOIN_LATE_S = 0.05;
/** A later touch sings its note from just before the vowel (s before the onset). */
export const FRESH_BACK_S = 0.03;
/** The next note's slice over the last one (s). */
export const XFADE_S = 0.03;
/** D1345: an early lift's release (s, a curved fade), at most. */
export const RELEASE_S = 0.25;
/** Before a rest a slice rings this long past its note (the singer's release in the recording). */
export const TAIL_S = 0.12;
/** The room under the dry (dB, energy), as the recording's mix (tools/playback/popchoir/build.py WET_DB). */
export const WET_DB = { computer: 13, phone: 15 } as const;
/** The phone's mix: high-passed here (Hz); the bass line's upper partials lifted (shelf from Hz, dB). */
export const PHONE_HP_HZ = 120;
export const PHONE_BASS_SHELF = { hz: 700, db: 6 } as const;

/** A slice for a note (the file's own seconds), or null (nothing left to sing). Pure. */
export function sliceOf(fileNow: number, fileOn: number, recEnd: number): { delay: number; offset: number; len: number; fade: number } | null {
  // Past the slice's end: nothing (the game's window never strikes so late).
  if (fileNow >= recEnd) return null;
  const recStart = fileOn - CONS_S;
  let delay = 0;
  let offset: number;
  let fade = 0.012;
  if (fileNow <= recStart) {
    // Early: waits for its consonant.
    delay = recStart - fileNow;
    offset = recStart;
    fade = 0.008;
  } else if (fileNow <= fileOn + JOIN_LATE_S) offset = fileNow;
  else {
    // Late: the note from its start, a little late.
    offset = fileOn - FRESH_BACK_S;
    fade = 0.015;
  }
  const len = recEnd - offset;
  return len > 0.02 ? { delay, offset, len, fade } : null;
}

/** Where a note's slice ends in the file: the next note's consonant if it follows at once, else the note's end and a tail. Pure. */
export function recEndOf(fileEnd: number, fileNext: number | null): number {
  return fileNext !== null && fileNext - fileEnd < 0.05 ? fileNext - CONS_S : fileEnd + TAIL_S;
}

/** An early lift's fade (s): RELEASE_S, never past the slice's end (at least 0.1). Pure. */
export const releaseOf = (at: number, end: number): number => Math.min(RELEASE_S, Math.max(0.1, end - at));

/** What the line needs of the game: its clock and the notes of the player's track. */
export interface PrepGame {
  timeAt(tick: number): number;
  readonly tracks: readonly { readonly notes: readonly { on: number; dur: number }[] }[];
}

interface Slice {
  src: AudioBufferSourceNode;
  g: GainNode;
  start: number;
  end: number;
}

export class PreparedLine {
  private cur: Slice | null = null;
  private readonly inp: GainNode;
  private readonly nodes: AudioNode[] = [];
  private readonly lead: number;

  /**
   * `buf`: the player's line alone, dry (PRE_S before tick 0); `seconds` its own length (the encoder's lead read against it); `pan` its
   * seat; `ir` the recording's room; `bass`: the lowest line (the phone's shelf).
   */
  private readonly chip: Chip;
  private readonly buf: AudioBuffer;
  constructor(
    chip: Chip,
    buf: AudioBuffer,
    seconds: number,
    pan: number,
    ir: AudioBuffer | null,
    phone: boolean,
    bass: boolean,
  ) {
    this.chip = chip;
    this.buf = buf;
    const ctx = chip.ctx;
    this.lead = encoderLead(buf, seconds);
    this.inp = ctx.createGain();
    let x: AudioNode = this.inp;
    if (phone) {
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = PHONE_HP_HZ;
      x.connect(hp);
      x = hp;
      this.nodes.push(hp);
      if (bass) {
        const sh = ctx.createBiquadFilter();
        sh.type = "highshelf";
        sh.frequency.value = PHONE_BASS_SHELF.hz;
        sh.gain.value = PHONE_BASS_SHELF.db;
        x.connect(sh);
        x = sh;
        this.nodes.push(sh);
      }
    }
    const out = chip.recordedIn();
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    x.connect(p).connect(out);
    this.nodes.push(p);
    if (ir) {
      const conv = ctx.createConvolver();
      conv.normalize = false;
      conv.buffer = ir;
      const wet = ctx.createGain();
      const d = ir.getChannelData(0);
      let e = 0;
      for (let i = 0; i < d.length; i++) e += d[i] * d[i];
      wet.gain.value = 10 ** (-(phone ? WET_DB.phone : WET_DB.computer) / 20) / Math.sqrt(Math.max(1e-9, e));
      x.connect(conv).connect(wet).connect(out);
      this.nodes.push(conv, wet);
    }
  }

  /** The file's place (s) at audio time `t` on the game's clock now. */
  private fileAt(g: PrepGame, t: number): number {
    return t - g.timeAt(0) + PRE_S;
  }

  /** The player's note `i` on track `k` struck now (right): its slice, as a Sounding (an early lift its release), or null. */
  strike(g: PrepGame, k: number, i: number): Sounding | null {
    const notes = g.tracks[k]?.notes;
    const n = notes?.[i];
    if (!n) return null;
    const ctx = this.chip.ctx;
    const now = ctx.currentTime + 0.005;
    const pos = (tick: number) => g.timeAt(tick) - g.timeAt(0) + PRE_S;
    // The next onset (a chord within the line, struck whole, is one slice: its divisi is in the recording).
    let j = i + 1;
    while (notes[j] && notes[j].on <= n.on) j++;
    const next = notes[j];
    const sl = sliceOf(this.fileAt(g, now), pos(n.on), recEndOf(pos(n.on + n.dur), next ? pos(next.on) : null));
    if (!sl) return null;
    const room = this.buf.duration - this.lead - sl.offset;
    if (room <= 0.02) return null;
    const len = Math.min(sl.len, room);
    const start = now + sl.delay;
    const end = start + len;
    const src = ctx.createBufferSource();
    src.buffer = this.buf;
    const gn = ctx.createGain();
    gn.gain.setValueAtTime(0, start);
    gn.gain.linearRampToValueAtTime(1, start + sl.fade);
    gn.gain.setValueAtTime(1, Math.max(start + sl.fade, end - 0.05));
    gn.gain.linearRampToValueAtTime(0, end);
    src.connect(gn).connect(this.inp);
    src.start(start, sl.offset + this.lead, len + 0.02);
    const s: Slice = { src, g: gn, start, end };
    src.onended = () => {
      src.disconnect();
      gn.disconnect();
      if (this.cur === s) this.cur = null;
    };
    if (this.cur && this.cur.end > start) this.cut(this.cur, start, XFADE_S);
    this.cur = s;
    return {
      stop: (at?: number) => {
        const t = Math.max(at ?? ctx.currentTime, ctx.currentTime);
        if (t < s.end) this.cut(s, t, releaseOf(t, s.end), true);
      },
      bend: () => {},
    };
  }

  /** A slice let go at `at` over `f` (s): a straight crossfade, or (`curve`) a singer's release. */
  private cut(s: Slice, at: number, f: number, curve = false) {
    const ctx = this.chip.ctx;
    at = Math.max(at, ctx.currentTime);
    if (at >= s.end) return;
    if (at <= s.start) {
      // Not begun (an early touch let go before its beat): it never sounds.
      try {
        s.src.stop();
      } catch {
        /* not started */
      }
      s.end = s.start;
      return;
    }
    const g = s.g.gain;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(at);
    else {
      g.cancelScheduledValues(at);
      g.setValueAtTime(1, at);
    }
    if (curve) {
      g.setTargetAtTime(0, at, f / 4.5);
      g.setValueAtTime(0, at + f);
    } else g.linearRampToValueAtTime(0, at + f);
    try {
      s.src.stop(at + f + 0.02);
    } catch {
      /* ended */
    }
    s.end = at + f;
  }

  /** A pause, a quit, a jump: every slice out over `fadeS`. */
  stopAll(fadeS = 0.05) {
    if (this.cur) this.cut(this.cur, this.chip.ctx.currentTime, fadeS);
    this.cur = null;
  }

  /** The run over: its nodes let go (after the last fade). */
  dispose() {
    this.stopAll();
    setTimeout(() => {
      for (const n of [this.inp, ...this.nodes]) n.disconnect();
    }, 400);
  }
}

/** The prepared lines fetched and decoded, by url (one kept). */
let cache: { url: string; buf: Promise<AudioBuffer | null>; ready: AudioBuffer | null } | null = null;
/** Fetch and decode the player's prepared line (a phone at 24 kHz, as the recorded band). */
export function loadPrepared(url: string, ctx: BaseAudioContext, phone: boolean): Promise<AudioBuffer | null> {
  if (cache?.url === url) return cache.buf;
  const entry: { url: string; buf: Promise<AudioBuffer | null>; ready: AudioBuffer | null } = { url, buf: Promise.resolve(null), ready: null };
  entry.buf = fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((ab) => (phone && typeof OfflineAudioContext !== "undefined" ? new OfflineAudioContext(1, 1, 24000) : ctx).decodeAudioData(ab))
    .then((b) => ((entry.ready = b), b))
    .catch(() => null);
  cache = entry;
  return entry.buf;
}
export function preparedReady(url: string): AudioBuffer | null {
  return cache?.url === url ? cache.ready : null;
}

/** The recording's room (one per url). */
const rooms = new Map<string, Promise<AudioBuffer | null>>();
export function loadPrepRoom(url: string, ctx: BaseAudioContext): Promise<AudioBuffer | null> {
  let p = rooms.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((ab) => ctx.decodeAudioData(ab))
      .catch(() => null);
    rooms.set(url, p);
  }
  return p;
}
