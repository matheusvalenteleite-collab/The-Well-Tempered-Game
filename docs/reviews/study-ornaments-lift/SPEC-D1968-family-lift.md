# Builder spec: D1968, the per-instrument lift (owner chose C for all five, 6 Dec)

**What ships.** For `harpsichordSampled`, `stringConsort`, `oboeTrio`, `chamberOrgan` and `pianoSampled`: the instrument's performer's lift (version B on https://claude.ai/artifact/DY5fDxbq5zYnmX1USe5fyD) plus the player's own subject entries +1.5 dB; band entries 0 dB. Every other sound unchanged (ENTRY player +2, band +1).

**Where the code is.** Branch `claude/study-ornaments-lift`, commit 6e27faa6: `src/touch/lift-family.ts` (all means, behind `FAMILY.on`, default null), hooks in `src/bench/game/step.ts`, `src/bench/proto-game.ts`, `src/touch/colour.ts`, `src/touch/lift-perf.ts`, `src/touch/chip/play-types.ts`. The means per instrument and the per-class level factors (`tools/touch/listening-session/lift-family/lv.json`) are in METHOD.md there. Port by hand onto dev (do not merge the study branch).

**Build.**
1. `FAMILY.on` follows the current sound: set to the family for those five sound ids, null otherwise; no settings switch (CLAUDE.md).
2. Carry the level-neutralising factors from lv.json into the code as constants (the colour means must not change level; B was within 0.5 dB of A).
3. Entry levels per sound: those five → player +1.5 dB, band 0; others → as now.
4. The player's own notes: colour only, never timing or articulation (test: note times and lengths of the player's line identical with the lift on and off).
5. Organ: a voice keeps one registration from entry to rest; never a mid-line change (test).

**Tests.** The five sounds: same note count on and off; the player's timing unchanged; organ rest-to-rest rule; harpsichord level unchanged by its means; other sounds byte-for-byte as before. Then tsc, `npm run test:full`, vite build, both hit-test scripts.

**Not yet.** Plucked (harp, lute, guitars), voices, brass, chips: a second page first (plan L4).
