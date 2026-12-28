# Foundations digest (F1-F10): rows from the ten implicit-rule audits and the two benchmarks

Read-only digest of 6 Dec 2026. Line format: `- [suspect?] behaviour — file:line — decision row or none — source`.
Sources: bal = balance-loudness, fail = failure-lifecycle, gest = gestures, menu = menus-settings, orn = ornaments, parts = parts-to-thumbs, prog = progression, score = scoring-results, tempo = tempo-rubato, timing = timing-judging (all in docs/reviews/implicit/; "#n" = table row); BG = BENCHMARK-GAMES.md, BT = BENCHMARK-TEACHING.md. "yes" = flagged suspect, "maybe", "gap" = benchmark gap, "none-D" = no decision row (not flagged). A row's number after the source is its row in that table.

## F1 Core loop (hear, anticipate, touch, hear result; screen vs ear)
- [yes] Ladder windows stop halfway to the neighbour (floor 60 ms); other protos use the full window and may overlap — bench/mechanics.ts:42,44; touch/lanes.ts:223 — D290 — timing #4
- [yes] A stray tap is silent on touch protos but sounds on keyboard protos — game/touch-input.ts:139-155 — none — timing #17
- [yes] Late strikes made PERFECT by graces (agogic, breath, broadening); an early strike gets none — game/play.ts:~100-150; bench/intention.ts:~192 — none by number — timing #11
- [yes] Window shifts with the median gap of the passage, not stated to the player — proto-game.ts:~536-548 — none — timing #3 (maybe)
- [yes] Window default 250/250 ms, number chosen by no decision row — bench/mechanics.ts:38,40 — none — timing #1
- [maybe] Tap strikes the nearest pending note in time, not the first due — touch/lanes.ts:245-262 — none — timing #5
- [yes] Which notes must be struck is decided by "rides" (170 ms preludes, 120 ms quick notes), two magic windows — touch/lanes.ts (preludeRides, quickRides) — D166/D191/D229 — parts #19
- [yes] Prelude tap tolerance 400 ms, preludes judged very loosely — bench/game/scoring.ts:136 — none — prog #26
- [yes] A missed note is silent; hole in the player's line, band plays on; sweep grace 35 ms has no row — game/step.ts:455-490; game/types.ts:69 — none for 35 ms — timing #13,#14
- [maybe] Early-let-go costs nothing, only the touch part drops — game/verdict.ts:277 — D445 — timing #29
- [gap] Only two hit tiers (PERFECT 70 ms, else GOOD); no early/late cue shown — engine.ts:29,401-405; paint-synth.ts:153 — BG #1,#2 (note: engine.ts/TouchApp are the older touch.html page, not play.html; see Contradictions)
- [gap] No haptics (grep vibrate in src: none); miss has no distinct sensory cue — BG #4
- [gap] Game does not coach articulation (scored, not taught: detached vs joined, CPE Bach defaults absent) — articulation.ts:1-15 — BT #6, gap 3
- [gap] Player's own line only is judged; no second attention task — BT (hearing one voice while playing another)
- [gap] First-minute path launch to first sound unverified — BG #9,#18, gaps 7 (menu audit counts 2 taps minimum, 5-6 with a sound pick)
- [yes] Relative lanes score half points for the same note — game/play.ts:481; game/scoring.ts:14 — none — timing #26; score #8

