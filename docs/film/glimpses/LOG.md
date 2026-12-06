# Glimpses log

| No., date, time (Madrid) | Piece | Bars | Sound | Caption |
|---|---|---|---|---|
| G1 · 2026-12-05 20:30 | The Requiem, WTC I fugue 12 in F minor | 1–6 | Vocal synth | Listen for the subject entering alone, then answered a fifth higher while the first voice winds on beneath it. |
| G2 · 2026-12-05 22:25 | Goldberg Variations, variation 13 (G major) | 1–6 | Super 16-bit | Listen for the long, ornamented right-hand song floating over a slow, walking bass, in a quiet night room. |
| G3 · 2026-12-05 23:25 | Invention 8 in F major (BWV 779) | 1–13 | Switched-On | Listen for the two voices chasing each other in quick imitation over a dawn branch, the same bright figure passed hand to hand. |
| G4 · 2026-12-06 08:25 | Sinfonia 4 in D minor (BWV 790) | 1–6 | Abbey Road | Three voices enter one after another over the same subject; hear how each new entry keeps the others audible. |
| G5 · 2026-12-06 08:24 | Contrapunctus 3, The Art of Fugue (BWV 1080) | 7–14 | Tomita | Four voices in D minor; hear the subject enter in one voice after another while the others keep moving underneath. |

Method: LISTEN mode as film mode, 932x430, headless Chromium; game audio captured from the Web Audio output; frames via CDP screencast (fullscreen stubbed so the layout is the real one). Scripts live in the session scratchpad; rebuild notes in HANDOFF.md when written.

## Variety tally (update each round)
Pieces: WTC I f12 x1, Goldberg 13 x1, Invention 8 x1, Sinfonia 4 x1, Art of Fugue C3 x1. Forms: fugue x2 (WTC, Art of Fugue), variation x1, invention x1, sinfonia x1. Sounds: vocal synth x1, Super 16-bit x1, Switched-On x1, Abbey Road x1, Tomita x1. Stages: default (fugue, F minor) x1, dawn branch (invention 8) x1, dusk branch (sinfonia 4) x1, sunset tower (Contrapunctus 3) x1. Solo vs ensemble: all voices in the band x1. Next: least shown, e.g. Goldberg with Game Boy or Psych (988-05, 988-18), Berlin School (1080-01), a suite or trio sonata, a plucked or brass sound, a major-mode prelude (WTC I tab lists only fugues; preludes not yet found).

## Experiments
- R1: fullscreen stub fixes framing (helped; now the recipe). Trimmed the silent first second (helped).
- R2: build gain must follow the raw peak (+9 dB clipped to -0.4 dB; +4.5 dB gave -3.5). Added TAB= env to capture.cjs to open a book tab. INV and MORE tabs listed no tiles in headless (not investigated); GOLD works.
- R3: INV tab does list tiles; the 600 ms wait was too short. TAB wait raised to 2.5 s in capture.cjs (helped: inventions and sinfonias now reachable; MORE and CHORALES still list none, they use a sectioned page, not investigated). Gain from raw peak again (-7.6 -> +4.1 dB, final peak -3.8 dB, mean -19.9): no clipping.
- R4: chose the excerpt from per-second levels of the raw capture before building (helped: confirmed a steady level, no quiet stretch, so no trimming needed). Gain +4.5 dB from raw peak -8.0: final peak -3.6, mean -19.5. Piece sound read with snd.cjs for four sinfonias first (790 Abbey Road, 796 SID 64, 797 and 799 Classic Chip); picked the one unseen sound with the cleanest timbre for three voices.
- R5: FOUND AND FIXED A BUILD BUG: build.cjs used output -ss, so the fades saw uncut timestamps and any clip starting later than ~0 s went black and silent after (length minus start) seconds (the first R5 build was silent after 8 s). Now audio is converted to wav and cut with input -ss, picture is cut with the trim filter before the fades (helped: sound and picture in every second, peak -3.4 dB, mean -16.2). Check a frame at 8, 14, 20 s plus per-second means. Also compared the sounds of six pieces first (snd.cjs).

