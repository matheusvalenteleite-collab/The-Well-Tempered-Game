# How much of Bach is in the game, and how to get the rest

Analyst report, 5 Dec 2026 (Sonnet 5.5). Read-only research; nothing in the game was changed.
Every figure is marked **V** (verified: counted by a script from the game's files, or read from a web page today), **E** (estimated) or **unverified**.

## 1. Headline numbers (read this first)

| Question | Answer | Mark |
|---|---|---|
| BWV numbers 1-1128 with a **whole work** in the game | **345 of 1,128 = 30.6%** | V |
| ... with **some** piece in the game (a movement, a fugue without its prelude) | 122 more, so **467 of 1,128 = 41.4%** | V |
| Pieces in the game | **712** | V |
| BWV numbers with **nothing** in the game | 661 (58.6%) | V |
| BWV Anh. (appendix of doubtful and lost works) | 0 in the game; the size of Anh. is unverified | V / unverified |
| After **Stage 1** (free machine-readable files, no PDF reading) | a free file is **confirmed to exist** for 665 of 1,128 numbers (**59.0%**); realistic target about 65-70% | 59% V (a file exists, not its quality); target E |
| After **Stage 2** (PDF reading) | about **85-90%** of numbers | E, low confidence |
| Out of reach | lost and doubtful works, single-line solos, recitatives (section 6) | E |

Two things the numbers hide:
- **A number is not a piece.** WTC is 48 numbers but 96 pieces; the Goldberg is 1 number but 31 pieces; the Mass in B minor is 1 number but 27 pieces.
- **The cantatas are the biggest gap**: 200 numbers (18% of the catalogue), none whole in the game, and the one family where a free file is confirmed for every number (section 4).

## 2. How the count was made

- **Pieces the game has:** the 712 entries of `docs/catalogue/inventory.json` (branch `claude/second-account-batch`), generated from the game's registry. Cross-checked against dev's `data/touch/extras-index.json` (245 "more", 370 chorales) and `pieces.json` (97). **V**
- **"Whole"** means every movement of that BWV number is in the game. The Mass in B minor counts as whole although it has no no. 25 (probably the Osanna repeat; not checked). **V** for the pieces, judgement for "whole".
- **"Some"** means incomplete: 112 cantata numbers (one chorale or aria each; BWV 54 has two), BWV 226, 227, 244, 245, 248 (chorales taken from motets and Passions), the fugues alone of 537, 542, 543, 544, and the Chromatic Fugue 903 without its Fantasia. **V**
- **Chorales:** all 189 numbers 250-438 count as whole; BWV 279 is the same harmonisation as 158/4, which the game has. **V**
- **Denominator.** 1,128 is the "ALL BACH" map (49 chapters, no gaps). The vocal chapter boundaries were confirmed on bach-cantatas.com; the rest come from Wikipedia and are unverified. 1,128 counts numbers, not works: some are lost, spurious or merged, and many have a/b versions, so true coverage of surviving authentic music is higher than shown. BWV 3 (2022) adds numbers and Anh. entries not counted here (unverified).

## 3. Coverage by chapter (by BWV number)

All **V**. "Pieces" counts game pieces drawn from that range (some pieces sit under two numbers, so the column is approximate; the true total is 712).

| Chapter | Numbers | Whole | Some | None | Pieces |
|---|---|---|---|---|---|
| Church cantatas 1-200 | 200 | 0 | 112 | 88 | 146 |
| Secular cantatas 201-216 | 16 | 0 | 0 | 16 | 0 |
| Lost / doubtful cantatas 217-224 | 8 | 0 | 0 | 8 | 0 |
| Motets 225-231 | 7 | 1 | 2 | 4 | 5 |
| Masses, Magnificat 232-243 | 12 | 1 | 0 | 11 | 27 |
| Passions, oratorios 244-249 | 6 | 0 | 3 | 3 | 33 |
| Four-part chorales 250-438 | 189 | 189 | 0 | 0 | ~196 |
| Songs and arias 439-524 | 86 | 0 | 0 | 86 | 0 |
| Organ trio sonatas 525-530 | 6 | 0 | 0 | 6 | 0 |
| Organ preludes, toccatas, fugues 531-582 | 52 | 3 | 4 | 45 | 8 |
| Organ trios, pieces, concertos 583-598 | 16 | 0 | 0 | 16 | 0 |
| Orgelbüchlein 599-644 | 46 | 19 | 0 | 27 | 19 |
| Schübler 645-650 | 6 | 6 | 0 | 0 | 6 |
| Great Eighteen 651-668 | 18 | 0 | 0 | 18 | 0 |
| Clavier-Übung III chorales 669-689 | 21 | 21 | 0 | 0 | 21 |
| Other chorale preludes 690-764 | 75 | 0 | 0 | 75 | 0 |
| Chorale partitas 765-771 | 7 | 0 | 0 | 7 | 0 |
| Inventions and Sinfonias 772-801 | 30 | 30 | 0 | 0 | 30 |
| Four Duets 802-805 | 4 | 4 | 0 | 0 | 4 |
| English Suites 806-811 | 6 | 0 | 0 | 6 | 0 |
| French Suites 812-817 | 6 | 1 | 0 | 5 | 7 |
| Other suites 818-824 | 7 | 0 | 0 | 7 | 0 |
| Partitas 825-830 | 6 | 0 | 0 | 6 | 0 |
| French Overture and others 831-845 | 15 | 0 | 0 | 15 | 0 |
| WTC I 846-869 | 24 | 24 | 0 | 0 | 48 |
| WTC II 870-893 | 24 | 24 | 0 | 0 | 48 |
| Free keyboard works 894-962 | 69 | 3 | 1 | 65 | 5 |
| Keyboard sonatas 963-970 | 8 | 0 | 0 | 8 | 0 |
| Italian Concerto, transcriptions 971-987 | 17 | 0 | 0 | 17 | 0 |
| Goldberg and other variations 988-991 | 4 | 1 | 0 | 3 | 31 |
| Capriccios 992-994 | 3 | 0 | 0 | 3 | 0 |
| Lute 995-1000 | 6 | 1 | 0 | 5 | 3 |
| Solo violin, cello, flute 1001-1013 | 13 | 0 | 0 | 13 | 0 |
| Violin with keyboard/continuo 1014-1026 | 13 | 0 | 0 | 13 | 0 |
| Gamba sonatas 1027-1029 | 3 | 0 | 0 | 3 | 0 |
| Flute sonatas 1030-1035 | 6 | 0 | 0 | 6 | 0 |
| Trio sonatas 1036-1040 | 5 | 0 | 0 | 5 | 0 |
| Violin concertos 1041-1045 | 5 | 1 | 0 | 4 | 3 |
| Brandenburg 1046-1051 | 6 | 0 | 0 | 6 | 0 |
| Harpsichord concertos 1052-1065 | 14 | 14 | 0 | 0 | 42 |
| Orchestral suites 1066-1071 | 6 | 0 | 0 | 6 | 0 |
| Canons 1072-1078 | 7 | 0 | 0 | 7 | 0 |
| Musical Offering 1079 | 1 | 1 | 0 | 0 | 16 |
| Art of Fugue 1080 | 1 | 1 | 0 | 0 | 20 |
| Additions 1081-1089 | 9 | 0 | 0 | 9 | 0 |
| Neumeister chorales 1090-1120 | 31 | 0 | 0 | 31 | 0 |
| Additions 1121-1128 | 8 | 0 | 0 | 8 | 0 |
| **Total** | **1,128** | **345 (30.6%)** | **122** | **661** | **712** |

Note: without the 189 chorale numbers, whole-work coverage is 156 of 939 = 16.6% (V, derived). The game's strength is the keyboard (WTC, Inventions, concertos) and chorales; it is nearly empty on cantatas, chamber music, orchestral music and most organ music.

### Counted by number versus by piece

| Where they differ | By number | By piece |
|---|---|---|
| WTC | 48 numbers, all in | 96 pieces |
| Cantatas 1-200 | 112 "some", 0 whole | 146 pieces; whole cantatas have 5-8 movements, so about 1,000 movements exist (E) and roughly 14% are in |
| Keyboard suites (English, French, Partitas) | 1 of 18 suites | 7 of about 121 movements (the repo's own count) = 6% |
| Orgelbüchlein | 19 of 46 = 41% | same |
| Mass in B minor | 1 of 1 | 27 pieces (no. 25 missing) |

## 4. Stage 1: no PDF reading

**How the game's import works (V, from the repo).** Readers exist for MuseScore MusicXML (`tools/touch/musicxml.ts`), LilyPond from Mutopia (`tools/touch/lily_json.py`) and Humdrum kern (`tools/chorales/`, `tools/fux_import/kern.py`). Per piece the build lists which bars and layers are the voices, `foldTrills` folds a written-out trill into one note with a trill sign (no note added), `keepOrnaments` keeps what the edition prints, then the game wrapper adds name, tempo, sound, credits and a test. Each source gets `data/sources/<name>/SOURCE.md`. MIDI and MEI are not read; there is no Capella (.cap) reader.

**Many voices.** The player plays one voice per thumb and the band plays the rest (D363). Works with more than two voices fit as long as each playable voice is one line at a time. The Mass in B minor (up to 8 voices) and the double violin concerto (6) already run this way, so large choral and orchestral movements are not a problem in themselves.

**What does not fit (each needs the owner's yes before being dropped):**
- Solo violin, cello and flute (BWV 1001-1013, 13 numbers): one line, so a "dull line" for the player. The Chaconne is an arguable exception.
- Secco recitatives and continuo-only songs.
- Lost works with no music (how many numbers: unverified).

### 4.1 Sources

| Source | Licence | What I verified today | Coverage of what is missing | Effort | Mark |
|---|---|---|---|---|---|
| **bach-cantatas.com MuseScore set** (engraved from the Bach-Gesellschaft; MusicXML, MIDI, PDF) | Private non-commercial; credit line required | A MuseScore link for **every number 1-200** (index pages 1-4). None for 201-249 or the chorales. | Cantatas 1-200: about 100% of the numbers (a few lost; unverified which) | L (about 1,000 movements) | link V; quality unverified |
| **Mutopia Project** (LilyPond) | 192 of 399 Bach entries public domain, 188 CC BY-SA 3.0, 14 BY-SA 2.5, 4 CC BY 3.0; credit lines | Parsed the full list: **399 entries, 224 distinct BWV numbers** (plus 19 Anh.). **120 are numbers not yet whole in the game.** Orgelbüchlein all 46 (27 missing), Great Eighteen 18 of 18, other organ 61, free keyboard 18, Partitas 5 of 6, English 2, French 1, solo violin 6 of 6, cello 6 of 6, flute 3, Brandenburg 3 (some single movements). None for cantatas, Passions, gamba, trio sonatas, Italian Concerto, canons, Neumeister. Ornament signs are present as text. | 120 of 783 missing numbers (15%); an entry may be one movement only | S per piece, M per batch | V (list); completeness per work unverified |
| **MuseScore CC0 uploaders** (verits99 etc.) | CC0, but check each file | Repo already holds research folders for BWV 806-817 and 825-830 and uses this route for the WTC, concertos, 998, 903, 906, 951, 930 | Keyboard suites 806-830; other works unverified | M-L | repo V; rest unverified |
| **Humdrum kern, KernScores / CCARH** | Mostly rights reserved to CCARH (check only, never shipped); the chorales CC BY-NC-SA | Sites returned 503 today | Brandenburgs (6 numbers) via the GitHub Humdrum repo; licence unverified | S | unverified |
| **music21 corpus** | Code BSD; per-score licence unverified | GitHub API refused (403) | Nothing new (about 110 files, mostly chorales already in) | S | unverified |
| **Bach Chorales Figured Bass (Zenodo 5084914)** | unverified | Search result only: 139 chorales in MusicXML, kern, MEI | Nothing new; second witness only | S | unverified |
| **bach-cantatas.com Capella (.cap) files** | Same non-commercial terms | Page lists Capella and BGA PDF links for 201-249, 250-438, 439-524, 1081-1127; no file opened | Up to about 120 numbers (secular cantatas, motets, Passions, songs, additions) | M-L (reader first) | unverified |
| **OpenScore** | CC0 | Only a project page found; no Bach organ, cantata or chamber set | about 0% | none | unverified |
| **CPDL / ChoralWiki** | Mixed | Not reached | Motets, Mass and Latin works: possibly 10-15 numbers | S-M | unverified |
| **Michigan Bach Organ Works** | Free download | Site returned 403; format unknown | Possibly the whole organ chapter | unknown | unverified |
| **MIDI-only sources** | Restricted | Not used | 0%: no slurs, ornaments or voices | never | V (reasoned) |

### 4.2 Import order (batches)

Counts are numbers added. All are E unless noted.

| Batch | What | Numbers | Source | Effort | Notes |
|---|---|---|---|---|---|
| 1 | Finish the keyboard suites already researched: English 806-811, French 812-817 (5 more), Partitas 825-830 | 17 | verits99 CC0 + Mutopia signs | M per suite | Ornament check mandatory (dance music) |
| 2 | Plain-texture organ: Orgelbüchlein 618-644, Great Eighteen 651-668, other chorale preludes, free organ works | about 60 | Mutopia (V: entries exist) | M | Few ornaments; spot-check |
| 3 | Free keyboard works 894-962 (18 in Mutopia), Italian Concerto and transcriptions | up to 35 | Mutopia (V for 18), MuseScore (unverified) | M | Moderate |
| 4 | **Church cantatas 1-200**, playable movements only (choruses, contrapuntal arias, chorales); skip secco recitatives | 200 (88 new, 112 completed) | bach-cantatas.com MuseScore | L; start with a pilot of 10 | Needs the owner's yes on non-commercial licence; Bach-Gesellschaft ornaments unchecked |
| 5 | Brandenburgs 1046-1051, orchestral suites 1066-1071, violin concertos 1041-1045 | 17 | Humdrum repo (licence unverified), Mutopia | M | 6-8 band voices fit the engine |
| 6 | Trio sonatas 1036-1040 and organ trios 525-530 (true three-voice counterpoint, ideal fit), gamba 1027-1029, flute 1030-1035, violin 1014-1026 | about 35 | Mutopia (partly V), rest unverified | M-L | Solos 1001-1013 wait for the owner |
| 7 | Other vocal: motets 225-231, Magnificat, Passions, secular cantatas 201-216, songs | up to about 120 | Capella (reader), CPDL | L | New reader first |
| 8 | Neumeister 1090-1120, additions, canons 1072-1078 | 55 | unverified | M-L | Canons likely fall to Stage 2 |

### 4.3 Honest limits of Stage 1

- **Ornaments.** Stage 1 cannot supply them. The best MuseScore files carry no ornament signs and write trills as notes. Mutopia is the exception (signs are text). The bach-cantatas files follow the Bach-Gesellschaft, which prints fewer ornaments than the Neue Bach-Ausgabe. Every Stage 1 piece must therefore be labelled **provisional until ornament check** in the catalogue and in `SOURCE.md` (not in play, which keeps the "no words in play" rule).
- **Files disagree.** Partita 2 had real wrong pitches in a MuseScore file, and earlier suite work found about 620 disagreeing bars. Import from two sources wherever two exist, and pass the disagreement list to Stage 2.
- **Repeats, tempo and metre** may be lost in conversion; only the print settles them.
- **Completeness.** A Mutopia entry may be one movement; a work counts only when all its movements are in.
- **Licences.** The cantata files and the 370 chorales are non-commercial. If the game were ever sold, they would need a swap or the owner's yes.
- Tests prove "same as the file", not "same as Bach".

## 5. Stage 2: PDF reading (separate)

### 5.1 What needs it
1. **No free file**: canons 1072-1078, probably Neumeister, later additions, fragments (E: about 60-120 numbers). Entered by reading the print.
2. **Files that disagree**: the machine lists the bars; a reader looks only there.
3. **Every Stage 1 import**, for the ornament and repeat check (the largest job by volume).
4. **Ornament-driven pieces** (dance suites, French style) read end to end; the repo's `KEYBOARD-SUITES-PRINT-READING.md` paused this at about 200 pages.

### 5.2 Free PDF sources

| Source | What | Licence | Mark |
|---|---|---|---|
| IMSLP, Bach-Gesellschaft Ausgabe | Complete edition, 46 volumes, 1851-1899 | Public domain, free to scan | V (search) |
| IMSLP, other old prints (Peters, Bischoff, Busoni, Czerny) | Second witness; editors added markings, so they cannot settle ornaments | Mostly public domain | unverified |
| Neue Bach-Ausgabe (Bärenreiter) | The critical edition | **Not free**; treat as unavailable | V (search) |
| Bach Digital | Scans of autographs and original parts | Reportedly CC-BY-NC; site returned errors | unverified |

### 5.3 Method
1. The machine lines up two sources bar by bar and lists every disagreeing bar.
2. A session reads only those bars in the BGA scan and records which source is right in `SOURCE.md`.
3. Page spot-check: first, middle and cadence pages of each piece, every bar with a written-out trill, every ornament sign in the file (about 10% of pages).
4. Full read only for ornament-driven pieces and pieces with many disagreements.
5. The catalogue row changes from "provisional" to checked, with name and date.

### 5.4 Order and effort (E)

| Order | What | Effort |
|---|---|---|
| A | Spot-check the plain-texture imports (organ chorale preludes, trio sonatas) | S per piece |
| B | Keyboard suites 806-830, full print check | L (about 200 pages) |
| C | Cantata movements (the files come from the same print, so this is a comparison) | M per cantata, L overall |
| D | Works with no free file (canons, Neumeister, additions) | M-L, piece by piece |
| E | NBA, only if the owner has access and the BGA is doubtful | on request |

## 6. Summary

| Point | Numbers | % of 1,128 | Mark |
|---|---|---|---|
| In the game (whole) | 345 | 30.6% | V |
| In the game (whole or part) | 467 | 41.4% | V |
| Free file confirmed (game + Mutopia + cantatas 1-200) | 665 | **59.0%** | V (existence only) |
| Same, plus Brandenburgs and Capella ranges not opened | 714 | 63.3% | partly unverified |
| After Stage 1 (realistic, non-fitting works removed) | about 580-640 | about 65-70% (see note) | E, low confidence |
| After Stage 2 | about 960-1,000 | about 85-90% | E, low confidence |
| Out of reach | about 130-170 | about 10-15% | E |

Note: the "65-70%" figure counts numbers reachable, which includes the 59% file-confirmed figure plus unverified sources; it is a target, not a result.

**What remains out of reach, and why (E):**
- Lost works and doubtful or spurious works (e.g. within 217-224, parts of Anh.); the count is unverified.
- Fragments and sketches with no readable source.
- Works that do not fit the game, if the owner agrees: solo violin, cello and flute (13 numbers), recitatives, continuo-only songs.
- Anh.: no percentage given, because its size is unverified.

## 7. Decisions for the owner

1. Is "provisional until ornament check" acceptable for Stage 1 pieces that ship before Stage 2?
2. May the game rely on bach-cantatas.com's non-commercial files for the cantatas, as it already does for the 370 chorales? Without them the cantatas move to Stage 2.
3. Do the single-line solos (BWV 1001-1013) stay out?
4. Optional follow-up: re-run the unreached sources (music21, CPDL, Michigan organ site, Capella files, KernScores) once the sites answer, to turn the "unverified" cells into numbers.

## Sources read today

- Catalogue branch `origin/claude/second-account-batch`: PLAN.md, bach-map.json, inventory.json, INVENTORY-NOTES.md. Dev: `data/touch/*.json`, `data/sources/`, BACKLOG, `docs/reports/CATALOGUE-AND-CHEAP-SOURCES.md`.
- Mutopia Project full Bach list (399 entries, parsed): https://www.mutopiaproject.org/
- bach-cantatas.com score index and MuseScore page: https://www.bach-cantatas.com/Scores/index.htm
- Search results only (no page opened): OpenScore, Bach Digital, Zenodo 5084914, IMSLP Bach-Gesellschaft, Neue Bach-Ausgabe.
- Not reached: CCARH and KernScores (503), GitHub API for music21 (403), Michigan organ site (403), Bach Digital.