## F2 Playing well and grading
- [yes] "Beaten" means finished at any grade — bench/lite.ts:381 — none — score #21
- [yes] Live PERFORMANCE bar uses only paid entries and hit-or-miss notes, differs from the final number — proto-game.ts:~2817 — none — score #16
- [yes] A repeat failed in pass 2 takes the first pass's grade (developer view only) — game/step.ts:433 (repeatSettle) — D1081 (code) / none found — score #15; fail #8
- [yes] Revoked agogic grace turns PERFECT into GOOD after the fact, half the points refunded — game/play.ts:~100-150 — none — timing #12
- [yes] A run of lenient notes is re-judged wrong at its end if the run fails, with a minus-n pop — game/verdict.ts:27 — none by number — timing #23
- [yes] Holding into a rest costs the crowd but is not a slip (chain 0) — game/verdict.ts:~290-340, 313-316 — none by number (D218/D860 in code) — timing #30; fail #11 (maybe)
- [maybe] TOO SOON costs the crowd nothing — verdict.ts:327 — none — fail #12
- [yes] Points per note 2/1 and multipliers; relative lane halves — game/play.ts:481 — D445 — score #8
- [yes] Tier label sets ride tolerance (EASY 250, INTERMEDIATE 200, HARD/BOSS 170), so difficulty is built into the label even on play.html; four prelude floors (350, 270, 280, 450) have no row — tiers.ts:72,81,84 — D232 / none — prog #4
- [maybe] Grade thresholds only S>=95, A>=90, B>=80, C>=70 fixed; no per-voice next-goal hint — bench/scoring.ts:32 — D445 — score #7; BG #15 gap
- [maybe] WTC fugue below 85% tempo is "kept apart" and graded nowhere; other pieces slow-played are graded — tempo-range.ts:30,126,133-136; BenchApp.tsx:1142 — D356, D1494 — tempo #10
- [yes] SOUND_UNLOCK_GRADES (S,A,B) and soundEarnedOld still defined, never used outside lite.ts — lite.ts:241-245 — D417 vs D863 — score #25; prog #16
- [yes] Bests stamped JUDGING "2.16"; after a judging change old grades stop counting — lite.ts:209,228-229,266-267 — D337, D445 — prog #14 (no, surprising); score #24
- [maybe] Grade (15th percentile NORMAL tempo) and difficulty/stars (median) use different bases — tempi.ts:126 — D285, D861, D312 — tempo #17
- [gap] Combo has no effect beyond display; grade bands fixed — BG #5,#15
- [gap] Retention hooks do not reward regular practice; achievements cosmetic — BG #16
- [gap] Replay/compare own take with the score unchecked — BG #17

## F3 Parts to thumbs
- [yes] Hand fixed by landing side (x < width/2); nothing tells the player; midline is 333 px at 667 wide — thumbs.ts:23-25 — none — gest #1; parts #1 (no)
- [yes] `thumbSide` silently reassigns a landing to the other hand when all thumbs are on one side (single-track ladder, MECH.thumbCross) — proto-game.ts:1198-1202; mechanics.ts:196 — D318 — gest #2
- [yes] With one voice both thumbs map to track 0; the two-track path (`tracks.length>1 && side==="right"`) is still live although D219 says that code is gone — proto-game.ts:899-902 — D219 withdrew it — parts #2,#27; parts Contradictions
- [yes] BOTH HANDS turns on only under four silent conditions (arc `hands`, highway/keys proto, voice 0, >1 voice) — proto-game.ts:373 — D252 — parts #4
- [yes] Two default-voice logics: WTC fugues easiest voice (D454), other fugues answer-voice (D369), fallback `Math.min(1,...)` second singing voice nobody chose — flow.ts:19-36 — D454/D369/D340 — parts #11,#13
- [yes] Some preludes are "slow only" or "held" (hidden) with no on-screen reason — prelude-plan.ts:14-18 — D883 — parts #16
- [yes] A voice is offered only if it has notes after the start tick and is in `playable`; starting late can remove a voice — voice-mode.ts:53 — D340 — parts #17
- [yes] Per-piece special cases: takeover/sweep arcs only for I/1, I/4; REVEAL only for glennPilot — arc.ts; proto-game.ts ~270-420 — D258/D261/D250/D442 — parts #24,#25
- [maybe] Dull-voice list is only the 12 listed voices; any other dull line is offered (CLAUDE.md: do not offer dull lines) — voice-mode.ts:35-47 — D864, D964 — parts Contradictions
- [maybe] Vertical rule thresholds (repeat 2.5 rows, leap 0.5 row) wider than the drawn rows (D414 "what you see is what you must do") — ladder-rule.ts:19-22 — D414 — parts Contradictions
- [yes] Third finger or resting palm gets a side and can strike notes; no cap, no palm rejection — PlayArea.tsx:73-100 — none — gest #29
- [gap] No hands-separately mode for fugues (voice is the unit, no hand model) — prelude-plan.ts:18-19,32 — BT #1, gap 8
- [gap] No guided progression one voice, two, all — BT #2, gap 1
- [gap] Figured bass realised for the player, never by the player; partimento not exposed — src/continuo/README.md:1-8; partimento.ts — BT #10,#11, gap 6
- [gap] No fingering or finger-substitution teaching beyond the thumb pass — BT #9, gap 4

