/**
 * ORNAMENT STUDY (branch study-ornaments-lift, prototype; never merged): four proposals, each behind a flag, ALL OFF so the game is unchanged.
 *   momentum  P1: a begun trill lives min(half a beat, 500 ms) after each counted leg, not a fixed 250 ms; with it, a leg of a begun trill may be as slow
 *             as twice the usual cap (a tired thumb's), since the rock, not the speed, is what keeps it.
 *   reenter   P2: a settled trill (written or free) restarts on the first two counted legs within the same note.
 *   shaped    P3: a trill's own notes retimed: the upper note held about 1.5 units, the rate rising from about 6 a second to the usual over the first half-beat.
 *   flickTurn P4: on a plucked sound, a quick sideways flick on a held free note gives the turn.
 */
export const ORN_STUDY = { momentum: false, reenter: false, shaped: false, flickTurn: false };
(globalThis as { __ORN_STUDY?: unknown }).__ORN_STUDY = ORN_STUDY; // the study renderer sets the flags through this

/** P1: how long a begun trill lives after a counted leg (ms), the usual `stopMs` unless momentum. */
export function trillLifeMs(stopMs: number, beatMs: number): number {
  return ORN_STUDY.momentum ? Math.max(stopMs, Math.min(500, beatMs / 2)) : stopMs;
}

/**
 * P3: retime a trill's notes [onset, length, MIDI] (ticks; `sPerTick` seconds a tick): the alternating body (upper, main, upper, ...) from the first
 * onset to the ending's (the Nachschlag, the written ending, the last held main note), the same pitches: the first (upper) note 1.5 units, then the rate
 * rising from 6 a second to the unit's over `rampS` seconds. Whole-note count parity is kept so the ending still follows the note it was written after.
 */
export function shapeTrill(parts: [number, number, number][], sPerTick: number, rampS: number): [number, number, number][] {
  if (parts.length < 6) return parts;
  const up = parts[0][2];
  const main = parts[1][2];
  if (up === main) return parts;
  let e = 0; // the body: strictly alternating up, main, up, main ... from the start, never the last note
  while (e < parts.length - 1 && parts[e][2] === (e % 2 === 0 ? up : main)) e++;
  if (e < 5) return parts;
  const t0 = parts[0][0];
  const tEnd = e < parts.length ? parts[e][0] : t0;
  const unit = parts[0][1];
  const unitS = unit * sPerTick;
  const first = 1.5 * unit;
  const onsets: number[] = [t0];
  let t = t0 + first;
  let gap = 1 / 6;
  while (t < tEnd - 0.5 * unit) {
    onsets.push(t);
    const el = (t - t0) * sPerTick;
    gap = Math.max(unitS, 1 / 6 + (unitS - 1 / 6) * Math.min(1, el / rampS));
    t += gap / sPerTick;
  }
  let m = onsets.length;
  if (m % 2 !== e % 2) m--; // the ending follows the same pitch it followed before
  if (m < 4) return parts;
  const out: [number, number, number][] = [];
  for (let i = 0; i < m; i++) out.push([Math.round(onsets[i]), Math.round((i + 1 < m ? onsets[i + 1] : tEnd) - onsets[i]), i % 2 === 0 ? up : main]);
  return [...out, ...parts.slice(e)];
}

/** P4: a sideways flick in a thumb's recent points: at least `minPx` along the bar's width within `ms`, no more than half as much up or down. */
export function flickOf(pts: { x: number; y: number; ms: number }[], minPx: number, ms: number): boolean {
  const e = pts[pts.length - 1];
  for (const q of pts) {
    if (e.ms - q.ms > ms) continue;
    const dx = Math.abs(e.x - q.x);
    if (dx >= minPx && Math.abs(e.y - q.y) * 2 <= dx) return true;
  }
  return false;
}
