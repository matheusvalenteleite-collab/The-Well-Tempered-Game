/**
 * D1289, GUITAR QUARTET: a classical guitarist's left-hand vibrato on a long band note (the finger rocked along the string: the pitch
 * a few cents either side), as Bach is played on the guitar: on a note long enough to sing, after the pluck has spoken, a little
 * different from note to note; never on an open string (no finger stops it: the hand cannot vibrate it), lighter in the bass (the
 * thumb's line, the bass strings: guitarists rarely shake them). The player's own held note keeps the finger vibrato of the thumb
 * (D1014); this is the band's. `GQ_LAB` lets a render switch it off or scale it (the listening page's A/B).
 */

/** The shape: a note of at least `minS` s; still for `delay` s, then grown to its depth over `grow` s; `rate` Hz and `cents` (each ± its spread). */
export const CLASSICAL_VIB = { minS: 0.45, delay: 0.2, grow: 0.35, rate: 5.4, rateSpread: 0.6, cents: 7, centsSpread: 0.3 } as const;

/** The render's switch (the listening page): off, or its depth scaled. */
export const GQ_LAB: { vib: boolean; vibScale: number } = { vib: true, vibScale: 1 };

/** Which recordings carry it: the open strings (MIDI) of each, and its depth's share. cvGuitar plays a note in the lowest position (the six open
 *  strings and the seventh's B1 open); cvGuitarLow on the lowest string that reaches it (only E2 and B1 open), the bass players' share 0.6. */
export const VIB_SETS: Record<string, { open: readonly number[]; scale: number }> = {
  cvGuitar: { open: [35, 40, 45, 50, 55, 59, 64], scale: 1 },
  cvGuitarLow: { open: [35, 40], scale: 0.6 },
};

/** A fixed number in [0, 1) from a seed (the same note the same vibrato from run to run). */
function hash01(seed: number, salt: number): number {
  const h = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  return h - Math.floor(h);
}

/** The vibrato of a band note of `set` at `midi` lasting `durS` s, or null (a short note, an open string, a set without it, the lab off). */
export function classicalVib(set: string, midi: number, durS: number, seed: number): { rate: number; cents: number; delay: number; grow: number } | null {
  const s = VIB_SETS[set];
  if (!s || !GQ_LAB.vib || !(durS >= CLASSICAL_VIB.minS) || s.open.includes(Math.round(midi))) return null;
  const V = CLASSICAL_VIB;
  const rate = V.rate + V.rateSpread * (hash01(seed, 1) * 2 - 1);
  const cents = V.cents * s.scale * GQ_LAB.vibScale * (1 + V.centsSpread * (hash01(seed, 2) * 2 - 1));
  // A longer note's vibrato a little later and slower to grow (the finger settles), within the note.
  const delay = Math.min(V.delay + 0.05 * hash01(seed, 3), durS * 0.4);
  return cents > 0 ? { rate, cents, delay, grow: V.grow } : null;
}