## F4 Feedback incl. what a miss does
- [yes] Missed note: silent hole, grade MISS, crowd takes a slip; sweep 35 ms grace no row — step.ts:455-490 — none — timing #13,#14
- [yes] Wrong note sounds at wrong pitch at normal level (rule-consistent with D293) but costs crowd 0.2 and a cross — play.ts:190, 92-98 — D293, D445 — timing #20,#21; bal #15
- [maybe] TOO SOON free, over-holding punished — verdict.ts:327, 313-316 — none — fail #11,#12
- [yes] Revocations (grace, run) change a verdict after the fact; unknown whether shown at the time — play.ts:~100-150; verdict.ts:27 — none — timing #12,#23 and Open questions
- [yes] Ornament leg slower than limit silently resets; slow shake gives no feedback — free-ornament.ts:280-284 — none — orn #4
- [maybe] Quick ornament forms on short/late notes silently get no ornament — ornament-play.ts:285 — D1396 — orn #14
- [yes] Fixed advice text on a failed run, no per-bar map — score-sheet.ts — none — score #19; BG #20, gap 3
- [yes] Slow sample loading gives no message; failure swallowed — lite-main.tsx:55-57; BenchApp.tsx:1747 — D1054, D500/D507 (code) — fail #27; menu #4,#6
- [maybe] Failed first tap says "The sound is still off: tap once more." — BenchApp.tsx:1294-1295 — none — fail #25; menu #34
- [yes] Stored withdrawn sound id silently plays as "chip" — piece-sound.ts:488; sound.ts playerSound — none — menu #10
- [gap] No haptics; miss has no distinct sensory cue beyond text and wrong colour — BG #4, gap 1
- [gap] No early/late indicator shown; only two hit tiers — BG #1,#2, gap 4
- [gap] No bar-by-bar result map feeding the loop tool (`last` prop ToolsPanel.tsx:40) — BG #20, gap 3
- [gap] Articulation scored but the player is never told why — BT #6

## F5 Learning and growth (lessons, tempo steps, loops, slow practice)
- [yes] A lesson is skipped after 3 failed tries — tutorial.ts skipLesson — D289 — prog #24 (no)
- [maybe] ACTS_READY = 6 magic number — basics/plan.ts — none — prog #23
- [yes] Lesson or test run forces rate 1, slider ignored — BenchApp.tsx:502-506 — none — tempo #9 (maybe)
- [yes] Slider only when APP.lite, no row says why — BenchApp.tsx:499 — none — tempo #8
- [maybe] Pre-made sounds snap to SLOW/DEFAULT/FAST, slider ignored — BenchApp.tsx:502-506; tempo-range.ts:116-123 — D351, D356, D481 — tempo #7
- [yes] Fallback centre tempo 46 bpm for an unknown piece — tempi.ts:71 — none — tempo #12
- [yes] Stale comment: tempo-steps says FAST 1.25 (D351); code is 1.4 (D481) — tempo-steps.ts:9; tempi.ts:78 — D351 vs D481 — tempo #15
- [maybe] Saved tempo rate silently clamped — tempo-range.ts:141-170 — none — tempo #6
- [yes] I/15 ceiling hand-set to 200% — tempo-range.ts:25 — D1601 — tempo #3
- [maybe] Ritard to 78% over the last two bars on every piece, predates readings — phrasing.ts:568-621 — D181 — tempo #18
- [yes] Progress lost silently on cleared storage — lite.ts:196 readLite/writeLite — none — prog #13
- [yes] Other settings forgotten when another piece is chosen (sound, rate, drums, voice) — BenchApp.tsx ~548-560 — D863 — menu #7; fail #30; prog #18 (voice kept)
- [maybe] Lite tier-reveal code (liteTiers, LITE_STEP 5) unused; `recordLite` returns `opened` that BenchApp discards — lite.ts:345-354,381 — D863 — prog #6,#7
- [gap] No automatic speed-up ladder; slow practice not coached; tempo floor 50% (practice) vs 40% (slider) — practice.ts:21-22; TempoBar.tsx — BG #11; BT slow practice, gap 7
- [gap] No proposed chunks (entries, episodes, cadences known but not offered) — BT sections row, gap 2
- [gap] Wait mode not offered by default to a struggling player — BT wait row
- [gap] No no-fail option for learners outside Practice — BG #7, gap 2
- [gap] Difficulty rates the piece, not the help ("fewer notes for me") — BG #8, gap 6
- [gap] No memory mode (roll hidden) — BT memorising row, gap 9
- [gap] Ornaments performed but not taught — BT ornaments row, gap 5

