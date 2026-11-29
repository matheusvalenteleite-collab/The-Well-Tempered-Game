# P5a'': other completions, for the owner's listening (X19)

29 November 2026. The owner asked for research on other completions, to get more ideas and examples to judge by
ear. Three kinds of material came out of it: completions played in our sound from their own notes (the page below),
recordings the owner can hear directly, and scores worth reading or transcribing next.

## 1. The page: Riemann's ending in our sound

`data/xiv/listen3/index.html`, published privately: https://claude.ai/artifact/Wv82fjwqoALTWBmCX9TMDB. Written by `tools/xiv/listen3.ts` from Riemann's MusicXML (the owner's Drive; IMSLP 1026913,
retyped by Ryoichi Kazumi, CC BY 4.0; not committed, X2). Every voice as he wrote it, free voices included; subjects
coloured where the finder recognises them. Same organ sound and tempi as P5a; 0.8 of P5a's level, since a completer's
chords can exceed four notes. Test: `test/xiv-listen3.test.ts`.

| clip | what | voices top to bottom at the combination |
|---|---|---|
| R0 | his whole ending, 240-288 (about 2 minutes), after his own 233-239 | |
| R1 | 255: the theme on top, entering first, S2 with its head rewritten | M / S2 / S3 / S1 |
| R2 | 261: the theme in the tenor | S2 / S1 / M / S3 |
| R3 | 269: the theme in the bass, in G minor | S3 / S1 / S2 / M |
| R4 | 279: the theme in the tenor, D minor, to his final cadence | S3 / S1 / M / S2 |

Riemann's file has a half-bar pickup; times are aligned to the fragment's bar numbers (checked: bars 200-239 agree
with the fragment except written-out ornaments, ties and his own join in 238-239).

**What Riemann and Nottebohm share:** both bring the theme in **first, alone, at the bar line**, the others following
at Bach's distances; neither keeps all four entries close together as C1's search did. Riemann also rewrites S2's
opening as a stepwise descent so that it can start with the theme.

## 2. Recordings the owner can hear directly (checked at a catalogue or review)

