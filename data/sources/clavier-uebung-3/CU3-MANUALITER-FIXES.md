# The ten manualiter settings (BWV 672-675, 679, 681, 683, 685, 687, 689): what was read, and what was settled by the Bach-Gesellschaft print (D1160)

Pieces and their places in the 1739 book (the game numbers them by place: Prelude 1, 669-671 = 2-4, **672 = 5, 673 = 6, 674 = 7, 675 = 8**, 676 = 9, 677 = 10, 678 = 11,
**679 = 12**, 680 = 13, **681 = 14**, 682 = 15, **683 = 16**, 684 = 17, **685 = 18**, 686 = 19, **687 = 20**, 688 = 21, **689 = 22**, the Duets 23-26, the fugue 27).

Print: Bach-Gesellschaft Band 3 (1853), https://archive.org/download/bach-gesellschaft-ausgabe/BGA%20Band%2003.pdf. Page = PDF page − 16: 672-674 pp. 194-196 (PDF 210-212),
675 pp. 197-198, 679 p. 210, 681 p. 216 (PDF 232), 683 p. 223, 685 p. 228 (PDF 244), 687 pp. 232-233, 689 pp. 239-241 (PDF 255-257). Pages rendered at 200-320 dpi.

## Notes: the Mutopia pieces (672, 673, 674, 675, 679, 681, 683, 687)

Urs Metzger's LilyPond from Edition Peters 8660-8662 (687: Wolfram's Bach-Album), kept as fetched, read by `tools/touch/lily_json.py --as-written` as 676 and 677 are. Each
file's own MIDI agrees with its LilyPond note for note (99-100%, same typesetter: this checks the reader, not the notes). 675's CC0 PDMX witness (5897641) agreed
96-99% in pitch order (D1131 research); no note of the Mutopia files was changed.

**675 and 687: the printed repeat, read once through, the second ending.** The reader's `\repeat volta 1` with two alternatives plays the **second** ending (checked:
675's bar after the repeat is "a8 f" in the soprano, A3 F3; the first ending's figure "a8 f f'4 g / a4. b16 c ..." is not there; 687's alto has "ais8 fis' d g", not the first
ending's single quaver and rests), and the notes after it come out in the right octave (read as a second-ending-only text they would have been an octave off: LilyPond counts
the relative octaves through the first ending). Nothing is repeated, as the owner ruled for the repeat (D1078 (4): it is the player's choice; REPEAT is developer-only, and the
two endings are steps R1-R3, not built), so the game's bars run 1-48 (675) and 1-74 (687) without the first ending; no `repeats` data is written for them (with the developer switch on,
the button would replay the second ending's notes, not the first's).

**Voices.** Streams the reader names are lines, given in order top to bottom (`lyVoices`): 675 the soprano as two streams (a bar where it plays two voices, `upper/v1|upper/v2`),
the alto (the hymn, `upper/v4`), the bass; 687 the soprano (the hymn) `upper/v1|upper/v4` (v4 is its free continuation after the hymn), the alto `upper/v2|upper/v3`, the tenor
`lower/v5|lower/v6`, the bass `lower/v10`; the last bars' chord tones and 681's chord bars are the band's notes of the line they belong to (D363: `lyAside`). Hymn voices (675's alto,
683's and 687's soprano) are not offered to the player; every other line is.

Signs. 672's one sign (bar 7, soprano B4, the short wavy line W) read in the print at 320 dpi: it is there, on the same note. 673's and 674's pages were looked through: no sign.
**Not re-read against the print (open):** 675's four marks (two appoggiaturas, a W, a mordent), 681's ten signs (its mordents, two Trillo und Mordant, W, T) as Peters
typeset them; the pages of 679, 683 and 687 were not looked through for signs the Mutopia file lacks (676 had several, D1143).

## Notes: 685 and 689 (the Wikimedia Commons MIDI, `commons-midi/Organ-BWV685.mid`, `Organ-BWV689.mid`)

