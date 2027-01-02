# Builder spec: D1963-D1966 (ornaments, owner 6 Dec)

The four proposals are already written as prototypes on branch `claude/study-ornaments-lift`, behind `ORN_STUDY` flags in `src/touch/orn-study.ts`, all off. The build makes them the game's behaviour on dev (no flags, no settings switch) and removes `orn-study.ts` as a study file (move what remains into `src/bench/game/ornaments.ts` / `src/touch/free-ornament.ts`). Do not merge the study branch; port by hand from it (`git show origin/claude/study-ornaments-lift:<path>`).

1. **D1963 momentum, middle setting.** `trillLifeMs(stopMs, beatMs)` becomes `max(stopMs, min(375, beatMs / 3))` (the study had 500 and beat/2). Used at `ornaments.ts` `trillStep` (the `trillFollowsShake` check). In `free-ornament.ts` ~281, the slow-leg cap for a begun trill becomes `1.5 * th.Lm` (study: 2x). The start of a trill is unchanged.
2. **D1964 re-enter.** Make the `ORN_STUDY.reenter` branches unconditional: `proto-game.ts` ~1493 (a settled trill does not block) and ~1561 (`trillAgain`), and `trillAgain` in `ornaments.ts` ~218. Only within the same held note (D1961); a printed trill on the player's line still needs the shake (D1962).
3. **D1965 shaped trill.** `shapeTrill` applied unconditionally at `proto-game.ts` ~1529, and on the band's and the computer keys' trills too (find where those trill parts are built; the study only hooked the player's path; check whether the band path passes through the same place).
4. **D1966 flick turn.** `flickTurn` (`ornaments.ts` ~237, `flickOf`) unconditional at `proto-game.ts` ~1473, plucked sounds only. The late up-and-down wag keeps giving the turn.

**Tests.** Add tests: momentum (a rock every 330 ms keeps a begun trill; one every 450 ms lets it settle; no trill starts from slow rocks alone); re-enter (settled printed and free trills restart on the second rock, same note, no mordent/turn); shaped (same pitch multiset and ending, first note about 1.5 units, onsets quickening); flick (turn on harpsichord, nothing on a bowed sound; the wag still turns). Keep D1961's test inverted (re-land makes nothing).

**Checks.** `npx tsc --noEmit -p .`, `npm run test:full`, `npx vite build`, the two hit-test scripts. These are sound changes the owner already heard on https://claude.ai/artifact/GWTaP5EEdwbhqrPVuadoYi, except the middle setting of D1963, which he waived a page for.

**Not in this build.** P5 (the music chooses the shape) was never on the page; it needs its own clips first.