## F6 Following vs improvising (loudness gestures, ornaments, rubato, passing notes)
- [yes] Entry lifts +2 dB (player) and +1 dB (band) tied to place in the score, "right or wrong alike" (CLAUDE.md: never tied to the score) — player-lift.ts:21-22,32,103-108; step.ts:233 — D508 — bal #7,#8
- [yes] Phrasing weights 1.12/1.04/0.94 and an arch tie band loudness to the score; no row for the numbers; fixed +/-6 ms hash nudge — phrasing.ts:~540-565 — none found — bal #19; tempo #31
- [yes] Band follow of the player's touch (0.88-1.12) fed only by right notes (update after wrong-note return); only in the dynamics lesson — game/play.ts:406-411 vs 429; phrasing.ts:562-565 — D293 — bal #13,#14
- [yes] Touch range small (D311, piano +-4 dB, three zones); outside the dynamics lesson piano loudness is a fixed neutral level, against D1383 "free, the more the better" — proto-game.ts:1015-1021, ~1040-1050 — D311/D296/D385 — bal #16,#17
- [yes] Reading's level only on subject notes the reading marks (loudness by score position) — proto-game.ts ~1050 (heardAt) — D296 — bal #18
- [yes] Brass and organ sway kept level-neutral citing D508, against D1383 — shake-voice.ts:57 — D508/D1040/D1076/D1193 — bal #24
- [yes] Layers multiply (balance trim, entry lift, lab gain, note gain), no overall cap; bass audible only by measurement, not enforced — step.ts:233; player-lift.ts:18-20,90-93 — D508 — bal #20,#21
- [yes] Balance lift off when more than one voice played or with KIMIKO/solo tool — proto-game.ts:291-295 — D508 — bal #1; parts #27
- [yes] Solo table cap +12 dB vs +6 elsewhere; entries sit at the cap; silent fallbacks; solo trim only on last voice — player-lift.ts:132-155; player-lift-solo.ts:10 — D851 — bal #9-#12
- [yes] Passing notes added by the player (coule, port de voix, cheute) are never marked wrong, under test D1493 (reach for all players unknown) — slide-sound.ts:300-312; mechanics.ts:255 — D1456/D1457/D1493 — orn #25 (maybe #26)
- [yes] Subject ornaments carried to every entry where print lacks them (D277) — ornament-play.ts:48-52,91-116 — D277 — orn #19
- [yes] A note too short for 4 trill notes still plays 4 (adds notes to a short printed note) — src/music/ornaments.ts:106 — none found — orn #12
- [yes] LONG_FOR_NACHSCHLAG a crotchet "a design choice" — src/music/ornaments.ts — none — orn #10
- [maybe] Ornaments unscored (a missed trill costs nothing); same gesture sounds different by context; Nachschlag by hidden rule; neighbours by bar reading — free-ornament.ts; ornament-play.ts:341-354,364-376,393-421 — D338/D353/D281 — orn #1,#6,#9,#18
- [yes] Shake reach as small as 3 px starts an ornament for a resting thumb — mechanics.ts:119-125; free-ornament.ts:78-90 — D314/D353/D378 — gest #12
- [maybe] Written trills too slow/too little note left return no notes (CLAUDE.md: written trills always played) — ornament-play.ts:285 — D1396 — orn Contradictions; #14
- [yes] Rubato band +/-18 ms, total nudge +/-20 ms; touch tables 4-8 ms: rubato cannot exceed 20 ms — phrasing.ts:48-53,73-102,~335-338 — D294/D339 — tempo #29 (maybe), #28
- [gap] Rubato and gradual change cannot be practised or asked of the player's own part (Couperin 1716) — BT gradual-change row, gap 10
- [gap] Whether tilt and hard-tap reach every player without a settings trip — hard-tap.ts:17-72; tilt.ts:2 — BG #14, gap 10
- [gap] Dynamics gesture: band swells with the player only in one lesson; free expression otherwise unaudited — BG #14

