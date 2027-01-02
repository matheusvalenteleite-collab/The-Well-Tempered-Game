# Menus, sound picker, settings, switches (implicit-rules audit)

Read-only audit. "D-row" = decision row; "(code)" means a D-number is cited in a code comment and I did not open the row.

## Summary
On play.html (lite mode) a locked phone opens on the Intro (one touch to begin, one more skips it), then the Selection screen with the first piece already chosen. The player taps the SOUND knob, picks a card (a 3.5 s audition plays), closes the grid, optionally taps another tile, and taps PLAY: about 5 to 6 taps, with no pop-up. Settings holds language, volume, stage, canons, world sounds, pistons, latency and hard-tap. A phone becomes "developer view" by tapping the version label 7 times in 3 s and typing a passphrase; that view adds tabs (MORE, CHORALES), preludes, LISTEN, the LAB link and seven switches, and turns on four mechanics (free bow, repeat, band room, free breath) that locked players never get. A stored switch value is honoured only when unlocked; a locked device always gets the default.

## Table
| # | behaviour | file:line | decision | effect on play | suspect? |
|---|---|---|---|---|---|
| 1 | Computer that is surely a computer and not unlocked sees MobileOnly, not the game | src/bench/lite-main.tsx (render gate) | D343/D369 (code) | desktop players cannot play unless unlocked | no |
| 2 | Unlock = 7 taps on version label within 3 s, then a passphrase (SHA-256 kept in UNLOCK_HASH); second phrase locks again; key `tb-unlock-all` | src/bench/unlock.ts:24 | D343, D369 (code) | whole developer view | no |
| 3 | Intro: first touch begins, plays B-flat A C B-natural; any touch skips; touch() resolves after 2600 ms at the latest | src/bench/BenchApp.tsx:1745-1747 | D371, D500/D507 (rows D371 exists) | one extra tap before anything | no |
| 4 | Intro waits for piano samples at most INTRO_LOAD_WAIT_MS, then starts anyway, silent load failure swallowed | BenchApp.tsx:1747 | D500/D507 (code) | intro may be silent on slow load | no |
| 5 | Selection opens with the first piece (startHere) already chosen; no pop-up | lite-main.tsx:53 | none found | PLAY is reachable in 1 tap | no |
| 6 | Boot fetches first piece and wtc1f02; a failed fetch is swallowed and the app renders anyway | lite-main.tsx:55-57 | D1054 (code) | a later PLAY on an unfetched piece depends on setPick waiting | yes: no error shown |
| 7 | Sound is chosen per piece; leaving a piece forgets its sound, tempo rate, drum preset and voice | BenchApp.tsx ~548-560 | D863 (row read: "a piece's settings forgotten when another is chosen") | keyboard player re-picks sound for every piece | yes: surprising |
| 8 | Sound locks retired (soundUnlocked always true) but the lock-knob UI and "A B ON THIS FUGUE UNLOCKS SOUND" title code remain | lite.ts:244; BenchApp.tsx:2463; Selection.tsx sound knob | D863 | dead code, never shows | yes: stale |
| 9 | tempoEarned is an alias of soundUnlocked (always true) | lite.ts:248 | D863 | tempo changes free to all | no |
| 10 | Sound fallback order: trial sound, chosen sound, piece's own sound, default harpsichordSampled; unknown or withdrawn id becomes "chip" | src/touch/piece-sound.ts:488; sound.ts playerSound | none found | a withdrawn stored sound silently plays as chip | yes |
| 11 | DEVELOPER_ONLY_SOUNDS (sid64, ddspStrings, ddspYou) are hidden from locked pickers and a piece's own sid64 maps to "chip" | src/touch/sound.ts:49 | D1373 (row read: DDSP rejected) | locked player never sees them | contradiction candidate: see C2 |
| 12 | Sound grid: tap chooses and plays a 3.5 s audition; grid stays open until X, veil or Escape | Selection.tsx:669 | D455 (code) | extra tap to close | no |
| 13 | Piece's own sound always offered, marked HOME; sounds in no group fall into MORE | Selection.tsx:669 | none found | none | no |
| 14 | Band with more players than voices opens the BandRoom | Selection.tsx/BandRoom | D1775 (code) | extra screen | no |
| 15 | Extra sounds appear per piece (CAPELLA, CAPELLA CHOIR on Mass; RECORDED on bwv232-04; POP CHOIR; DDSP on wtc1f02 hidden when locked); pieceExtraSounds loads capella readings as a side effect | src/bench/capella-sounds.ts | D1310, D1318, D1360/D1364, D1373/D1376 (code) | picker contents differ per piece | no |
| 16 | liteTabs: unlocked sees 7 tabs; locked sees I, II, AOF, INV, GOLD; MORE BACH and CHORALES developer only | lite.ts:46 | D489 (code), CLAUDE.md "MORE BACH stays behind the ricercar" | locked player cannot reach 2 tabs | no |
| 17 | Preludes only in the developer view: locked phone gets the fugue for a prelude id | BenchApp readyPrelude | D988 (row read: "preludes in the developer view first") | none for locked | no (deliberate) |
| 18 | BASICS INTERMEDIATE and ADVANCED shown as "under construction" | Selection basics.soon | none found | dead entries | maybe |
| 19 | LISTEN (play-along listen) and the Tools button only when `full` (unlocked) | BenchApp.tsx:415 | D1291 (code) | locked cannot listen | no |
| 20 | Settings (player): language, volume 0-100 step 5, stage, canons and fugues, world sounds, pistons (only where the sound has stops), latency, hard-tap (mobile only), Bluetooth, install | BenchApp.tsx ~2213-2375 | various (code) | none | no |
| 21 | Developer section "UNLOCKED ON THIS DEVICE": PLAY ON, TEST SCENES, tuning, LAB link, LOCK AGAIN, plus switches 22-28 | BenchApp.tsx ~2300-2375 | D343 | hidden | see C1 |
| 22 | NEW MECHANICS switch (tg-new-mechanics-v1, default ON): bow and drumFeel | src/bench/new-mech.ts | D1059/D1060 | locked always default ON | no |
| 23 | GUITAR HANDS (tg-guitar-tilt-v1, default ON); also turns PSYCH_FX on | new-mech.ts | D1066/D1241 | locked always ON | no |
| 24 | SYNTH & CHIP HANDS (tg-synth-hands-v1, default "players": released = SWITCHED-ON, GAME BOY, TOMITA) | new-mech.ts | D1190 | other synths play without hands for locked players | no |
| 25 | ORNAMENT SLURS (tg-ornament-slurs-v1, default ON) sets SHAKE_PROTO.on | new-mech.ts | D1193 | locked always ON | no |
| 26 | TILT (PARKED) default OFF, retired for players | new-mech.ts | D1071 | none | no |
| 27 | REPEAT (DEV) and TEMPO MAP (DEV) unlocked only | repeat.ts, tempo-map-flag.ts | D1081, D1510 (code) | locked players have neither | see C1 |
| 28 | applyNewMech locks MECH: bow true, drumFeel true, thumbKeys FALSE for everyone; freeBow, repeat, bandRoom, freeBreath true only when unlocked | new-mech.ts applyNewMech | D1474, D1510, D1750, D1751, D1640 (thumbKeys off: row read) | thumbKeys off also disables keysMore | yes: ornament bug fix switched a feature off for all |
| 29 | PAGE_MECH has 12 keys (bow, freeBow, bandRoom, freeBreath, thumbKeys, keysMore, drumFeel, guitar, tilt, synth, repeat, tempoMap), set by page not by the Lab; lockMech holds them through presets and resets | src/bench/mechanics.ts:460 | none found for the set as a whole | none visible | no |
| 30 | Unlocked device that switches a feature off changes only that device (`on = !unlocked() \|\| stored`) | new-mech.ts | D1066 (code) | testers differ from players | no |
| 31 | Locked lite gets applyLiteDrums; unlocked loads drums | BenchApp | none found | drum kit differs between views | maybe |
| 32 | URL flags: ?dev=1, ?trial=, ?flagv=, ?boxv=, ?auto=1, ?slide=, ?glenn=, ?lab, tb-lab, ?unlock=all (bench) | config.ts; trials.ts (PIECE_TRIALS empty, D912); MusicBox.tsx:1306; box-variants.ts; slide-sound.ts:78; glenn.ts:243; BenchApp:2682 | D912 for trials | reachable by anyone who knows the URL | yes: see C1 |
| 33 | window.__wtgGame exposed when APP.dev or (lite and unlocked); __wtgBasicsAct/Take when unlocked | BenchApp.tsx:852, :1636 | none found | test hooks | no |
| 34 | start(): 350 ms guard after the pop-up shows; Bluetooth interstitial if latency seen; "The sound is still off: tap once more." if context will not run; motion and tilt permission asks | BenchApp.tsx:1263-1300 | D494 (BT warning row read) | a failed first tap needs a second | maybe |
| 35 | First visit with nothing played: `tb-sel-first` and BASICS WITH GLENN glow | Selection | D1004 (code) | hint | no |
| 36 | Learn film (glennShown) only when glennPilot or lite+unlocked | BenchApp | none found | hidden from locked | no |

