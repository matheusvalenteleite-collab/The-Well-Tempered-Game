/**
 * D1175, SHARED RUNS (the owner, 1 Dec 2026: a piece is never slowed to make it playable; "put 543 back at 72 with shared runs"): where the
 * player's line runs quicker than its limit (notes a second) at the tempo played, the player strikes every other note of the run (fewer in
 * the quickest figures) and the band sounds the notes between, on the line's own seat: every note of the score sounds, none is added or moved.
 * A run: consecutive notes each struck less than 1/limit s after the one before. At a slower tempo (SLOW) the same passage may need no
 * sharing at all. Only the pieces named here; every other piece as before.
 */
export const SHARED_RUNS: Readonly<Record<string, number>> = {
  "bwv543-2": 5.5,
  // D1201: the organ works played at their own tempo (no longer slowed for playability).
  ...Object.fromEntries(["bwv607", "bwv612", "bwv616", "bwv617", "bwv650", "bwv675", "bwv676", "bwv669", "bwv670", "bwv671", "bwv678", "bwv680", "bwv682", "bwv684", "bwv686", "bwv688"].map((id) => [id, 5.5])),
};

/**
 * The notes of the player's line the band takes, at `bpm` quarter notes a minute: walking the line, a note struck less than 1/limit s after
 * the last note the player keeps is the band's (a run of semiquavers: every other note; quicker figures: fewer still).
 */
export function sharedRunNotes<N extends { on: number }>(notes: readonly N[], tpq: number, bpm: number, limit: number): N[] {
  const minGap = (tpq * bpm) / 60 / limit; // ticks
  const ons = [...new Set(notes.map((n) => n.on))].sort((a, b) => a - b);
  const give = new Set<number>();
  let kept = -Infinity;
  for (const on of ons) {
    if (on - kept < minGap) give.add(on);
    else kept = on;
  }
  return notes.filter((n) => give.has(n.on));
}
