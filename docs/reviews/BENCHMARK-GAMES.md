# Benchmark: design practices of music, rhythm and practice games

Mechanisms only, not games to copy. Confidence tags: [high] = widely documented or standard in the genre; [med] = commonly reported, details vary by title; [low] = from memory, check before relying. No sources are cited because none were consulted live; all numbers are approximate recollections.

| # | Practice | Why it works | In our game? (file:line) | Gap |
|---|---|---|---|---|
| 1 | Timing tiers (2-5 grades, e.g. perfect/great/good/bad) [high]. Windows commonly tens of ms wide at the top tier, 100-200 ms at the outer edge [med] | A graded verdict turns a binary hit into a skill ladder; a tight top tier gives mastery, a wide outer one keeps beginners in | Partly: PERFECT within 70 ms, else GOOD, else MISS (engine.ts:29, 401-405; grade labels paint-synth.ts:153) | Only two hit tiers; outer GOOD edge not tied to a documented value; no difficulty-scaled windows |
| 2 | Early/late indicator [high] | Tells the player which way to correct | Partly: GOOD carries a lean -1/+1 (engine.ts:405) | Not clear it is shown to the player as a persistent early/late cue |
| 3 | Audio/visual latency calibration [high] | Bluetooth and display lag otherwise make every judgement unfair | Yes: tap-along delay (lag.ts:2), Bluetooth route compensator (route.ts:3-21) | Few; check it is offered in first run |
| 4 | Immediate hit feedback: sound, flash, haptic [high] | Closes the loop in under 100 ms; sound doubles as feedback | Partly: the note itself sounds on touch (engine.ts:401+), text grade shown (TouchApp.tsx:381); no vibration found (grep navigator.vibrate: none) | No haptics; miss has no distinct sensory cue beyond text/wrong-colour |
| 5 | Combo / streak counter [high] | Cheap momentum and loss aversion | Yes: combo and maxCombo (engine.ts:127-128, 403-404; TouchApp.tsx:340) | Combo has no effect on feel or reward beyond display |
| 6 | Miss handling: a miss costs the moment, not the song [med] | Keeps flow after an error | Yes: miss resets combo only (engine.ts:283-284); wrong notes are not synthesised as noise | None obvious |
| 7 | Failure tolerance: health bar with fail, or no-fail mode [high] | Fail states raise stakes; no-fail protects learners | Partly: crowd walks out after ~6-10 s of nothing right, ending the round (scoring.ts:47-59; brief) | No explicit no-fail option for a pure learner outside Practice (practice.ts:5 is unscored) |
| 8 | Difficulty labels + per-song tiers [high] | Players choose by self-assessed skill | Yes: EASY/NORMAL/HARD from measured note density, leaps, voices (difficulty.ts:1-6); tempo steps (TempoBar.tsx:46-53) | Difficulty labels the piece, not the assistance: no same-piece easier version (e.g. fewer notes to play) |
| 9 | Onboarding as short graded lessons, tutorial unlocked by doing [high] | Teaches one gesture at a time | Yes: lesson tracks and map (LessonMap.tsx:3-10), tour (tutorial/tour.ts:1), animated rules (LadderPlay.tsx:2) | Check first-minute path: how soon a first-time player hears Bach |
| 10 | Section loop of a chosen bar range [high] | Practice time is spent on the hard bar | Yes: LOOP of chosen bars (ToolsPanel.tsx:3, practice.ts:5-6) | None |
| 11 | Slow-down without pitch change [high] | Learn speed in stages | Yes: 50-100% tempo (practice.ts:21-22); tempo bar (TempoBar.tsx) | Floor 50%; no gradual auto speed-up on repeated clean loops (a common trainer feature) [med] |
| 12 | Wait mode (music waits for the right note) [high; known from piano-tutor apps] | Removes time pressure while learning notes | Yes: WAIT FOR ME (practice.ts:6; engine.ts:283 `o.wait`) | None |
| 13 | Listen / demonstration before play (ghost, "watch me") [high] | Model the target before attempting | Yes: REHEARSAL, HEAR THE... (ToolsPanel.tsx:3), hear-subject (HearSubject.tsx) | Check it is one tap from the card |
| 14 | Expressive input beyond on/off (velocity, pressure, tilt, hold, slide) [med] | Makes the instrument feel playable, not a switch | Yes: hold, thumb-to-thumb legato, slide, bend, tilt reader, hard-tap strength (engine.ts:30-31, tilt.ts:2, hard-tap.ts:17-72) | Owner's top priority; the loudness gestures are free by rule; tilt/hard-tap check these ship to every player |
| 15 | Letter grades and best-score memory per song [high] | Gives a target to beat and a reason to return | Yes: S-D from percent (scoring.ts:34), best grades and seals (Achievements.tsx:2) | Grade bands are fixed; no per-voice "next goal" hint |
| 16 | Achievements/feats, stars, collection [high] | Long-tail goals beyond the single run | Yes: seals, 20 feats (Achievements.tsx:2), star rating (RateStars.tsx:1) | Mostly cosmetic; none rewards practice habit (daily play, streak of days) [med] |
| 17 | Replay of own performance, comparison against self [med] | Self-review is the real teacher | Yes: saved takes (TakesPanel.tsx:2) | Check a take can be compared with the score, not only listened to |
| 18 | Shallow menu: song grid, 1-2 taps to play, advanced options folded [high] | Time-to-music is the main retention lever on mobile | Partly: card grid then piece card with tempo, voice, sound, tools (Selection.tsx, ToolsPanel.tsx, SoundSelect.tsx) | Piece card carries many controls; count taps from launch to first note |
| 19 | Pause/restart in one tap [high] | Prevents rage-quit | Not found by grep of TouchApp.tsx | Verify a pause/restart exists on the play screen |
| 20 | Per-note accuracy map after the run (where did I miss) [med] | Converts failure into a practice target | Partly: result shows notes right, maxCombo, perfect count (TouchApp.tsx:340) | No bar-by-bar map that feeds the loop tool directly (`last` prop in ToolsPanel.tsx:40 hints at it) |

## Ten biggest gaps, ranked (for a Bach-on-thumbs game)

1. No haptic feedback on hit or miss (row 4).
2. Failed-round path has no no-fail alternative for learners outside Practice (row 7).
3. No bar-by-bar result map that jumps straight into the loop of the weakest bars (row 20; partly seeded by `last`, ToolsPanel.tsx:40).
4. Only two hit tiers and no early/late cue on screen (rows 1, 2).
5. No automatic speed-up ladder in practice (row 11).
6. Difficulty rates the piece, not the help given (row 8): no "fewer notes for me" assist.
7. First-minute path unverified: taps from launch to first sound (rows 9, 18).
8. Pause/restart not found in the play screen source (row 19).
9. Retention hooks do not reward regular practice (row 16).
10. Check that expressive gestures (tilt, hard-tap) reach all players without a settings trip (row 14, owner's standing rule).