## Tap count, locked phone, first launch
1 touch to begin (Intro) -> selection with piece chosen -> 2 SOUND knob -> 3 sound card -> 4 close X -> (5 tile if another piece; this resets the sound) -> 6 PLAY. Minimum to play default sound: 2 taps (begin, PLAY). Chosen piece plus chosen sound: 5 to 6.

## Contradictions
- C1. CLAUDE.md: "Nothing for the owner to try hides behind a settings switch ... a new sound goes straight into the sound picker." Code: REPEAT, TEMPO MAP (new-mech/repeat.ts, tempo-map-flag.ts), bandRoom, freeBreath, freeBow (new-mech.ts applyNewMech) are on only in the developer view behind the 7-tap unlock, and several switches live in the unlocked settings section. The developer view is itself the "ready for players?" gate; nothing in the code asks the owner.
- C2. CLAUDE.md: "a new sound goes straight into the sound picker". Code: DEVELOPER_ONLY_SOUNDS (sound.ts:49) are filtered from the locked picker. Consistent with D1373 (rejected sounds), but the filter is by id, not by a rejection record.
- C3. CLAUDE.md (D863): locks retired. Code keeps lock UI paths (BenchApp.tsx:2463). Dead, not harmful.
- C4. D1640 set thumbKeys false for everyone via lockMech; it also disables keysMore, a separate key (new-mech.ts). Whether keysMore was meant to go off is not stated.

## Open questions
- Whether per-piece forgetting of sound (D863) was meant to include the sound for a piece the player returns to within a session.
- Whether a stored withdrawn sound id silently becoming "chip" is intended for locked players.
- Which D row chose startHere (first piece preselected); none found.
- I did not open every cited row (marked "code").
