/**
 * Dnew-layer-gap-fix-1 (the owner, 6 Dec: "pauses in the sound when I add or subtract layers"): LISTEN's mixer change without a gap.
 * The new mix's instruments are loaded while the old mix still sounds: the mix is a global the playing game reads for every note it
 * schedules, so setting it before the samples arrive made the notes of the next look-ahead strike on unloaded instruments (silent or
 * the synthesized stand-in). Here the new mix is put in only for the moment the load is planned (Chip.prepare plans synchronously),
 * the old one is put back while the files arrive, and the new one is set only when they are in, in the same turn as the handover.
 */
export interface MixPort<M> {
  get(): M;
  set(m: M): void;
}

/** Plan `load` under `next`, keep `prev` sounding until it settles, then switch to `next`. False: a later call took over (nothing changed here). */
export async function swapMix<M>(port: MixPort<M>, next: M, load: () => Promise<unknown>, current: () => boolean): Promise<boolean> {
  const prev = port.get();
  port.set(next);
  let p: Promise<unknown>;
  try {
    p = load();
  } finally {
    port.set(prev);
  }
  await p.catch(() => undefined);
  if (!current()) return false;
  port.set(next);
  return true;
}
