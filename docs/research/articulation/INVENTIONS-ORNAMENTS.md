# Inventions and Sinfonias (BWV 772-801): ornament signs in the print

Research only, 6 Dec 2026; nothing in the repo was written. No new download was needed: the repo already holds the Mutopia LilyPond/MIDI for all 30 pieces (`data/sources/bach-inventions/mutopia/<id>/`, fetched 27 Oct 2026, provenance in `data/sources/bach-inventions/SOURCE.md` and `mutopia/mutopia.json`). I did not re-fetch from mutopiaproject.org; the table is read from those local copies and from the game's own derived file.

## Finding: the premise is half right

- **The study side HAS them.** `data/wtc/ornaments.json` (written by `tools/wtc/import.ts` from the Mutopia LilyPond signs, D366) holds ornaments for 22 of the 30 pieces: row format `[voice, onsetTicks, pitch, signs, graces?]`, keyed `inven01`..`sinfo15`. Total 314 ornamented notes (incl. 63 appoggiaturas on Sinfonia 5). Read by `src/wtc/library.ts` and `src/touch/ornament-play.ts`.
- **The PLAYABLE game does NOT.** The MORE BACH entries `bwv772`..`bwv801` in `data/touch/more-bach.json` (545 entries) have no `ornaments` field (checked: none of the 30 carries one), because their specs in `tools/touch/more-bach.ts` (`INV` ~line 458, `SIN` ~line 511) lack `keepOrnaments: true`. Suites, Art of Fugue, etc. have it. So the print's signs reach the study but not play, against the owner's rule.
- Pieces with NO ornament sign in the Mutopia print: Inventions 6 (only fermatas), 8, 13, 14; Sinfonias 3, 10, 12. Sinfonia 5's LilyPond has just one (`\lineprall`, bar 12); its 93 rows come from the hand table `SINFONIA5` in `tools/wtc/ornaments.ts` (Bach-Gesellschaft, read on the scan, D870/D875/D878), not from Mutopia.
- **Gaps in the study data versus the Mutopia print** (candidates for a builder to check): Sinfonia 7: one `\trill` in the last bars (about bar 43, upper voice, on D#; ornaments.json has none). Sinfonia 13: four `\prall` in the file, only two in the data (present: upper G5 bar 35, bass G#3; missing, by my line count about bar 3 upper `b4\prall` and about bar 7 lower `fis4_\prall`). Bar numbers for these three are my count of barlines in the LilyPond voice, approximate.
- Sinfonia 11 and 14, 15 etc. match the file.

## Sign legend (game letters, `src/music/ornaments.ts`)
W = short wavy sign (LilyPond `\prall`; Pralltriller/short trillo), M/m = mordent (whole/half step below), T/t = trill (whole/half above), S = turn, D/U = Doppelt-Cadence (hook from below/above, then trill), R = closing "und Mordant", J = turn after the note. No `\acciaccatura/\appoggiatura` appears in Inventions' Mutopia files except Invention 3 and 5 graces (listed in the grace column); Sinfonia 5's graces are the BGA table. Voice: upper/lower (Inventions), upper/middle/bass (Sinfonias; voice index 0/1/2). "beat" is in quarter notes, 1 = bar start. Bars are the study's bar numbers (`data/wtc/inventions.json`, which counts the upbeat as bar 1's start for pieces with one, so check against the print).

## Per piece (counts: ornamented notes in game data; "raw" = LilyPond ornament tokens in the file, includes `\grace`)


## Summary of counts (game data / raw Mutopia tokens)
Inv 1: 6/6 · Inv 2: 22/17 · Inv 3: 11/10 · Inv 4: 2/2 · Inv 5: 43/51 · Inv 6: 0/0 (2 fermatas) · Inv 7: 18/17 · Inv 8: 0/0 · Inv 9: 5/4 · Inv 10: 25/25 · Inv 11: 25/25 · Inv 12: 18/18 · Inv 13: 0 · Inv 14: 0 · Inv 15: 24/26 · Sin 1: 4/4 · Sin 2: 3/3 · Sin 3: 0 · Sin 4: 1/1 · Sin 5: 93 (BGA table; 1 in Mutopia) · Sin 6: 1/1 · Sin 7: 0/1 (gap) · Sin 8: 4/4 · Sin 9: 1/1 · Sin 10: 0 · Sin 11: 3/3 · Sin 12: 0 · Sin 13: 2/4 (gap) · Sin 14: 2/2 · Sin 15: 1/1.
Small mismatches (Inv 2: 22 vs 17; Inv 5: 43 vs 51; Inv 7, 9, 15) are expected: the game rows also carry the importer's tables (extra BGA signs, Doppelt/turn combinations, dedupe of a sign on tied notes); not individually audited here.

