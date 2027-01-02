/**
 * D2106: what a card of MORE BACH or CHORALES shows that is read from the piece's notes: its stars (difficulty.ts) and how many
 * entries it has. Printed as JSON ({ [id]: { stars, entries } }) for the browser build (extras-split.ts), whose cards are drawn
 * before any notes have come. Worked out at every build, so it is never stale and nothing is stored.
 */
import { CHORALES, MORE_BACH, loadExtras } from "../../src/touch/fugue.ts";
import { difficultyOf } from "../../src/bench/difficulty.ts";

await loadExtras();
process.stdout.write(JSON.stringify(Object.fromEntries([...MORE_BACH, ...CHORALES].map((f) => [f.id, { stars: difficultyOf(f).stars, entries: f.entries?.length ?? 0 }]))));
