# Phase 1r: what the literature and the fragment establish, and the decisions they call for

The owner's first account, 29 November 2026, after L1' (the completions), L2 (the sources and Wolff), L3 (the later
literature), Hughes's thesis, F1 (the fragment read) and M1 (Bach's models). For `claude/xiv-completion`.

## 1. Established (well enough to build on)

1. **The text.** The completion continues from bar 239 of the autograph (P 200, Beilage 3), not from the print's
   233 (X5).
2. **Where the fragment stands.** All three subjects sound together once, complete, in D minor, 235:3-239:1 (S2 alto,
   S3 tenor, S1 bass, soprano free), on a perfect cadence at 239 (F1; X8: subject 2 is about 23 quarters long, not
   the game's 7½). Section 3 is unfinished: every author who discusses it (Butler, Hughes, MacKnight, Daniel, Milka)
   says it needs at least one more triple combination, at least 6-9 bars, before anything new.
3. **The fragment's own design.** Each new subject has entered alone after a cadence and a thinning of the texture
   (S2 at 114, S3 at 193), then been combined with what came before (F1). This is the plan of Bach's triple fugues
   "of the first kind" (WTC II/14, Contrapunctus 8: M1), where the full combination then returns three to five times,
   in other voice orders and keys, with episodes between, filling about the last fifth of the piece.
4. **What has not been heard yet:** S3 above S2, S1 above S3, and every voice order but one (F1). S1 and S2 are proved
   invertible at the octave. S2 has never been inverted; S1 only in section 1; S3's head twice.
5. **The Obituary (1754, p. 168, checked in the print):** the last fugue was to have "4 Themata" in "allen 4 Stimmen",
   then be inverted "Note für Note". Which fugue it means is disputed (L3: four readings); it does not settle the
   fourth subject by itself.
6. **Wolff's "fragment x"** is a hypothesis about the sources; it supports opening the continuation at once with
   combinations, and fixes nothing else (X7).
7. **Numbers that are not Bach's.** The precise lengths (Hughes 47, MacKnight 49, Kellner 37) rest on one fitted ratio
   and numerology; none is adopted (L3, Hughes report).

## 2. The two open questions, and how they hang together

**(a) Was the main theme to be a fourth subject (X3)?** For: Nottebohm, Daniel, Milka, Hughes, MacKnight and most
completers. Against: Chailley/Pascal, Butler 2008, Wilson 2014, Büsing. The arguments from likeness and drama are
taste. The one decisive technical claim is testable: **can the main theme stand in the bass?** Büsing and Hughes say
no; Daniel says yes, with subject 1 at the twelfth (which Büsing says Bach never does in multiple counterpoint). Our
combination test (C1) can answer it on Bach's own counterpoint, calibrated on the fragment.

**(b) How long is the missing part?** X6 set 40-90 bars, weight on the shorter end. L3 shows the estimates fall into
two schools that answer **different questions**:
- **page-based (about 40-50):** Butler, Moroney, Hughes, MacKnight. They count the pages of the 1751 print, a layout
  Bach did not make, for a fugue Butler himself later thought did not belong to the print.
- **structure-based (about 80-150):** Tovey, Milka, Daniel, Bergel. They assume the main theme gets its own
  exposition before the quadruple combination.

**My reading: (b) depends on (a), and the fragment's own design decides how.** If the main theme is a fourth subject,
Bach's habit in this very fugue (S2 and S3 each entering alone after a cadence) and in his triple fugues of the first
kind (M1) is that it enters alone first. Then the ending is: section 3 completed (one or two more triple
combinations, about 10-20 bars), the main theme's own entries (about 15-20 bars), the quadruple combination three to
five times with episodes (about 40-60 bars), a short close: **about 70-100 bars.** If the main theme is not a fourth
subject, the fugue ends as a triple fugue: the triple combination restated with episodes and a close, on M1's
"last fifth" about **50-60 bars**, near the page-based estimates. The page arguments rest on a layout that is not
Bach's, so I would not let them cap a structure-based ending.

**Inversion.** Daniel 2018's case that a full mirror (the whole quadruple fugue inverted) is unworkable in Bach's
style is the strongest argument read against any mirror section, and our judge will agree with it (suspensions
resolving upwards). Semitone inversion (Ferguson, Hughes) turns the subjects major; it is one reading among four of
"umgekehret". Recommend: **no full mirror section; the subjects inverted only as the fragment uses inversion**
(S1 inverted, S3's head inverted, in single entries or strettos).

## 3. Decisions for the owner

1. **X3 (the fourth subject):** keep the main theme as the working fourth subject; decide after C1, whose bass test
   (main theme in the bass; subject 1 at the octave and at the twelfth) is the deciding evidence. *Recommended.*
2. **Length (revising X6):** no fixed number yet. If C1 supports the main theme: the structural plan, about 70-100
   bars, the main theme entering alone first. If not: a triple-fugue ending, about 50-60 bars. *Recommended*, in
   place of X6's "weight on the shorter end".
3. **Inversion:** no full mirror section; inversion only as the fragment uses it. *Recommended.*
4. **Before C1, read Nottebohm 1881** (open on IMSLP, short): the combination everyone tests is his; C1 should test
   it as he gives it, not as others report it. *Recommended*, one short session.
5. **F1's game-data changes.** X8 added four statements to `data/touch/aof-entries.txt` and rebuilt `pieces.json` on
   the XIV branch, although the plan said XIV work does not touch the game. The additions are right (every pitch
   checked), but they are a game change: they should reach the game through its own process (the game's tests and
   your approval when the branch is merged), not silently. Subject 2's full length in the game (F1's question 1) is
   the same kind of change: *recommended yes*, by the same route. Bar 98 soprano stays out: *agree.*
6. **The blog's author:** not needed now.

## 4. Next

C0: Nottebohm 1881 read (one short session). Then C1 built to `COMBINE-DESIGN.md`, with these predictions to test:
Hughes's layering rules (II above IV; IV not in the bass; I at the twelfth except in the bass; the two rectus
layerings II-IV-III-I and II-III-IV-I); Büsing's and Daniel's bass test; Nottebohm's own combination; the untried
placements of the fragment (S3 above S2, S1 above S3); the main theme in its original rhythm and its 14-note form.
Semitone inversion only if the owner wants to hear it (decision 3 says no mirror). Phase 4r (the plan of the
missing part) follows C1.
