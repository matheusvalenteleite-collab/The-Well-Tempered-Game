# O1: the player's ornament pipeline, from thumb to sound (read-only trace, 6 Dec 2026)

Branch claude/study-ornaments-lift. Nothing edited but this file. "UNCERTAIN" marks what I did not verify by running it.
Short names: FO = src/touch/free-ornament.ts, OP = src/touch/ornament-play.ts, OR = src/bench/game/ornaments.ts, PG = src/bench/proto-game.ts, MECH = src/bench/mechanics.ts.

## 0. The pipeline in six lines

1. A touch lands on a note (play.ts). If the print has an ornament sign on that note, the game makes a WRITTEN reader (`h.orn`, play.ts:333-338). If not, and the note is readable, a FREE reader is made (`h.free`, PG:1470, touch-input.ts:235). Both are a `ShakeReader` (FO:111).
2. Every touch move feeds the reader (`ornamentShake` PG:1436 for written; `freeShake` PG:1465 for free). Every frame `shakeFrames` (PG:1569-1585) ticks it, because a still thumb sends no touches and a leg that stopped must close on the game clock.
3. The reader cuts the motion into LEGS (FO:5-31, 158-220) and reports a gesture: "down", "up", "blur", "late", "trill".
4. The game names the ornament: free = `freeGesture` (OR:78) then `freeOrnament` (OR:99); written = `ornamentLegs` (OR:17), where the printed sign decides.
5. `freeOrnamentParts` (OP:280) realises the notes from now to the note's written end, at the tempo, from the print's neighbours. `soundParts` (OR:130) cuts the plain note and plays them; a trill goes to `startTrill` (PG:1524) and `trillStep` (OR:155).
6. Nothing earns points (D338); a small sign rises (OR:125).

## 1. Gesture to ornament (free ornament on a plain held note)

Leg = a run of motion one way along the bar. It COUNTS only if all hold (FO:196-209, 256-284): travelled at least `reach`; STEEP over its whole length (along >= 1.5 x across, across floored at 1.5 px: MECH shakeSteep 1.5, shakeWholeLeg true); QUICK (duration <= Lm). A leg ends at a reversal by the reach, or when the thumb makes under 0.75 px of progress for 50 ms (STALL_MS, FO:35).

Thresholds (FO:77-89, MECH:113-147), beat b in ms at the tempo played:
- reach = max(3 px, 0.15 row). Row is at least 18 px (ladderRowMin, MECH:56), so reach is 3 px (0.15 x 18 = 2.7).
- Lm = clamp(0.30 b, 90, 220) ms: every leg at most this. At 60 bpm 220 ms; at 120 bpm 150 ms; at 160 bpm 112 ms.
- Lt = clamp(0.20 b, 70, 160) ms: a trill's legs, MEAN, at most this (only to START a trill). 60 bpm 160; 120 bpm 100.
- S = clamp(0.60 b, 180, 500) ms: the first leg must begin this soon after the landing, else the two-leg form is "late".
- glenn is on by default (MECH:363): legs must alternate (a same-way pause-and-go merges into one leg, so a stop-start slide is not a trill), and a first leg after a still thumb is timed from one frame (17 ms) before its first move (restStart, FO:173).

| Motion (all legs counted as above) | Reader says | Game plays | Where decided |
|---|---|---|---|
| Down 3+ px then back, first leg begun within S of the landing, quick | "down" at the FIRST TURN-BACK (earlyRead, D1396, FO:214-218; second leg not waited for) | MORDENT: main, step below, main (MORDENT_NOTE_S each, D408), then main held | `twoLegKind` OP:364 (down always mordent) |
| Up 3+ px then back, same timing | "up" | Depends on the MUSIC, not the thumb: Pralltriller if the note was reached by a falling second and is joined to it; Schneller if the note is shorter than half a beat with a lower note next; otherwise Bach's short Trillo ("short": above, main, above, main) | OP:364-376 |
| Two legs, the first under a third of the second ("blur") | "blur", only when the early read did not fire (first leg late or not eligible); the early read names a form from its direction and sets `kind`, which blocks the blur branch (FO:290) | Pralltriller after a falling second, else mordent | OP:371 |
| Two legs, first begun after S | "late" at the second leg's end | If note >= 1 beat AND >= 600 ms AND the shake began >= 40% into the note AND no falling second follows: TURN ("the turn after the note"). Otherwise just the mordent or short trill as above, but late | OR:88-93, MECH:145-147 |
| Three legs or more, mean <= Lt, legs after the second at least half the size of the first two's mean | "trill" (FO:297-303), upgrades a mordent already sounding | TRILL from the note above, alternating at about 10 notes/s on the beat grid (trillPerSecond 10 -> `trillUnit` OP/ornaments.ts:90 picks 8 to 12 a second by tempo), main note at the end, Nachschlag by C. P. E. Bach's rule on notes of a beat or more (OR:105-109, OP:341) | OR:84 |
| Trill gesture with fewer than 6 trill-notes of time left | "trill" | TURN instead ("when time is short") | OR:107 |
| Slow leg, flat/sideways leg, under 3 px, or a lone move | nothing | plain note | FO:206-209, 280-284 |

