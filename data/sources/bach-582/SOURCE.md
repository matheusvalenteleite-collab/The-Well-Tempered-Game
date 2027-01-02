# Source: Bach, Passacaglia and Fugue in C minor, BWV 582 (research files; nothing in the game reads them yet)

Fetched 28-30 November 2026 by the second account's research session (docs/research/PASSACAGLIA-582.md).

## The source: Mutopia 741 (LilyPond), `mutopia/741/`

- `bwv582.ly`, typeset by **Urs Metzger** from **Edition Peters 8656** (Griepenkerl and Roitzsch's organ works); Mutopia id
  Mutopia-2006/04/21-741, https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=741 (fetched from
  https://www.mutopiaproject.org/ftp/BachJS/BWV582/bwv582/). **Public domain** (the typesetter's dedication; `bwv582.rdf`).
- One file, the whole work: 292 bars of 3/4 after the opening upbeat (877 quarter-notes). Passacaglia bars 1-168 (the ground
  alone, then 20 variations of 8 bars), "Thema fugatum" bars 169-292. Metzger's comments mark each variation ("% V 1" to
  "% V 20") in every voice.
- Read whole by `tools/touch/lily_json.py` once the byte-order mark at the start is removed (the reader stops on it; the file is
  kept as fetched). Lines: two on each manual staff and one on the pedal (`right/v1`, `right/v2`, `left/v6`, `left/v14`,
  `pedal/v15`), plus a handful of chord notes in their own short voices (about 30 notes). Ornament signs: 16 `\prall`, 3
  `\mordent`; 7 fermatas (bars 285, 291, 292); "Adagio" written in bar 291.

## Cross-checks (independent typesettings)

| file | what | licence | agreement with Metzger |
|---|---|---|---|
| `pdmx/4820047.mxl` (+ metadata) | MuseScore score 4820047 (2017), organ, whole work, from PDMX (Zenodo 10.5281/zenodo.15571083) | CC0 | 98.8-99.4% of each line's notes at the same onset and pitch (pedal 99.4%); differences scattered over about 35 bars |
| `mutopia/1775/` (all its `.ly`, `Passacaglia.rdf`) | Mutopia 1775, **arranged for string quartet** by Carl M. Bolstad (2010) | CC BY 3.0 | octaves set aside (pitch class, same onset): 99.8-100% of each of Metzger's lines is in the quartet, and 99.6% (passacaglia) / 99.9% (fugue) of the quartet's notes are in Metzger; the quartet's 11 extra notes sit in bars 23-24, 112, 130-143 |

Reader note on 1775: its fugue sets `\partial` again at bar 169, which the reader ignores, so its fugue reads one quarter late;
shifted back, it lines up as above.

## Looked at, not kept

- PDMX: two arrangements (accordion duo 5819847, CC0, the passacaglia only; brass quintet 165281, CC0) and a 19-track
  "REVISED" orchestration: not Bach's layout, not needed with two good checks.
- github.com/Buschke/sheet-music: a copy of Mutopia 741. github.com/peterbillam/pjb_arrangements: an arrangement in its
  author's own text format. github.com/nanase/tools: a score rewritten in code. None independent of the above or needed.
- IMSLP: the Bach-Gesellschaft scan (Band 15, 1867) and later editions, as the print to settle the ~35 bars of disagreement.

## Against the old print (2 Jan 2027, D2176)

The Bach-Gesellschaft's Band 15 (pp. 289-301 as printed), from the Internet Archive's scan. What was done (rule D2165):

1. A machine compared the game's notes with PDMX 4820047: 44 bars differed. All 44 were read in the print. The print agrees with
   the game everywhere except at two notes (below); everywhere else the second copy is wrong.
2. All the ornament signs and the two small notes (bars 146, 148) were looked at in the print. They match, except for two trills (below).
3. A sample of bars where the two copies agree was read as well, a little over a tenth of the piece: bars 4, 12, 17, 20, 30, 41, 54,
   58, 72, 73, 75, 110-112, 133, 156, 164, 166, 170, 182, 193, 196, 207, 252, 266, 267, 272, 274, 278, 280, 281, 286, 289. No wrong note.

Corrected:

- Bar 24: the left hand's first chord is C and E flat. The file had the E flat twice and no C.
- Bars 269-270: long trills on the held A flat (right hand) and the held F (left hand). The file has them, written with
  LilyPond's trill-span command, which the reader passed over. The A flat is the alto's (the upper voice rests); the game had it in the soprano.
- Bar 271: the left hand's F is tied over from bar 270, then struck again on the second sixteenth.

Not done: the other bars were not read note by note; no manuscript was consulted (Bach's own does not survive).
