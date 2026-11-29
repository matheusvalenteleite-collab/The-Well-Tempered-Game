# C1: the combination test

`tools/xiv/combine.ts` (subjects from `tools/xiv/subjects.ts`), data in `data/xiv/combinations.json`, test
`test/xiv-combine.test.ts`. Built to `COMBINE-DESIGN.md`; 29 November 2026.

> **Correction (29 Nov 2026, C0 read at first hand, `literature/nottebohm.md` §2):** everything here labelled
> Nottebohm rests on second-hand reports that were wrong on two points. His main combination uses the theme
> **unsyncopated**, entering **first** (233:1, before S2); the "syncopation" is a one-bar change for another
> arrangement and keeps the theme on the beat from its F, so `M12syn` is not his form. This search required all four
> subjects together for three bars and never placed the theme before S2, so **it never tested his alignment**.
> Prediction 1's Nottebohm details and the `nottebohmN1` lists are void until redone.

## Changes to the design (recorded)
- Onsets keep each subject's metric phase (half-note steps only; no quarter shifts against the pulse).
- Levels: every level Bach combines a subject at in the fragment (S1 on D, A (answer and real), F, G, inverted on
  A and D; S2 on F, C, A, B flat; S3 on B flat, F). Main theme: M12 (Contrapunctus 1), M14 (Contrapunctus 5's
  14-note form), M12syn (Nottebohm's syncopation, second-hand: from the C sharp an eighth late).
- Sets of three and four count only if all lines sound together for three bars (Bach's triple: 3½).
- Four-voice rules: a fourth, or a tritone inside a chord, between two lines with a third line below is not a fault
  (applied to the judge's errors and licences alike).
- Tiers, because the judge's licences (D132, which include parallel fifths) let nearly everything "pass":
  **passes** (licences only) / **clean** (no licence) / **clean, no 6/4** (and no unprepared fourth over the
  lowest line on a strong beat, Büsing's objection). Counts are voicings (each octave placement, so each voice order).

## Calibration (§4): passed
- All five of the fragment's combinations (147, 156, 167, 180-187, the triple 233-239) pass with **no error and no
  licence**, as Bach wrote them and with the search's forms at his places. No relaxation was needed beyond the two
  four-voice rules. Judged with the free voices too, the judge finds two errors between free voices (157:3, 174:1):
  slightly stricter than Bach in free writing, irrelevant here (the search judges subjects only).
- Riemann's five combinations (240, 255, 261, 269, 279): no errors; 255 and 269 clean (269 has the main theme in
  the bass); 261 and 279 use licences.
- Control: the main theme **backwards** in the same frame "passes" more often than the theme (2145 vs 1553 voicings)
  but is clean 20 times against 244, top tier once against 21. **Only the clean tiers carry evidence.**

## Results, as predictions
Frame: Bach's triple as at 233-235 (S2, S1 five quarters later, S3 four after that), every octave, the main theme at
every onset and level; 4,640 voicings judged: 1,553 pass, 244 clean, 21 clean without 6/4.

1. **Nottebohm: the main theme fits Bach's triple. Confirmed**, well above the control. **Not unique:** all 24 voice
   orders pass; 24 have clean voicings; 7 reach the top tier. His order S2-M-S3-S1: clean with M14 (18 voicings),
   M12 and M12syn 2 each, never top tier. The syncopation did not remove S2-M fifths in our search overall (his
   alignment is unknown: second-hand).
2. **Hughes, the 14-note form: confirmed.** All 21 top-tier voicings use M14; M12 and M12syn none.
3. **Hughes, II above IV: partly.** S2 above M is better (clean 165 vs 79; top 19 vs 2) but M above S2 works.
4. **Hughes and Büsing, IV not in the bass: refuted** for M14: 18 of the 21 top-tier voicings have the main theme
   in the bass. For M12 (Contrapunctus 1's form) Büsing is right in substance: every clean bass voicing has a
   6/4 (at the theme's first or fourth note, not its last as he says).
5. **Bass test (Büsing vs Daniel):** M14 in the bass with S1 at the octave: 14 top-tier; at the twelfth: 4.
   Daniel's twelfth is not needed (M14); with M12 neither level escapes the 6/4.
6. **Hughes, I at the twelfth except in the bass: confirmed** (S1 at the twelfth in the bass: 0 clean of 336).
7. **Hughes, exactly two layerings (II-IV-III-I, II-III-IV-I): refuted.** Both are clean with M14 but neither
   reaches the top tier, and they are not the only ones.
8. **The fragment's untried placements:** at Bach's alignment all six orders pass; top tier: S2-S3-S1 (Bach's),
   **S3 above S2 (S3-S2-S1) works cleanly**; **S1 above S3 works cleanly only with S1 at the twelfth**
   (S2-S1-S3, S1-S2-S3), as Daniel says (at the octave: fourths, 6/4).
9. Free alignments (not Bach's frame): the triple 31,829 pass, 2,057 top tier; the four: every order reaches the
   top tier somewhere. The subjects are made to combine.
10. No semitone inversion tried (X11).

Best combinations with bars (S1 placed at 234:3) and their first strong beats: `combinations.json`, `best`.
Top example: S3 on F (S), S1 answer on A (A), S2 on C (T), M14 on D (B) entering 235:3.

## What it means for X3 (the fourth subject)
The one technical argument against the main theme (it cannot stand in the bass) **does not hold** for its 14-note
form: there the bass is its best place. The main theme fits Bach's triple far better than a control, so the fit is not
an accident of a lenient judge; but the subjects combine with many things, so the fit alone does not prove Bach's
plan (Büsing's point stands in part). **Recommendation for 4r: keep the main theme as fourth subject (X9), in its
14-note form, with the quadruple combination's final statement having it in the bass.** Next: a listening page of the
top combinations (owner's ear), then 4r.
