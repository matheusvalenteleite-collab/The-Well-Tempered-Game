# Forkel 3 handoff (6 Dec, paused on the coordinator's order)

Branch `claude/batch4b-imports`. Done and committed: lute BWV 994 (D1943), lute suite BWV 997, five movements (D1944), plus the earlier batch (solo violin and cello, 1030, 1017: D1865-D1878).
**State of the push:** dev (`claude/wtc-touchscreen-game-pzwxs4`) is merged in and the data is rebuilt, but the count tests are NOT yet re-summed and the full tier has NOT been run on the merge. Do that first:
1. `npx vitest`/`npm run test:full`, then take the new numbers from the failures in `test/d640-all-pieces.test.ts` (more bach), `test/d1672-more-browse.test.ts` (nWorks, nPieces), and check `test/d343-minimal.test.ts` and `test/more-bach.test.ts`.
2. `npx tsc --noEmit -p .`, `npx vite build`.
Reverts done: `jazzVibes` extend down is 4 (as dev); seats for `bwv988-20` and `bwv917` match dev.
**Next imports:** lute BWV 999 (Mutopia 2116 or 60), vn-concertos 1041 (CC BY-SA, tell coordinator) and 1042, Brandenburgs 1046, 1047, 1050, BWV 248 (CC BY-SA), BWV 208. 1068 likely unsuitable; 1032-1035 (PDMX only) deferred. Decision block D1943-D1950: D1945 is next.
