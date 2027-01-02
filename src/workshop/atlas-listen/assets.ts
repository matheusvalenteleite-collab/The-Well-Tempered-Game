/**
 * The Atlas LISTEN tab's sounds: an artifact page reaches no host but its own, so the game's samples and recorded bands ship
 * beside it as packs (tools/atlas/listen-packs.mjs). Every fetch of a "samples/…" or "recorded/…" path (the page's own folder, or
 * the website the game falls back to) is answered from a pack; a file not packed answers 404 at once, so the game falls back
 * as it does on a missing file (a recorded band → the live band). The game's own pages are untouched: only this page installs it.
 */
import { setLoadPolicy } from "../../touch/sampled.ts";

type Entry = [pack: number, offset: number, length: number];

export function installPacks(base = new URL("packs/", document.baseURI)): void {
  let index: Promise<Record<string, Entry>> | null = null;
  const packs = new Map<number, Promise<ArrayBuffer>>();
  const real = window.fetch.bind(window);
  /** What the packs answered (the offline check reads it: a sampled sound heard from its samples, not a fallback). */
  const seen = { hits: [] as string[], misses: [] as string[] };
  (window as unknown as { __atlasPacks?: typeof seen }).__atlasPacks = seen;
  const none: Record<string, Entry> = {};
  const indexOf = (): Promise<Record<string, Entry>> =>
    (index ??= real(new URL("index.json", base))
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, Entry>>) : none))
      .catch(() => none));
  const packOf = (n: number) => {
    let p = packs.get(n);
    if (!p) {
      p = real(new URL(`p${String(n).padStart(3, "0")}.mp3`, base)).then((r) => {
        if (!r.ok) throw new Error(`pack ${n}: ${r.status}`);
        return r.arrayBuffer();
      });
      p.catch(() => packs.delete(n));
      packs.set(n, p);
    }
    return p;
  };
  const keyOf = (input: RequestInfo | URL): string | null => {
    const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    let u: URL;
    try {
      u = new URL(href, document.baseURI);
    } catch {
      return null;
    }
    const m = /\/((?:samples|recorded)\/.+)$/.exec(decodeURIComponent(u.pathname));
    return m ? m[1] : null;
  };
  const type = (k: string) => (k.endsWith(".json") ? "application/json" : k.endsWith(".mp3") ? "audio/mpeg" : k.endsWith(".ogg") ? "audio/ogg" : k.endsWith(".wav") ? "audio/wav" : "application/octet-stream");
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const k = keyOf(input);
    if (!k) return real(input, init);
    const e = (await indexOf())[k];
    if (!e) return (seen.misses.push(k), new Response(null, { status: 404 }));
    seen.hits.push(k);
    try {
      const buf = await packOf(e[0]);
      return new Response(buf.slice(e[1], e[1] + e[2]), { status: 200, headers: { "content-type": type(k) } });
    } catch {
      return new Response(null, { status: 503 });
    }
  };
  // The game's notes come as MP3 here (the packs carry no Opus/AAC copies).
  setLoadPolicy({ wire: ["mp3"] });
}
