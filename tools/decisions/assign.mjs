#!/usr/bin/env node
/**
 * Decision numbers are assigned at merge, never claimed in advance.
 * A branch writes its decision rows as `Dnew-<branch>-<n>` (slash in the branch name becomes a dash,
 * n counts from 1 on that branch) and the code cites the same placeholder. Whoever merges into dev runs
 *   node tools/decisions/assign.mjs            (replace in place; prints the mapping)
 *   node tools/decisions/assign.mjs --dry      (print the mapping only)
 * and commits the result in the same merge commit. Real numbers start at (highest D-row on dev) + 1.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const PLACEHOLDER = /Dnew-[A-Za-z0-9._-]*?-\d+(?!\d)/g;
const DIRS = ["docs", "src", "test"];
const SKIP = new Set(["node_modules", ".git", "dist", ".claude"]);
const TEXT = /\.(md|ts|tsx|mjs|cjs|js|json|css|html|txt)$/;

function* walk(dir) {
  let names;
  try { names = readdirSync(dir); } catch { return; }
  for (const n of names) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n);
    const s = statSync(p);
    if (s.isDirectory()) yield* walk(p);
    else if (TEXT.test(n)) yield p;
  }
}

/** Highest D-number: the larger of the highest row in docs/decisions/*.md (BLOCKS.md excluded) and BLOCKS.md's assign-floor. */
export function highestDecision(root) {
  const dir = join(root, "docs", "decisions");
  let max = 0;
  for (const n of readdirSync(dir)) {
    if (!n.endsWith(".md") || n === "BLOCKS.md") continue;
    for (const m of readFileSync(join(dir, n), "utf8").matchAll(/^\| D(\d+) /gm)) max = Math.max(max, Number(m[1]));
  }
  // Hand-claimed ranges not yet on dev: BLOCKS.md carries `<!-- assign-floor: 1999 -->`; numbers resume above it.
  try {
    const m = /<!--\s*assign-floor:\s*(\d+)\s*-->/.exec(readFileSync(join(dir, "BLOCKS.md"), "utf8"));
    if (m) max = Math.max(max, Number(m[1]));
  } catch { /* no BLOCKS.md: no floor */ }
  return max;
}

/** Placeholders found under docs/ src/ test/, with the file they occur in. */
export function findPlaceholders(root, files = null) {
  const found = new Map(); // placeholder -> Set(files)
  const all = files ?? DIRS.flatMap((d) => [...walk(join(root, d))]);
  for (const f of all) {
    const text = readFileSync(f, "utf8");
    for (const m of text.matchAll(PLACEHOLDER)) {
      if (!found.has(m[0])) found.set(m[0], new Set());
      found.get(m[0]).add(f);
    }
  }
  return found;
}

/** Deterministic order: by branch slug, then n. Identical placeholders share a number. */
export function buildMapping(placeholders, start) {
  const key = (p) => { const m = /^Dnew-(.*)-(\d+)$/.exec(p); return [m[1], Number(m[2])]; };
  const sorted = [...placeholders].sort((a, b) => {
    const [sa, na] = key(a), [sb, nb] = key(b);
    return sa < sb ? -1 : sa > sb ? 1 : na - nb;
  });
  const map = new Map();
  sorted.forEach((p, i) => map.set(p, `D${start + i}`));
  return map;
}

export function assign(root, { dry = false } = {}) {
  const found = findPlaceholders(root);
  const map = buildMapping(found.keys(), highestDecision(root) + 1);
  if (!dry) {
    const files = new Set([...found.values()].flatMap((s) => [...s]));
    for (const f of files) {
      const text = readFileSync(f, "utf8").replace(PLACEHOLDER, (p) => map.get(p));
      writeFileSync(f, text);
    }
  }
  return map;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const rootArg = args.find((a) => a.startsWith("--root="));
  const root = rootArg ? resolve(rootArg.slice(7)) : resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const map = assign(root, { dry: args.includes("--dry") });
  if (!map.size) console.log("no placeholders");
  for (const [p, d] of map) console.log(`${p} -> ${d}`);
}
