# The clean-version audit

28 December 2026, on WTC 3.90. Step 2 of docs/CLEAN-VERSION-PLAN.md. Read and measure only: nothing in the game was changed.

## The page for the owner, worst first

**In short:** the game itself is sound. All 1,082 pieces start and reach their end, every sound plays its voices at the right pitch, and no memory leak was found. The trouble is around it: some music is cut short, corrections you accepted are not in the game, and about a third of the program isn't used by the game at all.

1. **Nine movements are cut short.** The Fantasia BWV 904 stops in the middle, at bar 74, and then about eleven silent bars follow: the file it was made from is itself unfinished. Eight suite movements lose their closing bar, although our source has it: Bourrée II of the English Suites 1 and 2 (806, 807), Gavottes I and II of No. 3 (808), Passepied II of No. 5 (810), Gavotte II of No. 6 (811), and the Allemande and Sarabande of Partita 3 (827). All nine are in the hidden part of the game. (All nine since repaired: 904 in D2084, the eight dances in D2095.)
2. **Corrections you accepted never reached the game.** The pedal of BWV 619 and the trumpet of Brandenburg 2 (outer movements) sound an octave too low; printed ornaments are missing in the Four Duets, BWV 525, 540 and 572. The repairs exist, on separate branches. So do your accepted balance changes, the richer piano and the slurs in two concertos.
3. **A phone that loses its connection is not told.** If an instrument can't be downloaded, the player gets no message. If the program itself fails, there is no error screen. And nothing keeps the phone's screen from going dark in play.
4. **Six or more voices strain most sounds.** 73 pieces have them. Only CLASSIC CHIP, HARPSICHORD and PIANO give every voice its own place; in the others two or more voices share an instrument in some of the pieces. The hardest hit as pieces open now: four movements of the Mass on SWITCHED-ON, five on ORCHESTRA & ORGAN.
5. **Inner voices are partly covered in seven sounds with five voices**, worst the viola of STRING CONSORT (three quarters of its notes in the passage tested). With four voices only SALSA has this; with three, none.
6. **Most hidden pieces were never checked by a person against a source:** 711 are only "nearly finished", mainly for that reason.
7. **A third of the program is not the game:** the old counterpoint game, plus test and listening pages. The code the game does use is tangled: 161 circular chains, and two very large files that mix the game with the workshop.
8. **The documents mislead.** The README describes the old game; a file headed "Read this first" dates from October; the backlog lists at least 14 things already done.

### What may be removed? Yes or no

**Answered 28 December: the owner accepted every recommendation, A to G (D2064).** Carried out in step 6.

The code and documents stay recoverable in the project's history; a removed line of work (B, C) does not, unless it is marked first, so each is marked before it goes. Nothing is removed before step 6, except where you say so.

| | What | Recommendation | Why |
|---|---|---|---|
| A | The old counterpoint game (about 30,000 lines) | **Yes**, remove from the main version | No longer published. The few parts today's game and tools still use stay |
| B | 25 old lines of work, overtaken by later ones | **Yes**, after copying the few documents worth keeping | Their content is already in the game, was replaced, or you decided against it |
| C | The lines that hold only logs and status notes | **Yes** | No game work in them. The deploy line and the three `assistant-` lines stay: the first publishes the game, the others may belong to your assistant |
| D | Outdated handover notes, prompts, briefs, old screenshots (about 17 MB) | **Yes**, to the archive | They describe a game that no longer exists |
| E | 27 program files that no page uses | **Yes**, one check each first | Left over |
| F | 23 ideas on separate lines (film archive, canon builder, chorale fugues...) | **No**, keep | Unfinished, but ideas of yours; one line each on the list |
| G | The workshop: test and listening pages | **No**, separate it from the game | You still use it |

## Labels

*Finished* is used for no piece and no sound: step 3 has yet to say what it means. "No fault found" means that the machine found nothing wrong.

| Area | No fault found | Nearly finished | Unfinished | Abandoned | Where |
|---|---|---|---|---|---|
| Pieces (1,082) | 359 | 711 | 12 | 0 | `clean-audit/pieces.csv` |
| Sounds (28) | 11 | 17 | 0 | 0 | `clean-audit/sounds.csv` |
| Branches (72) | – | 15 to bring in | 23 ideas | 25 overtaken, 9 not work | `clean-audit/branches.md` |

| Other parts | Label |
|---|---|
| The player's page: start, play, pause, resume, MORE BACH | nearly finished: no error screen, no message for a missing instrument, screen may go dark |
| Selection screens | nearly finished: 96 cards without overlap at both sizes; 12 need a small scroll at 667 wide; FRENCH SUITES shelf also holds the French Overture, a Toccata and the Italian Concerto; family screen slightly cut at VOCAL at 932; after opening MORE BACH the right column shows the previous piece |
| Intermediate and advanced tutorials | unfinished |
| Developer bench, listening pages | working tools, tangled with the player's page |
| Old counterpoint game | abandoned |
| Automatic tests | no fault found: 2,548 of 2,548 pass |

