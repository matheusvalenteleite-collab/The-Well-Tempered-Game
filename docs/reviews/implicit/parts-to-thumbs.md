# Parts to thumbs: how a piece's voices are divided (implicit-rules audit)

Read-only audit of the code; line numbers are from the working tree of 6 Dec 2026. Decision rows were checked with `grep -n "^| Dnnn " docs/decisions/*.md`.

## 1. Summary

In the main game the player plays ONE voice of the piece. Both thumbs play that one voice: a touch is assigned to a side by which half of the screen it lands on, but with a single voice both sides map to the same line, so the thumbs simply alternate on its notes. The game plays every other voice itself (the "band"). Which voice is offered first is chosen by the game: for the 48 WTC fugues, the voice with the lowest difficulty score (D454); for preludes, a named part (right hand unless a table says otherwise, D251) among the voices a per-prelude plan offers (D881); a few "dull" lines are never offered (D864). Vertical movement of the thumb is judged by the staff rows drawn on screen (D414): a repeat must stay within 2.5 rows, a step one or two rows away is right unless clearly the wrong way, a leap of three rows or more must move clearly the right way. Three special arrangements exist: BOTH HANDS on selected preludes (the one thumb pair plays two hands by lane), the prelude "takeover/sweep/strike" modes, and the "REVEAL" ending. The older two-track mode (right thumb takes a second voice) was withdrawn from the menus (D219) but the code that would route it is still live.

## 2. Table

