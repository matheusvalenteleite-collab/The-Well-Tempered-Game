# The Mass in B minor's readings (D1189 for Kyrie I; D1309: every movement, played by CAPELLA's sounds in the trial)

The plan is docs/research/MASS-B-MINOR-ARTICULATION.md. This folder sits outside `print/`, `busoni/` and `period/`, so
tools/touch/readings.ts does not read it, and no sound but CAPELLA's plays it. **D1309:** every movement's `-words.json` is converted
into data/touch/capella-readings.json (`node tools/touch/listening-session/capella-readings.cjs`), which the game fetches and plays only
on CAPELLA, CAPELLA CHOIR and CAPELLA 440 (src/touch/capella-readings.ts). Kyrie I's and Cum Sancto's files were written by `mass-print.py`
(`python3 -I tools/touch/listening-session/mass-print.py <01|12> <CCARH folder> [output folder]`); the other 25 by `mass-print-all.py`
(`python3 -I tools/touch/listening-session/mass-print-all.py <CCARH bg/vocal/0232/stage2> [ids...]`), which reproduces the first two exactly.
Each `-print.json` lists, per line, the CCARH part it was checked against and how many of its onsets agree (`lines`). Renders can still
inject a file (tools/touch/listening-session/render.cjs `READING=`).

## Kyrie I (bwv232-01)

**`bwv232-01-print.json`: the print.** These are the Bach-Gesellschaft's marks (BG 6, ed. Rietz, 1856), read the way D871 read
the Art of Fugue: a mark is kept only where two transcriptions of the print agree at the same note. The first transcription is
kuwitt's CC0 MusicXML, the game's own source. The second is CCARH's MuseData encoding (S. Rasmussen, 1994;
bitbucket.org/musedata/bach `bg/vocal/0232/stage2/01/01-14`). The CCARH data is rights-reserved: it was used as a check only,
and is not kept here.
- **Slurs.** kuwitt has 627 and CCARH 626. They agree on 625 at both ends. Three are left out because only one transcription
  has them: Oboe d'amore I in bar 2, Oboe d'amore II in bar 9, and the viola in bar 29. Of the 625, 7 span a single note of the
  game's line (tied notes the game plays as one), so they have nothing to play. **618 are kept**: 609 in the instruments and 9
  in the voices. Together they cover 1,491 of the movement's 7,577 notes.
- **Staccato dots:** none in either transcription. **Fermatas:** the final one in all 13 lines.
- ***p* and *f*:** six marks, the same in both transcriptions. The oboes d'amore have *p* at bar 30, beat 2, where the tenor
  enters. Oboe d'amore II has *f* at bar 48 and Oboe d'amore I at bar 50. Violin II has *f* at bar 48 and Violin I at bar 50,
  where the strings return. They are played under the owner's ruling (1 Dec 2026): modest, terraced levels, as Busoni's printed
  levels are played (whole-reading.ts; on a phone at ×0.65). Before a voice's first printed level, it plays mf (D404). On
  SWITCHED-ON a level is mostly a change of tone (sound.ts toneAll); on ORCHESTRA & ORGAN it is a change of loudness. The levels
  follow the score only, never what the player does.
- **"Largo ed un poco piano"** (bar 5) is recorded as a tempo word and not played as a level, because *piano* here may mean
  "softly" or "gently". The game plays the movement at ♩ = 66 throughout; the Adagio's slower map is developer-only (D1083).

**Kuwitt and CCARH are not fully independent.** Their slur counts match part by part, and kuwitt may have started from CCARH's
data (data/sources/mass-b-minor/SOURCE.md). The BGA scan itself (IMSLP #103364) sits behind IMSLP's human check and was not
opened.

**Checked against Bach's own Dresden parts** (D-Dl Mus.2405-D-21, SLUB, Public Domain Mark 1.0,
https://digital.slub-dresden.de/id278110185; four pages viewed, read by eye):
- **Violino 1** (p. 40), bars 1-13. Every BGA slur in these bars is in the part at the same notes: bar 4's four sixteenth-note
  pairs, bar 7's slur over notes 2-4, bar 8's slur over four eighths, and bars 12-13's slurs over notes 2-3 and 2-4. The part
  has one slur more, probably over the F♯-A♯ eighths at the start of bar 9 (perhaps a second one later in that bar). The print
  lacks it, so it was not added. The heading is "Kyrie. adagio" and "Largo è un poco piano". The part rests 19 bars (bars
  31-49), as the print does, and re-enters marked "Forte", which is the print's *f* at bar 50.
- **Hautbois d'Amour 1** (p. 115): "piano" and "Forte" are written out in the passages where the print has *p* (bar 30, the
  voices' entry) and *f* (bar 50). The heading is "Largo" only. The bars were not counted note by note.
- Not checked: the other 19 parts, and every bar after 13 of the violin part. Route D of the study ("the parts") remains to be done.

**`bwv232-01-words.json`: the print and the words** (a trial: no edition prints it). The file holds the print's marks, plus every
melisma of the five sung lines joined as one gesture. That is 369 melismas (1,012 notes joined), taken from the game's own Latin
underlay (`lyrics` in data/touch/more-bach.json, kuwitt's). Each melisma is a legato rule over its notes except the last. The
rest of the words rule lives in the band's articulation layer (src/touch/music-articulation.ts `words`, injected by render.cjs
`ARTIC=subject,metre,words`). The last note of a syllable, before a new syllable, is a fresh start: released like a leap (15%,
at most a sixteenth), or by a quarter where the pitch repeats. A stressed syllable's note is released half as much (KY-ri-e,
e-LE-i-son, e-LEI-son, by the Latin rule in `latinStress`). D1169's beat (M) applies on top. These are lengths only, never
loudness. On the instruments the same layer gives D1169's S and M for the notes the print leaves unmarked.

## Cum Sancto Spiritu (bwv232-12)

`bwv232-12-print.json` and `bwv232-12-words.json`, made by `mass-print.py 12` the same way as Kyrie I's (kuwitt's measures 916-1043,
the game's 15 lines and only the layers it plays; CCARH's MuseData as the check: its folder `stage2/11`, since CCARH numbers the Credo as 12).
Bars and ticks are the game's (bar 1 = the piece's first bar, 3/4, 1920 ticks to the quarter); every slur ends on a note onset of its voice.
- **Slurs:** kuwitt 261, CCARH 260, agreed 259, all 259 kept (none spans a single tied note). Three left out for
  disagreeing: Tromba I in bar 9 (kuwitt's slur starts on beat 2, CCARH's on beat 1.5, both end at beat 3.5) and Violino II in bar 103 (only kuwitt).
- **Fermatas:** the last chord in all 15 lines. **Staccato dots:** none. ***p* and *f*:** none in either transcription.
- **Tempo word:** "Vivace" (CCARH's header; kuwitt has none), recorded only.
- **Words:** 211 melismas joined, 1,681 notes, over the five sung lines (1,160 syllables).
- Kuwitt and CCARH are not independent (see above); the Dresden parts were not looked at for this movement.
