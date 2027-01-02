/**
 * Atlas LISTEN, EXPORT: the piece on screen rendered offline, as the listener has it set (sound, instruments, drums, tempo, mixer), to a WAV.
 * The render is the game's own listen engine on an OfflineAudioContext (a second engine, so the one the listener hears is untouched):
 * nothing here makes a sound of its own, the file is what the page plays.
 */
import { Chip } from "../../touch/chip.ts";
import { pieceLayoutNow, preset, setPieceLayout, setPreset, setVoiceMix, voiceMixNow, type PatchId } from "../../touch/sound.ts";
import { setTuning, tuningNow } from "../../touch/tuning.ts";
import { ListenEngine } from "./engine.ts";
import { applyDrumChoice } from "./drums.ts";

export const EXPORT_RATE = 44100;
/** The room's ring-out after the last note (s), and the lead before the first (s). */
const TAIL = 3;
const LEAD = 1;
/** How far the render moves between two turns of the game's frame loop (samples; a multiple of the 128-sample quantum). */
const STEP = 1024;

export interface Rendered {
  left: Float32Array;
  right: Float32Array;
  rate: number;
  seconds: number;
}

/** The frame clock of an offline render: callbacks queued, run once per STEP of rendered time. */
function manualFrames(e: ListenEngine): () => void {
  const q: (() => void)[] = [];
  e.frame = (fn) => (q.push(fn), q.length);
  e.unframe = () => {
    q.length = 0;
  };
  return () => {
    for (const fn of q.splice(0)) fn();
  };
}

/** Runs the offline context to its end, turning the game's frame loop once per STEP (as tools/atlas/listen-check.cjs does). */
export async function driveOffline(ac: OfflineAudioContext, turn: () => void, onProgress?: (done: number) => void): Promise<AudioBuffer> {
  const dt = STEP / ac.sampleRate;
  const total = ac.length / ac.sampleRate;
  let k = 1;
  const tick = () => {
    turn();
    k++;
    onProgress?.(Math.min(1, (k * dt) / total));
    if (k * dt < total) void ac.suspend(k * dt).then(tick);
    void ac.resume();
  };
  void ac.suspend(dt).then(tick);
  return ac.startRendering();
}

export interface ExportSetup {
  piece: string;
  sound: string;
  voice: number;
  rate: number;
  /** The instruments per voice (the picker's), null where the sound's own. */
  mix: readonly (readonly PatchId[] | null)[] | null;
  /** The drums (drums.ts): null as the game's switch has it (null here too), else a library style or "none". */
  drums?: string | null;
}

/**
 * The piece's length at this tempo (s): a game built on a one-second offline context says where its last tick falls.
 */
async function lengthOf(s: ExportSetup): Promise<number> {
  const ac = new OfflineAudioContext(2, EXPORT_RATE, EXPORT_RATE);
  const e = new ListenEngine({ makeChip: () => new Chip(ac) });
  manualFrames(e);
  await e.setPiece(s.piece, s.sound, s.voice);
  e.drums = s.drums ?? null;
  e.setRate(s.rate);
  if (s.mix) await e.setMix(s.mix);
  await e.play();
  const g = e.game;
  const f = e.f;
  const out = g && f ? g.timeAt(f.length) - g.timeAt(f.bars[0]?.on ?? 0) : 0;
  e.stop();
  return out;
}

/** Renders the setup to stereo samples. The listener's mixer (mixer.ts) is global state and applies as it stands. */
export async function renderPiece(s: ExportSetup, onProgress?: (done: number) => void): Promise<Rendered> {
  // setPiece clears the instrument mix, a global the listener's engine reads: kept and put back after.
  // So do the sound, the piece's line-up and the tuning (the engine's applySound): the listener's engine plays on, its drums and voices unchanged.
  const keep = voiceMixNow();
  const keepPreset = preset();
  const keepLayout = pieceLayoutNow();
  const keepTuning = tuningNow();
  try {
    const secs = await lengthOf(s);
    const frames = Math.ceil((secs + LEAD + TAIL) * EXPORT_RATE);
    const ac = new OfflineAudioContext(2, frames, EXPORT_RATE);
    const e = new ListenEngine({ makeChip: () => new Chip(ac) });
    const turn = manualFrames(e);
    e.drums = s.drums ?? null;
    await e.setPiece(s.piece, s.sound, s.voice);
    e.setRate(s.rate);
    if (s.mix) await e.setMix(s.mix);
    const started = e.play();
    const done = driveOffline(ac, turn, onProgress);
    await started;
    const buf = await done;
    e.stop();
    return { left: buf.getChannelData(0), right: buf.getChannelData(1), rate: EXPORT_RATE, seconds: secs };
  } finally {
    setVoiceMix(keep);
    setPreset(keepPreset);
    setPieceLayout(keepLayout);
    setTuning(keepTuning.id, keepTuning.a);
    applyDrumChoice(s.piece, s.drums ?? null);
  }
}

/** 16-bit stereo PCM WAV (RIFF), clipped at full scale. */
export function encodeWav(left: Float32Array, right: Float32Array, rate: number): Uint8Array {
  const n = Math.min(left.length, right.length);
  const out = new Uint8Array(44 + n * 4);
  const v = new DataView(out.buffer);
  const tag = (at: number, t: string) => {
    for (let i = 0; i < t.length; i++) v.setUint8(at + i, t.charCodeAt(i));
  };
  tag(0, "RIFF");
  v.setUint32(4, 36 + n * 4, true);
  tag(8, "WAVE");
  tag(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 2, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 4, true);
  v.setUint16(32, 4, true);
  v.setUint16(34, 16, true);
  tag(36, "data");
  v.setUint32(40, n * 4, true);
  const pcm = (x: number) => Math.round(Math.max(-1, Math.min(1, x)) * (x < 0 ? 32768 : 32767));
  for (let i = 0; i < n; i++) {
    v.setInt16(44 + i * 4, pcm(left[i]), true);
    v.setInt16(46 + i * 4, pcm(right[i]), true);
  }
  return out;
}

/** The file's name: the piece, its sound, its tempo. */
export function exportName(title: string, bwv: string, soundName: string, rate: number): string {
  const raw = `${title} ${bwv} - ${soundName} - x${rate.toFixed(2)}`;
  return `${raw.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim()}.wav`;
}

/** Hands the file to the browser as a download. */
export function download(bytes: Uint8Array, name: string): void {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "audio/wav" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