## 6 Dec: numbering, event-aware cuts, whole pieces (owner's notes via coordinator)
- Glimpses are numbered G1… (stable `n` in glimpses.json, shown on the page); whole pieces W1… (wholes.json, section "Whole pieces").
- Cut rule: start and end by the music; end ON or AFTER a musical event (e.g. a bass subject entry), never just before one. G5 (Contrapunctus 3, bars 7-14) ends just before the bass subject: to be replaced by a re-cut when the next Art of Fugue round runs.
- W1 · 2026-12-06 09:10 · Invention 13 in A minor (BWV 784) · Harpsichord · game's tempo ♩72 · bars 1-25, 1:25, 6.8 MB · stored in docs/film/archive/ and on the page. Checks: peak -3.6 dB, mean -20 dB, frames at 5 times 230-340 KB, one frame inspected.
- Whole-piece tally (pieces / kinds / sounds): Invention 13 / invention / harpsichord. Next wholes: a suite dance, a trio sonata, a prelude, a Goldberg variation with Game Boy or Psych.

## G6 — 6 Dec, 10:20 (Madrid)
Contrapunctus 1 (Art of Fugue, BWV 1080-01), bars 1–8, 0:28, Berlin School, default stage, ♩72. Cut 0–28 s so it ends after bar 8 (on/after the later entries, per the 6 Dec cut rule). Checks: 932x430, 28.0 s, peak -4.0 dB, mean -20.1 dB, frames at 3/14/25 s real (270–340 KB), one frame inspected (game drawn, SUBJECT tags are the game's own). Caption kept to what the frame shows (no claim about the number of voices).
Improvement tried: cut chosen from bar-start table (bars.json) before building, not from a guess; preview server restarted first (it dies between rounds; check :5310 at start).
Tally update: Art of Fugue now x2 (C3 Tomita, C1 Berlin School); sound Berlin School added. Still to show: Game Boy / Psych Goldberg, a suite, trio sonata, plucked/brass sound, major prelude. G5 re-cut still owed.

## G7 — 6 Dec, 11:20 (Madrid)
Goldberg Variations, Variation 5 (BWV 988-05), bars 1–16 of 32, 0:32, Game Boy sound, ♩90. Cut 0–32.15 s: two whole 8-bar phrases, ending on a phrase boundary (bar 17 start). Checks: 932x430, 32.15 s, peak -4.7 dB, mean -18.6 dB, frames at 3/16/29 s real (320–390 KB), one frame inspected (game drawn, scale figures visible). Page chk: no "undefined", no errors.
Improvement tried: preview server started with `setsid nohup` so it survives between commands (it died again at the start of this round; check :5310 first, restart if 000).
Tally: Goldberg x2 (13 Super 16-bit, 5 Game Boy); sound Game Boy added. Still to show: Psych, a suite, trio sonata, plucked/brass sound, major prelude. G5 re-cut still owed. Caption wording is mine and unverified by ear beyond the frame; kept modest.

## 6 Dec, owner feedback (relayed in chat) and G5 re-cut
Owner notes: (1) excerpts = little segments for an assortment/demo video; whole pieces serve other purposes; keep doing both. (2) W1 harpsichord: does not sound like a great harpsichordist (Leonhardt, Landowska) and lacks ornamentation/embellishment. Game-side (performance model, ornaments from the print, D1493 player-added notes under test); I cannot change the game; passed on. (3) G2: harpsichord for that voice is not a smart choice; wants experiments: bassoon swapped for harpsichord, another instrument in place of harpsichord, different instruments for both bass and tenor. Needs per-voice sound choice; the piece picker offers ONE sound per piece (SOUND knob, #sel-sound-knob) and the voice chips (SOPRANO/ALTO/BASS) pick which voice the player plays; per-voice assignment not found in the selection screen. (4) Segment that "ends at bass entrance" and should include all four voices entering = G5 (Contrapunctus 3; G3 is a two-voice invention). Done: G5 re-cut 0:50, bars 1-15, all four entries (purple b1, orange ~b3, blue ~b8, green ~b13), Tomita, peak -3.5 dB, frames real. (5) Owner dislikes Switched-On sounds: do not pick Switched-On (G3 stays up, numbering is never changed).
Rule added: for fugal/imitative excerpts end after the LAST voice has entered (check by looking at coloured SUBJECT tags in frames).

## 6 Dec, owner correction
The feedback above (W1, G2, G3/G5, Switched-On) was meant for the coordinator and was sent to this session by mistake. Standing rules are UNCHANGED: Switched-On is used whenever it would be chosen; no special treatment of excerpt length or entry-ending beyond the original brief. The G5 re-cut stays as published. The owner now talks only to the coordinator.
