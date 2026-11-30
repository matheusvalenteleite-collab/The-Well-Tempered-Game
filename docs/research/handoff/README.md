# Handoff for the build: Orgelbüchlein (Christmas first) and BWV 582

Ready-made data from the research session (branch `claude/research-orgelbuechlein-582`), so the build does no analysis.
The owner's rulings (30 Nov 2026) are in ORGELBUECHLEIN.md §7 and PASSACAGLIA-582.md §9; registration in §8 / §10.

- `orgelbuechlein-pieces.json`: all 46 preludes in Bach's order: season, source file, each voice (the file's voice id, staff,
  range, notes per quarter, `hymn`, `offer_to_player`, `octave_fix`), canon, the game's chorales with the same tune (chorNNN, for
  the "hear the hymn first" link), ornamented-hymn flag, manuals, Bach's registration where marked, tempo notes, and the
  file fixes each needs. Rule used for `offer_to_player`: never the plain hymn (the four ornamented hymns 614, 622, 639, 641
  are offered); busy lines only; 619 and 626 get their best line as a fallback (whole book).
- `bwv582-piece.json`: voices, the 21 ground statements (where the ground is, suggested player line), fixes, rulings.
- `bwv582-fugue-entries.txt`: the fugue's entries in expert-entries.txt's grammar, double fugue as ruled.

First slice (ruled): Christmas, BWV 603-612. In it: one canon (608, double), two printed repeats (610, 612), one octave fix (609),
no byte-order marks; every tune but 607's in the CHORALES tab.
