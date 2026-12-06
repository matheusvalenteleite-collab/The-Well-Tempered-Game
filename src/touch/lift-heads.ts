/** The subject entries' heads and the bar each begins (Dnew-lift-c-build-1; the study's lift-perf.ts helper, the only part the family lift uses). */
import type { TouchFugue } from "./fugue.ts";
import type { SubjectCues } from "./subject-fx.ts";

export interface Head { voice: number; on: number; barEnd: number }
const heads = new WeakMap<SubjectCues, Head[]>();
export function headsOf(f: TouchFugue, cues: SubjectCues): Head[] {
  let h = heads.get(cues);
  if (!h) {
    h = [];
    for (const s of cues.notes.values()) {
      if (!s.head) continue;
      const i = f.bars.findIndex((b, k) => b.on <= s.on && (k + 1 >= f.bars.length || f.bars[k + 1].on > s.on));
      h.push({ voice: s.voice, on: s.on, barEnd: i >= 0 && i + 1 < f.bars.length ? f.bars[i + 1].on : s.on + f.tpq * 4 });
    }
    heads.set(cues, h);
  }
  return h;
}