| completion | recording | checked at |
|---|---|---|
| Tovey (1931) | Roth Quartet, 1934-35, with Tovey himself playing his completion on the piano (Divine Art) | MusicWeb International review; the Wikipedia discography |
| Tovey | Delmé Quartet, arr. Robert Simpson, "unfinished and completed following Tovey's version" | Wikipedia discography; Gramophone review |
| Walcha (1967) | Walcha's own stereo Archiv cycle, with his completion | Wikipedia (Walcha) |
| Walcha | George Ritchie, organ (Richards Fowkes op. 14), the Art of Fugue ending with Walcha's completion | fuguestatefilms.co.uk; bach-cantatas.com |
| Moroney (1985) | Davitt Moroney, harpsichord, Harmonia Mundi HMC 1169/70, reissued HMG 501169.70: with his completion | Harmonia Mundi booklet; Gramophone; Classics Today |
| Göncz | Zsigmond Szathmáry, organ, RCA VCC-31076 (2004) | `completions.md` (L1') |
| Rogg | Lionel Rogg's new completion (2020), replacing his 1968 one | Pipedreams programme listing 1636 |
| Ferguson, Escaich | Michael Ferguson's completion (Birolius); Thierry Escaich's (commissioned by Kohn) | Pipedreams listing 1636 |
| Busoni | *Fantasia contrappuntistica* (many piano recordings): a free work around the fragment, not a completion | IMSLP; MusicWeb |

The labels and timings were not checked track by track; the owner finds them on a streaming service by these names.

## 3. Scores: in hand, or for the owner to fetch

| completion | status | idea worth noting |
|---|---|---|
| Riemann | in hand (MusicXML): on the page | theme first; S2's head rewritten |
| Nottebohm | read (`literature/nottebohm.md`): page P5a' | theme first; augmentation; strettos |
| **Billeter** (*Bach-Jahrbuch* 2001, pp. 23-53, open access) | downloaded; his completion is printed on pp. 48-49, about 40 bars from 239, plus structural diagrams; **not yet transcribed** | **a short ending that combines all four subjects**, within the room the autograph's last leaf allows (p. 48). `completions.md` had him as a triple fugue on the blog's word: corrected |
| **Martin** (*Bach-Jahrbuch* 1940-48, pp. 36-82, open access) | downloaded; two complete **triple-fugue** endings (51 and 40 bars) in many score pages; not transcribed | the only two worked-out triple-fugue endings in hand: **models for track A** |
| **Jung** (2023, his own PDF) | downloaded (clean engraving); Contrapunctus 14 left as a fragment, then **a separate quadruple fugue, "Contrapunctus 15"** (pp. 17-25) | a four-subject fugue on the three subjects and the main theme, written as a fugue of its own |
| **Göncz** | typeset after Göncz by Hideo Kamioka on IMSLP (2020) (`completions.md`); Carus 18.018 in print | the "permutational matrix": each voice takes each subject once |
| **Tovey**, *Invertible Fugue on Four Subjects* | IMSLP, two PDFs ("Rectus" #1009432, "Inversus" #1009433), behind IMSLP's human check | Tovey's demonstration that the four combine invertibly; the core of his completion |
| Tovey's completion | the owner's Drive holds only the Sibelius file (unreadable here); the PDF is IMSLP #491623 | |

## 4. What blocked a fuller page

- **Transcription.** Billeter's, Martin's and Jung's scores are images: no notes can be read from them by program
  here. An optical music reader (`oemer`, open source) was installed in the scratch area, but running it was refused by
  the session's permission system (it downloads and runs a model), and was not attempted again. With the owner's
  permission it could read Jung's clean engraving well; the scans of Martin and Billeter less well. By eye, a 40-bar
  four-voice passage is about 500 notes: possible for Billeter's short ending, with the subject finder to check the
  subjects, but the free voices could only be checked by ear.
- **IMSLP's human check** guards Tovey's and Göncz's files: the owner fetches them, as with Nottebohm.
- **Copyright.** Billeter (2001), Jung (2023) and Göncz are in copyright: renderings of them would stay out of the
  repository (private listening only).

## 5. The owner's IMSLP downloads (29 Nov 2026): what came of them

All six PDFs are on the owner's Drive ("Saved from Chrome"); none is committed. They are **vector** scores (exported
from Sibelius or Finale), so their notes can be read exactly from the file without optical recognition:
`tools/xiv/vecread.py` (pdfminer; noteheads, clefs, accidentals, flags and rests are font glyphs, staff lines, stems,
bar lines and beams vector shapes) and `tools/xiv/vecread_check.py`, which checks a reading against Bach's bars 1-239
(every one of these scores prints them before its own ending).

| file | result |
|---|---|
| **Göncz**, typeset by Hideo Kamioka for flute quartet (IMSLP 646382) | **read.** Kamioka transposes up a fifth (the alto flute a further fourth) and moves some lines by an octave; transposed back, Bach's bars come out **99.0 % right in onset, voice and pitch class** (2595 of 2620 notes). Octaves rebuilt by a voice-leading rule, checked on Bach's bars: 96.2 % in the right octave. **Page, private (in copyright, not committed):** https://claude.ai/artifact/AdgGB6KkihAumywEDvmKGo: G0 his whole ending (240-329), G1-G4 his four quadruple combinations (268, 275, 282, 289: the theme on top, in the bass, the tenor, the alto in turn, his "permutational matrix"), G5 his last (312 to the end). |
| **Tovey's completion**, Frykman's typesetting (IMSLP 509563), keyboard score | **read (29 Nov 2026, second pass):** the reader now handles the keyboard layout (stems found where the font's advance width overshoots the drawn head; beams told apart from another voice's beam crossing the stem; ties drawn as flat curves; accidentals touching their heads or stacked in chords; heads shared by two voices; whole notes and rests placed in whichever line fills the bar; the four voices separated by stem direction and staff, then by smallest leaps). Bach's bars: **98.5 % right voice-blind, 95.5 % in the right voice** (was 66 %); Göncz's reading unchanged (99.0 % in pitch class). Facts (not notes) in `data/xiv/completions/tovey.json`. **Page, private (CC BY-NC, not committed):** https://claude.ai/artifact/N7ZtLsLhvRJ9KJrN2upkud: T0 his whole ending (240-317), T1-T5 his five quadruple combinations (263, 271, 280, 290, 306). |
| Tovey, *Invertible Fugue on Four Subjects* (rectus, inversus) | read (string-quartet layout, 3/2), but the subject finder finds none of Contrapunctus 14's subjects in it: Tovey's own separate finale on other subjects (the Obituary's "last fugue"), not a completion of this one. Set aside. |
| Muratt's completion (2017, public domain), keyboard score | not attempted (the same keyboard difficulty as Tovey's). |
| Rechtsteiner, *Alles geordnet mit Maß, Zahl und Gewicht* (study, 120 pp.) | downloaded; not yet read (his 372-bar plan). |

**What Göncz shows, for the plan:** like Nottebohm and Riemann, he brings the theme in **on the bar line, the second
subject a beat later**; his four quadruple combinations come at regular seven-bar intervals, rotating the theme
through all four voices, after triple combinations at 240, 252 and 260.

**What Tovey shows** (`data/xiv/completions/tovey.json`): he labels every combination in the print by its kind of
invertible counterpoint: Bach's 233 "Orig Rectus"; 240 "12th Rectus" and 251 "12th Inversus" (the triple at the
twelfth, upright and inverted); then **five quadruple combinations**, 263 "Orig. Inversus" (all four inverted, the theme
in the alto), 271 "12th Rectus" (the theme in the bass), 280 "12th Inversus" (all inverted, the theme in the tenor), 290
and 306 "Orig. Rectus" (the theme in the tenor, then on top). As with Nottebohm, Riemann and Göncz, **the theme enters
first, on the bar line, and the second subject a beat later**. His inversions are diatonic, so the subject finder had to
be widened for the inverted theme (from bar 240 only); it still misses a few subjects at the twelfth (S1 and S3 at 240 and
271, S3 at 251, S1 at 290, S2 at 306), which play uncoloured on the page. Bar 316 (thirty-seconds against chords) is the
likeliest place for a misread note.
