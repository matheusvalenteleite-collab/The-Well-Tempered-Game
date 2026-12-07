# Orgelbüchlein (BWV 599-644): articulation dossier

Researcher dossier, 6 Dec 2026. Research and docs only: no code changed. First pass, deliberately short: the book's notes, sources and the player-part analysis are already in docs/research/ORGELBUECHLEIN.md (28-30 Nov); this file adds only articulation. Same format as GOLDBERG.md. Decision rows, if any, use `Dnew-<branch>-<n>`.

## In plain words (for the owner)

1. **All 46 preludes are in the game** (collection "orgel" in data/touch/more-bach.json, ids bwv599 to bwv644, with 631 held as "631a"). Four lines in 40 of them (two manuals and pedal), five in 599, 615, 619, 633 and 634, three in 639.
2. **I could not read the autograph or any print.** What the data has: 119 ornament signs in all (622: 29 in the game's list; 641: 23; 615: 16; 633: 14; 614: 11; 634: 10; 631a: 9; 618: 7; most preludes 0 to 3) and no slurs or dots. So the print's own articulation is **unverified**; my hypothesis is that the autograph is nearly bare of articulation signs and the organ's style (below) does the work.
3. **Organ articulation is made by release time and by touch, not loudness**, so it fits the game's rule that loudness is never tied to the score. A pipe organ cannot lean; it can only join, separate and breathe.
4. **My proposal:** one tune-plus-accompaniment rule for the 37 plain chorale preludes, a "figure" rule for the preludes built on one running figure, and the shared canon rule (leader = follower) for the nine canons. Nothing is switched on until the owner has heard A/B clips.

## Sources: what I saw and what I did not

| Source | Seen? | What it gave |
|---|---|---|
| data/touch/more-bach.json (46 pieces) | **Yes** | metre, bars, voices, ornament counts |
| docs/research/ORGELBUECHLEIN.md | **Yes** (first 60 lines, tables of lines per prelude) | sources, cross-checks, player parts, canons, repeats, file faults |
| Autograph, Bach-Gesellschaft 25.2, Peters, Novello | **No** | IMSLP blocked, library out of reach; all print-level claims unverified |
| Period treatises | **No (memory)** | general organ and keyboard rules only |

## What the print marks (as far as the data shows)

Ornament signs: Mutopia's files, 119 in all; "from the print" means checking each against the Bach-Gesellschaft, **not done**. Slurs and dots: none in the game's data. Repeats: 17 preludes print a repeat (hymn lines one and two). Hypothesis (unverified): the autograph has Bach's ornament signs and a few slurs on ornamented hymn lines, and none of the rest.

## The music's shape (per family)

| Family | Preludes (game ids) | Shape | Metre notes |
|---|---|---|---|
| Hymn plain in the soprano, three busy lines below | 43 of 46 | one short figure runs alto, tenor, pedal; hymn in half or whole notes in 39 | mostly 4/4 and 3/2; hymn notes fall on beats 1 and 3 |
| Ornamented hymn (florid solo) | 614, 622, 639, 641 | soprano a melisma, accompaniment steady | 4/4 |
| Hymn in the alto | 611 | | 4/4 |
| Canons (nine) | 600, 608, 618, 619, 620, 624, 629, 633, 634 | hymn imitated at a fixed distance and interval; 608 a double canon | 3/2, 4/4, 5 voices in 619 and 633, 634 |
| Five-voice | 599, 615, 619, 633, 634 | | |
| Trio | 639 | | |
| Triple-time and compound | 600, 603, 607, 608, 615, 619, 628-630 (3/2); 623 (3/4); 617 (6/4); 626, 631a (12/8) | | 12/8 groups of three |

## Period practice for the instrument the game assigns

The game offers the pipe organ (D340; the chorale tabs). Memory, unverified: organ articulation in Bach's circle is non-legato by default on running notes, with the hymn tune sung (connected) on its own manual; repeated notes always separated; the pedal lighter and shorter than the manuals; no accent by loudness. Phrase ends: the hymn line's last note is shortened to show the breath (the congregation's breath); the preludes' inner lines run through. Where ornament signs stand, the ornament is played (owner's standing rule).

## Proposed articulation plan (fractions of written value, proposals for the owner's ear)

| Class | Proposed hold | Why |
|---|---|---|
| Hymn tune, long notes | 90-95% | sung, connected; a clear lift of the last note of each line (60%) |
| Figure notes, steps | 85-90% | non-legato |
| Figure notes, leaps | 70-80% | distinct |
| Repeated notes | 60-70%, a visible gap | an organ has no decay |
| Pedal | 75-85% of value, never joined to the next note | pedal-style |
| Ornament | played as written | owner's rule |
| Canon follower | **identical** to leader's per note shape and beat | the Goldberg rule; test it on canon-echo's legs |

## Data fixes to check

1. BWV 609 and 619: the files write the pedal an octave low (from the earlier dossier); confirm mended.
2. BWV 631 versus 631a: the game holds "631a" only; confirm which version the game labels as BWV 631.
3. BWV 633 and 634 share a title ("Liebster Jesu"); that is right (two settings) but check the card names differ.
4. BWV 639: three lines (the trio); confirm the voice names are the print's.
5. Ornament counts for 622 (25 in the earlier dossier, 29 in the data now) and 641 (21 versus 23) differ; check whether the importer changed.
6. BWV 635 labelled 2/2 and 599 five voices: confirm against the print.

## Recommended order of work (nothing built)

1. Owner decides whether engine groundwork (audit steps 1 and 2) comes first.
2. Choose three test preludes (a plain one, 622 ornamented, 608 double canon) for an A/B listening page.
3. Only then wire a table; canons first (a test that leader and follower get the same release).