## F7 Organisation (menus, settings, developer-only switches, finding a piece/sound)
- [yes] REPEAT, TEMPO MAP, bandRoom, freeBreath, freeBow on only in the developer view; CLAUDE.md "Nothing for the owner to try hides behind a settings switch" — new-mech.ts applyNewMech; repeat.ts; tempo-map-flag.ts — D1081/D1510/D1750/D1751/D1640 — menu #27,#28, C1
- [yes] thumbKeys false for everyone via lockMech also disables keysMore, a separate key — new-mech.ts applyNewMech — D1640 — menu #28, C4
- [yes] DEVELOPER_ONLY_SOUNDS filtered by id from the locked picker — sound.ts:49 — D1373 — menu #11, C2
- [yes] Dead lock UI paths remain (lock knob, "A B ON THIS FUGUE UNLOCKS SOUND", FuguePicker only in bench) — BenchApp.tsx:2463; Selection.tsx — D863 — menu #8, C3; prog Summary
- [yes] Stale lite.ts header describes tier gating, D863 retired it — lite.ts header — D863 — prog #6, Contradictions
- [yes] Computer counts as "mobile" unless unlocked; desktop gets the touch layout, not keys; touch-screen laptop gets the phone balance table — lite.ts:171-172; player-lift.ts:57 — none found / D703 — prog #19; bal #4
- [yes] Hash of the unlock passphrase derivable from docs, file says "never in docs" — unlock.ts:9,24-25,33,68 — none — prog #10
- [yes] "MORE BACH behind the ricercar" is a passphrase, no ricercar play checked — unlock.ts; lite.ts:20,46 — CLAUDE.md; RULES-CONTROLS-REVIEW.md ~111 — prog #11, Contradictions
- [yes] Hidden tabs are invisible, not greyed; locked player never learns they exist — lite.ts:41-46 — D1196/D489 — prog #9 (no)
- [yes] Boot prefetch failure swallowed; no error shown — lite-main.tsx:55-57 — D1054 (code) — menu #6
- [maybe] BASICS INTERMEDIATE and ADVANCED show "under construction" — Selection basics.soon — none — menu #18
- [maybe] Drum kit differs between locked and unlocked views — BenchApp (applyLiteDrums) — none — menu #31
- [yes] URL flags (?dev=1, ?trial=, ?flagv=, ?boxv=, ?auto=1, ?slide=, ?glenn=, ?lab, ?unlock=all) reachable by anyone who knows them — config.ts; trials.ts; stages.ts:59 — D912 (trials only) — menu #32; prog #25
- [maybe] startHere (first piece preselected) and first-visit hint have no decision row — lite-main.tsx:53 — none — menu #5, open question; #35 D1004 (code)
- [maybe] Tier-per-piece sound unlock text, piece's own sound HOME and MORE grouping, no row — Selection.tsx:669 — none — menu #13
- [gap] Piece card carries many controls; taps launch to first note uncounted (menu audit: 2 minimum, 5-6 with sound) — Selection.tsx, ToolsPanel.tsx, SoundSelect.tsx — BG #18, gap 7
- [gap] Hear/listen demonstration one tap from the card unchecked — HearSubject.tsx — BG #13
- [gap] Pause/restart "not found" in TouchApp.tsx; BenchApp.tsx has pause (1463-1479, 1983, 2150); verify restart — BG #19, gap 8

