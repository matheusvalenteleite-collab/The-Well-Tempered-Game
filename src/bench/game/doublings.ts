/** Doublings merged (mergeDoublings). Moved from proto-game.ts (code audit, Phase 2, D1145); move only. */
import type { OtherNote } from "../../touch/voice-mode.ts";
import { doublingSeat } from "../../touch/sound.ts";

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
      m.n.as = { ...m.n.as!, gain: m.n.as!.gain + n.as.gain, pan: m.pans.reduce((a, b) => a + b, 0) / m.pans.length };
      continue;
    }
    const c: OtherNote = { ...n, as: { ...n.as, pan: seat[1] } };
    at.set(k, { n: c, pans: [seat[1]] });
    out.push(c);
  }
  return out;
}