## Pieces

**The twelve unfinished:** 904-1; 806-9, 807-6, 808-5, 808-6, 810-6, 811-7, 827-2, 827-4; 619, 1047-1, 1047-3.

- **904-1.** `data/sources/bach-904/pdmx/5611031.mxl` has 85 measures; bar 74 holds one note, 75–85 are empty. SOURCE.md and D1683 present it as whole. Its fugue is absent for want of a licensed source. Remedy: another source, or withdraw it until there is one.
- **The eight suite movements.** The source has a last bar with notes, the game does not. In the other suite movements the counts agree or the source's extra bar is empty. 825-3 has a leftover silent bar. 826-5, 826-6 and 828-1 differ, apparently because repeats are written out (unproven).
- **1006-3:** one silent bar at the seam of the repeat.
- **1011-4** ends on D over C minor, as its source does; only a print can settle it.
- **Last chords.** 103 pieces end off the tonic; most rightly so. The tails of 1079-7 and 1079-8c are unproven.
- **The Mass, BWV 232-07,** on its opening sound ORCHESTRA & ORGAN sounds none of its doublings. About 25 organ and Mass pieces strike fewer notes than written because doublings have no instrument; no pitch is wholly lost.
- **Notes twice in one line:** a few in 829-5, 540-1, 825-2, 1006a-2, 1079-8a; many in the merged tutti lines of 1063, 1064, 1065, 1058-3. Overlaps in 1052-1, 1057-3, 1064. Empty voices in 1059-1, 1059-2, 1059-3, 1061-2.
- **Prelude II/10:** bar numbers repeat, probably second endings.
- **Voices divided wrongly** (all notes sound): the survey names 25 certain cases, worst 940 and 831, and 13 probable; at least five have since been repaired (D2011, D2012). Human check owed: 637, 939, 988-29, 944-1. 825-7 has an unexplained extra layer.
- **Possibly missing repeats:** 807-4, 807-7, 808-4, 810-5, 825-3, 829-3, 830-4.
- **Never checked against the print:** Musical Offering canons 3b–3e, fuga canonica, 2, 6, 9 and the trio sonata; 1042, 1047, 999, 1014, 1015. Clavier-Übung III has open bars. 1043 has no trills.
- **Hymn voice unsettled:** 720, 723, 655, 657, 664, 668. BWV 751's attribution is doubtful.
- **I/1 Prelude:** the held pedal notes are not struck again as the print has it (19 notes). A choice (D250, D253, D254), not a fault.
- **Licences:** 370 chorales, 2 motets, 2 cantatas and 9 keyboard pieces are for non-commercial use only. That matters only if the game is ever sold.

| Collection | Pieces | Provisional | No ornament data |
|---|---|---|---|
| Keyboard works | 153 | 145 | 61 |
| Suites | 139 | 132 | 80 |
| Little preludes | 19 | 18 | 5 |
| Organ fugues | 19 | 14 | 2 |
| Organ chorales | 9 | 9 | 5 |
| Harpsichord solos after concertos | 9 | 6 | 9 |

## Sounds

- **Each voice alone** (28 sounds, one to five voices): no error, silence, distortion by overload or wrong pitch. Uneven levels: SALSA's second voice about 13 dB under the loudest; BERLIN MINIMAL and MINIMAL 12–15; ZELENKA TRIO 10–11; SUPER 16-BIT's alto and BAROQUE BAND's viola about 10.
- **In the mix** (about 14 seconds each of Fugues I/2, I/1 and I/22, for three, four and five voices). Share of notes mostly covered by the other voices, where 30% or more: STRING CONSORT, fourth voice, 75%; SALSA, third voice, 50% (and with four voices, second voice, 38%); BACH BRASS, trombone 38% and trumpet 33%; BERLIN MINIMAL, DETROIT TECHNO and ORCHESTRA & ORGAN, fourth voice, 38%. The five-voice passage has only 2–15 notes per voice, so these are leads for the ear, not verdicts.
- **Six or more voices.** Number of the 71 pieces tested in which a voice shares another's instrument: SUPER 16-BIT 1, SOLO VOICES 1, SALSA 2, STRING CONSORT 3, BACH BRASS 5, ORCHESTRA & ORGAN 8, JAZZ QUARTET 8, BOSSA NOVA 8, ZELENKA TRIO 8, BEATLES 9, BAROQUE BAND 10, FLUTE & HARP 13, ABBEY ROAD 20, CHORINHO 38, PSYCH 44, SWITCHED-ON 59, SID 64 59, VOCAL SYNTH 68, PIPE ORGAN 70, and all 71 for GAME BOY, TOMITA, BERLIN SCHOOL, BERLIN MINIMAL, DETROIT TECHNO, MINIMAL. On an organ this is natural; on a band it costs polyphony. At their opening sound: 232-01, 09, 22, 22b (SWITCHED-ON) and 232-06, 10, 13, 16, 20 (ORCHESTRA & ORGAN).
- **Hardly heard instruments:** the jazz saxophone (one piece), the small organ pedal (1), the band cello (1), alto (2), sub-bass (3).
- **Opening sounds are uneven:** PIPE ORGAN about 510 (370 of them chorales), HARPSICHORD 194, SUPER 16-BIT about 160; BEATLES, BERLIN MINIMAL, DETROIT TECHNO and MINIMAL open no piece. BACKLOG records your BOSSA NOVA for Fugue II/18 (BWV 887), but the game opens it with FLUTE & HARP.
- **Weight, beyond the piano recordings (2.4 MB) that load nearly every time:** BAROQUE BAND and ZELENKA TRIO 2.1 MB; SUPER 16-BIT and BACH BRASS 1.6; ORCHESTRA & ORGAN 1.4; STRING CONSORT 1.3; SALSA 1.2; most others 0.5–1.1; synthesized sounds nothing.

