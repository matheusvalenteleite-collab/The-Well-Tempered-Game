/** Doublings merged (mergeDoublings), and silent with the player's missed note (doublingFate, D2092). Moved from proto-game.ts (code audit, Phase 2, D1145); move only. */
import type { OtherNote } from "../../touch/voice-mode.ts";
import { doublingSeat } from "../../touch/sound.ts";
import type { LaneNote } from "../../touch/lanes.ts";

/** D1088: the doubling instruments' notes (OtherNote.as) on one instrument, note, onset, length and seat level merged into one (gains summed, seats' pans averaged); those seated nowhere on this sound dropped; the rest as they are. */
export function mergeDoublings(others: OtherNote[], count: number): OtherNote[] {
  const out: OtherNote[] = [];
  const at = new Map<string, { n: OtherNote; pans: number[] }>();
  for (const n of others) {
    if (!n.as) {
      out.push(n);
      continue;
    }
    const seat = doublingSeat(n.as.seat, count);
    if (!seat) continue;
    const k = `${seat[0]}:${seat[2] ?? 1}:${n.on}:${n.dur}:${n.midi}`;
    const m = at.get(k);
    if (m) {
      m.pans.push(seat[1]);
      if (n.voice !== m.n.voice) m.n.with = [...new Set([...(m.n.with ?? [m.n.voice]), n.voice])];
      m.n.as = { ...m.n.as!, gain: m.n.as!.gain + n.as.gain, pan: m.pans.reduce((a, b) => a + b, 0) / m.pans.length };
      continue;
    }
    const c: OtherNote = { ...n, as: { ...n.as, pan: seat[1] } };
    at.set(k, { n: c, pans: [seat[1]] });
    out.push(c);
  }
  return out;
}

/** The played line's part of a run that doublingFate reads (ProtoGame's tracks). */
interface Played {
  tracks: readonly { voice: number; notes: readonly LaneNote[] }[];
}

/**
 * D2092 (the owner, 6 Dec: "when a game-played instrument doubles the player's line, it is silent for that missed note too"): what becomes
 * of a doubling instrument's note, by the player's note it doubles (the one struck with it, or sounding under it). "go": that note was
 * struck, or none of the player's is there, or the doubling sounds with a voice of the game's as well; "wait": not struck yet; "silent":
 * missed or struck wrong. Any other note of the game's is always "go".
 */
export function doublingFate(g: Played, n: OtherNote): "go" | "wait" | "silent" {
  if (!n.as) return "go";
  let wait = false;
  for (const v of n.with ?? [n.voice]) {
    let mine: LaneNote | null = null;
    for (const t of g.tracks) {
      if (t.voice !== v && !t.notes.some((m) => m.voice === v)) continue;
      // The notes are in order: the last begun by then.
      let lo = 0;
      let hi = t.notes.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (t.notes[mid].on <= n.on) lo = mid + 1;
        else hi = mid;
      }
      for (let i = lo - 1; i >= 0 && !mine; i--) {
        const m = t.notes[i];
        if ((m.voice ?? t.voice) !== v) continue;
        if (n.on >= m.on + m.dur && n.on !== m.on) break;
        mine = m;
      }
    }
    if (!mine || mine.state === "hit") return "go";
    if (mine.state === "pending") wait = true;
  }
  return wait ? "wait" : "silent";
}
