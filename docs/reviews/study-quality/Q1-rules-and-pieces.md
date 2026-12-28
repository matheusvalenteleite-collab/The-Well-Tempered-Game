# Q1: Rules and pieces (WP12, read-only study)

Source: origin/claude/wtc-touchscreen-game-pzwxs4, read 6 Dec. Per-piece rows: `Q1-pieces-inventory.csv` (960 pieces, same folder). The owner's notes: x2 "the owner's ear picks, measurement suggests; stars; an outside examiner".

## Headline

1. No code gate decides main-game entry. Placement is a hand-kept list (`liteTabOf`, `MORE_SECTIONS`, `SECTION_OF` in `src/bench/lite.ts`) plus the coordinator's release (stage 6 of ALL-BACH-PLAN). docs/catalogue/catalogue.json is stale (833 of 960 pieces) and shows MORE pieces as player-live.
2. Licence and provisional status are not checked at the door. 203 of 413 MORE pieces are provisional. The CHORALES main tab (368 pieces, plus two stray ids) is CC BY-NC-SA; MORE holds 11 CC BY-NC and 2 CC BY-NC-SA, which the add-piece skill calls "a check only, never shipped".
3. Outside the 96 WTC pieces, defaults are automatic. Every tempo for AOF, INV, GOLD, CHORALES and MORE has no recordings behind it (n=0, "editorial"). Default voice is the ease rule (D454) or the piece's data, not an ear. Sounds were assigned by rule (D288, D292, D980). The owner's x2 complaint is right.

## Part 1. Rules bearing on quality or placement

| Rule | Where | What it says |
|---|---|---|
| Whole works, never add notes; ornaments from the print; written trills played | CLAUDE.md; D1493 | Standing. D1493: the player (not the game) may add passing notes on the harpsichord, under test. |
| Loudness never tied to score; bass audible; player's loudness free | CLAUDE.md; D1383 (D508 superseded) | Game's automatic balance guards polyphony. |
| No words/tags in play; no strobe | CLAUDE.md | Applies to every piece. |
| Legato is thumb-to-thumb | CLAUDE.md | No hold-and-lift teaching; no dull lines as the player's part. |
| Hit-tests at 932x430 and 667x375 | CLAUDE.md; D1303, D1304 | `thumb-reach.cjs`, `selection-overlap.cjs`: every piece card, no overlap. |
| WTC pieces carry an invented name plus BWV | CLAUDE.md (owner, 6 Dec) | |
| MORE BACH stays behind the ricercar | CLAUDE.md; lite.ts unlock | `liteTabs` hides MORE. |
| No sound change ships unheard | CLAUDE.md | Listening page, machine-checked first (note counts, each part alone, A/B differ, no masking). |
| Classical instruments play as their players can | CLAUDE.md; D1108 | Synths free. |
| Zelenka trio, Flute & harp, Bach brass stay | D1067 | Player's favourites. |
| Import as provisional into MORE only | add-piece skill; D1590, D1591 | Eight steps: licensed source, every note, repeats/upbeat/metre, disagreeing bars, tests, SOURCE.md. |
| Provisional label | credit string "PROVISIONAL UNTIL ORNAMENT CHECK"; SOURCE.md; D1501, D1502, D1540 | Cleared only by an ornament check against the print. |
| Licences | add-piece skill; D1680-D1684, D1700 | PD, CC0, CC BY-SA shippable; CC BY-NC a check only. |
| Seven-stage pipeline | docs/reports/ALL-BACH-PLAN.md lines 18-30 | Stages 3-5 are the checks; stage 6 is the coordinator's release to the main game. |
| Default tempo | src/touch/tempi.ts; D199, D285 | Recordings' median or normal; flag "editorial" where none; "slow" and "busiest" fields. |
| Default sound | src/touch/piece-sound.ts; D288, D292, D980, D1262, D1373 | OWN_SOUND, PIECE_SOUND, `ownSoundFor`; MORE sounds from `moreBachSounds()`. |
| Default voice | src/bench/flow.ts `defaultVoice`; D251, D340, D369, D454 | Preludes: own part (D251); fugues: easiest voice baked (D454); else data or first entry. |
| Difficulty stars | src/bench/difficulty.ts; D222; D232 tiers | `STAR_CUTS` [4.0, 5.0, 6.2, 7.4]; only 48 pieces show stars in the CSV. |
| Player rating stars | RateStars.tsx, ratings.ts; D1740 | A rating input, not yet a gate. |
| Owner's promising-piece stars | docs/owner/STARS.md; BACKLOG 204-222 | The owner's ear; a standing list. |
| Suite voice split | D1730 | |
| x2 / "more" verdicts | BACKLOG 40-70 | Owner wants ear-picked defaults and a fixed bar for the main game. |
| Quick vs full tier | CLAUDE.md; test/full-tier.txt | Full tier before any push. |

