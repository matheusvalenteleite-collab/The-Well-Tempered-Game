/**
 * D1273, CAPELLA's recorded consonants (public/samples/voxCons_*: VocalSet's four singers' sung excerpts, build_cons.py): each singer's
 * cuts fetched and decoded once (about 80 KB of MP3 a singer), with each cut's RMS, for vox-cons.ts to place against the vowel.
 */
import { VOX_CONS } from "../vox-cons-data.ts";

export interface ConsCut {
  buf: AudioBuffer;
  rms: number;
}
const store = new Map<string, Map<string, ConsCut>>();
const pending = new Map<string, Promise<void>>();

/** A singer's cuts, by name ("k", "k-2", "s-end"), once loaded. */
export const consCuts = (folder: string): Map<string, ConsCut> | undefined => store.get(folder);

/** Fetch and decode a singer's cuts (once; a cut that fails is left out: the synthesized consonant stands in). */
export function loadConsCuts(ctx: BaseAudioContext, folder: string): Promise<void> {
  const names = Object.keys(VOX_CONS[folder] ?? {});
  if (!names.length || typeof fetch === "undefined" || typeof document === "undefined") return Promise.resolve();
  let p = pending.get(folder);
  if (p) return p;
  const m = new Map<string, ConsCut>();
  p = Promise.all(
    names.map(async (n) => {
      try {
        const res = await fetch(new URL(`samples/${folder}/${n}.mp3`, document.baseURI));
        if (!res.ok) return;
        const raw = await ctx.decodeAudioData(await res.arrayBuffer());
        // The decoder's padding (an MP3's encoder delay: 0-25 ms, by browser) and any silence trimmed from both ends: the cut must
        // end where its vowel begins. Kept: from 1 ms before the first sample over 2% of the peak to 1 ms after the last.
        const d0 = raw.getChannelData(0);
        let peak = 0;
        for (let i = 0; i < d0.length; i++) peak = Math.max(peak, Math.abs(d0[i]));
        let a = 0;
        let z = d0.length - 1;
        while (a < z && Math.abs(d0[a]) < peak * 0.02) a++;
        while (z > a && Math.abs(d0[z]) < peak * 0.02) z--;
        const pad = Math.round(raw.sampleRate * 0.001);
        a = Math.max(0, a - pad);
        z = Math.min(d0.length - 1, z + pad);
        const buf = ctx.createBuffer(1, Math.max(1, z - a + 1), raw.sampleRate);
        const d = buf.getChannelData(0);
        d.set(d0.subarray(a, z + 1));
        let sum = 0;
        for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
        m.set(n, { buf, rms: Math.sqrt(sum / Math.max(1, d.length)) || 1e-4 });
      } catch {
        /* this cut stays synthesized */
      }
    }),
  ).then(() => void store.set(folder, m));
  pending.set(folder, p);
  return p;
}