## Licences and sources
- Inventions 1, 6, 9, 12: Jeff Covey, from the Bach-Gesellschaft edition, **CC BY-SA 3.0** (credit shown; derived note data also CC BY-SA 3.0, per SOURCE.md). Invention 1 page: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=40 ; 6: id=159 ; 9: id=171 ; 12: id=174.
- Inventions 2-5, 7, 8, 10, 11, 13-15 (Allen Garvin, BGA) and Sinfonias 1-15 (Olivier Vermersch; Sinfonia 5 from BGA, the rest edition not stated): **public domain**. Pages: `https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=N` with N = 58, 70, 67, 55, 73, 61, 62, 71, 59, 72, 68 (Inv 2-5, 7, 8, 10, 11, 13, 14, 15) and 142, 140, 143, 172, 204, 173, 175, 176, 199, 205, 200, 144, 206, 213, 145 (Sin 1-15).
- Not used and not allowed to ship: the Humdrum `.krn` encodings in `data/sources/bach-inventions/kern/` (rights reserved, D340/D366). They also mark ornaments; use only to cross-check.
- No MusicXML for these pieces was looked for or held; Mutopia's LilyPond is the source of record here.

## How a builder would add them to play (not done)
1. `tools/touch/more-bach.ts`: add `keepOrnaments: true` to the object returned by `INV` (~line 458-477) and `SIN` (~line 511-526), as the AOF spec does (~line 259, D870). The LilyPond is then read for `\trill \prall \mordent \turn` and graces and written as `ornaments: [voice, onset, signs, null, graces?]` on each entry (code near line 4945, D757); `Spec.ornByVoice` (D1121) pins a sign to its voice if a note is doubled.
2. Sinfonia 5 has `fixes: SINF5_FIXES` (BGA retiming, D875) and its real ornaments live in `SINFONIA5` in `tools/wtc/ornaments.ts`; the builder must feed those through (the Spec's per-bar `ornaments`-style field, "ornaments the print gives otherwise: at a bar's place and pitch", `more-bach.ts` ~line 156) rather than rely on the LilyPond, and re-check onsets after the fixes.
3. Fix the two study gaps (Sinfonia 7 trill; Sinfonia 13 two prall) at the importer (`tools/wtc/import.ts` / `tools/wtc/lily.py`) or in `ADDED` in `tools/wtc/ornaments.ts` (form `[bar, pitch, signs, beat?]`).
4. Regenerate: the more-bach tool writes `data/touch/more-bach.json`; the study file is `node tools/wtc/import.ts` -> `data/wtc/ornaments.json`. Then the usual checks (`npx tsc --noEmit -p .`, `npm run test:full`, `npx vite build`). Playing is by `src/touch/ornament-play.ts` (`ornamentsOf`, `TouchFugue.ornaments` in `src/touch/fugue.ts` line 140); the owner's rules apply (written trills always played on band/computer voices; player's line offers it to his shake). A sound change needs his listening (D-rule), so propose the A/B page first. Decisions: Dnew-<branch>-<n>.
5. Caveat: I did not run the tool, so I have not confirmed that `keepOrnaments` works unchanged on these LilyPond files (the 2-staff Inventions and 3-voice Sinfonias, `lyVoices` "VA/VB").

## Tables

