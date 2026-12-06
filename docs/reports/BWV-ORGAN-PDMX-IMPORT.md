# Bach organ works from PDMX: import report (D1979, 6 Dec 2026)

All in the MORE tab, section ORGAN FUGUES, provisional (credit "PROVISIONAL UNTIL ORNAMENT CHECK"), default organ sound, editorial tempo guesses in `tools/tempi/more-bach.ts`. Licence CC0 (public domain) for every file. Notes are read as the file prints them; none added or dropped (unisons of two layers merged, D363). Sources: `data/sources/bach-<bwv>/`.

| Work | Result | Pieces, bars, notes kept | Why |
|---|---|---|---|
| BWV 531 | imported | Prelude 40 bars, 1009 notes; Fugue 74 bars, 1898 notes (114 bars, as printed) | whole |
| BWV 540 | imported | Toccata 438 bars, 4535 notes; Fugue 170 bars, 2032 notes (608 bars, as printed) | whole; pedal written at 16-foot pitch read an octave up |
| BWV 541 | skipped | the file holds 165 of the print's 188 bars | not whole; no patching |
| BWV 549 | imported (organ copy) | Prelude 29 bars, 545 notes; Fugue 59 bars, 1509 notes (88 bars, as printed) | the file's second part (22 notes) only duplicates the first and is dropped; the two-staff piano copy was skipped as an arrangement |
| BWV 569 | imported | 152 bars, 1759 notes | whole |
| BWV 572 | imported | 203 bars, 3129 notes | whole |

Voice-ease scores are not baked for this section (as for the other organ fugues). Tests: `test/d1971-organ-pdmx.test.ts`; counts raised in more-bach, d343-minimal, d640-all-pieces, d1672, d1131, d363, chip-presets, d297-presets.
