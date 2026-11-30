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
