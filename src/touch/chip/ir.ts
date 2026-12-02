/**
 * D1319: a recorded room for a sound's effect (Preset.ir): CAPELLA · RECORDED's church, the one its recorded band was made in (Voxengo's
 * St Nicolaes Church, free to use; public/recorded/ir/ with its licence, unaltered), so the player's live line sits in the same space as
 * the recording around it. Fetched once; until it has arrived (or where it never does) the sound's generated hall plays (curves.ts
 * darkHall). Its start trimmed to the impulse's onset and its energy set to the generated hall's, so the sound's wet level is unchanged.
 */
const IRS = new Map<string, AudioBuffer | null>();
const LOADING = new Map<string, Promise<void>>();

/** Fetch and decode a room's impulse (once). */
export function loadIR(ctx: BaseAudioContext, url: string): Promise<void> {
  const had = LOADING.get(url);
  if (had) return had;
  const p = fetch(encodeURI(url))
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((ab) => ctx.decodeAudioData(ab))
    .then((b) => void IRS.set(url, onsetTrim(ctx, b)))
    .catch(() => void IRS.set(url, null));
  LOADING.set(url, p);
  return p;
}

/** Has the impulse arrived (the effect built on it)? */
export const irReady = (url: string | undefined): boolean => !!url && !!IRS.get(url);

/** The impulse from its onset (3 ms before the first sample within 30 dB of its peak). */
function onsetTrim(ctx: BaseAudioContext, b: AudioBuffer): AudioBuffer {
  let peak = 0;
  for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) peak = Math.max(peak, Math.abs(v));
  let on = b.length;
  for (let c = 0; c < b.numberOfChannels; c++) {
    const d = b.getChannelData(c);
    const i = d.findIndex((v) => Math.abs(v) > peak * 0.0316);
    if (i >= 0) on = Math.min(on, i);
  }
  on = Math.max(0, on - Math.round(0.003 * b.sampleRate));
  const out = ctx.createBuffer(b.numberOfChannels, b.length - on, b.sampleRate);
  for (let c = 0; c < b.numberOfChannels; c++) out.copyToChannel(b.getChannelData(c).subarray(on), c);
  return out;
}

const energy = (b: AudioBuffer) => {
  let e = 0;
  for (let c = 0; c < b.numberOfChannels; c++) for (const v of b.getChannelData(c)) e += v * v;
  return e / b.numberOfChannels;
};

/** The impulse at the generated hall's energy (a copy), or null where it has not arrived. */
export function irLike(ctx: BaseAudioContext, url: string | undefined, hall: AudioBuffer): AudioBuffer | null {
  const b = url ? IRS.get(url) : null;
  if (!b) return null;
  // As long as the hall it replaces and half again (a phone's shorter hall: a shorter, cheaper convolution), its last 0.3 s faded.
  const n = Math.min(b.length, Math.round(hall.duration * 1.5 * b.sampleRate));
  const f = Math.min(n, Math.round(0.3 * b.sampleRate));
  const out = ctx.createBuffer(b.numberOfChannels, n, b.sampleRate);
  for (let c = 0; c < b.numberOfChannels; c++) {
    const d = b.getChannelData(c).slice(0, n);
    for (let i = n - f; i < n; i++) d[i] *= (n - i) / f;
    out.copyToChannel(d, c);
  }
  const k = Math.sqrt(energy(hall) / Math.max(energy(out), 1e-20));
  for (let c = 0; c < out.numberOfChannels; c++) {
    const d = out.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] *= k;
  }
  return out;
}