## F8 Comfort and reach (touches, palm, thumb assignment)
- [yes] Midline 333 px at 667 wide decides the thumb; a thumb landing over it plays the other hand — thumbs.ts:23-25 — none — gest #1
- [yes] Silent reassignment of a same-side second thumb — proto-game.ts:1198-1202 — D318 — gest #2
- [yes] No cap on simultaneous touches, no palm rejection — PlayArea.tsx:73-100 — none — gest #29
- [yes] Shake reach 3 px for a resting thumb — mechanics.ts:119-125 — D314/D353/D378 — gest #12
- [yes] EDGE_SHARE 12% of width: 80 px at 667, 112 px at 932, a different physical zone; fixed px thresholds not tested per size — constants.ts:40-42; mechanics.ts:73-75 — none — gest #19; Contradictions
- [yes] Two slide thresholds, 8 px (SLIDE.minPx) and 10 px (MECH.slideMinPx) — slide-rule.ts:30,100,103; mechanics.ts:110; slides.ts:115,139,181; touch-input.ts:256 — D486 — gest #8 (resolved below)
- [yes] Double-contact guard 40 ms vs 120 ms — mechanics.ts:48 vs :431; constants.ts:15 — D337 (D290/D329) — gest #6; timing #19 (resolved below)
- [yes] slurNext default false (D337) although D318 introduced slurs as accepting — mechanics.ts:198,429 — D318/D337 — gest #7
- [yes] Swoosh flick 30 px at 0.7 px/ms — types.ts:71-72; touch-input.ts:411 — none — gest #16
- [yes] REARM_MS 60 ms (120 for trill), free-leg minimum 50 ms, OWN_FRESH_S 3 s — constants.ts:65-67,38 — none — gest #17,#18,#20
- [yes] PAD_SPLIT 136 px and PHONE_LINE 216 px, sweep step 0.4 unexplained — scoring.ts:129,142,146 — none — gest #22,#23
- [maybe] Roll by the same thumb (SAME_THUMB_PX 24) allowed though CLAUDE.md names legato as thumb-to-thumb — proto-game.ts:1204-1210 — D318 — gest Contradictions
- [maybe] A pending landing near a struck note goes to the next note (stray rule) — lanes.ts:~264 — D331 — gest #5 (no)
- [yes] Phone upright forces pause and needs a tap; lessons too — BenchApp.tsx:1818-1835 — D369 — fail #19 (no)
- [gap] Thumb-reach untested here: thumb-reach.cjs not run by any audit — gest Open questions
- [gap] No fingering or finger-substitution teaching — BT #9, gap 4

## F9 Failure states (interruptions, audio lifecycle, leaving, too many misses)
- [yes] Crowd meter starts 0.6 (display) while listeners start at 0.8 — game/constants.ts:57; scoring.ts:59; proto-game.ts:2055 — none — fail #5; score Contradictions
- [yes] Window `blur` only releases touches, does not pause or suspend (alt-tab leaves clock running) — BenchApp.tsx:1856 — none — fail #21
- [yes] Hidden tab: pauseNow() non-forced, so in a lesson/KIMIKO canPause false → no pause, audio suspended, clock runs; upright path pauses lessons too — BenchApp.tsx:1463,1476,1846-1851,1818-1835 — D308/D369 — fail #17,#22, K3
- [maybe] Tab visible again resumes context only, RESUME overlay needed — BenchApp.tsx:1852 — D191 (code) — fail #23 (no)
- [yes] Escape quits the run with no confirmation seen — BenchApp "computer's keys" — none — fail #29 (open)
- [yes] Leaving a piece forgets sound/rate/drums/voice — BenchApp.tsx ~548-560 — D863 — fail #30; menu #7
- [open] Lite waits for chosen sound's samples or plays a placeholder — BenchApp her load — none — fail #28
- [open] Restart/AGAIN and result screens after a failure not audited — fail #31, Open questions
- [yes] Slow sample loading: no message, failure swallowed — lite-main.tsx:55-57 — D1054 — fail #27
- [yes] Progress silently lost on cleared or private storage — lite.ts:196 — none — prog #13
- [maybe] Failed first tap "tap once more" — BenchApp.tsx:1294-1295,1334-1335 — none — fail #25,#26; menu #34
- [yes] Run ends abruptly at crowd 0 (not lessons/NO FAIL), stops all sound — step.ts:431-436 — D198, D1081 — fail #7 (no)
- [yes] Over-holding or silence fails the run like misses; GRACE_S 3 s — scoring.ts:65; step.ts sweepMisses — D860/D191 — fail #4,#14 (no)
- [gap] No no-fail option for a pure learner outside Practice — BG #7, gap 2
- [gap] Pause/restart not verified in the touch.html source; BenchApp has pause — BG #19, gap 8
- [gap] A phone call that ends audio without hiding the tab is covered only by RouteWatch (unconfirmed) — fail Open questions

