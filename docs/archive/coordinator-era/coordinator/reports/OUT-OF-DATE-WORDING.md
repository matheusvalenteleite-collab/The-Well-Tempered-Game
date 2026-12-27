# Out-of-date wording (read-only sweep, dev checkout)

Summary: the player-visible text is mostly clean on loudness (no "subtle" or "capped" wording on screen). The live problems are the CROWD (about 25 English strings, each translated into Spanish and Portuguese), the three-tempo wording in the HOW TO PLAY help (the TEMPO slider is already built, D1480), and two docs that still say the old things (PROJECT-BRIEF, CLAUDE.md). The "six seconds" claim agrees with the code; the "ten seconds" is only in the owner's old quote and is a different number (the crowd's memory constant).

Crowd timing, checked against src/bench/scoring.ts:
- CROWD_MEMORY_S = 10 is a time constant of the average, not a deadline.
- The code comment says a full crowd leaves after about 6 s of nothing right (about 9 s of nothing but wrong notes). Brief and HOW TO PLAY say "about six seconds": correct, though they leave out the 9 s case.
- The owner's "last ten seconds" (RULES-FEEDBACK-OWNER-2.md:38) is his wording, not the code's. Once the crowd goes, none of this matters.
- The crowd never empties in the first GRACE_S seconds, and a prelude's crowd is more patient (CROWD_LEAVE_PRELUDE 0.42). Neither is stated in the text.

## A. Player-visible (src/)

| file:line | current text | why out of date | suggested fix |
|---|---|---|---|
| src/bench/howto-text.ts:428 (EN; es/pt on the next lines) | "TEMPO: SLOW, DEFAULT, FAST." | The piece card has the TEMPO slider (D1480, whats-new.ts:65) and is to get seven stepped tempos. | "TEMPO: seven steps, from slowest to fastest, the middle one the piece's own." Edit all three languages. |
| src/bench/howto-text.ts:389-393 | THE CROWD section: "about six seconds with nothing right and it leaves" | Crowd is to be removed. The six seconds matches the code. | Delete the section "crowd". Re-check howto sections that point at it, and the grades figure. |
| src/bench/lessons.ts:520 | goal "KEEP THE CROWD (RIGHT BAR) · A RUN OF RIGHT NOTES RAISES THE ×" | Crowd mention. | Reword to the multiplier only, e.g. "A RUN OF RIGHT NOTES RAISES THE ×". |
| src/bench/lessons.ts:521 | "Now a crowd listens; its meter is on the right bar. Each slip cools it; empty, it leaves." | Crowd mention and tutorial step. | Drop the crowd sentence. If the meter goes, say what is on the right bar instead. |
| src/bench/lessons.ts:319 | "The crowd left at bar {n}." | Crowd. | Remove with the failure state (the round would no longer end early). |
| src/bench/lite.ts:447 | "...SPACE plays the same note again. Miss too many and the crowd leaves." | Crowd. | Drop the last sentence. |
| src/bench/lite.ts:456 | "The wrong way or off the beat: a miss. Miss too many and the crowd leaves." | Crowd. | Drop the last sentence. |
| src/bench/lite.ts:469 | "Miss too many and the crowd leaves." | Crowd. | Drop it. |
| src/bench/score-sheet.ts:126 | "THE CROWD WANTED MORE · LISTEN AND PLAY WITH THE BEAT" | Crowd (result screen). | "LISTEN AND PLAY WITH THE BEAT", or a neutral line. |
| src/bench/BenchApp.tsx:2018, 2031 | `tr("THE CROWD LEFT")` result heading | Crowd (result screen). | Remove with `failedBar`, or show the grade only. |
| src/bench/TakesPanel.tsx:274 | `"THE CROWD LEFT AT BAR {n}"` | Crowd (takes list). | Remove with `failedBar`. |
| src/bench/ToolsPanel.tsx:123 | "Unscored: no crowd, no grade, no best score. A missed note still drops out." | Crowd. | "Unscored: no grade, no best score. ..." |
| src/bench/paint-proto.ts:153, 688 | on-screen label "CROWD" over the meter | Crowd (meter label drawn in play). | Remove the meter. Also paint-desk.ts:516 (little crowd figures bobbing, `deskCrowd`) is drawn on the desk world. |
| src/bench/SideNotes.tsx:5 | right column "under ACCURACY, SUBJECTS and the crowd" (a comment) | Layout comment, not visible. | Update when the meter goes. |
| src/i18n/es.ts: 130, 134, 174, 327-329, 340, 387, 597, 684 | "EL PÚBLICO SE FUE", "MANTÉN AL PÚBLICO...", "PÚBLICO", etc. | Crowd, Spanish copies of the strings above. | Delete the keys when the English goes. |
| src/i18n/pt.ts: 130, 134, 174, 327-329, 340, 387, 597, 684 | "A PLATEIA FOI EMBORA", "PLATEIA", etc. | Crowd, Portuguese copies. | Same. |
| src/i18n/es.ts:130, pt.ts:130 | "Your touch is yours: joined (legato)... Miss too many and the crowd leaves." (one long key) | Crowd, inside a longer sentence. | Cut the last sentence in the English key and both translations together. |
| src/touch/world-sfx.ts:6, 220, 375-379 | stage sound "crowd swell" / "murmur" at the climax of some pieces (II/1, I/1, I/5, II/10, II/16) | Scenery crowds (sound and drawings in worlds wtc2f01, wtc1f05, wtc1f01, wtc2f10), not the scoring crowd. | Ask the owner whether "remove the crowd" includes these stage crowds. Probably not. |
| src/bench/howto-text.ts:85-89 | section "TIMING / TEMPO" | This is timing accuracy of taps, not playback tempo. | Fine; rename to avoid confusion with the tempo steps if the owner likes. |
| src/bench/ToolsPanel.tsx:3, 108; practice.ts:21-22 | PRACTICE tempo slider "TEMPO {n}%" 50-100%, steps of 5 | A second tempo slider besides the card's. After the seven steps it overlaps. | Decide whether PRACTICE keeps a percentage slider or uses the seven steps. |
| src/bench/listen.ts:94; ListenTransport.tsx:217 | LISTEN's own continuous tempo slider (D1336) | Same question for LISTEN. | Same decision. |
| src/bench/whats-new.ts:65 | "The full TEMPO slider on every piece card" (release note) | History; true when written. | Leave. Add a new line when the steps ship. |
| src/bench/whats-new.ts:56, 68 | "not the slider's setting"; "below 85% of the normal tempo" | History; will be wrong once the slider is gone. | Leave. |
| src/bench/ToolsPanel.tsx:163 | "one level for the whole run, never louder or softer for right or wrong notes" | Probably still true: it refers to feedback loudness (not tying loudness to right or wrong), not to the player's gestures. | Check with the code. If the player's gestures are meant, it contradicts D1383. |

