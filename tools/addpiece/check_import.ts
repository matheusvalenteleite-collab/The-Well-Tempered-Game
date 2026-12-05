/**
 * Counts check for an imported piece (the skill's step 6): for each id prefix, the game's notes (lines + band voices),
 * the bars, the metre and any pickup, so they can be set beside the LilyPond's own counts.
 *   npx tsx tools/addpiece/check_import.ts bwv971-
 */
import { MORE_BACH, loadExtras } from "../../src/touch/fugue.ts";

await loadExtras();
const prefix = process.argv[2] ?? "";
for (const f of MORE_BACH.filter((x) => x.id.startsWith(prefix))) {
  const lines = f.voices.map((v) => v.length);
  const band = (f.bandVoices ?? []).reduce((t, b) => t + b.notes.length, 0);
  console.log(`${f.id}: lines ${lines.join("+")} + band ${band} = ${lines.reduce((a, b) => a + b, 0) + band}; bars ${f.bars.length}; credit ${f.credit ? "yes" : "NO"}`);
}