## Speed and staying alive

- First screen 1.24 MB, then 0.47 MB quietly, 2.36 MB of piano recordings, and 4.60 MB on first opening MORE BACH. Opening one family loads the whole library.
- Hiding the page pauses and RESUME works. After ten rounds: no notes left sounding, memory steady.
- Without a connection MORE BACH shows a clear message and recovers. A missing instrument is retried and given up after three failures, silently (`src/touch/sampled.ts:1605–1760`).

## Code

- 701 files, 141,573 lines; the player's page uses 416 files, 92,998 lines.
- 161 circular chains, centred on `src/touch/chip.ts`, `readings`, `phrasing`, `sound`.
- Largest files: `src/bench/proto-game.ts` 3,065 lines (the real engine, despite its name), `src/bench/BenchApp.tsx` 2,623 (player's app and developer bench interleaved), `src/touch/chip.ts` 1,934, `src/touch/sampled.ts` 1,886.
- Duplicated code is only 0.62%. About 35 errors are caught and passed over in silence.
- Removing the old game: `tools/touch/extract.ts` and some tests use `src/wtc/`; those parts stay or are replaced first.
- A linter, a formatter and a frame-rate reading on a real phone are still owed from the first audit.

## Documents

- **Misleading:** README.md and the description in package.json; docs/HANDOFF.md; docs/PROJECT-BRIEF.md (still 3.34); docs/DECISIONS.md (old numbering, wrong counts, D700 used twice); docs/BACKLOG.md; half of docs/RELEASES.md and docs/INSTRUMENT-PROJECT.md. 207 dead paths in 64 documents.
- **Cited but missing:** the voice survey, the backlog review, the instrument how-to, the piano and trio-sonata reports, the Ledbetter score check. They sit on branches.
- **To the archive (D above):** HANDOFF.md, imports/, prompts/, handoffs/, briefs/, analysis/, screens/, share/, mockups/, progression/, design/shots (14 MB). References are corrected in the same step.
- **Must not move:** fux/, wtc/, decisions/, catalogue/, chorales-lab, m1, research/handoff/orgelbuechlein-pieces.json, sound/REPORT.json, touch/AUDIT.md: programs read them.
- **Rules that seem to contradict each other** are in fact settled by his own later words: ornament trials (7 Dec), Bach's *p* and *f* (D1189), the held pedal of Prelude I/1 (D254). See docs/FINISHED.md. "MORE BACH behind the ricercar" is settled by the plan.

## Branches

Full table: `clean-audit/branches.md`. The 260 others are already in the main version.

- The branch `nice-sagan` corrects four fugue subjects in `data/bach/wtc/fugues.json`. Only the old study program reads that file; the game's own data come from `data/wtc/fugues.json`. Nothing to bring in.
- Bringing in the note-data branches collides only in generated files, BACKLOG and decision rows: one at a time, rebuilding each time.
- Sessions may not delete branches here, so B and C may need a different way when their time comes.
- Never remove: the deploy branch, `film-archive`, `capella2-gloria-stems`.

## Could not be checked, because

- **Real phones** (sound latency, frame rate, heat, small speaker): none here.
- **Notes against the print,** beyond cases already recorded: needs someone to read the prints.
- **Whether two similar instruments are told apart, and whether anything is beautiful:** needs an ear.
- **What a player hears in place of an instrument that never arrives:** the piece goes on; what replaces it was not established.
- **The version number on the live site:** the page answers and serves its files; its number was not read.
- **Whether each branch passes the tests:** they were read, not run.
- **Whether `xiv-completion` and `batch2-keyboard-marpurg` hold data the game lacks:** not settled; look before removing the second.
- **Unpushed work in old sessions:** cannot be seen from here.

The measuring tools are in `tools/audit/`, so that step 8 can measure again.