No player-visible string saying that the player's loudness is "subtle", capped or limited was found in src/ (searched subtle, loud, quiet, softer, volume, swell in howto-text, tutorial, lessons, lite, whats-new, ToolsPanel, SoundSelect). howto-text.ts:328 says a held note "swells as you move it sideways", which fits D1383.

## B. Code comments that state the old rules (not player-visible, but they steer workers)

| file:line | current text | why out of date | suggested fix |
|---|---|---|---|
| src/touch/chip/player-clear.ts:4 | "any loudness effect on the player's own voice subtle, D508" | D1383: free. | Reword: "the player's loudness is free (D1383)". |
| src/touch/player-lift.ts:128 | quotes D508, "ought to be subtle", with a smallest-lift limit of 0 | D1383. | Same. Check that the code limit is not still enforced (a code change, not just wording). |
| src/bench/shared-runs.ts:2 | "a piece is never slowed to make it playable" (D1175) | To be replaced by the stepped tempos. | Reword to "the piece's own tempo is the centre step". |
| src/touch/tempi.ts:2 | "(no tempo slider)", two versions NORMAL and ... | Predates D1480. | Update the header. |
| src/bench/scoring.ts:11 | "THE CROWD ... roughly the last several seconds" | The crowd goes. | Delete with the class `Crowd`. |
| src/bench/mechanics.ts:271; glenn.ts:106, 348; slide-sound.ts:123; thumb-keys-play.ts:112; harp-gliss.ts:2; touch-expr.ts:343 | cite D1108 as "classical instruments only as players can" and "synthesized and electric voices are free" | The new rule: every instrument plays as a skilled player of the real instrument could. | Reword when D1108 is replaced. slide-sound.ts:122-123 says "Hammond, Moog are free (D1108): as before", which will conflict. |

## C. Docs

| file:line | current text | why out of date | suggested fix |
|---|---|---|---|
| docs/PROJECT-BRIEF.md:29 | "any effect on the player's own voice is subtle" | D1383: free. | "The player's own loudness gestures are free (D1383); the game's automatic balance guards the polyphony." |
| docs/PROJECT-BRIEF.md:15 | "A small crowd listens to the last few seconds ... walks out if nothing is right for about six seconds, which ends the round." | Crowd to be removed. Six seconds matches the code. | Delete the sentence when the crowd goes. |
| docs/PROJECT-BRIEF.md:15 | "there are three tempos" | Slider (D1480) now, seven steps next. | "there are seven tempo steps." |
| docs/PROJECT-BRIEF.md:15, 29 | no statement about instrument playability | The new D1108 replacement is missing. | Add: "Every instrument plays as a skilled player of the real instrument could." |
| docs/PROJECT-BRIEF.md:15 | "slide to a neighbouring row for a slurred step" | Check against the current gestures. | Not verified; the gesture session owns this. |
| CLAUDE.md:22 | loudness FREE text | Correct already. | None. |
| CLAUDE.md:28 | "synthesized sounds are free to try anything (D1108)" | Replaced by the new rule. | "Every instrument plays as a skilled player of the real instrument could (replaces D1108)." |
| CLAUDE.md (Where things are) | no crowd or tempo statements | Nothing found. | None. |
| docs/coordinator/RULES-FEEDBACK-OWNER-2.md:24, 46 | l4 "loudness rules need rewriting" | Owner feedback quoted; its l4 matches D1383, but the rules list it comments on may be stale. | Check the file it belongs to is updated. |
| docs/coordinator/RULES-FEEDBACK-OWNER-2.md:38 | g2 "The crowd leaves if the last ten seconds go badly" | The rule text says ten seconds; the code is about six (time constant 10). | Quote only; note the real figure when the rule list is rewritten. |
| docs/coordinator/DEPARTMENT-BRIEFS.md:28; INBOX.md:11, 20-21; INSTRUMENT-PLAN.md:30 | "Tempo slider: LOWER priority"; "any tempo, gradual steps" | Now seven stepped tempos, and the slider has already shipped on the card. | Update to the seven-step plan. |
| docs/BACKLOG.md:14 | "Remove the crowd completely" | Correct (the owner's wish). | None. |
| docs/coordinator/MISSES.md:8 | mentions D1108 context loosely | History. | Leave. |

Not checked: the FAQ or help text outside src/bench (src/ui, lab pages), public/dev/tempo-slider (a prototype copy), and whether the "rule text" for other wordings such as the grade (S 95...) still matches the code.
