# Foundations (WP1): ten questions underneath the game

Review sub-coordinator, 6 Dec 2026. Built from the ten implicit-rule audits (`docs/reviews/implicit/`), the two benchmarks (`BENCHMARK-GAMES.md`, `BENCHMARK-TEACHING.md`) and their digest (`FOUNDATIONS-DIGEST.md`, where every row carries file:line). Tags: **[O]** owner, **[T]** Tureck, **[R]** reviewer, **[F]** code fact, **[C]** coordinator. Nothing here changes the game; each section ends with one plain question for the owner's tap page.

**Two cautions on the evidence.**
- BENCHMARK-GAMES audited the old touch.html (engine.ts, TouchApp.tsx), not the live play.html. Its "no pause" and "50% floor" are wrong for the live game (pause exists, BenchApp.tsx:1463-1479; the slider floor is 40%). "No haptics" is right for both. Its claims about other games are from memory and unsourced: use them as prompts, not evidence.
- BENCHMARK-TEACHING names CPE Bach, Couperin and Tureck without verified page numbers. Nothing below quotes them; where a teaching practice is cited it is as a practice, not a quotation.

## 0. The act (the yardstick)

What the player does, moment to moment [R]:
- **The thumbs** carry one line (sometimes two) of a polyphonic work through time: a tap starts a note, a slide or pass joins it to the next, a sway or press shapes it.
- **The ear** does two things at once: it follows its own line and it hears that line against the others. The second is the musical point of the game; a game that only rewards the first is a rhythm game with Bach in it.
- **The aim**, in a bar: the right note at the right moment, joined or detached as the line wants. In a phrase: a shape (where it goes, where it breathes). In a whole piece: holding a voice through every entry and episode to the end.

Every judgement below asks whether a rule serves this act, and above all the second task of the ear.

---

## F1. The core loop: hear, anticipate, touch, hear the result

**Facts [F].**
- The judging window defaults to 250 ms early / 250 ms late, with no decision row (bench/mechanics.ts:38,40). PERFECT is 70 ms. The window shifts with the median gap of the passage, which the player is not told (proto-game.ts:~536-548).
- Late strikes can be turned PERFECT by graces (agogic, breath, broadening); early strikes get none (game/play.ts:~100-150).
- Preludes are judged at 400 ms (bench/game/scoring.ts:136); which notes must be struck at all is decided by two "ride" windows, 170 and 120 ms (touch/lanes.ts).
- A stray tap is silent on touch but sounds on keys (game/touch-input.ts:139-155).
- A missed note is a silent hole while the band plays on (game/step.ts:455-490).

**Owner [O].** The l1 comment on the first tap page: a lost note falling silent ties loudness to right and wrong.

**Benchmark.** Rhythm games commonly show early/late, not only hit/miss; teaching asks the player to hear one voice while playing another, which the game never asks for directly.

**Position [R].**
1. The asymmetry is musically right and should be kept and written down: lateness in Bach playing is often expressive (agogic stress, breath before a cadence); earliness almost never is. It needs a decision row, not a change.
2. The 250 ms window is wide for fast notes and narrow for preludes; it is the single most consequential number in the game and no one chose it. It should be chosen, by measurement: the window at which a good player's takes stop changing grade.
3. The silent hole is the only feedback that reaches the ear without the eyes. Removing it (the band covers the missed note) pushes all feedback onto the screen and so away from the act. I treat the hole under F4.

**Question for the owner.** *Notes played a little late can still count as perfect, notes played early cannot. Keep that (late can be expressive, early rarely is)?*

---

## F2. Playing well, and the grade

**Facts [F].**
- "Beaten" means finished at any grade (bench/lite.ts:381).
- The live PERFORMANCE bar and the final number are computed differently (proto-game.ts:~2817), so the bar can promise what the result denies.
- Verdicts are changed after the fact: a revoked grace turns PERFECT into GOOD (play.ts:~100-150); a failed run of lenient notes is re-judged wrong with a minus-n pop (game/verdict.ts:27).
- Holding into a rest costs the crowd but is not a slip; TOO SOON costs nothing (verdict.ts:313-327).
- The tier label sets the ride tolerance (tiers.ts:72-84): difficulty is built into a label even on play.html.
- Bests are stamped JUDGING "2.16"; a judging change silently retires every old best (lite.ts:209-267).
- WTC fugues below 85% tempo are graded nowhere (tempo-range.ts:126-136); other pieces played slowly are graded.

**Benchmark.** Graders that players trust are judged once, at the moment, and the running number equals the final one. Teachers grade line, evenness and shape, which the game partly measures (articulation is scored) but never names.

