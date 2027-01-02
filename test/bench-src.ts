/**
 * The main screen's source (see test/game-src.ts, test/chip-src.ts, test/stage-src.ts): BenchApp.tsx was split into
 * src/bench/main-screen/ (its helpers, its screens and its long effects moved out, under the same names). Tests that
 * read the main screen's source text read the hub and every file of the split, one after the other.
 */
import { readFileSync, readdirSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

/** The main screen's files: BenchApp.tsx, then src/bench/main-screen/. */
export const BENCH_FILES: readonly string[] = ["src/bench/BenchApp.tsx", ...readdirSync(new URL("../src/bench/main-screen", import.meta.url)).sort().map((f) => `src/bench/main-screen/${f}`)];
/** The main screen's whole source, indented as it stood in one file where a test looks for the indent. */
export const benchSource = (): string => BENCH_FILES.map(read).join("\n");
