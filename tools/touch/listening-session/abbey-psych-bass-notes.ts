// Dnew-abbey-road-psych-2: the bass's written notes (the lowest voice's MIDI pitches, bars fromBar..toBar) of each clip, for
// abbey-psych-check.cjs's "the bass alone sounds at its written pitches". usage: node abbey-psych-bass-notes.ts <render dir> > notes.json
import { readFileSync } from "node:fs";
import { fugueById, registerPieces, type TouchFugue } from "../../../src/touch/fugue.ts";

const dir = process.argv[2];
const more = JSON.parse(readFileSync(new URL("../../../data/touch/more-bach.json", import.meta.url), "utf8"));
registerPieces((Array.isArray(more) ? more : (more.pieces ?? Object.values(more))) as TouchFugue[]);
const out: Record<string, number[]> = {};
for (const id of process.env.ONLY ? process.env.ONLY.split(",") : ["wtc1f16", "wtc2f07", "bwv790", "bwv794"]) {
  const j = JSON.parse(readFileSync(`${dir}/${id}-Lt.json`, "utf8"));
  const f = fugueById(id);
  const on = (n: number) => f.bars.find((b) => b.n === n)?.on ?? (n - 1) * f.barTicks;
  const from = on(j.fromBar ?? 1), to = on((j.toBar ?? f.bars.length) + 1);
  const bass = f.voices[f.voices.length - 1];
  out[id] = bass.filter(([t]) => t >= from && t < to).map(([, , m]) => m);
}
console.log(JSON.stringify(out));
