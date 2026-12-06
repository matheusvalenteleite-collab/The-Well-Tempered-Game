# BWV import, batch 2 (rest of keyboard): running list

**Report (31 pieces in):** 31 pieces in the MORE tab, developer only, provisional: 902 (2), 904, 910, 914, 917, 924, 925, 926-929, 931, 933-943, 952, 953, 961, 895 (2), 944 (2).
CC BY-SA 3.0 (share-alike) ones: 924, 933-944; the rest Public Domain or CC0. No note added anywhere.
`SKIP_KEEPS_DURATION` flag added to `tools/wtc/lily.py` (off for all earlier pieces).
`more-bach.ts` does not rebuild identically here: new pieces are merged into the committed JSON, nothing else changes.
Not yet compared with a second source (PDMX); repeats and metre are as printed.

| piece | source | licence | status |
|---|---|---|---|
| 910 Toccata F♯ minor | Mutopia 1814 | Public Domain | in (D1680) |
| 914 Toccata E minor | PDMX 1938956 (saluels) | Public Domain | in (D1682); no second witness |
| 917 Fantasia G minor | PDMX 5990475 (Laurentiu B.) | CC0 | in (D1682); no second witness; 1 unison merged |
| 924 Prelude C | Mutopia 978 | CC BY-SA 3.0 | in (D1681) |
| 926 Prelude D minor | Mutopia 69 | Public Domain | in |
| 927 Prelude F (Clavier-Büchlein) | PDMX 131312 (verits99) | CC0 | in (D1682) |
| 928 Prelude F | Mutopia 63 | Public Domain | in |
| 929 Prelude G minor (Clavier-Büchlein) | PDMX 131314 (verits99) | CC0 | in (D1682); 3 unisons merged |
| 931 Prelude E | PDMX 5139000 (Flague) | Public Domain | in (D1682); 2nd score differs in bars 3, 8 |
| 933-943 little preludes | Mutopia 1537-1595, 1533 | CC BY-SA 3.0 | in (938's endings differ from its MIDI) |
| 895 Prelude and Fugue A minor | Mutopia 492 | Public Domain | in |
| 944 Fantasia and Fugue A minor | Mutopia 1601, 1606 | CC BY-SA 3.0 | in |
| 953 Fugue C | PDMX 6372769 (Francesco Forti) | CC0 | in (D1682); 2nd score differs in bars 2, 8, 10, 19, 22, 32 |
| 961 Fughetta C minor | PDMX 4575288 (TrendyJump) | Public Domain | in (D1682); whole work not verified against a print; 2nd row identical, not independent |
| 952 Fugue C | Mutopia 254 | Public Domain | in |
| 904 Fantasia A minor | PDMX 5611031 (Nilianofts1) | CC0 | in (D1683); fugue BWV 904/2 has no licensed source; no second witness |
| 902 Prelude and Fughetta G | PDMX 4938215 (Quintin Moreno) | Public Domain | in (D1683), two pieces; file labelled "902a", prelude version unchecked; no second witness |
| 925 Prelude D minor | PDMX 4698251 (TempoValued) | Public Domain | in (D1683); whole work NOT verified against a print; no second witness |
| 916 | no PDMX row found | | no source |
| 903, 906, 930, 951, 971, 825-830 | earlier batches | | already in |
| 831 French Overture | PDMX 5103414 (E. J. Maurath) | CC0 in metadata (CSV `license_conflict` true) | **DONE (D1684): 11 movements `bwv831-1`..`-11`, provisional, ornament check pending** |
| 818-824, 894, 896-901, 905, 907-909, 911-913, 915, 918-923, 932, 945-951, 954-960, 962 | none found so far | | no source |

## Handoff (for the next session)

**State:** branch `claude/batch2-keyboard`, D1684 commit is the latest (see git log). 42 pieces in, 369 in `more-bach.json`. D1680-D1684 used; **next free is D1685** (range D1680-D1699). tsc clean, full tests 2317/2317 at 94a8718f.

**Share-alike (CC BY-SA 3.0):** 924 and 933-944 (944 is two pieces: fantasia and fugue). Their SOURCE.md files carry the licence and attribution. Flag before anything ships beyond the developer MORE tab. All other pieces are Public Domain or CC0. No CC BY-NC or unknown licence is used.

**`tools/wtc/lily.py` change:** new flag `SKIP_KEEPS_DURATION`. When on, a skipped (`s`) item keeps its duration instead of being dropped, so voices that use spacer rests stay aligned. It is off for every earlier piece, so earlier output is unchanged. Only batch-2 pieces that need it turn it on.

**Non-reproducible rebuild:** a full `tools/touch/more-bach.ts` run changes other pieces (bwv812-1..817-1, bwv232-23, bwv537). Procedure per new piece:
1. Copy committed `data/touch/more-bach.json` aside.
2. Rebuild, then merge ONLY the new piece into the saved copy with Python (insert after its predecessor; single-line array, `separators=(',',':')`, `ensure_ascii=False`).
3. Run `npx tsx tools/touch/extras-index.ts`, `npx tsx tools/tempi/more-bach.ts`, `npx tsx tools/touch/voice-ease.ts`, `node tools/touch/octaves/seats.ts`.
4. Check `git diff --stat`; add the tempo entry and the `harpsichordSampled` entry in `src/touch/piece-sound.ts`.
5. Count check: `npx tsx tools/addpiece/check_import.ts bwv<n>`.
6. Update tests: d343 (+n), more-bach.test.ts (LITTLE, totals, section counts, fugal list), d363 WITH_BAND, d640 totals and d952 hand-overs (take from the failure), d1101 order list, d1682 test.

**Next (not started):**
- 831 French Overture: metadata says cc-zero and public domain, so it may be imported. The file is one part, 2 staves, 931 measures with 6 repeats and 3 endings, probably all 11 movements: split by movement as the BWV 816 import did. Done in D1684. Caveats: the Ouverture's fugue/reprise repeat flags (file measures 40 forward, 182 backward) are left unmarked and both ending-1 and the final chord are in; da capo copies are left out; the Gavotte I structure was inferred from the file; the dataset CSV says `license_conflict` true while the metadata says cc-zero. Second witness (task 2) not done.
- 916: no PDMX row found.
- Checks for the owner or a later session: 925 against a print (whole work?), 902's prelude version.
- Second-witness comparison for the Mutopia pieces against PDMX (`tools/suites/align.py`).
- "No source" list above stays unless a licensed free source turns up.

**Open caveats:** 961 whole-work status unverified; 953 and 931 differ from their second scores in the bars listed; 914, 917, 927, 929 have no second witness. Everything is provisional until the ornament check.


## Closing note (6 Dec, Marpurg, D1820)

Dev merged into this branch; conflicts were in generated files and test counts only. Generated data keeps dev's versions with the 42 pieces added (the builder is not reproducible at HEAD, see above), so the diff to dev is additions only. **Nothing further to import:** every piece with a licensed source is in; the no-source list above stands. Remaining optional work: second-witness comparison of the Mutopia pieces against PDMX, and the ornament check. **Flag:** 924 and 933-944 are CC BY-SA 3.0 (share-alike); PDMX 831 is CC0 in its metadata but the PDMX CSV marks `license_conflict`. Totals after the merge: 391 pieces in `more-bach.json`, full tier 2352/2352.