## Part 2. Inventory (group level; per piece in the CSV)

| Tab | Pieces | Licence | Provisional | Voices | Tempo basis | Default sound | Default voice |
|---|---|---|---|---|---|---|---|
| I (WTC 1) | 48 | CC0 (Ishizaka) | 0 | 2-5 | recordings (n 60-80) | 24 prelude/fugue spread over about 14 sounds (pianoSampled, berlinSchool, gameboy, jazzQuartet...) | prelude own part (24); ease baked (24) |
| II (WTC 2) | 48 | CC0 | 0 | 2-4 | recordings | spread (sid64, others) | same split |
| AOF | 20 | PD (19) + CC0 edition (1) | 0 | 2-4 | editorial (n=0) | rule-assigned | ease rule |
| INV | 30 | PD 26, CC BY-SA 4 | 0 | 2-3 | editorial | rule-assigned | ease rule |
| GOLD | 31 | CC0 30, PD 1 | 0 | 2-4 | editorial | rule-assigned | ease rule |
| CHORALES | 368 (+2 stray ids "CHORALE 26", "CHORALE 98" with empty fields) | CC BY-NC-SA | 0 | 4 | editorial, 60 | chamberOrgan (all 368) | Soprano from data |
| MORE | 413 | CC0 232, PD 83, CC BY-SA 85, CC BY-NC 11, CC BY-NC-SA 2 | 203 | 2-20 | editorial | harpsichordSampled 174, chamberOrgan 133, super16 55, orchestraOrgan 15, analog 4 | ease 287, data 106, first entry 20 |

Notes:
- Stars appear for 48 pieces only (WTC fugues); none for AOF, INV, GOLD, CHORALES, MORE.
- MORE contains 24 pieces with 7 voices and over 40 with 5 or more; many are large works (up to 20 voices) with no player-sized default part.
- Tests: WTC pieces are covered by `test/d640-all-pieces` (full tier) and the per-piece exhaustive files in `test/full-tier.txt`; other groups only by group tests (data load, note counts, source checks). I did not map tests piece by piece.
- Known issues: the 203 provisional MORE pieces await ornament check; 32 pieces have articulation work (docs/INSTRUMENT-PROJECT.md; the CSV `articulation_note` column came out empty, so this count is from the instrument notes, unverified here); the two stray CHORALE ids; the stale catalogue.

## Part 3. Existing measurable checks that could serve as gates

| Check | Where | Gates what |
|---|---|---|
| `test/d640-all-pieces` and the full tier | `npm run test:full` | every piece loads, plays, note counts consistent |
| Note-count and ornament check against print | add-piece skill step; SOURCE.md | clears "provisional" |
| Disagreeing-bar check between sources | add-piece skill | note accuracy |
| `defaultVoice` and difficulty (`STAR_CUTS`) | flow.ts, difficulty.ts | a computed star and voice for every piece, usable as input |
| Tempo spread from recordings (n, median, slow, busiest) | tempi.ts, data/tempi | a recordings-backed tempo; n=0 fails |
| Licence field in each SOURCE.md | data/sources | blocks CC BY-NC from the main game |
| Listening-page machine check (notes alone, no masking, A/B differ) | CLAUDE.md rule; tools/touch/listening-session | sound defaults |
| `thumb-reach.cjs`, `selection-overlap.cjs` | tools/touch | card layout at both phone sizes |
| `tsc`, `vite build` | CI | build health |
| Player RATE stars (D1740) | ratings.ts | later outside signal |

## Proposed main-game standard (for the owner's decision)

1. Licence: CC0, PD or CC BY-SA only; anything NC needs the owner's explicit yes (this affects the whole CHORALES tab).
2. Not provisional: ornament check done against the print.
3. ALL-BACH-PLAN stages 3-5 passed and recorded.
4. Tempo from recordings (n of at least about 10), not editorial; otherwise the owner sets it by ear.
5. Sound and default voice chosen by the owner's ear (listening page), not by rule.
6. A difficulty star computed, and the owner's star list plus player RATE data used as input.
7. An outside examiner (a person who has not worked on the piece) signs off.
8. One machine-readable "main game" field per piece, with a test that the tab lists match it, so the catalogue cannot drift.
