/**
 * XIV F1: print bars of the fragment (Contrapunctus 14, bars 1-239) as text, voice by voice, to read from.
 * The notes are the game's extraction of Mutopia's MIDI (data/touch/pieces.json, `bwv1080-14`, D169):
 * 4/4, 1920 ticks a quarter, bar n begins at (n-1)·7680. Voices: S A T B (highest first).
 * Each note: bar:beat (beat 1-4, fractions as .5 .25 ...), pitch, value in quarters (q = 1, h = 2, e = .5 ...).
 * Statements of the reviewed table (D707) are marked at their first note: [S1], [S2], [S3], `i` for inverted.
 *
 * Usage: node tools/xiv/bars.ts <from> [to]
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

type N = [number, number, number, number];
const all = JSON.parse(readFileSync(fileURLToPath(new URL("../../data/touch/pieces.json", import.meta.url)), "utf8")) as {
  id: string;
  voices: N[][];
  entries: { voice: number; on: number; theme?: number; inverted?: boolean }[];
}[];
const p = all.find((x) => x.id === "bwv1080-14")!;
const Q = 1920, BAR = 4 * Q;
const NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
export const name = (m: number) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;
const fmt = (x: number) => String(+x.toFixed(3));
const from = Number(process.argv[2] ?? 1), to = Number(process.argv[3] ?? from);
const VN = ["S", "A", "T", "B"];
for (let b = from; b <= to; b++) {
  console.log(`-- bar ${b}`);
  p.voices.forEach((v, vi) => {
    const s = v
      .filter((n) => n[0] < b * BAR && n[0] + n[1] > (b - 1) * BAR)
      .map((n) => {
        const e = p.entries.find((x) => x.voice === vi && x.on === n[0]);
        const tag = e ? `[S${e.theme ?? 1}${e.inverted ? "i" : ""}]` : "";
        const tied = n[0] < (b - 1) * BAR ? "~" : "";
        return tied ? `~${name(n[2])}` : `${tag}${fmt((n[0] - (b - 1) * BAR) / Q + 1)}:${name(n[2])}/${fmt(n[1] / Q)}`;
      });
    console.log(`${VN[vi]}  ${s.join(" ") || "rest"}`);
  });
}
