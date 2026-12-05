# Thin textures, round 2: plan (Agricola, D1580)

5 Dec 2026. The owner on Quantz's trial (D1503): "improvements all over ... keep going deeper". B (the figure rules, D1550) won all four clips. This round turns the four hand-made trial readings into **one general figure engine** for every thin piece, adds the rules the trial left out, gives each instrument family its own values, and carries the result toward the game behind the developer view. **Lengths only, never notes, never loudness** (the trial's walls hold).

## 1. One engine instead of four scripts
`tools/touch/thin/figure-engine.py` (generalising `thin-trial-readings.py`): reads a piece's notes and writes a `wtc-reading/2` reading for it. The trial's rules become general (pairs from the beat, sighs, turn groups slurred into their note, eighths portato by step and staccato by leap), keyed on the piece's metre and note values rather than on I/20 or II/12. Per-piece facts (breaths, sections, exceptions, "voices are not hands") come from a small table copied from the profiles, never invented. Reproduces Quantz's three readings within a few notes (a regression test).

## 2. Deeper: the rules the trial did not have (GENERAL-RULES §2-§3, the three FINDINGS files)
1. **Subject first (rule S)** for the Inventions, Sinfonias and Duets: the subject's touch is planned once by the figure rules on its first entry and copied to every entry from the data's `entries` (37 in BWV 772, 13 in 788, 14 in 802); inverted entries get the mirrored slurs; a canon's follower copies the leader. The figure rules then cover only what is left.
2. **Slurs by threes** in compound metres (3/8, 6/8, 9/8, 12/8: Inventions 774, 775, 777, 781; Sinfonias 788, 792; Duet 802), as the Sinfonia findings asked.
3. **Runs into a goal note** (3-8 quick notes by step): one slur, the goal fresh (Bach's own slurs, II/1 and Goldberg Var. 7).
4. **Held notes:** a syncopation, tied suspension or dissonance on the beat held full; its resolution released early (as the sigh).
5. **Repeated notes in a motive short** (Bach's own dots, Goldberg Var. 20); a pedal in figuration only carried.
6. **Breaths** from the data's `cadences` (Inventions, Sinfonias, Duets) and the profiles' lists (preludes); **a touch per section** where the character changes.
7. A **density guard**: a check that no voice is left with one touch for more than four bars (the mechanical complaint, measured).
Left for round 3 (they need a new field): hold-over, lean, cadential slowing, over-dotting. Named, not built.

## 3. Each family its own values
A small value table in the game (one row per family: harpsichord, organ, plucked, bowed, winds, and the modern pair piano and string consort), read when a FIGURE RULES reading plays: how short a slur's last note, a portato, a staccato, a breath. Plucked: no slurs, a breath only (every note a fresh pluck). Bowed: a slur is one bow, detached notes on the string. Winds: a slur is one breath, paired tonguing. Piano and string consort: the modern values of clip 2 (D1188 holds: no period values on them). The reading's own level shaping (`slurShapeDb`, `markDb`) is off for these readings, as in the trial: length only.

## 4. Toward the game, behind the developer view
A new whole-piece edition **FIGURE RULES** in `data/touch/readings.json`, generated for the WTC preludes the engine can serve (the 22 that need no new field first), the 15 Inventions, 15 Sinfonias and 4 Duets; active in the developer view only, so players hear nothing until the owner picks by ear. Tests: every rule resolves against the notes; no reading adds, removes or moves a note; no level field set.

## 5. The listening page (before anything ships)
Five clips, A = the game now, B = FIGURE RULES: (1) Invention 1, BWV 772, harpsichord (subject first, inversion); (2) Sinfonia, BWV 788, harpsichord (three voices, slurs by threes); (3) Duet, BWV 802, a bowed/wind band (the family values); (4) a prelude from the 22 (II/2 or I/5) on a band; (5) Invention 1 on piano, modern values. Quantz's checker, generalised to read its clip list from a file: note counts, each voice alone sounds as notes, B differs only at touched notes, no masking.

## Decisions taken here
D1580 this plan. D1581-D1589 for the engine, the value table, the edition and the page.
