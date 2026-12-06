# Progression, unlocks, saving, help levels (implicit-rules audit)

## Summary
On play.html (entry `src/bench/lite-main.tsx`, which sets `APP.lite = true`) nothing is locked. Every piece in every tab is open from the first launch (D264, D489, D863); the tier names EASY / INTERMEDIATE / HARD / BOSS survive only as card labels and colours. The old tier-and-prelude gate (`TIER_NEEDS`, `tierLocked`, `locked`, `openTiers`) is still compiled, still tested, and still runs in bench.html (the FuguePicker wheel, `benchNext`, `continueTarget`), but no play.html path reaches it. The player's progress on play.html is a best grade and best score per piece (and per voice), kept in the browser under `tb-lite-v1`; grades earned under an older judging are moved aside, and a fugue's tempo can be moved to SLOW only by saving a separate "kept apart" score. MORE BACH and CHORALES tabs appear only on a device unlocked by a passphrase (or seven quick taps, then the passphrase). Help (slower tempo, extra aids) comes from the tutorial's `helpFor` ladder, 12% slower per notch up to three notches.

**Do tiers still gate play on play.html? No.** Trace: `lite-main.tsx` sets `APP.lite`; `BenchApp.tsx` (~266) chooses `piece` from the lite list without calling `locked()`; `liteAll` (lite.ts) returns every piece; the FuguePicker (the only UI that draws lock state and `unlockLine`) renders only when `!APP.lite` (BenchApp ~2411); the lite result branch (~1138-1156) calls `recordLite`, whose returned `opened` tiers are discarded (`opened: Tier[] = []`); `tierLocked`/`locked`/`tiersOpen` are called only in the bench branch (~1159-1171, `recordPrelude`/`recordFugue`), `benchNext` (~1501) and `home.ts continueTarget`. `?unlock=all` (stages.ts:59) opens the bench's tiers for one visit.

