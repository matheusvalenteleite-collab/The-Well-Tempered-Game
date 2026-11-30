# Move-only splits of giant files (code audit, Phase 2; D1119)

1. `node tools/refactor/split.cjs <file> <spec.json>`: dry run; prints each chunk's dependencies and refuses a chunk that
   needs the hub's own names. Add `--write` to split. The spec lists each chunk's first line (as
   `lineOf(fullStart) + 1`: the line after the previous statement ends) and its file (`null` = stays in the hub). The hub
   re-exports exactly its old public names, in the old order, so importers don't change.
2. Proof, before and after:
   - `node --experimental-strip-types tools/refactor/snapshot.mts $PWD/<file>`: every export, deep, with functions as
     source text; the two snapshots must be byte-identical.
   - `node tools/refactor/decls.cjs <old file>` against `node tools/refactor/decls.cjs <hub> <dir>/*.ts`: the multiset of
     top-level declarations, word for word (only the new files' header lines may differ).
   - Audio (sound and engine files): tools/touch/bass-phone/render.cjs with `Math.random` seeded by an init script,
     each sound's mix before and after, on a freshly started dev server; `python3 tools/refactor/wavdiff.py a b`:
     at most 1 unit apart (Chromium's own run-to-run rounding).
   - tsc, `npm run test:full`, `npx vite build`, thumb-reach.

## stage-bg.ts (D1124)
The worlds were one object literal (`WORLDS`); `node tools/refactor/unfold-table.cjs src/touch/stage-bg.ts WORLDS World` first
turns each entry into its own top-level `const wtc1f01: World = (k) => {…};` (indent two spaces less, nothing else),
then split.cjs with spec-stage-bg.json gives one file per world in `src/touch/stage/worlds/`. Proof:
`PORT=5300 node tools/refactor/stage-hash.cjs` (dev server on 5300) paints every piece's stage at four moments and in
QUIET, random and clocks seeded, and prints a pixel hash per piece; before and after identical.
`node tools/refactor/world-compare.cjs <old stage-bg.ts>`: each world's code and comments as before, whitespace aside.
Tests that read the stages' source use test/stage-src.ts.
