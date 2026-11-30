/**
 * Code audit, Phase 2 (see test/stage-src.ts): chip.ts was split into src/touch/chip/ (its helpers moved; its big
 * methods moved out as functions of the engine, `this` written `self`). Tests that read the engine's source text read
 * the hub and every file of the split, one after the other.
 */
import { readFileSync, readdirSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const files = (dir: string) => readdirSync(new URL(`../${dir}`, import.meta.url)).filter((f) => f.endsWith(".ts")).sort().map((f) => `${dir}/${f}`);

/** The engine's whole source: chip.ts, then src/touch/chip/. */
export const chipSource = (): string => ["src/touch/chip.ts", ...files("src/touch/chip")].map(read).join("\n");
