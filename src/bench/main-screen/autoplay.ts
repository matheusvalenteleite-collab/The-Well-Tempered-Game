/** The voice playing itself on the bars, for screenshots only (`&auto=1`). */
import { ProtoGame } from "../proto-game.ts";

/**
 * The design study's `&auto=1` (screenshots only): the voice plays itself on the bars, each note touched
 * at its row as it comes and let go near its end.
 */
export function autoplay(g: ProtoGame, st: { id: number; held: { id: number; end: number } | null; last: number; shake?: { id: number; until: number; k: number; legs: number; x: number; y: number; w: number; h: number; side: "left" | "right" } }) {
  const area = document.querySelector(".tg-play")?.getBoundingClientRect();
  if (!g.rows || !area) return;
  const ts = performance.now();
  // D353: a written ornament shaken as the contour reader reads it (small, quick legs; a trill through 60% of its note).
  const sh = st.shake;
  if (sh && st.held?.id === sh.id && g.now < sh.until && sh.k < sh.legs) {
    sh.k++;
    g.move(sh.id, { side: sh.side, x: sh.x, y: sh.y + (sh.k % 2 ? 5 : 0), w: sh.w, h: sh.h }, ts);
  }
  if (st.held && g.now >= st.held.end) {
    g.up(st.held.id, ts);
    st.held = null;
  }
  const i = g.next();
  if (i < 0 || i === st.last) return;
  const n = g.notes[i];
  if (g.now < n.on) return;
  if (st.held) g.up(st.held.id, ts);
  st.last = i;
  st.id++;
  const side = st.id % 2 ? "left" : "right";
  const c = { side, x: st.id % 2 ? 20 : area.width - 20, y: g.rows.yOf(n.step), w: area.width, h: area.height } as const;
  g.down(st.id, c, ts);
  st.held = { id: st.id, end: n.on + n.dur * 0.85 };
  const orn = g.shakeAt(0, i);
  if (orn) st.shake = { id: st.id, until: n.on + n.dur * 0.6, k: 0, legs: orn.kind === "trill" ? 999 : 2, x: c.x, y: c.y, w: c.w, h: c.h, side };
}