**Position [R].**
1. One number, judged once: the running bar must be the final number, and no verdict may change after it was shown. A grade the player cannot predict teaches the grader, not the music.
2. Old bests should be kept and marked "earlier judging", not dropped.
3. "Beaten" at any grade is right for a game whose rule is whole works only: finishing a fugue is the achievement. Keep, and say so in a row.
4. Slow fugue play should be graded on its own shelf (as other pieces are), not left ungraded.

**Question for the owner.** *Sometimes the game changes a note's verdict after it was shown (a PERFECT becomes GOOD a moment later). Should every verdict be final the moment it appears?*

---

## F3. Parts to thumbs

**Facts [F].**
- The hand is fixed by where the thumb lands, left or right of the midline (thumbs.ts:23-25); when both thumbs are on one side, one is silently reassigned (proto-game.ts:1198-1202).
- The two-track routing that D219 says is gone is still live (proto-game.ts:899-902).
- Two default-voice logics run side by side: easiest voice for WTC fugues (D454), answer-voice elsewhere (D369), and a fallback picking the second voice nobody chose (flow.ts:19-36).
- The guard against dull lines is a hand list of 12 voices (voice-mode.ts:35-47); any other dull line is offered.
- No palm rejection: a third finger or resting palm can strike (PlayArea.tsx:73-100).

**Owner [O].** Don't offer dull lines as the player's part. Legato is a pass from thumb to thumb.

**Benchmark.** Keyboard teaching moves from one voice, to two, to all, and practises hands separately. The game has the voice as its only unit and no path between voices; figured bass is realised for the player, never by the player.

**Position [R].**
1. One default rule for every piece: the voice with the most musical interest the player can reach, measured (range, rhythmic variety, entries carried), not listed. The same measure replaces the hand list of dull voices.
2. A path: after a voice is beaten, the game offers the next voice, then two voices on two thumbs where the piece allows. This is the teaching ladder the game lacks, and it serves the ear's second task.
3. Delete the D219 code or restore D219's status; dead routing that still runs is a bug waiting.

**Question for the owner.** *After a player finishes a fugue on one voice, should the game offer the next voice, and later two voices at once, as a path?*

---

## F4. Feedback, and what a miss does

**Facts [F].**
- A miss: silent hole, MISS, a crowd slip (step.ts:455-490). A wrong note sounds at its wrong pitch at normal level and costs the crowd 0.2 (play.ts:92-98,190).
- No early/late cue; no haptics (no `vibrate` in src); the failure text is fixed, with no bar map (score-sheet.ts).
- A too-slow shake silently resets with no ornament (free-ornament.ts:280-284); a short note gets no ornament (ornament-play.ts:285).
- A failed sample load is swallowed (lite-main.tsx:55-57); a withdrawn sound plays silently as "chip" (piece-sound.ts:488).

**Owner [O].** l1: a lost note falling silent ties loudness to right and wrong. Never add notes. No words drawn in play.

