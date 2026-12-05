# BWV import, Stage 1 batch 1: keyboard suites (Kirnberger, 5 Dec 2026, D1540)

**Done (pushed to the dev branch, developer MORE tab only, nothing for players):** 17 suites, 121 movements: English 806-811 (10, 7, 7, 7, 7, 8), French 812-815 and 817 (6, 6, 7, 7, 8), Partitas 825-830 (7, 6, 7, 7, 7, 7). Each is its own section; harpsichord sound; per-dance tempo guess; credit and SOURCE.md labelled "provisional until ornament check", with each movement's disagreeing bars and flags (106 of 121 movements have at least one disagreeing bar against the second source). 324 pieces now in MORE BACH. tsc, full tier (2288 + new test), build all green. Generator: `python3 tools/suites/make_suite_specs.py [bwv ...]`.

**Left (for a later session):**
- Mutopia ornament signs not lined up (`mutopiaSigns` needs the `bach-<bwv>/signs/*.signs.json` layout, not adapted).
- Repeats: none found or only partly found for the Preludes, 825-3, 829-3, 828-1, 826-6, 807-7. They are imported as written; the REPEAT button has nothing for them.
- Upbeat flagged but not found in the first measure: 812-1, 813-1, 814-1, 815-1, 817-1.
- Mixed metres: 806-8/9 (Bourrée II's 1/4 bar is print bar 1), 810-5/6, 811-x, 828-1 (2/2 and 9/8).
- 830 Gigue: a bar of 15360 ticks looks wrong; check.
- Tempi are guesses by dance; the owner has not heard any.
- Bar numbers of the suites were not checked against a print.

**Needs the owner:** nothing now. When he wants to hear them: MORE tab (behind the unlock), sections ENGLISH SUITE n / FRENCH SUITE n / PARTITA n.

**BWV 816 (French Suite 5) is not in this batch** because it was already imported whole (D1085, seven dances) before it began; it stays in section `suite`. Recipe for the next piece: docs/catalogue/ADD-A-PIECE.md. The catalogue and MORE BACH menu redesign is not mine (Dürr builds it).