Step-entered, 384 ticks to the quarter, **each line copied at other octaves** (685: tracks 1-3 soprano, 4-6 alto, 7-9 bass, each group an octave pair at the same pitch and an
octave below; 689: four such groups, tracks 1-3 soprano, 4-6 alto, 7-9 tenor, 10-12 bass). One track of each group is read (`midiTracks`), the pair-first one: its range then
agrees with the manual compass (the lowest bass note of 689 is C2). Not verified on Commons itself (the licence, the maker): the file's own record says public domain.
685 opens with an upbeat of one quarter, as the print has it (`midiPartial: 1`, bar 0); 689 has none. 689 is in F minor (spelled with A♭ and D♭: `midiSpell`); 685 in D (no key signature).

**What the print settled in 685 (all six systems compared at 200 dpi; bars 1, 3, 4, 5, 7, 12, 21, 24, 26 and 27 at 320 dpi):**
- *Six trills.* The MIDI plays each of the print's six short-trill signs (the small wavy line over a minim, bars 1, 3, 5, 7, 21 and 24) written out as 16 notes (two quarters: an
  approach, the shake, a termination). The game adds no notes (the owner's rule): each is the plain **minim again with the sign W** (the main note the lower note of the shake: A4,
  B4 in the soprano; E3, C♯3, G3 in the bass; B3 in the alto). The MIDI also had a **C♯2 in bar 7, an octave low** (the termination), which the fold removes.
- *The appoggiatura of bar 12* (a small note G5 before the dotted crotchet A5): the MIDI plays it as a sixteenth taken from the A5; the A5 is a dotted crotchet again and the grace a sign (Q, the long
  appoggiatura of the game, as a printed small note is read: C. P. E. Bach, Quantz; the MIDI's length is not the print's).
- *The last note of the bass:* the print has **A2** in the last bar (A3 is the alto's, written in the bass staff, and the soprano's C♯4); the MIDI had **A3**, an octave up (the line's last
  leap was E2-A3, caught by the tool that lists every octave leap). The final chord is three minims (C♯4, A3, A2) with a fermata, as printed.
- *Ties:* the MIDI has them merged into one longer note (a printed tie is one struck note, as the game plays it): bar 12's A4 into bar 13, bar 14's D4 and so on. Seen and matching.
- *Octave leaps:* the tool listed every leap of an octave or more inside one line (685: eight places). Read in the print and **real**: bar 4 (soprano G4-G5 under a rising beam, and the
  D4 in the beamed group, 320 dpi) and bar 20 (bass A2-B♭3). The last one (bar 27) was the error above. **Not individually read:** the alto's A4-A3 at bars 10 and 16 and the bass's E2-E3
  at bar 18.
- Everything else compared by contour, rhythm and accidentals system by system: no other difference seen. **Not proven note by note.**

**What the print settled in 689 (only the places named were looked at):**
- *Bar 15, the bass:* the print has a crotchet C3 (tied from the minim of bar 14) then **C3 on beat 2 and F3 G3 A♭3 G3**; the MIDI had two quavers C2, C3 where the crotchet is and F3 for
  the last G3. Both put as printed. (The octave-leap tool had flagged it: C3-C2-C3.)
- *The last bar:* the print ends on a **chord of crotchets** (F5, C5 and A♮4 above, F2 below), then a crotchet rest and a minim rest; the MIDI holds it as a semibreve. The chord is a crotchet
  (the piece ends on it, 265 quarters). The tenor's F3 held from bar 62 is tied to the chord's crotchet, not to the end of the bar.
