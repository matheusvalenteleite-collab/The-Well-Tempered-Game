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

## stage-bg.ts (D1128)
The worlds were one object literal (`WORLDS`); `node tools/refactor/unfold-table.cjs src/touch/stage-bg.ts WORLDS World` first
turns each entry into its own top-level `const wtc1f01: World = (k) => {…};` (indent two spaces less, nothing else),
then split.cjs with spec-stage-bg.json gives one file per world in `src/touch/stage/worlds/`. Proof:
`PORT=5300 node tools/refactor/stage-hash.cjs` (dev server on 5300) paints every piece's stage at four moments and in
QUIET, random and clocks seeded, and prints a pixel hash per piece; before and after identical.
`node tools/refactor/world-compare.cjs <old stage-bg.ts>`: each world's code and comments as before, whitespace aside.
Tests that read the stages' source use test/stage-src.ts.

## chip.ts (D1135)
Its helpers split as above (split.cjs, spec-chip.json; the file's imports first hoisted to the top, and its `export { TOP_Q }`
written `export { TOP_Q } from "./band-fx.ts"`). Then `node tools/refactor/extract-methods.cjs src/touch/chip.ts Chip
tools/refactor/spec-chip-methods.json --write` moves the class's big methods out as functions `name(self, …)`: the body as
before, every `this` that means the engine written `self`; the method a one-line call. tsc then names the members that
must lose `private` and the imports the hub no longer uses: `node tools/refactor/fix-unused.cjs src/touch/chip.ts <tsc
output>`. Proof: `node tools/refactor/method-compare.cjs <old chip.ts> Chip src/touch/chip/<files>`: every function's
parameters, return type and body (comments aside) the method's, `this` read `self`. Audio: render-seeded.cjs (render.cjs
with Math.random seeded), the 25 sounds and 8 with DRUMS, backing and own kit on, before and after: within the
renderer's own run-to-run noise (at most 1-2 units of 32768). Tests that read the engine's source use test/chip-src.ts.

## proto-game.ts (D1145)
As chip.ts: `python3 tools/refactor/hoist-imports.py src/bench/proto-game.ts`, split.cjs with spec-proto-game.json, then
extract-methods.cjs with spec-proto-game-methods.json (ProtoGame's 47 biggest methods into src/bench/game/), fix-unused.cjs.
Proof: method-compare.cjs (47 functions, 0 differ), 33 renders (render-seeded.cjs drives ProtoGame) before and after within
the renderer's noise (a first render after a cold dev server can differ in a second of drums; re-render to confirm), the
full tests. Tests that read the game's or the engine's source use test/game-src.ts (gameSource, GAME_FILES, CHIP_FILES).
