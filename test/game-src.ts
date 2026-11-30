/**
 * Code audit, Phase 2 (see test/stage-src.ts, test/chip-src.ts): proto-game.ts was split into src/bench/game/ (its
 * helpers moved; its big methods moved out as functions of the game, `this` written `self`). Tests that read the game's
 * source text read the hub and every file of the split; in the moved methods `self` is read back as `this`, so a test
 * written against the method's text still reads it as it was.
 */
import { readFileSync, readdirSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const files = (dir: string) => readdirSync(new URL(`../${dir}`, import.meta.url)).filter((f) => f.endsWith(".ts")).sort().map((f) => `${dir}/${f}`);
const asMethod = (t: string) => (/^\/\*\*[^\n]*Moved out of /.test(t) ? t.replace(/\bself\b/g, "this") : t);

/** The game's files: proto-game.ts, then src/bench/game/. */
export const GAME_FILES: readonly string[] = ["src/bench/proto-game.ts", ...files("src/bench/game")];
/** The engine's files: chip.ts, then src/touch/chip/. */
export const CHIP_FILES: readonly string[] = ["src/touch/chip.ts", ...files("src/touch/chip")];
/** The game's whole source, the moved methods read with `this`. */
export const gameSource = (): string => GAME_FILES.map((p) => asMethod(read(p))).join("\n");