Which is the default outcome, and why (partly inference, UNCERTAIN as to the owner's feel): the MORDENT. (a) Any quick, tiny, steep tap down-and-back gives it at once (3 px, 17-ish ms per frame; `down` is unconditionally a mordent, OP:370). (b) The early read (OR/FO:214) fires after ONE leg and the turn-back, before the player can add a third leg; so a player who means a trill and shakes in the usual way often hears the mordent first, then the trill replaces it at leg 3 (FO:297 allows the upgrade; the mordent notes already sounded stay). (c) Up-first does not give the player a choice of Pralltriller versus Schneller versus short trill: the music picks, and most of the time it is "short". (d) The settling roll of a landing thumb is the same size and speed as a tiny mordent (D369 text in OR:50-56 says it read as a mordent on every note in the tutorial). So the gesture vocabulary the player controls is only: direction of the first leg (down = mordent, up = something short-trill-like), and the number of legs (3+ = trill). There is no gesture for amount, speed, or shape.

## 2. The turn

Ways to get one:

Player's own (free):
1. A LATE two-leg shake on a long note (the only deliberate route): first leg begins more than S (0.6 beat, 180-500 ms) after the landing; the note is >= 1 beat and >= 600 ms; the shake begins >= 40% into the note (`into = (formAt - strikeMs) / noteMs`, OR:91); not before a falling second (fallingSecondAfter OP:379). Output: "turn after the note", realised `signs "S"` as above, main, below, main (OP:296 area). If any of those tests fails, the late shake is NOT a turn: it is a late mordent/short trill.
2. A trill gesture on a note with under 6 trill-units left (OR:107): "turn when time is short". Not something one aims at.
3. After a trill has settled and the free reader re-arms (see section 3), the NEW reader's clock starts at the re-arm moment, so its next quick shake is likely late by S and, if far enough into the note, comes out as a turn. Accidental, but a real path. UNCERTAIN (reasoned from FO:157-173 and PG:1485-1493, not run).

Print:
4. A printed turn sign (S, $, J) on the player's note: `shakeOf` OP:258-266 gives kind "turn", need 2. The player's reader (written, no earlyRead) starts it after one quick leg has turned back (OR:26), so a small rock is enough; the sign decides.
5. Band/auto voices and computer-key mode play printed turns by themselves (step.ts:238-240, play.ts:340-360), not by the player.
6. A trill with a printed closing turn ("R") is handled in OP:300 area (realise); not a player gesture.
7. Developer view only: the thumb's keys (thumb-keys.ts:12-13, 117-122, D1455): back on the main note and running on past the landing by `turnRows` plucks the other neighbour: upper, main, lower, main. Gated by MECH.thumbKeys/keysMore, which are off by default (MECH:374-375); not live for players.

Why it is rare: the only free route needs a note >= 600 ms AND a first leg later than 0.6 of a beat AND 40% into the note, AND the player to do exactly two legs (a third makes it a trill, which upgrades over the turn, FO:297). Most notes in the fugues are shorter than a beat or two. A turn needs a "late quiet" gesture, the opposite of what feels natural (shake at the landing). And there is no motion that MEANS "turn".

## 3. Trill effort, and the "cannot restart" conflict

What keeps a trill alive (FO:256-304, PG:1555-1563, OR:78-96, OR:166):
- Every COUNTED leg (steep, >= 3 px, duration <= Lm, alternating) adds 1 to `r.count`. `freeGesture` sees `count > fr.legs` and calls `trillOn(h, t)`, which sets `h.trill.last = t` (only if the trill is not settled, PG:1555-1557). Same for written trills (OR:38).
- `trillStep` (OR:166) settles the trill when `now - r.last > MECH.trillStopMs` (250 ms, MECH:177). So the shake only has to keep producing one completed leg every 250 ms. A leg completes at its turning point (or 50 ms after the thumb stops), so a leg's own duration counts: the real ceiling is that each leg must END within 250 ms of the previous one's end.
- Minimum to sustain: about 4 legs a second (a 2 Hz rock, up-down), each leg >= 3 px along the bar, steep (no more than 1/1.5 across), and each completing within Lm (90-220 ms; 150 ms at 120 bpm). At 120 bpm the cap rules out slow wide legs: a 200 ms leg is dropped and, worse, a dropped leg clears the starting legs (FO:280-284) and does not count, so the clock runs on. Sustaining is therefore a steady 4-7 legs a second for as long as the note lasts. A whole-note trill at 60 bpm is 4 s of that.
- To START a trill: 3 counted legs with the mean duration <= Lt (160 ms at 60 bpm, 100 ms at 120 bpm: faster than the sustaining speed), and legs 3+ at least half the size of the first two.
- SOUND SPEED is NOT driven by the shake. The trill's notes are fixed on the beat grid at `trillPerSecond` 10 (about 8-12 a second, the note-length rounded to a subdivision, OP via trillUnit). The shake only gates ("keep alive") each note: `trillStep` sounds a note once its onset is within TRILL_AHEAD_S 0.06 s (OR:201). So a tired, slow shake gives the same fast trill until the 250 ms gap ends it; a faster shake gives no faster trill and no more expression. UNCERTAIN: whether the shake's amplitude/speed are fed to anything else (e.g. shake-voice.ts "slur/hammer" voices change timbre per instrument, not rate; not traced further).
- On a pause (no counted leg for 250 ms): `trillStep` plays what comes next as the settle (OR:166-199): the trill note now sounding finishes, then (rule ending, MECH trillEnding "rule") the Nachschlag if the rule gives one on notes of a beat or more (lower neighbour then main), then the MAIN NOTE held to the note's end (HOLD_MAX 8 s). `r.settled = true`, `r.next = parts.length`.
- If the trill runs to the note's end by itself (`r.next >= r.parts.length`) it also settles (OR:212): "shaken through the whole note, it lasts the whole note", with the last ~15% on the main note (trillSettle 0.15).

THE APPARENT CONFLICT, resolved. Both statements are true, but of different things:
- `trillOn` ignores a settled trill (PG:1556: `if (h.trill && !h.trill.settled)`). The OLD reader's later legs therefore do nothing. That is the "FACTS" sentence.
- BUT `shakeFrames` (PG:1576-1582) also calls `freeRearm` every frame for a free note (the branch at PG:1578). `freeRearm` (PG:1485-1493): for a free reader with a verdict, if `rest = ms - max(r.last.t, r.lastLeg)` is at least REARM_TRILL_MS (120 ms; REARM_MS 60 for other ornaments, constants.ts:65-66), and the thumb is not mid fast leg (`r.fast`), and (for a trill) `h.trill.settled` is true (line 1491 returns while the trill is unsettled), then it replaces `h.free` with a FRESH reader placed where the thumb now is, `kind` null, `legs` 0 (line 1492).
- So, on a free trill that has settled (250 ms with no counted leg), the next frame re-arms; if the player then shakes again on that same held note (before the note's written end, `freeShake` stops feeding at `t >= n.on + n.dur`, PG:1471), a NEW three-leg gesture is read and `freeOrnament` starts a NEW trill (OR:99-127, `startTrill` PG:1546 replaces `h.trill`). It does not need a lift. Same note, same touch.
- In the window between the last leg and settle (0-250 ms) any new leg keeps the old trill going (trillOn). A pause of 120-250 ms does NOT rearm (trill still unsettled, line 1491), a pause over 250 ms settles then rearms.
- The cost of the re-entry: it is a whole new gesture, not "a leg to carry on": the new reader needs a fresh quick tap-and-back (early read fires the mordent or short trill at the first turn-back, OR:84-95) and a third leg with mean <= Lt for the trill to start again (FO:297-302). Because the new reader starts its S clock at the rearm moment (FO:157-173, PG:1492), a shake begun more than S after that is "late" and may turn into a TURN on a long note (section 2, route 3). It also begins the trill from the upper note again, not from where the main note settled, with `fresh` false so the main note's own strike is dropped (OP:296-300). Net: for a FREE trill, "restart in the same note" is possible in code but needs about 3 deliberate legs, and the first two will sound as a mordent / short trill. UNCERTAIN how that sounds, not run.
- For a PRINTED trill: restart is impossible. Branch order in `shakeFrames` (PG:1573-1578) and `touch-input.ts:227`: a note with `h.orn` is read by `ornamentShake`/`ornamentLegs` only; `freeReadable` returns false whenever `h.orn` exists (OR:61), so there is no rearm and no free reader. After a written trill settles, `trillOn` sees `settled` and does nothing, and `o.sounded` is true so the start branch (OR:26-37) never runs again. Moreover `ornamentShake` marks `o.done` after `t > o.by` (PG:1439). So on printed trills the owner is right: once it stops, the same note stays plain to its end. I read this as the likely cause of the owner's report, since the best trills (printed) are where he shakes the most. UNCERTAIN whether the owner's case was printed or free.
- No test covers trill-to-trill re-arm; the D1396 re-arm test (d353-ornaments.test.ts:466) is mordent, rest 250 ms, mordent. UNCERTAIN: I read test names, not all test bodies.

## 4. Printed vs free: what the player must do, and what if nothing

Printed (on the player's own line, phone, `MECH.ornGestures` on, `proto.platform === "mobile"`; play.ts:318-340):
- The landing sounds the MAIN note only (play.ts:337). The print does NOT play itself. The printed ornament is the player's to perform: a reader waits (`h.orn`, `sounded:false`).
- It begins as soon as one quick leg has turned back, or two counted legs, or one quick leg that stopped after >= max(6 px, 0.4 row) (OR:26). No third leg needed. The sign decides which ornament: trill (need 4 legs to be "done"), mordent (2), short Trillo (2), turn (2). The thumb need not follow a direction (either way first, D289).
- If the player does NOTHING (a plain tap, a hold, a slide): the written ornament is NOT played. The note stays plain. Code comment: "Not done: the plain note, nothing lost" (PG:1432). At lift the reader gets one last tick (`touch-input.ts:347`) which can count a stopped leg but the lift path does not sound it (OR:26 requires `!lift`). So the owner's rule "written trills always played" holds for the BAND's voices and for computer keys (step.ts:238, play.ts:340-360, `else if (orn)`), and in Bluetooth mode (comment PG:1434-1435), but NOT for the player's own line on a phone: there it is conditional on a shake. UNCERTAIN: whether the owner intends this; it is the D278 design ("on a phone the ornament is the player's").
- Once begun, a printed trill is kept alive by legs exactly as in section 3, and settles after 250 ms with no leg. It cannot restart (section 3).
- Printed notes are skipped by the free reader (OR:61), so the player on a printed note gets the print's ornament or nothing, never the free variants (no mordent-vs-trill choice, no turn).

Free (no print): nothing sounds unless he performs one of the gestures in section 1; there is no "default" ornament. The game never adds notes (rule), so all of this is the player's addition, inside "free ornaments" (D314).

## 5. Where the reader silently gives up, and what sounds instead

All of these leave the plain held note sounding (nothing else sounds; no cue):
1. `freeReadable` false (OR:49-75): not Ladder or not mobile; `o.quiet` practice lessons; no `h.open`/reland; has a printed ornament; passive; chord; sweep; trace; no tone; note not "hit" (a mistimed or missed strike); `n.ride`; a thumb handed over while the other thumb sounds (D369); a run's non-last note (OR:67-68); a note riders follow (OR:69-71); a note too short: needs >= 2 x 50 ms + 2 x MORDENT_NOTE_S (about 100 ms + two quick notes, OR:74).
2. Leg too small (< 3 px) or not steep (FO:231-236). A non-steep leg also clears the legs so far (FO:206-208).
3. Leg too slow (> Lm, i.e. 90-220 ms): dropped AND everything before it forgotten (FO:280-284); it is "a sink, a drift". A slow-legged player gets nothing even with enough legs.
4. Two legs in time but the second ends slowly: the form is held as `kind` anyway after the early read (FO:214); that ornament has already sounded.
5. A first leg after S: no early read, the verdict waits for the second leg; read as "late" (turn if long note, otherwise a late mordent, section 2).
6. After the note's written end: `freeShake` returns without feeding (PG:1471); `ornamentShake` sets `done` (PG:1439). Late in a note the ornament may have "no room": `freeOrnamentParts` returns [] when `until - from` is under about 2 quick notes (two-leg forms) or a 32nd (trill, turn), OP:283-287; `freeOrnament` then returns silently (OR:113). The thumb's gesture is read, but nothing sounds.
7. A trill gesture in the last few trill-units becomes a turn (OR:107), also possibly nothing if even that has no room.
8. Same-way pause-and-go within one leg is merged into one slow leg and dropped (glenn `alternate`, FO:261-267). Slow rocking on a "shake" fails here.
9. Slides: a pending slide (60-ms confirm, slideConfirmMs) is dropped if the thumb turns back by the reach (PG:1625 area); a free reader with a verdict (`h.free.r.kind`) cancels a pending slide (PG:1598). Reading and sliding compete for the same motion; small up-down rocks are read as ornaments.
10. After a verdict: a 2nd ornament on the same touch is only possible after REARM_MS 60 ms of rest (trill 120 ms and settled); a slide meanwhile is free again.
11. A lift ends all of it; a re-land within 2.5 s on the same note and cell (reland.ts:7, 15-31) creates a silent free reader whose shake sounds the ornament as a fresh attack (D1396).

## 6. Tests, and the offline render tool (how to prototype new mechanics)

Tests (test/): d353-ornaments.test.ts (the reader: thresholds scale with beat :141, whole-leg steepness :154, two-leg naming :262, trill-to-turn and late turn :290, Nachschlag rule :330, trill upper note :356, no-reading cases :372, reference reset :386, D1396 early read :441, plain taps stay plain :457, rearm after a rest (mordent only) :466, re-land :483); d314-ornaments.test.ts; d319-trills.test.ts (trill follows the shake, settle on the main note, trillStopMs 250 :242); d320-free-play.test.ts; d376-glenn.test.ts and d378-glenn-default.test.ts; d408-quick-mordents.test.ts; d1074-shake-voice.test.ts and d1076; d367-concerto-trills.test.ts; bench-ornaments.test.ts, ornaments.test.ts, ornament-play.test.ts, fugue-ornaments.test.ts, d1043-guitar-ornaments.test.ts. Hand-written helpers such as `play()` and `legs(move, n, dir, px, ms)` in d353 feed scripted moves into a real `ProtoGame` (headless).

Offline render tool: tools/touch/listening-session/ornament-ab.cjs (D1396's A/B renderer), checker ornament-ab-check.cjs (machine check: ornament present, ornament notes within 9 dB of the main notes, A differs from B where claimed, masking N/A for one solo line).
- It runs the REAL game: Playwright/Chromium (`require('/opt/node-tools/node_modules/playwright')`) loads `http://localhost:PORT/bench.html` from a vite dev server; in page it imports `fugue.ts`, `chip.ts`, `sound.ts`, `proto-game.ts`, builds `new ProtoGame(f, [VOICE], from, protoById('ladder'), {...}, chip)` with the chip on an `OfflineAudioContext` (stubbed in as `window.AudioContext`), `performance.now` redefined to `ac.currentTime * 1000`, and fake `g.rows` (row 18 px). Piece wtc1f01, voice 1, the first 8 notes, 8 s of audio at 32 kHz.
- The scripted thumb: a sorted timeline `tl` of `[time s, fn]`; per note `g.down(id, c0, performance.now())` at the note's time, then for each gesture step a run of `g.move(id, {...c0, y}, performance.now())` every 10 ms, a lift (`g.up`) at the end minus 45 ms; `lift`/`rest` entries lift and land again (re-land). The loop drives the clock: `ac.suspend(k*dt).then(tick)`, each tick runs due events and calls `g.step()` once per 128-sample block (so `shakeFrames`, `trills()` and the audio all run). Gestures are written as `{at: ms after landing, steps: [{dy px, ms}, ...]}` (DSL at the top: `mordent`, `trill` = eight 6 px/45 ms legs).
- Outputs: `<out>/<clip>-<label>.f32` and `.json` (notes `sounded` via a wrapper on `chip.note` with `lead`, the `performed` records, `diag` counts). Run: `PORT=5300 node ornament-ab.cjs <out> <label>`. Two checkouts (one per code version) make the A/B.
- To prototype a new mechanic: change code on a branch, serve it on another port, add a clip to CLIPS with a thumb script, render before/after, run the checker; the harness feeds the actual `down/move/up` so any change in `ShakeReader`, `freeRearm`, `trillStep`, MECH values is heard. Missing for this study, UNCERTAIN: a clip for long trills (hold-to-sustain) and for the turn; the harness has no helper for a leg-by-leg trill with a paused rest and re-entry beyond `twice`. The CLIPS list is exported (`exports.CLIPS`). Whether /opt/node-tools/playwright exists in this container: not checked.

## Files worth knowing

FO (reader), OR (what sounds, settle, trill step), PG:1425-1640 (written/free glue, rearm, startTrill, shakeFrames), reland.ts, constants.ts:51-67 (HOLD_MAX 8, TRILL_AHEAD_S 0.06, REARM_MS 60, REARM_TRILL_MS 120, FREE_LEG_MIN_MS 50), MECH:113-177, OP:258-382 (`shakeOf`, `freeOrnamentParts`, `nachschlagAt`, `twoLegKind`), ornament-level.ts (guitar level only), piano-trill.ts (piano's trill shape), chip/trill-shape.ts (organ/brass shapes, developer), docs/design/PLAYER-ORNAMENTS-FINDINGS.md (written before D1396; its section B "cannot repeat" was then fixed by `freeRearm` and `reland`).