## F10 Code vs stated rules (decision rows, CLAUDE.md, own comments)
- [yes] "Loudness is never tied to the score": entry lifts by score place (player-lift.ts:21-22,103-108), phrasing weights (phrasing.ts:~540-565), reading level on subject notes (proto-game.ts heardAt) — D508/D296 — bal #7,#8,#18,#19, Contradictions
- [yes] D311 "never tied to right or wrong": band follow fed only by right notes — play.ts:406-411 vs 429 — D311/D293 — bal #14
- [yes] D1383 "free, the more the better": brass/organ sway neutral (shake-voice.ts:57), piano fixed outside dynamics lesson (proto-game.ts heard/heardAt), D311 range small — bal #16,#17,#24
- [yes] "No sound change ships without the owner listening": balance tables are generated data with no code gate (player-lift-data.ts, player-lift-solo.ts) — D703/D911 — bal #26
- [yes] "Never add notes": 4-note trill on a short note (ornaments.ts:106), subject ornaments added to entries (ornament-play.ts:48-52, D277), player passing notes (D1493 under test) — orn #12,#19,#25, Contradictions
- [yes] "Written trills always played": too-short notes and too-slow shakes play nothing (ornament-play.ts:285; free-ornament.ts:280-284) — D1396 — orn Contradictions
- [yes] "Nothing hides behind a settings switch": developer-only REPEAT, TEMPO MAP, bandRoom, freeBreath, freeBow; DEVELOPER_ONLY_SOUNDS — menu C1,C2
- [yes] "MORE BACH stays behind the ricercar": a passphrase, hash derivable from docs — unlock.ts:9-33,68 — prog #10,#11
- [yes] D219 "TWO VOICES' code is gone": trackOf still routes a second track — proto-game.ts:899-902 — parts Contradictions
- [yes] D863 retired locks: SOUND_UNLOCK_GRADES, soundEarnedOld, lock UI, lite tier-reveal, stale header — lite.ts:241-248,345-354; BenchApp.tsx:2463 — menu #8; prog #6,#16; score #25
- [yes] D417 (B) and D356 (A) rows not marked superseded by D863 — prog Contradictions
- [yes] D445 row stale: crowd "last 12 notes" (code 10 s, D860), JUDGING 2.13 (code 2.16) — scoring.ts:51; lite.ts:228 — D445/D860/D337 — score, timing Contradictions
- [yes] D1494 says "kept apart" counts against NORMAL; keptApart applies to WTC fugues only — tempo-range.ts:126 — D1494 — tempo Contradictions
- [yes] tempo-steps.ts header FAST 1.25 vs code 1.4 — tempo-steps.ts:9; tempi.ts:78 — D351/D481 — tempo #15
- [yes] DOUBLE_MS = 120 constant versus MECH 40; PERFECT_MS 70 / STEP_NOTES 8 duplicate or outdate MECH and scoring values (STREAK_STEP_NOTES 16) — game/constants.ts:15,45,47 — D329 — timing Contradictions; gest #6
- [yes] SLIDE.minPx 8 vs SLIDE_MIN_PX/MECH.slideMinPx 10 — slide-rule.ts:30; mechanics.ts:110; constants.ts:17 — D486 — gest #8
- [yes] CROWD_START 0.6 vs CROWD_START_LEVEL 0.8 — constants.ts:57; scoring.ts:59 — fail #5; score
- [yes] SLIP_CROWD 0.045 and SLIP_CROWD_PRELUDE 0.03 only re-exported, unused — game/scoring.ts:84-85; proto-game.ts:102 — score Contradictions
- [yes] SWEEP_GRACE_S name used twice (types.ts, chip/envelopes.ts:25) — timing Open questions
- [yes] D414 "what you see is what you must do" vs movement thresholds wider than drawn rows — ladder-rule.ts:19-22 — parts Contradictions
- [yes] CLAUDE.md "live hit-tests at 932x430 and 667x375": px thresholds fixed in CSS px, not tested per size; EDGE_SHARE scales — gest Contradictions
- [yes] D318 "more accepting of slurs" vs slurNext false after D337 — mechanics.ts:198 — gest Contradictions
- [yes] recordLite's `opened` result discarded — lite.ts:381; BenchApp ~1138-1156 — prog #7
- [yes] Dead MECH/constant duplicates plus magic numbers with no row (46 bpm, ACTS_READY 6, 400 ms prelude tap, 0.35 legato gap) — tempo #12; prog #23,#26; timing #13

