# Failure, stopping, pause, interruption, restart (implicit-rules audit)

Read-only audit. "(code)" = D-number cited in a code comment, row not opened.

## Summary
The crowd is a running average of how the notes went, shown as a meter between LEAVE (empty) and FULL. Right notes warm it, a note let go by counts 0, a wrong note counts WRONG_WORTH, a tap on no note STRAY_WORTH. When the meter reaches zero the run ends (not in lessons, not with NO FAIL). Pause stops the clock and releases every touch unjudged; resume does a still count-in. Putting the phone upright pauses and needs a tap to resume. A hidden tab pauses the run in ordinary play, suspends the audio, and needs a tap to resume on return. Phone calls, route changes and interrupted audio are watched by RouteWatch. A suspended audio context at PLAY asks for one more tap.

## Table
| # | behaviour | file:line | decision | effect on play | suspect? |
|---|---|---|---|---|---|
| 1 | Crowd is a time-based average (memory 10 s); each outcome counts for its span, at most 1 s, so rests are not blamed | src/bench/scoring.ts:42-56 | D860 (row read) | a slip of 2-3 s never empties a full crowd | no |
| 2 | From full, the crowd leaves after about 6 s of nothing right, 9 s of only wrong notes | scoring.ts doc comment | D860 | run ends | no |
| 3 | LEAVE 0.5, prelude 0.42; FULL 0.92; start level 0.8; GOOD 0.9, WRONG 0.2, STRAY 0.3 | scoring.ts:58-65 | D445/D259 (code) | prelude crowd more patient | no |
| 4 | Meter never empties in the first GRACE_S = 3 s | scoring.ts:65 | D860 | early misses cannot fail | no |
| 5 | Game crowd meter starts at CROWD_START 0.6 while listeners start at 0.8 | game/constants.ts:57; proto-game.ts:2055 | none found | meter first reading differs from listener level | yes: two start values |
| 6 | A fault cools the crowd by min(worth, level/2): never above half its level | proto-game.ts:2056-2062 | D860 (code) | a fault always costs something | no |
| 7 | Run ends when crowd <= 0 and `o.fail` set; not in lessons or NO FAIL; stops all sound; failedAt = now | game/step.ts:431-436 | D198 (row read), D1081 for repeat | abrupt stop, grade from first pass if in a repeat's second pass | no |
| 8 | A repeat failed in pass 2 grades the first pass, rest unplayed | step.ts:433 | D1081 (code) | developer view only | no |
| 9 | Run also ends at last judged note when `endAtLast` (BASICS), else after `end` | step.ts:439-447 | D941, D293 (code) | no silent tail in basics | no |
| 10 | Right notes warm: GOOD gives GOOD_WORTH, PERFECT 1 | game/play.ts:468-470 | D445 (code) | | no |
| 11 | Holding through a rest cools the crowd (0.5 over STRAY_SPAN_S) and breaks the chain without a slip | game/verdict.ts:313-316 | D218, D860 (code) | | maybe |
| 12 | TOO SOON costs the crowd nothing | verdict.ts:327 | none found | early taps free | maybe |
| 13 | Slip loses streak (SLIP_LOSS_MIN 4, SLIP_NEAR 8) and drops the multiplier a step | proto-game.ts:1985-2000; game/scoring.ts:83 | D445 (code) | | no |
| 14 | Player stops (no taps): notes are swept as missed a frame's grace after due; nothing special about silence beyond the crowd | step.ts sweepMisses | D191 (code) | silence fails the run like misses | no |
| 15 | Player's thumb still on a note when a rest begins: judged REST! once it overstays | step.ts:425 | D218 (code) | | no |
| 16 | pause(): no-op if paused, failed or past end; pausedAt = max(now, start); all touches released unjudged; pedals and keys cleared; sound stopped | proto-game.ts:2622-2636 | D491 (code) | nothing counts as missed at pause | no |
| 17 | pauseNow ignores non-forced requests when lesson or KIMIKO (canPause false) | BenchApp.tsx:1474-1479 | none found | hidden tab does not pause lessons | yes |
| 18 | resume: resumes context, then game.resume() does a still count-in (RESUME_COUNTS); a note due at pause keeps a whole late window | BenchApp.tsx:1480-1484; proto-game.ts:2645 | D308, D491 (rows read) | | no |
| 19 | Phone held upright while playing (lite): forced pause plus release; RESUME needs a tap; applies to lessons too | BenchApp.tsx:1818-1835 | D369 (code) | | no |
| 20 | Bench (non-lite) upright suspends the context and resumes it on return; only the lite page pauses | BenchApp.tsx:1830-1834 | D184 (code) | bench only | no |
| 21 | Window `blur` only releases touches; it does not pause or suspend | BenchApp.tsx:1856 | none found | alt-tab on desktop leaves the clock running | yes |
| 22 | Hidden tab: pauseNow() (not forced), releaseAll, ctx.suspend() only if phase is play | BenchApp.tsx:1846-1851 | D308 (code) | a hidden tab in a lesson suspends audio but does not pause the game clock | yes |
| 23 | Tab visible again: ctx.resume() if not closed; the game is NOT unpaused; RESUME overlay needed | BenchApp.tsx:1852 | D191 (code) | | no |
| 24 | RouteWatch: pauses a run before its audio delay changes (device change, context "interrupted", audioSession statechange, keep-alive audio paused); AWAY_MS gives a resume signal after a long absence; poll; USING SPEAKER? chip | src/bench/RouteWatch.tsx | D381, D494 (code) | phone call and Bluetooth change pause the run | no |
| 25 | PLAY with a context not running: resume then go; if still not running, note "The sound is still off: tap once more." | BenchApp.tsx:1294-1295 | none found | silent first-tap failure message | no |
| 26 | Listen mode has its own same failure path and cancels | BenchApp.tsx:1334-1335 | none found | | no |
| 27 | Slow sample loading at boot: first piece pair prefetched, failure swallowed; rest prefetched after 1500 ms; service worker only in production on https or localhost | lite-main.tsx:55-57 | D1054, D380 (code) | slow network gives no message | yes |
| 28 | Slow loading of the chosen sound at PLAY: game held until loaded (KIMIKO tracks); a failed track state retried via releaseHer (bench only) | BenchApp (her load) | none found | lite behaviour not confirmed | open |
| 29 | Escape quits the run on a computer | BenchApp "computer's keys" effect | none found | quit with no confirmation seen | open |
| 30 | Leaving a piece forgets its settings (sound, rate, drums, voice) | BenchApp ~548-560 | D863 | after restart or another piece, re-pick | yes |
| 31 | Restart/AGAIN path and result screen | not read in this pass | | | open |

## Contradictions
- K1. "Legato = passing a note from thumb to thumb; never teach hold-and-lift" versus row 11: holding a note through a rest cools the crowd and breaks the chain (verdict.ts:313-316). Not clearly contradictory; flagged as a place where a keyboard player holding a key through a rest is penalised.
- K2. D860 "never empties in the first GRACE_S seconds" versus row 5: the displayed meter and the listeners start at different levels (0.6 versus 0.8), so the first reading is not the listeners' level. No stated rule broken.
- K3. D369 (upright pauses, lessons too) versus BenchApp.tsx:1474 (non-forced pause skipped in lessons): the hidden-tab path (row 22) does not follow the upright path's "lessons too".

## Open questions
- What the result and AGAIN screens do after a failure (not read).
- Whether lite waits for the chosen sound's samples before starting, or plays with a placeholder until loaded.
- Whether a call that ends the page's audio without hiding the tab (no visibilitychange) is covered only by RouteWatch.
- Why blur releases but does not pause.