## Table
| # | Behaviour | file:line | Decision | Effect on play | Suspect? |
|---|---|---|---|---|---|
| 1 | Every piece is open on play.html from the start; tier shown as label/colour only | lite.ts `liteAll`, `liteLevel`/`tierLevel`; BenchApp.tsx ~266 | D264, D863 | No gating of any piece | no |
| 2 | Tier of a fugue by stars: <=2 EASY, 3 INTERMEDIATE, else HARD; wtc1f24 is BOSS; Book II tiered too | tiers.ts:28 | D232, D275 | Sets label colour and (bench) lock tier; also sets ride tolerance (row 4) | no |
| 3 | Unlock needs: INTERMEDIATE = 5 EASY fugues, HARD = 4 INTERMEDIATE, BOSS = all 23 | tiers.ts:44 | D232 | Bench only; inert on play.html | yes: dead on play.html but still tested; BOSS=ALL and the number 4 differ from lite's unused `LITE_STEP` 5 (row 6) |
| 4 | Ride tolerance per tier (ms): EASY 250, INTERMEDIATE 200, HARD 170, BOSS 170; four preludes have fitted floors (350, 270, 280, 450) | tiers.ts:72, 81, 84 | D232 (fits: none found) | A tier changes how long a note may be "ridden" (not struck) in judging, so difficulty is built into the label on play.html too | yes: the tier label is cosmetic for locking but not for judging; the four prelude values have no decision row I could find |
| 5 | Bench lock: a tier closed, or a Book I fugue whose prelude is unbeaten; Book II never locked | stages.ts:82, 92 | D232, D489 | Bench only | no |
| 6 | Lite's own tier-reveal (`liteTiers`, `liteOrder`, `liteLine`, `liteToGo`, `LITE_STEP` = 5) is unused; the file header still describes gating | lite.ts:345-354, header | D863 retired it | None (dead code); misleads a reader | yes: stale comment contradicting D863 |
| 7 | `recordLite` computes which tiers a result "opens"; BenchApp throws the answer away | lite.ts:381; BenchApp ~1138-1156 | none | None | yes: looks accidental |
| 8 | `bookTwoOpen()` always true | lite.ts:57 | D489 | Book II tab always shown | no |
| 9 | Tabs: MORE and CHORALES hidden unless unlocked; AOF, INV, GOLD for all | lite.ts:41-46 | D1196 (AOF/INV/GOLD: D-rows in lite.ts comments) | Hidden tabs are invisible, not greyed: a player never learns they exist | no |
| 10 | Unlock passphrase: only its SHA-256 stored; 7 taps within 3 s opens the prompt; correct word writes `tb-unlock-all` and reloads | unlock.ts:9, 24-25, 33, 68 | none found | Gate for MORE BACH / developer features | yes: the hash equals the word the docs call "the ricercar", so it is derivable from docs, against the file's own "never in docs" wording |
| 11 | "MORE BACH behind the ricercar" is a passphrase, not a played ricercar; no play-through of a ricercar unlocks it in code | unlock.ts; lite.ts:20, 46 | CLAUDE.md rule; later amendment in RULES-CONTROLS-REVIEW.md ~111 (not re-read) | The rule's wording ("stays behind the ricercar") does not describe the mechanism | yes |
| 12 | Unlock persists on the device; locking again by a second passphrase hash | unlock.ts:9-33 | none found | Owner can see "what a new player sees" | no |
| 13 | Progress key `tb-lite-v1`; every read and write wrapped in try/catch; unreadable storage = fresh player, nothing reported | lite.ts:196, `readLite`/`writeLite` | none | A cleared or private-window browser silently loses all progress | yes: no warning to the player |
| 14 | Judging tag "2.16": a best grade/score earned under another tag is moved to `bestOld`/old scores; the new best must beat only today's-judging score | lite.ts:209, 228-229, 266-267, 398-404 | D337, D445 | After a judging change, old grades stop counting; the player starts a fresh board | no (but surprising) |
| 15 | A better grade replaces the stored one only if it ranks higher; a failed run records nothing | lite.ts:381-384 | none found | Progress only ever goes up | no |
| 16 | `soundUnlocked` and `tempoEarned` always true; the grade thresholds (A needed for tempo, B needed for unlocks) are dead | lite.ts:244, 248 | D863 over D356, D417 | Every piece's sound and tempo choices open at once | yes: D417's B threshold and D356's A threshold survive in prose and tests |
| 17 | SLOW tempo score is kept apart: it never replaces the NORMAL best; "apart" = below 85% of the piece's normal tempo | lite.ts:413 `recordLiteSlow`; tempo-range.ts `keptApart` | D356, D1494 | Slowing down cannot raise the grade | no |
| 18 | Voice chosen last per piece is remembered (`tb-voice-by-piece-v1`); other settings are forgotten when another piece is chosen | lite.ts:517 | D863 | Returns the player to their voice; resets the rest | no |
| 19 | Platform preference `tb-lite-platform`; a computer counts as "mobile" unless unlocked | lite.ts:171-172 `litePlatform` | none found | A desktop visitor gets the touch layout, not keys, unless unlocked | yes: would surprise a keyboard player |
| 20 | Bench stages `tb-stages-v1`: a prelude is "beaten" and a fugue "won" only if played whole from bar 1 | stages.ts:24, `recordFugue` | D232 | Bench only | no |
| 21 | Fresh player's "continue" target is the first EASY prelude | home.ts ~60-100 `continueTarget` | D232 | Home's CONTINUE button; play.html's `startHere` plays the same role | no |
| 22 | Help ladder `helpFor`: slower by 12% per notch, at most 3 notches | basics/plan.ts `slower` | D289 family | Tutorial only | no |
| 23 | `ACTS_READY` = 6: a stage counts as ready after six acts | basics/plan.ts | none found | Tutorial ordering | yes: magic number |
| 24 | A lesson is skipped after 3 failed tries | tutorial.ts `skipLesson` | D289 | A player who fails thrice is moved on whether or not they have learned it | no |
| 25 | `?unlock=all` URL opens every tier for one visit, nothing kept | stages.ts:59 | none found | Anyone with the URL skips the bench gate | no (bench only) |
| 26 | Prelude tap tolerance 400 ms (preludes judged very loosely) | game/scoring.ts:136 | none found | Preludes accept a tap 400 ms from the note | yes: no row found |

## Contradictions
- lite.ts header (top of file) describes tier-by-tier opening; D863: "Let's not do any lock unlock progression for the time being". Code does not gate; the comment says it does.
- CLAUDE.md "MORE BACH stays behind the ricercar": code uses a passphrase (unlock.ts:9-33, 68); no ricercar play is checked anywhere I found.
- D417 ("every per-fugue unlock opens with a B") and D356 ("tempo toggle when completed with A"): both retired in effect by D863 (`soundUnlocked`, `tempoEarned` always true, lite.ts:244-248); the rows have not been marked superseded in the files I read.
- unlock.ts says only the hash is kept and the word is "never in docs"; the docs name the word.

## Open questions
- Whether D863's "for the time being" is meant to end; the tier code is kept ready (`TIER_NEEDS`) but nothing calls it from play.html.
- Whether bench.html is still shipped to players or is an owner-only tool.
- The exact text of RULES-CONTROLS-REVIEW.md line 111 (the ricercar amendment) was not re-read.
- Whether the four PRELUDE_FIT values (tiers.ts:81) came from a decision row.
- Whether losing progress on cleared storage (row 13) is meant to be silent.