## Contradictions between audits (verified against the code)
1. Are sounds gated by grade? prog #16 and menu #8-#9 say `soundUnlocked`/`tempoEarned` always true; score #25 says "gate remains in code". Both are true of different things: `soundUnlocked = (_id,_st) => true` (src/bench/lite.ts:244), `tempoEarned = soundUnlocked` (lite.ts:248), so nothing is gated. `SOUND_UNLOCK_GRADES` (lite.ts:241) and `soundEarnedOld` (lite.ts:245) are still defined but nothing outside lite.ts uses them (grep). The filter at BenchApp.tsx:492 and the lock flag at :2463 are therefore no-ops.
2. Double-contact window 40 or 120 ms? gest #6 left it open; timing #19 says 40 live. Right: live MECH default `doubleMs: 40` (src/bench/mechanics.ts:48), read by game/touch-input.ts:112,120. 120 is only `CLASSIC_VALUES.doubleMs` (mechanics.ts:431, the Lab preset A) and the constant `DOUBLE_MS` (game/constants.ts:15), which nothing reads except comments and a re-export (proto-game.ts:99).
3. Slide threshold 8 or 10 px? gest #8 says two numbers. Both are live in different paths: `SLIDE.minPx: 8` is used by the slide judge (slide-rule.ts:100,103); `MECH.slideMinPx: 10` by the glide and touch paths (game/slides.ts:115,139,181; game/touch-input.ts:256). `SLIDE_MIN_PX` 10 (constants.ts:17) is used only by the demo (game/demo.ts:6,52). Real inconsistency, not stale.
4. Crowd start 0.6 or 0.8? fail #5 vs score #12: both. Listeners/scoring start at `CROWD_START_LEVEL = 0.8` (src/bench/scoring.ts:59); the displayed meter and `g.crowd` start at `CROWD_START = 0.6` (game/constants.ts:57; proto-game.ts:2055; paint-proto.ts:151).
5. Does a hidden tab pause a lesson? fail #17 says no, fail #22/K3 and #19 differ in wording. Code: the hidden-tab path calls `pauseNow()` non-forced (BenchApp.tsx:1846-1851) and `pauseNow` returns when `!canPause` (`canPause = !kimiko && !lesson`, :1463, :1476), so a lesson is not paused by a hidden tab; the upright path forces a pause (fail #19, :1818-1835). So the two paths do differ.
6. Does the game have pause/restart? BG #19 says not found in TouchApp.tsx and BG #4 says no haptics. BG cites src/touch/engine.ts and TouchApp.tsx, the older touch.html page; the live play.html loads src/bench/lite-main.tsx (play.html:46) and pauses in BenchApp.tsx:1463-1479,1983,2150. BG "in our game" claims (floor 50%, no no-fail, two hit tiers, no result map) are therefore partly about the wrong app: the slider floor in the live game is 40% (tempo-range.ts:15-16, tempo #1), the crowd fail is off in lessons (timing #34). Haptics remain absent (grep vibrate: only a comment in classical-vib.ts).
7. Two voices: parts #2/#27 say the second-track routing is live; D219 says the code is gone. Verified live: src/bench/proto-game.ts:899-902.
8. FAST step: tempo-steps.ts:9 comment says 1.25 (D351); code is `FAST_SHARE = 1.4` (src/touch/tempi.ts:78, D481). Code right, comment stale.
9. D445 crowd "last 12 notes" versus 10 seconds: code right (scoring.ts:51, D860); D445 text stale (score, timing agree).