| # | behaviour (plain English) | file:line | decision row | effect on play | suspect? |
|---|---|---|---|---|---|
| 1 | A touch belongs to the left or right thumb by which half of the screen it landed on; it keeps that side while sliding. | src/touch/thumbs.ts (sideOf, x < width/2); src/bench/proto-game.ts:1223 (held.side) | D191 (sliding keeps side) | Where you land decides the thumb, not which finger you use. | no |
| 2 | With one voice played, both thumbs map to the same line (track 0). Only if the game has two tracks does the right thumb take track 1. | src/bench/proto-game.ts:899-902 | D219 withdrew TWO VOICES; the mapping itself: none | Thumbs alternate on one line. The two-track path is latent and untested by any menu. | yes (dead-looking code that is still live) |
| 3 | In BOTH HANDS, `trackOf` always returns 0 and the lane under the thumb picks the hand instead. | src/bench/proto-game.ts:899-900, 1223 | D252 | Position on screen, not thumb side, decides left or right hand. | no |
| 4 | BOTH HANDS turns on only when the prelude's arc has `hands`, the proto is highway or keys, the player voice is exactly voice 0, and the piece has more than one voice. | src/bench/proto-game.ts:373 | D252 | A prelude's player sees one or two hands depending on these four conditions; no menu names them. | yes (silent gating by four conditions) |
| 5 | The vertical rule: on the same row, staying is right if the thumb moves no more than 2.5 rows. | src/bench/ladder-rule.ts:19 (MECH.repeatRows) ; src/bench/mechanics.ts:60-75 | D414 | A repeat note is forgiving of a drift of 2.5 rows. | no |
| 6 | One or two rows away: right unless the thumb moved more than 1 row the wrong way. | src/bench/ladder-rule.ts:20 (MECH.stepLeewayRows) | D414, D289 | Steps are almost never wrong in direction. | no |
| 7 | Three or more rows away: the thumb must move at least 0.5 row the right way (0.25 row on a "travel" slide). | src/bench/ladder-rule.ts:21-22 (leapRows, travelMin) | D414 | A big leap needs only a small movement in the right direction. | no |
| 8 | A semitone (altered note) is drawn only a third of a row off its natural note, never a row, and is judged as the same row. | src/bench/ladder-rule.ts:3-4 (header) | D332, D414 | C then C-sharp counts as a repeat; staying is right. | no |
| 9 | The judge reads "the thumb's own frame" (the direction is measured from where the thumb landed, `directionRef "own"`). | src/bench/mechanics.ts:558-561; src/bench/proto-game.ts:~401 (slOff) | D486 | Direction is relative to your own landing, not to the screen. | no |
| 10 | The first-offered voice of a WTC fugue is its easiest voice by a difficulty score; ties go to the higher voice. | src/bench/flow.ts:19-23; src/bench/voice-ease.ts | D454 | The player never starts on a voice the game rates tricky, regardless of what the owner or a teacher might expect. | no |
| 11 | D369's "second voice to enter" is still coded but never reached for the 48 fugues (D454 returns first); it still applies to other fugues that are fresh. | src/bench/flow.ts:24-30 | D369 (partly superseded by D454) | For non-WTC fugues the first offer is the answer-voice, for WTC it is the easiest. | yes (two rules with different logic coexist) |
| 12 | A prelude offers its named part (right hand, voice 0, unless PRELUDE_PART names another: I/2 and II/23 use voice 1). | src/bench/flow.ts:31-32; src/bench/stages.ts:159-167 | D251, D950, D959 | The part is never chosen by the player at first offer. | no |
| 13 | A piece with its own `defaultVoice` (a chorale's soprano) offers that; else the first voice to enter; else the second voice in the list. | src/bench/flow.ts:33-36 | D340 | Fallback `Math.min(1, ...)` picks the second singing voice when nothing else applies. | yes (a fallback nobody chose) |
| 14 | A voice marked dull is never offered (9 voices in 4 Bach pieces plus 3 Musical Offering lines); the game still plays it as band. | src/touch/voice-mode.ts:35-47 (DULL_VOICES); :49-53 | D864, D964 | Some lines cannot be chosen by the player. | no |
| 15 | Each prelude has a plan listing which voices may be taken; voices outside the plan are removed from the offer. | src/touch/prelude-plan.ts (PRELUDE_PLAN, all 48); src/touch/voice-mode.ts:52 | D881-D960 | E.g. I/1 offers only the right hand; I/7 offers all four voices. | no |
| 16 | Some preludes are "slow tempo only" or "held" (not offered at all) by the plan. | src/touch/prelude-plan.ts:14-18 (tempo, held) | D883 | A prelude may be hidden or slowed with no on-screen reason. | yes (silent gating) |
| 17 | A voice is offered only if it still has notes after the start tick and is in the piece's `playable` list if one exists. | src/touch/voice-mode.ts:53 | D340 | Starting a piece late in a bar can remove a voice from the offer. | yes (surprising to a keyboard player) |
| 18 | The game remembers the player's last voice choice and it wins over the default. | src/bench/BenchApp.tsx:274; docs: D454 text "the player's own last choice still wins" | D454 | The choice is stored per piece. | no |
| 19 | With a prelude, the player's strikes ride on "riding notes" (the notes the thumbs must strike); everything between is played by the game. Window is 170 ms for preludes, 120 ms for quick-note rides. | src/touch/lanes.ts (preludeRides D229, quickRides D191 RIDE_MS=120) | D166, D191, D229 | Which notes you must strike is decided by the rides, not by the score alone. | yes (two different windows, magic numbers) |
| 20 | Two notes at one onset (a chord in the voice) are played by one touch (`chordOf`). | src/bench/game/play.ts:79; src/touch/lanes.ts (chordOf) | none found | One thumb plays all the notes of a chord. | no |
| 21 | If the other thumb is still holding when a new thumb lands, the new note counts as a "hammer-on". | src/bench/game/play.ts:~417 (`lw.holding ? "hammer-on"`) | D334 | Overlapping thumbs change the articulation. | no |
| 22 | While one thumb plays a note on a track, the other thumbs' held notes on that track are marked `handed`. | src/bench/game/play.ts:76 | D191/D293 ("simultaneous thumbs is legato") | Passing the note between thumbs is the legato gesture. | no |
| 23 | In the subject-line modes the player strikes subject line rows; the game moves the rest. | src/bench/proto-game.ts (SUBJECT line rows) | D214, D217 | Different judging from LADDER. | no (not examined in detail) |
| 24 | A prelude's "takeover/sweep", "strike tops/bass" and "pedals and final chord" are played by the game with the player's strike taking over at set bars. | src/bench/arc.ts (ARCS wtc1p01, wtc1p04); src/bench/proto-game.ts ~270-420 | D258, D261, D250 | Only two preludes (I/1, I/4) have these arcs. | yes (per-piece special cases) |
| 25 | REVEAL: the ending reveal exists only for `glennPilot` pieces. | src/bench/arc.ts (REVEAL_ARCS) | D442 | Only one pilot. | yes (pilot state) |
| 26 | With KIMIKO on, only the player's voice sounds; the band is silent and the clock is hers. | src/bench/proto-game.ts:259-272, 311 | D216, D219 | The player plays against a recording, not the band. | no |
| 27 | Player voice lists with more than one voice (`mine.length !== 1`) are possible in code and turn the balance off (`one` false). | src/bench/proto-game.ts:291-295 | D219 withdrew two voices | See the balance file. | yes (latent mode) |

## 3. Contradictions

- CLAUDE.md "Don't offer dull lines as the player's part" and D864: the code removes only the listed 12 voices (voice-mode.ts:35-47). Any dull line not on the list is offered. The list was made by an audit, not by a rule. (Not a contradiction in the code, but the rule is only as wide as the list.)
- D369 ("second voice to enter") versus D454: D454 states it supersedes D369 for the 48; flow.ts:24-30 still carries D369 for other fugues. Both are consistent with the rows, but a keyboard player sees two different default logics.
- D219 ("TWO VOICES' code is gone"): src/bench/proto-game.ts:899-902 (`this.tracks.length > 1 && side === "right" ? 1 : 0`) still routes a second track. The row says the code is gone; the routing remains.
- D414 says "what you see is what you must do": the thresholds for repeat (2.5 rows) and leap (0.5 row) are much wider than one drawn row (ladder-rule.ts:19-22; mechanics.ts:60-75). Not a violation of the rule, but a thumb is allowed a lot of movement that the picture does not show.

## 4. Open questions

- Which function builds `tracks` with more than one entry, and can any live menu path reach it after D219?
- What decides `d` (the touch's strength) at play.ts:36, and whether the rides windows in lanes.ts use the same constants in all modes (only read in part).
- Whether the second-voice fallback (flow.ts:36) is ever reached on any real piece.
- The exact conditions for the `held` preludes in prelude-plan.ts and where the player is told why a prelude is missing.
- Whether subject line rows (D214/D217) were examined by another auditor; not read in detail here.
