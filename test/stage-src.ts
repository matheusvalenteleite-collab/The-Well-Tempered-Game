/**
 * D1128 (code audit, Phase 2): stage-bg.ts was split into src/touch/stage/ (move only). Tests that read the stages'
 * source text read the hub and every file of the split, one after the other.
 */
import { readFileSync, readdirSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const files = (dir: string) => readdirSync(new URL(`../${dir}`, import.meta.url)).filter((f) => f.endsWith(".ts")).sort().map((f) => `${dir}/${f}`);

/** The stages' whole source: the hub, the shared files, then the worlds. */
export const stageSource = (): string => ["src/touch/stage-bg.ts", ...files("src/touch/stage"), ...files("src/touch/stage/worlds")].map(read).join("\n");
/** One world's file (its painter as `const <id>: World = (k) => {…};`). */
export const worldSource = (id: string): string => read(`src/touch/stage/worlds/${id}.ts`);