**Position [R].** I disagree with the l1 reading, and put it to the owner as a wall question. The wall forbids the game's *dynamics* rewarding or punishing: a right note made louder, a wrong one quieter. A missed note is not a note played quietly; it is a note not played. Its silence is the player's own performance, heard truly, as a wrong note sounding at its wrong pitch is (D293, which the owner accepted). Covering it would have the game play the player's note for him, so a miss would become inaudible and the only feedback left would be on screen, pulling attention from the ear.
- **Keep** the hole in normal play.
- **Offer** "the band covers my misses" for learning (lessons, Practice): the band plays the missed note at the band's normal level, never louder or softer. It is a printed note, so this adds nothing.
- **Add** a non-verbal early/late cue (the note's colour or the side its spark flies to), a short vibration on a miss where the phone supports it (Android Chrome; iPhones do not expose it), and a bar map on the result screen feeding the loop tool.
- **Fix** the silent failures: a shake that is too slow should fall back to the plain note visibly; a failed sound must say so; a withdrawn sound must be replaced by a named one.

**Question for the owner (a wall).** *When you miss a note, the game leaves a silent gap. You said this ties loudness to right and wrong. The reviewer reads it differently: the gap is your own playing heard truly, not the game making a note quieter. Keep the gap, with a "band covers my misses" option for learning?*

---

## F5. Learning and growth

**Facts [F].**
- A lesson is skipped after three failed tries (tutorial.ts, D289). Lessons force rate 1 and ignore the slider (BenchApp.tsx:502-506); the slider exists only in lite (BenchApp.tsx:499).
- Unknown pieces fall back to 46 bpm (tempi.ts:71). FAST is 1.4 in code; a stale comment says 1.25.
- Every piece ritards to 78% over its last two bars (phrasing.ts:568-621, D181), whatever its reading says.
- Sound, rate and drums are forgotten on a piece change (D863); voice is kept.
- Progress is lost on cleared storage (lite.ts:196).
- Gaps: no speed-up ladder, no suggested chunks (entries, episodes and cadences are known to the game but never offered), no no-fail outside Practice, no memory mode, ornaments performed but never taught.

**Benchmark.** Teaching: slow practice with a stepped return to tempo; learning by the phrase and the section; memorising. Games: a practice mode that loops a section and raises the speed automatically after a clean pass.

**Position [R].**
1. The single most useful addition is **sections from the score**: the loop tool offers the piece's own entries, episodes and cadences as loops, with an automatic step up in tempo after each clean pass. Everything needed is already in the game's data.
2. Settings should be remembered per piece, not forgotten (D863 should be revisited for sound, rate and drums).
3. The universal 78% ritard should defer to the reading where one exists; a ritard into a fugue's final bar is not always Bach's.

**Question for the owner.** *Should the loop tool offer the piece's own sections (each entry, episode and cadence) as ready loops that speed up by themselves after a clean pass?*

---

## F6. Following against improvising

**Facts [F].**
- **A real breach of the loudness wall:** the band follows the player's touch (0.88-1.12) but is fed only by right notes (game/play.ts:406-411 vs 429), so loudness answers correctness. Only in the dynamics lesson.
- **Against D1383 ("free, the more the better"):** brass and organ sway is held level-neutral (shake-voice.ts:57); outside the dynamics lesson the piano's loudness is a fixed neutral level (proto-game.ts:~1015-1050); D311's touch range is ±4 dB.
- Entry lifts (+2 dB player, +1 dB band) and phrasing weights (1.12/1.04/0.94) tie loudness to the place in the score, right or wrong alike (player-lift.ts:21-22,103-108; phrasing.ts:~540-565).
- D277 copies subject ornaments to every entry where the print lacks them (ornament-play.ts:48-52,91-116). A note too short for a four-note trill still plays four (src/music/ornaments.ts:106).
- Passing notes added by the player (D1493, under test) are never marked wrong.
- The band's rubato is capped at ±20 ms (phrasing.ts).

**Owner [O].** Loudness is never tied to the score; the player's loudness gestures are free (D1383); ornaments come from the print; never add notes; D1493 is under test.

**Position [R].**
1. "Tied to the score" means tied to right and wrong, not to musical structure. Entry lifts and phrasing weights shape loudness by where a note sits in the music, as any player does; they are allowed, and need a decision row saying so. The band following only right notes is tied to correctness: fix it, so the band follows every note the player plays.
2. D1383 should win where D508 still holds the player back: let brass and organ sway change level, and let the piano's touch work in every mode, not only the dynamics lesson.
3. D277 conflicts with the letter of "ornaments come from the print". Period practice does carry a subject's ornament to its answers, so it is defensible, but it is the game adding something the print does not have. The four-note trill on a short note adds notes outright: cap it at what fits, keeping at least the main note and its upper neighbour.

**Question for the owner.** *Where the print ornaments the subject but not its later entries, the game copies the ornament onto every entry. Keep this (period practice), or play only the ornaments printed?*

---

## F7. Organisation: finding a piece and a sound

**Facts [F].**
- Five mechanics are developer-only: REPEAT, TEMPO MAP, bandRoom, freeBreath, freeBow (new-mech.ts). DEVELOPER_ONLY_SOUNDS are hidden from the picker (sound.ts:49). The D1640 lock also disables keysMore, a separate key.
- MORE BACH opens by a passphrase whose hash can be derived from the docs, not by playing the ricercar (unlock.ts:9-33,68).
- URL flags (?unlock=all, ?dev=1, ...) work for anyone who knows them.
- A computer counts as a phone: it gets the touch layout and the phone balance (lite.ts:171-172).
- BASICS INTERMEDIATE and ADVANCED show "under construction".
- Two taps at minimum from opening to the first note; five or six with a sound pick.

**Owner [O].** Nothing for the owner to try hides behind a settings switch. MORE BACH stays behind the ricercar.

**Position [R].**
1. Each developer-only mechanic must either go where a player would use it or be retired; a feature nobody can reach is neither tested nor kept. My split: REPEAT and TEMPO MAP to players (both serve whole works); bandRoom, freeBreath and freeBow to a listening page first, then decided.
2. The passphrase does not satisfy "behind the ricercar". Put the real gate in (MORE opens after the ricercar is finished), keep the passphrase for the owner.
3. Remove "under construction" from what players see.

**Question for the owner.** *Five features exist only in your developer view (REPEAT, TEMPO MAP, band room, free breath, free bow). Release REPEAT and TEMPO MAP to players, and put the other three on a listening page for you first?*

---

## F8. Comfort and reach

**Facts [F].**
- The midline decides the hand (333 px on the small phone); a thumb landing just over it plays the other hand (thumbs.ts:23-25).
- No cap on touches, no palm rejection (PlayArea.tsx:73-100). A resting thumb starts an ornament after 3 px of movement (mechanics.ts:119-125).
- Two slide thresholds are live at once, 8 px for the judge and 10 px for the touch path (slide-rule.ts:30; mechanics.ts:110): a real inconsistency.
- The edge zone is 12% of the width, 80 px on the small phone and 112 px on the large; the pixel thresholds are fixed and never tested per size.
- Slurs (D318) are off by default since D337.
- Thumb reach passed 20/20 at all three sizes in WP0; fatigue over a six-minute fugue has never been measured.

**Position [R].**
1. One slide threshold (10 px), one shake threshold large enough that a resting thumb does not ornament by itself (about 8 px).
2. Ignore broad contacts (a palm), and a third touch while two are down. Both are measurable from the touch itself.
3. Fatigue cannot be measured by machine. It needs the owner's hand.

**Question for the owner.** *After a six-minute fugue, do your thumbs or grip tire, or does a resting palm ever play a note by accident?*

---

## F9. When things go wrong

**Facts [F].**
- A hidden tab does not pause a lesson or KIMIKO: the audio is suspended but the clock runs (BenchApp.tsx:1463,1476,1846-1851). Turning the phone upright does pause them, so the two paths disagree.
- Switching windows only releases touches and does not pause (BenchApp.tsx:1856). Escape quits without asking.
- The meter shows 0.6 at the start while scoring starts the crowd at 0.8 (constants.ts:57; scoring.ts:59).
- The run ends abruptly when the crowd reaches 0, stopping all sound (step.ts:431-436); over-holding fails like a miss.
- Progress is lost silently on cleared or private storage.
- A phone call that ends the audio without hiding the tab is covered only by RouteWatch, unconfirmed.

**Owner [O].** Whole works only.

**Position [R].**
1. Every interruption pauses everything, lessons included, and resumes where it stopped.
2. One crowd start value.
3. A run ending mid-piece sits badly with "whole works only". A game needs a stake, but the stake can be the grade, not the music: on crowd 0 the run could continue to the end with the grade lost, instead of stopping the music.

**Question for the owner.** *When the crowd runs out, the music stops mid-piece. Should it instead play on to the end, with the run marked failed?*

---

## F10. Stated rules against actual behaviour

The conflicts, sorted by what fixes them.

**Behaviour that breaks a rule** (each needs the owner's yes; covered above):
- the band following only right notes (F6);
- brass and organ sway and the fixed piano against D1383 (F6);
- the four-note trill on a short note, and D277 (F6);
- written trills that play nothing when too short or too slow (D1396 vs "written trills always played") (F4, F6);
- the developer-only features and sounds (F7);
- the MORE BACH passphrase (F7);
- the D219 routing still live (F3);
- the slide threshold, 8 against 10 px (F8);
- a hidden tab not pausing lessons (F9);
- the crowd starting at 0.6 against 0.8 (F9).

**Housekeeping, with no change to behaviour** (one block, safe to accept together):
- Dead code: SOUND_UNLOCK_GRADES and soundEarnedOld, the lock UI, the lite tier reveal, SLIP_CROWD, DOUBLE_MS 120, the duplicated PERFECT_MS and STEP_NOTES, the second SWEEP_GRACE_S, and the discarded `opened` result.
- Stale text: the lite.ts header, the tempo-steps FAST 1.25 comment, and D445 (12 notes and 2.13 should read 10 s and 2.16).
- Rows not yet marked as superseded: D417 and D356 by D863. D1494's "kept apart" should be marked as covering WTC fugues only.
- Numbers chosen by no row, each to get one: the 250 ms window, 400 ms for preludes, the four prelude floors, 46 bpm, ACTS_READY 6, EDGE_SHARE 12%, REARM 60/120 ms, the swoosh 30 px at 0.7 px/ms, PAD_SPLIT 136 and PHONE_LINE 216.
- The balance tables (player-lift-data.ts, player-lift-solo.ts) should get a test that fails if they change without a listening-page reference.

**Question for the owner.** *A list of old code and out-of-date notes can be tidied without changing anything you hear or do. Accept it as one block?*

---

## Later (out of scope for this pass)
- The figured bass realised by the player (partimento): a new mode, not a foundation fix.
- Fingering and finger substitution beyond the thumb pass.
- A memory mode (the roll hidden).
- Retention and achievements.
- Haptics on iPhone (the platform does not offer them to web pages).
