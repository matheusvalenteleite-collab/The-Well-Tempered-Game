# The French harpsichord listening page (D1450-D1451, 4-5 December 2026, night)

**Page:** https://claude.ai/artifact/7npkWpHqChgPpwgkkDy3p8 (private)

## For the owner (cover note)

- Two passages on the game's harpsichord (sampled, slim as now), each three ways: **A** today, **B** Bach's printed ornaments in the French manner, **C** B plus the accompaniment's chords spread and broken chords ringing. Nothing added to the score in any clip.
- **Goldberg Aria, bars 1-16:** listen to the long trills in bars 3, 11 and 12 (in B the upper note leans, the shake starts slowly and speeds up, then stops cleanly) and the mordents in bars 1, 3, 5 and 9 (doubled in B).
- **Sinfonia 5, bars 9-17** (instead of French Suite 5, whose copy in the game lacks Bach's ornament signs, so B would sound like A): the double mordents, one leaning trill (bar 17), and in C the broken-chord bass ringing.
- Melody-alone and accompaniment-alone pairs are on the page, so the changes can be heard clearly.
- **My recommendation:** B yes (the biggest gain for the least risk); C only if you like it in both pieces.
- **The one question:** should B become the harpsichord's way of playing Bach's printed ornaments, and should C come with it?

## What was built (dev only, nothing deployed)

- `src/touch/french-manner.ts`: the French realisation (D1450) and the accompaniment's spread and tenues (D1451), behind `FRENCH.ornaments` and `FRENCH.band`, both off; nothing in the game turns them on. Hooks: `ornament-play.ts realiseNote`, `bench/game/step.ts` (frenchShape).
- Rendering: `tools/touch/listening-session/french-render.sh` (render.cjs with `PRE=` setting the switches; DRUMS=none; NOTES=1 SCORE=1), list `[harpsichordSampled, piece, forced]`.
- Checks: `tools/touch/listening-session/french-check.cjs`: 63 of 63 pass (docs/reports/FRENCH-HARPSICHORD-PAGE-checks.json): every written note sounds in every clip; B adds no pitch and drops none of any ornament; B differs from A only inside ornamented notes (Aria 9 ornaments re-timed of 21, Sinfonia 7 of 24); C has exactly B's notes, onsets spread at most 0.1 s and lengths held (Aria 6 tenues, Sinfonia 32); each line alone has a clear fundamental at the written pitches (92-99%), no silence, hiss under 0.5%, no clipping; the tenues measurably ring (5 of 6, 27 of 32); no line masked in any mix; the melody as clear in C as in B; A, B, C within 1.5 dB.
- Page: `tools/touch/listening-session/build-french-page.cjs`; ornament table: `french-ornament-list.cjs`.

## Limits, said plainly

- Sinfonia 5's printed signs in this passage are mostly grace notes, which the game already plays on the beat (as the French do), so A and B differ there mainly at the mordents. Two of its trills follow long printed grace-note figures and stay as they are (too short after them).
- The mordent-and-turn signs (mJ) and turns are unchanged in B.
- If the owner says yes to B, the build is: the French realisation for the harpsichord's band and written ornaments (a sound-preset condition instead of the switch), then the player's French gestures (research step 3), each with its own listening page.