### BWV 772: Invention 1 (inven01)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=40 ; typeset by Jeff Covey; edition: Bach-Gesellschaft; licence: Creative Commons Attribution-ShareAlike 3.0; local copy `data/sources/bach-inventions/mutopia/40/bach-invention-01.ly`
- LilyPond tokens in that file (raw): {'\\prall': 4, '\\mordent': 2}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven01`: **6**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 1 | 13 | upper | B4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 2 | 13 | upper | F5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 5 | 5 | upper | C5 | m | mordent (half step below) |  |
| 6 | 13 | upper | B4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 8 | 1 | upper | F#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 13 | 5 | lower | D4 | M | mordent (whole step below) |  |

### BWV 773: Invention 2 (inven02)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=58 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/58/bach-invention-02.ly`
- LilyPond tokens in that file (raw): {'\\prall': 17}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven02`: **22**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 2 | 13 | upper | D5 | D | Doppelt-Cadence from below (hook + trill) |  |
| 3 | 9 | upper | G5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 4 | 1 | upper | F5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 4 | 13 | lower | D4 | D | Doppelt-Cadence from below (hook + trill) |  |
| 5 | 9 | lower | G4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 6 | 1 | lower | F4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 6 | 13 | upper | D5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 8 | 13 | lower | D4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 12 | 13 | lower | A3 | D | Doppelt-Cadence from below (hook + trill) |  |
| 13 | 9 | lower | D4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 14 | 1 | lower | C4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 14 | 13 | upper | A4 | D | Doppelt-Cadence from below (hook + trill) |  |
| 15 | 9 | upper | D5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 16 | 1 | upper | C5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 16 | 13 | lower | A3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 18 | 13 | upper | A4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 23 | 9 | lower | G3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 24 | 1 | lower | F3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 24 | 13 | upper | D5 | D | Doppelt-Cadence from below (hook + trill) |  |
| 25 | 9 | upper | G5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 26 | 1 | upper | F5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 26 | 13 | upper | D5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 774: Invention 3 (inven03)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=70 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/70/bach-invention-03.ly`
- LilyPond tokens in that file (raw): {'\\mordent': 2, '\\prall': 3, '\\grace': 1, '\\turn': 4}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven03`: **11**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 3 | 5 | upper | C#5 | UR | Doppelt-Cadence from above; closing turn (und Mordant) |  |
| 4 | 1 | upper | C#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 4 | 3 | upper | A4 | - | (grace only) | qB4 |
| 11 | 1 | upper | A4 | S | turn |  |
| 22 | 3 | upper | A#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 23 | 3 | upper | C#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 34 | 1 | upper | G#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 39 | 5 | upper | A4 | S | turn |  |
| 40 | 3 | upper | C#5 | S | turn |  |
| 45 | 5 | upper | C#5 | UR | Doppelt-Cadence from above; closing turn (und Mordant) |  |
| 53 | 1 | upper | D5 | S | turn |  |

### BWV 775: Invention 4 (inven04)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=67 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/67/bach-invention-04.ly`
- LilyPond tokens in that file (raw): {'\\prall': 2}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven04`: **2**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 19 | 1 | upper | C5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 29 | 1 | lower | E3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 776: Invention 5 (inven05)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=55 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/55/bach-invention-05.ly`
- LilyPond tokens in that file (raw): {'\\mordent': 38, '\\prall': 10, '\\grace': 1, '\\downmordent': 2}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven05`: **43**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 1 | 1 | lower | Eb3 | m | mordent (half step below) |  |
| 1 | 5 | upper | Eb4 | m | mordent (half step below) |  |
| 1 | 9 | upper | G4 | M | mordent (whole step below) |  |
| 2 | 5 | upper | F4 | M | mordent (whole step below) |  |
| 2 | 9 | upper | Ab4 | m | mordent (half step below) |  |
| 3 | 5 | upper | Bb4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 5 | 3 | upper | D5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 5 | 9 | lower | D3 | M | mordent (whole step below) |  |
| 6 | 9 | lower | Eb3 | m | mordent (half step below) |  |
| 7 | 5 | lower | F3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 9 | 5 | upper | Bb4 | M | mordent (whole step below) |  |
| 9 | 9 | upper | Db5 | m | mordent (half step below) |  |
| 10 | 5 | upper | C5 | M | mordent (whole step below) |  |
| 10 | 9 | upper | Eb5 | m | mordent (half step below) |  |
| 11 | 5 | upper | D5 | M | mordent (whole step below) |  |
| 11 | 9 | upper | F5 | M | mordent (whole step below) |  |
| 12 | 3 | upper | Eb5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 12 | 9 | lower | Eb3 | m | mordent (half step below) |  |
| 13 | 9 | lower | F3 | M | mordent (whole step below) |  |
| 14 | 5 | lower | G3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 16 | 5 | upper | F4 | M | mordent (whole step below) |  |
| 16 | 9 | upper | Ab4 | m | mordent (half step below) |  |
| 17 | 5 | upper | G4 | M | mordent (whole step below) |  |
| 17 | 9 | upper | Bb4 | M | mordent (whole step below) |  |
| 18 | 5 | upper | C5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 20 | 3 | upper | Db5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 20 | 9 | lower | Db3 | m | mordent (half step below) |  |
| 21 | 9 | lower | C3 | M | mordent (whole step below) |  |
| 22 | 9 | lower | Bb2 | M | mordent (whole step below) |  |
| 23 | 5 | upper | Ab4 | m | mordent (half step below) |  |
| 23 | 9 | upper | C5 | M | mordent (whole step below) |  |
| 24 | 5 | upper | Bb4 | M | mordent (whole step below) |  |
| 24 | 9 | upper | Db5 | m | mordent (half step below) |  |
| 25 | 9 | lower | G3 | M | mordent (whole step below) |  |
| 26 | 9 | lower | Ab3 | m | mordent (half step below) |  |
| 27 | 5 | upper | Eb4 | m | mordent (half step below) |  |
| 27 | 9 | upper | G4 | M | mordent (whole step below) |  |
| 28 | 5 | upper | F4 | M | mordent (whole step below) |  |
| 28 | 9 | upper | Ab4 | m | mordent (half step below) |  |
| 29 | 5 | upper | Bb4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 30 | 5 | upper | Eb5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 32 | 1 | upper | G5 | - | (grace only) | qAb5 |
| 32 | 5 | upper | F5 | DR | Doppelt-Cadence from below (hook + trill); closing turn (und Mordant) |  |

### BWV 777: Invention 6 (inven06)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=159 ; typeset by Jeff Covey; edition: Bach-Gesellschaft; licence: Creative Commons Attribution-ShareAlike 3.0; local copy `data/sources/bach-inventions/mutopia/159/bach-invention-06.ly`
- LilyPond tokens in that file (raw): {'scripts.ufermata': 1, 'scripts.dfermata': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven06`: **0**


