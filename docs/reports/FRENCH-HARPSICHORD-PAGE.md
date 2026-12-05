# The French harpsichord listening page (D1450-D1451, 4-5 December 2026, night)

**Page:** https://claude.ai/artifact/7npkWpHqChgPpwgkkDy3p8 (private)

## For the owner (cover note), round two (5 December)

- You heard round one as robotic and too identical. Round two adds **B2**: no two trills or mordents are alike. Each one's lean on the upper note, starting speed, quickening, stop and unevenness depend on its place: before a cadence it slows into a longer stop, on a beat it leans moderately, in passing it hardly leans.
- Same pieces and bars (Goldberg Aria 1-16, Sinfonia 5 9-17), same notes as printed. The page has A (today), B (round one), B2 (new) and C (B2 plus spread chords and ringing bass), with the melody alone in A, B and B2.
- **Listen for:** the Aria's three long trills (bars 3, 11, 12), now three different performances; the mordents, one to three flicks each at their own speed.
- **Grounding:** the speeds come from measured piano trills (8.6-12.1 notes a second in recordings; 10.1 ± 1.5 on a Disklavier); Couperin gives the slow-to-fast shape. I found no measurement of harpsichordists' leans, so those ranges are my judgement.
- **My recommendation:** B2; C only if you like it in both pieces.
- **The one question:** is B2 human enough to become the harpsichord's way of playing Bach's printed ornaments, or still mechanical?

## Round one (4 December): the owner's verdict

"Trills still robotic in both A and B. Needs more work. B sounded more harpsichordy. But still, a bit robotic and too identical."

## What was built (dev only, nothing deployed)

- `src/touch/french-manner.ts`: the French realisation (D1450) and the accompaniment's spread and tenues (D1451), behind `FRENCH.ornaments` and `FRENCH.band`, both off; nothing in the game turns them on. Hooks: `ornament-play.ts realiseNote`, `bench/game/step.ts` (frenchShape).
- Rendering: `tools/touch/listening-session/french-render.sh` (render.cjs with `PRE=` setting the switches; DRUMS=none; NOTES=1 SCORE=1), list `[harpsichordSampled, piece, forced]`.
- Checks: `tools/touch/listening-session/french-check.cjs`: 63 of 63 pass (docs/reports/FRENCH-HARPSICHORD-PAGE-checks.json): every written note sounds in every clip; B adds no pitch and drops none of any ornament; B differs from A only inside ornamented notes (Aria 9 ornaments re-timed of 21, Sinfonia 7 of 24); C has exactly B's notes, onsets spread at most 0.1 s and lengths held (Aria 6 tenues, Sinfonia 32); each line alone has a clear fundamental at the written pitches (92-99%), no silence, hiss under 0.5%, no clipping; the tenues measurably ring (5 of 6, 27 of 32); no line masked in any mix; the melody as clear in C as in B; A, B, C within 1.5 dB.
- Page: `tools/touch/listening-session/build-french-page.cjs`; ornament table: `french-ornament-list.cjs`.

## Limits, said plainly

- Sinfonia 5's printed signs in this passage are mostly grace notes, which the game already plays on the beat (as the French do), so A and B differ there mainly at the mordents. Two of its trills follow long printed grace-note figures and stay as they are (too short after them).
- The mordent-and-turn signs (mJ) and turns are unchanged in B.
- If the owner says yes to B, the build is: the French realisation for the harpsichord's band and written ornaments (a sound-preset condition instead of the switch), then the player's French gestures (research step 3), each with its own listening page.

## Round two (D1452, 5 December)

- `french-manner.ts frenchPerformed` (switch `FRENCH.performed`, off in the game), called from `realiseNote` with `trillPlace` (ornament-play.ts). A note counts as **cadential** when its line moves by step as the bass falls a fifth, or when it resolves onto a bar's first beat (directly, or through one short note by step). It counts as **strong** when it starts on a beat. A seed from the note's voice, onset and pitch picks each value within the ranges for its place, so a given note is played the same way every time. The values: the lean's share and cap, the start speed (4.5-9.5 notes a second) and top speed (8.6-12.1), how long and how curved the quickening is, the stop (10-26%), the long-short pairing of the trill's two notes (3-10%), a slow wobble (2-5%) and a slowing into a cadential stop (10-20%). Mordents take 1-3 flicks of 38-62 ms with unequal halves. Every other ornament (turns, slides, mordent-and-turn, trills after printed grace notes, long appoggiaturas) keeps its notes, with its quick notes 0.8-1.22 times as long and tilted, and long appoggiaturas within ±12%.
- **Sources for the speeds:** trill rates in recorded piano performances, 8.6 (slow) to 12.1 (fast) notes a second (MERL TR2004-078, https://www.merl.com/publications/docs/TR2004-078.pdf); pianists on a Disklavier, mean 10.1 with a standard deviation of 1.5 ("Performance of Piano Trills: Effects of Hands, Fingers, Notes and Emotions", https://www.academia.edu/116440221; authors and venue not checked). Both figures come from search summaries; I have not read the papers. An informal forum comparison of two harpsichordists' recordings gives about 9 and about 12 notes a second in fast passages (Piano World forum; anecdotal). Couperin 1716: trills begin slower than they end, the gradation imperceptible. **Not found:** any measurement of harpsichord trill leans or acceleration. I did not analyse recordings by Leonhardt, Rousset, Ross or Moroney, because the session has no access to the recordings. The lean ranges are judgement.
- **Loudness is not varied:** a harpsichord's quill gives every note nearly the same strength (D1108: instruments play as their players can).
- **Checks:** 77 of 77 (docs/reports/FRENCH-HARPSICHORD-PAGE-checks.json, `ORN=orn.json node french-check.cjs`). New this round: no two trills alike in B2 (Aria 3 trills, 0 repeats, against 2 in round one's B; Sinfonia 8, 0 against 2), no two other ornaments alike (Aria 16, 0 against 3; Sinfonia 14, 0 against 2). In B2 the Aria's three trills have upper-note leans of 0.54, 0.33 and 0.45 s, 8, 10 and 8 notes, and stops of 0.22, 0.21 and 0.35 s.