- *Octave leaps:* thirteen listed (the tool: 689 has them in 13 places inside one line); read in the print and **real**: bar 32 (the bass E♭2-E♭3), bar 35 (F3-F2), bar 41 (C4-C3),
  bar 52 (G4-G5, with its steep beam), bar 53 (C4-C5); bar 15's was the error above. **Not individually read:** bars 23 (alto B♭4-B♭3), 34 (tenor D♭4-D♭3), 37 (soprano F4-F5), 46 (bass A♭3-A♭2),
  47 (bass E♭2-E♭3, as bar 32's figure) and 52's and 53's neighbours; 66-67's soprano (below).
- *Bar 66:* the print shows eight beamed pairs of two lines in the upper staff and a tied whole note F3 in the bass (two voices on a unison); the MIDI has the soprano track holding
  a minim and a crotchet while a second line of quavers (made the soprano's band-only note by the splitter) runs under them. **Not settled: the print's lines in bar 66 may be assigned
  to the wrong tracks.** The notes sounded are the MIDI's.
- Everything else of 689 was **not read against the print** beyond the contour of bars 1-17 (systems 1-4 compared with the dump at 200 dpi: structure, entries, rests, accidentals and the
  subject's octave placement as the MIDI gives it). **689 is the least-checked piece.** Hear it and look at it before trusting any single bar.

Signs: the MIDI has none; the print's signs of 689 and of 685 beyond the six trills were looked for in the systems seen (none in the bars of 689 viewed).

## Registration, levels, tempi

PIPE ORGAN, registration B (D1149): the flutes on every moving line, a hymn in one voice on the Principal 8′ (675's alto, 683's and 687's soprano; the Principal 0.8 for 683 and 687: a
2 dB trim), the bass on the manual's flute raised until it sat within 6 LU of the loudest line on the phone model (D645): measured with the Schübler harness (data/sources/schuebler/listening/
render.cjs `solo` clips, phone model of measure.py): **672 5.4, 673 5.4, 674 5.3, 675 5.3, 679 5.3, 681 5.4, 683 5.2, 685 5.3, 687 5.4, 689 5.3 LU** (first 50-90 s of each piece, the gaps before the raise:
8.6, 8.6, 9.1, 7.5, 9.2, 6.7, 11.7, 9.1, 13.1, 10.5). The bass levels (×1.17 to ×1.95) are in `presets.ts`. Tempi editorial, `tools/tempi/more-bach.ts`.

Listening page: `workshop/listening/cu3-manualiter/` (clips from `listening/clips-manualiter.json` rendered with the Schübler harness: the Clavier-Übung III harness `listening/render.cjs` stopped
working on 30 Nov/1 Dec with "not on the organ: chamberOrgan pianoSampled" even for 676 and 677's own jobs: not looked into).

## 684, 686, 688 (D1203) and 689's bar 66, closed (1 Dec 2026)

Sources: Commons MIDI `commons-midi/Organ-BWV684.mid`, `686`, `688` (listed public domain, not verified on Commons), read against the Bach-Gesellschaft print (same PDF as above:
684 pp. 224-227 = PDF 240-243, 686 pp. 229-231 = PDF 245-247, 688 pp. 234-237 = PDF 250-254). Reader options used (tools/touch/more-bach.ts): `midiTracks` (the copy at the print's octave, chosen from the
clefs and staff lines of the first bars: 684 tracks [0, 3, 7, 9], 686 [0-5], 688 [1, 4, 7] with the upper line moved up an octave, `midiShift`: the file has no copy at its octave), `midiCut`
(684's dal segno and 686's repeat read once, the second ending), `midiKeepOrder`, `midiSpell` (684 in C minor, 686 in E minor).
- 686's two passes differ at bar 17 (the first strikes the tied F5 twice); the print ties it (read at 400 dpi): the second pass is kept. 684's two passes are identical (checked bar by bar).
- 688's last chord: the file rolls it as three thirty-seconds and holds it; the print has a crotchet chord D4 F♯4 A4 D5 over D2 and two crotchet rests: put as printed.
- Signs: every page of the three looked through at 170 dpi: none (the small hooks are quavers tied across a system break; 688's mark in bar 5 is a sharp). So there are none to play.
- Compared note against print: bars 1-8 of each (688's bar 30, the left hand in the treble clef, too) and the last systems of 684 and 686; the rest by contour only.
- **689 bar 66, closed:** the print has three lines in the upper staff (a top line C♯/D♭5, E♭5, a minim F5, a crotchet E♮5; two lines of quavers under it) and a tied whole F3 below: the MIDI's second line of quavers
  sits in the alto's track and is made the band's note of the alto by the splitter. The notes sounded are the print's (checked by contour); only the line the second quavers belong to (the tenor's) is not kept.
- Still open (blocked): the prelude's bars 95-110 (BG p. 178 missing from archive.org's scan; IMSLP's 1739 print and other scans sit behind a bot check this session cannot pass) and 676's bar 17 mark and bars 65/102's strokes.