### BWV 778: Invention 7 (inven07)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=73 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/73/bach-invention-07.ly`
- LilyPond tokens in that file (raw): {'\\mordent': 7, '\\prall': 9, '\\prallprall': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven07`: **18**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 1 | 1 | lower | E3 | m | mordent (half step below) |  |
| 1 | 9 | upper | B4 | M | mordent (whole step below) |  |
| 1 | 13 | upper | E5 | m | mordent (half step below) |  |
| 2 | 1 | upper | D#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 2 | 13 | upper | F#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 6 | 5 | upper | G5 | m | mordent (half step below) |  |
| 6 | 13 | upper | F#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 7 | 9 | upper | D5 | T | trill (whole step above) |  |
| 9 | 5 | upper | C#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 10 | 1 | upper | C5 | m | mordent (half step below) |  |
| 10 | 9 | upper | B4 | M | mordent (whole step below) |  |
| 10 | 13 | upper | E5 | m | mordent (half step below) |  |
| 15 | 9 | upper | D#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 20 | 13 | upper | C5 | m | mordent (half step below) |  |
| 21 | 1 | upper | C5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 21 | 13 | upper | F#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 23 | 1 | upper | A4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 23 | 5 | upper | F#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 779: Invention 8 (inven08)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=61 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/61/bach-invention-08.ly`
- LilyPond tokens in that file (raw): none
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven08`: **0**


### BWV 780: Invention 9 (inven09)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=171 ; typeset by Jeff Covey; edition: Bach-Gesellschaft; licence: Creative Commons Attribution-ShareAlike 3.0; local copy `data/sources/bach-inventions/mutopia/171/bach-invention-09.ly`
- LilyPond tokens in that file (raw): {'\\prallmordent': 1, 'scripts.turn': 2, 'scripts.mordent': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven09`: **5**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 15 | 1 | upper | B4 | D | Doppelt-Cadence from below (hook + trill) |  |
| 15 | 9 | upper | C5 | TRJ | trill (whole step above); closing turn (und Mordant); turn after the note |  |
| 16 | 5 | upper | D5 | U | Doppelt-Cadence from above |  |
| 33 | 1 | upper | C5 | MJ | mordent (whole step below); turn after the note |  |
| 33 | 5 | upper | G4 | D | Doppelt-Cadence from below (hook + trill) |  |

### BWV 781: Invention 10 (inven10)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=62 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/62/bach-invention-10.ly`
- LilyPond tokens in that file (raw): {'\\prall': 9, '\\mordent': 16}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven10`: **25**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 2 | 1 | upper | F#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 3 | 1 | lower | B3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 7 | 1 | upper | B4 | M | mordent (whole step below) |  |
| 7 | 1 | lower | G3 | m | mordent (half step below) |  |
| 8 | 1 | lower | F#3 | M | mordent (whole step below) |  |
| 9 | 1 | upper | G4 | m | mordent (half step below) |  |
| 10 | 1 | lower | D4 | M | mordent (whole step below) |  |
| 11 | 1 | upper | B4 | M | mordent (whole step below) |  |
| 11 | 1 | lower | G3 | m | mordent (half step below) |  |
| 12 | 1 | upper | C#5 | M | mordent (whole step below) |  |
| 12 | 1 | lower | A3 | M | mordent (whole step below) |  |
| 14 | 1 | upper | D5 | M | mordent (whole step below) |  |
| 15 | 1 | lower | C#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 16 | 1 | upper | F#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 17 | 1 | lower | B3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 18 | 1 | lower | C3 | m | mordent (half step below) |  |
| 19 | 1 | lower | B2 | M | mordent (whole step below) |  |
| 20 | 1 | upper | C5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 22 | 1 | upper | B4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 24 | 1 | lower | C3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 26 | 1 | upper | F#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 26 | 7 | upper | A4 | M | mordent (whole step below) |  |
| 26 | 13 | upper | D5 | M | mordent (whole step below) |  |
| 31 | 1 | lower | G3 | m | mordent (half step below) |  |
| 31 | 13 | lower | D3 | M | mordent (whole step below) |  |

### BWV 782: Invention 11 (inven11)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=71 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/71/bach-invention-11.ly`
- LilyPond tokens in that file (raw): {'\\prall': 6, '\\mordent': 18, '\\turn': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven11`: **25**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 2 | 11 | lower | G3 | m | mordent (half step below) |  |
| 5 | 13 | lower | F3 | M | mordent (whole step below) |  |
| 6 | 13 | lower | A3 | M | mordent (whole step below) |  |
| 7 | 1 | upper | F5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 8 | 11 | upper | D5 | M | mordent (whole step below) |  |
| 8 | 15 | upper | C#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 9 | 3 | upper | F5 | M | mordent (whole step below) |  |
| 9 | 7 | upper | E5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 10 | 3 | upper | F5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 10 | 9 | upper | D5 | MJ | mordent (whole step below); turn after the note |  |
| 10 | 13 | upper | E5 | UR | Doppelt-Cadence from above; closing turn (und Mordant) |  |
| 11 | 13 | lower | C4 | M | mordent (whole step below) |  |
| 12 | 5 | upper | C5 | M | mordent (whole step below) |  |
| 12 | 13 | upper | D5 | M | mordent (whole step below) |  |
| 16 | 7 | upper | B4 | S | turn |  |
| 16 | 13 | upper | Eb5 | m | mordent (half step below) |  |
| 17 | 5 | upper | F5 | M | mordent (whole step below) |  |
| 17 | 11 | upper | Eb5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 17 | 13 | upper | G5 | m | mordent (half step below) |  |
| 20 | 3 | lower | G3 | m | mordent (half step below) |  |
| 20 | 11 | lower | Bb3 | m | mordent (half step below) |  |
| 22 | 11 | lower | D3 | M | mordent (whole step below) |  |
| 23 | 5 | lower | D3 | M | mordent (whole step below) |  |
| 23 | 7 | upper | G4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 23 | 9 | upper | G4 | m | mordent (half step below) |  |

### BWV 783: Invention 12 (inven12)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=174 ; typeset by Jeff Covey; edition: Bach-Gesellschaft; licence: Creative Commons Attribution-ShareAlike 3.0; local copy `data/sources/bach-inventions/mutopia/174/bach-invention-12.ly`
- LilyPond tokens in that file (raw): {'\\mordent': 13, '\\upmordent': 5}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven12`: **18**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 1 | 1 | upper | A4 | m | mordent (half step below) |  |
| 1 | 7 | upper | A4 | m | mordent (half step below) |  |
| 1 | 13 | upper | B4 | UR | Doppelt-Cadence from above; closing turn (und Mordant) |  |
| 3 | 1 | lower | E3 | M | mordent (whole step below) |  |
| 3 | 7 | lower | E3 | M | mordent (whole step below) |  |
| 3 | 13 | lower | F#3 | UR | Doppelt-Cadence from above; closing turn (und Mordant) |  |
| 5 | 1 | upper | E5 | M | mordent (whole step below) |  |
| 5 | 7 | upper | E5 | M | mordent (whole step below) |  |
| 9 | 13 | upper | G#4 | UR | Doppelt-Cadence from above; closing turn (und Mordant) |  |
| 14 | 13 | upper | A4 | m | mordent (half step below) |  |
| 14 | 19 | upper | A4 | m | mordent (half step below) |  |
| 15 | 13 | upper | G4 | m | mordent (half step below) |  |
| 15 | 19 | upper | G4 | m | mordent (half step below) |  |
| 18 | 1 | lower | A2 | m | mordent (half step below) |  |
| 18 | 7 | lower | A2 | m | mordent (half step below) |  |
| 18 | 13 | lower | B2 | UR | Doppelt-Cadence from above; closing turn (und Mordant) |  |
| 20 | 7 | lower | D3 | m | mordent (half step below) |  |
| 20 | 13 | lower | D3 | UR | Doppelt-Cadence from above; closing turn (und Mordant) |  |

### BWV 784: Invention 13 (inven13)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=59 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/59/bach-invention-13.ly`
- LilyPond tokens in that file (raw): none
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven13`: **0**


### BWV 785: Invention 14 (inven14)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=72 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/72/bach-invention-14.ly`
- LilyPond tokens in that file (raw): none
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven14`: **0**


### BWV 786: Invention 15 (inven15)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=68 ; typeset by Allen Garvin; edition: Bach-Gesellschaft; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/68/bach-invention-15.ly`
- LilyPond tokens in that file (raw): {'\\prall': 25, '\\mordent': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `inven15`: **24**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 1 | 9 | upper | G4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 2 | 1 | upper | F#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 2 | 9 | upper | E4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 3 | 1 | upper | F#4 | M | mordent (whole step below) |  |
| 3 | 9 | lower | D3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 4 | 1 | lower | C#3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 4 | 9 | lower | B2 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 5 | 5 | upper | G#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 6 | 1 | upper | D5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 6 | 9 | upper | C#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 7 | 1 | upper | B4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 11 | 3 | upper | G4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 12 | 9 | lower | B3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 13 | 1 | lower | A3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 13 | 9 | lower | G3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 14 | 9 | upper | F#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 15 | 1 | upper | E4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 15 | 9 | upper | D4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 18 | 9 | lower | G3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 19 | 9 | lower | E3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 20 | 1 | upper | G4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 20 | 9 | upper | F#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 21 | 1 | upper | E4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 21 | 13 | upper | A#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 787: Sinfonia 1 (sinfo01)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=142 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/142/bwv787.ly`
- LilyPond tokens in that file (raw): {'\\prall': 4}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo01`: **4**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 6 | 13 | upper | B4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 7 | 11 | upper | B4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 14 | 11 | upper | E5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 15 | 11 | upper | B4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 788: Sinfonia 2 (sinfo02)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=140 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/140/bwv788.ly`
- LilyPond tokens in that file (raw): {'\\prallprall': 3}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo02`: **3**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 7 | 1 | upper | Eb5 | T | trill (whole step above) |  |
| 15 | 13 | bass | Bb2 | T | trill (whole step above) |  |
| 30 | 1 | upper | C5 | T | trill (whole step above) |  |

### BWV 789: Sinfonia 3 (sinfo03)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=143 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/143/bwv789.ly`
- LilyPond tokens in that file (raw): none
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo03`: **0**


### BWV 790: Sinfonia 4 (sinfo04)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=172 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/172/bwv790.ly`
- LilyPond tokens in that file (raw): {'\\prall': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo04`: **1**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 4 | 13 | middle | C#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 791: Sinfonia 5 (sinfo05)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=204 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/204/bwv791.ly`
- LilyPond tokens in that file (raw): none
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo05`: **93**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 1 | 9 | upper | Eb5 | mJ | mordent (half step below); turn after the note |  |
| 2 | 1 | upper | D5 | - | (grace only) | QEb5 |
| 2 | 9 | middle | Bb4 | MJ | mordent (whole step below); turn after the note |  |
| 3 | 1 | upper | C5 | - | (grace only) | QDb5 |
| 3 | 1 | middle | Ab4 | - | (grace only) | QBb4 |
| 3 | 9 | upper | F5 | - | (grace only) | QC5 |
| 3 | 9 | middle | Ab4 | - | (grace only) | QG4 |
| 4 | 1 | upper | Eb5 | - | (grace only) | QF5 |
| 4 | 1 | middle | G4 | - | (grace only) | QAb4 |
| 4 | 9 | upper | Eb5 | - | (grace only) | QD5 |
| 5 | 1 | upper | D5 | - | (grace only) | QEb5 |
| 5 | 1 | middle | Bb4 | - | (grace only) | QC5 |
| 5 | 9 | upper | G5 | - | (grace only) | QD5 |
| 6 | 1 | upper | C5 | - | (grace only) | QG5 |
| 6 | 5 | middle | Ab4 | S | turn |  |
| 6 | 9 | upper | F5 | - | (grace only) | QC5 |
| 7 | 1 | upper | Bb4 | - | (grace only) | QF5 |
| 7 | 5 | upper | Eb5 | m | mordent (half step below) |  |
| 7 | 9 | middle | C5 | - | (grace only) | QG4 |
| 8 | 1 | middle | F4 | - | (grace only) | QC5 |
| 8 | 9 | middle | Bb4 | MJ | mordent (whole step below); turn after the note |  |
| 9 | 1 | upper | Eb5 | - | (grace only) | QD5 |
| 9 | 1 | middle | G4 | - | (grace only) | QAb4 |
| 9 | 9 | middle | C5 | M | mordent (whole step below) |  |
| 10 | 1 | middle | C5 | S | turn |  |
| 10 | 9 | upper | D5 | M | mordent (whole step below) |  |
| 11 | 1 | upper | D5 | S | turn |  |
| 11 | 5 | middle | B4 | - | (grace only) | QC5 |
| 11 | 9 | upper | F5 | - | (grace only) | QEb5 |
| 11 | 9 | middle | D5 | - | (grace only) | QC5 |
| 12 | 9 | upper | D5 | D | Doppelt-Cadence from below (hook + trill) | qF5,qEb5,qD5,qC5,qD5 |
| 13 | 1 | upper | C5 | M | mordent (whole step below) |  |
| 13 | 1 | middle | C5 | M | mordent (whole step below) |  |
| 13 | 9 | middle | C5 | MJ | mordent (whole step below); turn after the note |  |
| 14 | 1 | middle | A4 | - | (grace only) | QBb4 |
| 14 | 9 | upper | F5 | MJ | mordent (whole step below); turn after the note |  |
| 15 | 1 | upper | D5 | - | (grace only) | QEb5 |
| 15 | 9 | upper | F5 | - | (grace only) | QEb5 |
| 15 | 9 | middle | D5 | - | (grace only) | QC5 |
| 16 | 1 | upper | Eb5 | - | (grace only) | QF5 |
| 16 | 1 | middle | C5 | - | (grace only) | QD5 |
| 16 | 9 | upper | C5 | D | Doppelt-Cadence from below (hook + trill) | qEb5,qC5,qBb4,qA4,qBb4,qEb5,qC5 |
| 17 | 1 | upper | Bb4 | M | mordent (whole step below) |  |
| 17 | 1 | middle | Bb4 | M | mordent (whole step below) |  |
| 17 | 9 | upper | Ab5 | D | Doppelt-Cadence from below (hook + trill) |  |
| 18 | 1 | upper | G5 | - | (grace only) | QAb5 |
| 18 | 9 | middle | Db5 | D | Doppelt-Cadence from below (hook + trill) |  |
| 19 | 1 | middle | C5 | - | (grace only) | QDb5 |
| 19 | 5 | upper | E5 | - | (grace only) | QF5 |
| 19 | 9 | middle | Bb4 | - | (grace only) | QC5 |
| 20 | 1 | middle | Ab4 | - | (grace only) | QBb4 |
| 20 | 5 | upper | Db5 | - | (grace only) | QEb5 |
| 20 | 9 | upper | F5 | - | (grace only) | QC5 |
| 20 | 9 | middle | Ab4 | - | (grace only) | QG4 |
| 21 | 1 | upper | E5 | - | (grace only) | QF5 |
| 22 | 1 | middle | Db5 | S | turn |  |
| 22 | 9 | upper | Bb5 | - | (grace only) | QF5 |
| 23 | 5 | upper | E5 | D | Doppelt-Cadence from below (hook + trill) |  |
| 23 | 9 | upper | F5 | - | (grace only) | QE5 |
| 23 | 9 | middle | Ab4 | - | (grace only) | QBb4 |
| 24 | 1 | upper | F5 | - | (grace only) | QE5 |
| 24 | 1 | middle | Ab4 | - | (grace only) | QG4 |
| 24 | 9 | upper | E5 | D | Doppelt-Cadence from below (hook + trill) |  |
| 25 | 1 | middle | Ab4 | m | mordent (half step below) |  |
| 25 | 9 | middle | F5 | - | (grace only) | QC5 |
| 26 | 1 | middle | Db5 | - | (grace only) | QC5 |
| 27 | 1 | upper | G5 | - | (grace only) | QF5 |
| 27 | 9 | upper | Db5 | - | (grace only) | QEb5 |
| 28 | 9 | upper | Bb4 | D | Doppelt-Cadence from below (hook + trill) |  |
| 29 | 9 | upper | Ab4 | mJ | mordent (half step below); turn after the note |  |
| 30 | 1 | upper | G4 | - | (grace only) | QAb4 |
| 30 | 9 | middle | Eb4 | mJ | mordent (half step below); turn after the note |  |
| 31 | 1 | middle | D4 | - | (grace only) | QEb4 |
| 31 | 9 | upper | Bb4 | - | (grace only) | QF4 |
| 31 | 9 | middle | Db4 | - | (grace only) | QC4 |
| 32 | 1 | upper | Ab4 | - | (grace only) | QBb4 |
| 32 | 1 | middle | C4 | - | (grace only) | QDb4 |
| 32 | 9 | upper | Ab4 | - | (grace only) | QG4 |
| 32 | 9 | middle | F4 | - | (grace only) | QC4 |
| 33 | 1 | upper | G4 | - | (grace only) | QAb4 |
| 33 | 1 | middle | Eb4 | - | (grace only) | QF4 |
| 33 | 9 | middle | Eb4 | - | (grace only) | QD4 |
| 34 | 1 | middle | D4 | - | (grace only) | QEb4 |
| 34 | 5 | upper | Bb4 | S | turn |  |
| 34 | 9 | middle | G4 | M | mordent (whole step below) |  |
| 35 | 1 | middle | C4 | - | (grace only) | QG4 |
| 35 | 5 | upper | Ab4 | S | turn |  |
| 35 | 9 | middle | F4 | M | mordent (whole step below) |  |
| 36 | 1 | middle | Bb3 | - | (grace only) | QF4 |
| 36 | 9 | upper | C5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 37 | 1 | upper | F4 | - | (grace only) | QC5 |
| 37 | 5 | middle | D4 | - | (grace only) | QEb4 |
| 37 | 9 | upper | Bb4 | MJ | mordent (whole step below); turn after the note |  |

### BWV 792: Sinfonia 6 (sinfo06)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=173 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/173/bwv792.ly`
- LilyPond tokens in that file (raw): {'\\prall': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo06`: **1**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 18 | 1 | upper | B4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 793: Sinfonia 7 (sinfo07)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=175 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/175/bwv793.ly`
- LilyPond tokens in that file (raw): {'\\trill': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo07`: **0**


### BWV 794: Sinfonia 8 (sinfo08)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=176 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/176/bwv794.ly`
- LilyPond tokens in that file (raw): {'\\prall': 4}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo08`: **4**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 1 | 9 | middle | Bb4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 2 | 9 | upper | F5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 3 | 9 | bass | Bb3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 10 | 9 | upper | F#5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 795: Sinfonia 9 (sinfo09)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=199 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/199/bwv795.ly`
- LilyPond tokens in that file (raw): {'\\prall': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo09`: **1**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 12 | 13 | upper | G4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 796: Sinfonia 10 (sinfo10)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=205 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/205/bwv796.ly`
- LilyPond tokens in that file (raw): none
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo10`: **0**


### BWV 797: Sinfonia 11 (sinfo11)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=200 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/200/bwv797.ly`
- LilyPond tokens in that file (raw): {'\\prallprall': 1, '\\prall': 2}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo11`: **3**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 9 | 1 | upper | B4 | T | trill (whole step above) |  |
| 24 | 1 | middle | C#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 28 | 1 | middle | C#4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 798: Sinfonia 12 (sinfo12)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=144 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/144/bwv798.ly`
- LilyPond tokens in that file (raw): none
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo12`: **0**


### BWV 799: Sinfonia 13 (sinfo13)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=206 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/206/bwv799.ly`
- LilyPond tokens in that file (raw): {'\\prall': 4}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo13`: **2**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 15 | 3 | middle | G#3 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 35 | 3 | upper | G5 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |

### BWV 800: Sinfonia 14 (sinfo14)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=213 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/213/bwv800.ly`
- LilyPond tokens in that file (raw): {'\\prall': 1, '\\trill': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo14`: **2**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 2 | 13 | middle | E4 | W | short wavy sign (Pralltriller/short Trillo; LilyPond \prall) |  |
| 7 | 5 | bass | Eb3 | T | trill (whole step above) |  |

### BWV 801: Sinfonia 15 (sinfo15)

- Source: https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=145 ; typeset by Olivier Vermersch; edition: Unknown; licence: Public Domain; local copy `data/sources/bach-inventions/mutopia/145/bwv801.ly`
- LilyPond tokens in that file (raw): {'\\trill': 1}
- Ornamented notes in game data `data/wtc/ornaments.json` key `sinfo15`: **1**

| bar | beat | voice | pitch | sign | meaning | grace |
|---|---|---|---|---|---|---|
| 37 | 7 | upper | C#5 | T | trill (whole step above) |  |
