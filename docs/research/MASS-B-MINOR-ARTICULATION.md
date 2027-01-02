# The Mass in B minor: articulation and performance (research and plan)

Research only (1 Dec 2026), for the BACKLOG's high-priority item "the Mass in B minor's articulation and performance" and the
instrument project's articulation workstream (docs/INSTRUMENT-PROJECT.md, D1165). Nothing in `src/` changed; no D-number taken
(the build takes one). Builds on docs/research/MASS-IN-B-MINOR.md (the notes' sources) and D1166/D1169 (how a reading is tried).

## In plain words (for the owner)

- **Bach's own articulation for the first half of the Mass survives, and it is free to read.** In 1733 Bach sent Dresden a set of
  21 performing parts for the Kyrie and Gloria, most of them in his own hand, with many slurs, dots, *piano*/*forte* and
  ornaments that his score does not have. The Dresden library has photographed all 142 pages and marks them public domain. I
  looked at four pages: the violin's Kyrie, the flute's "Et in terra pax" and "Domine Deus", and the first soprano's Kyrie.
  The instruments' parts are full of slurs, mostly over two to four notes. The singers' parts have almost none, because there
  the words do the articulating.
- **The edition the game's notes come from already has many of these marks.** kuwitt's CC0 file follows the 1856 Bach-Gesellschaft
  print. The game reads only its notes, but the file also holds about 6,000 instrumental slurs, about 1,500 staccato dots and
  about 250 *p*/*f* marks. They can be read the way the Art of Fugue's print marks were (D871), with a second copy as a check.
- **The singers need a different method.** No source marks their articulation, so it would come from the Latin itself. A melisma
  (many notes on one syllable) is one connected gesture. A new syllable gets a fresh start. A stressed syllable is held a little
  longer, never made louder. On the synthesizer sounds the sung lines are played today by the organ's table, which ignores the words.
- **One rule needs your ruling.** Bach's parts mark *piano* and *forte*. The game's rule is that loudness is never tied to the
  score; Busoni's dynamics were played as loudness only with your approval. The choice is to play them as loudness, as a change
  of colour (like the two-manual harpsichord decision for BWV 831), or not at all. A second question: the Dresden flute part
  plays the "Domine Deus" in a snapped "Lombard" rhythm, while Bach's later score has even notes. The game follows the later score.
- **First prototype: Kyrie I, on SWITCHED-ON.** You called this sound "super cool" for the Kyrie. It is the first thing a player
  hears, and it has all three layers: the parts' slurs, the words and the fugue's subject. The listening page would have three or
  four short clips (today / the parts' marks / the parts plus the words and beat), plus one page of Bach's violin part to look at.

## 1. The sources for articulation

| Source | What it is | Marks | Free to read? | Seen? |
|---|---|---|---|---|
| **Dresden parts**, D-Dl Mus.2405-D-21 (SLUB Dresden) | The 1733 *Missa* (Kyrie and Gloria, nos. 1-12) as 21 performing parts: S I, S II, A, T, B; violin I (two copies), violin II, viola, violoncello, continuo; flutes 1-2; oboes d'amore/oboes 1-2; bassoon; horn; trumpets 1-2, *principale*; timpani. Mostly in Bach's hand; some by C. P. E. Bach (sopranos), W. F. Bach (violin I), Anna Magdalena (cello) and an anonymous copyist (oboes, continuo). The scribes are given as Wikipedia reports them; I did not check them against the parts. | Many more slurs, dots, *p*/*f* and ornaments than the score (Rifkin, Breitkopf interview 2006). Domine Deus is for one flute in **Lombard rhythm** (seen; Rifkin). | **Yes.** SLUB scans, Public Domain Mark 1.0: https://digital.slub-dresden.de/id278110185 (METS lists the parts by page; 142 images, 3500×5000 px) | Pages 2 (S I, Kyrie I), 40 (Vn I, Kyrie I), 104 (Fl 1, Gloria to Et in terra), 106 (Fl 1, Domine Deus to Qui tollis). |
| **Autograph score**, D-B Mus.ms. Bach P 180 (Staatsbibliothek zu Berlin) | The whole Mass, 1733-1749/50. Kyrie and Gloria are in Bach's later revision. C. P. E. Bach added performance marks after about 1770 (Rifkin). | Fewer marks than the parts. Some are Emanuel's, and only a critical edition separates them from Bach's. | Yes: Bach Digital's scan, also on IMSLP (#310747-#310748, #80351, #80353; pp. 55-56 missing) and a fuller Berlin scan (#437011). | Not opened. Bach Digital returned 503 and its Leipzig mirror is outside this session's network. |
| **Sanctus 1724 parts** | The Sanctus as first performed. | Slurs largely missing from the score (Wolf, *[t]akte* 2/2015). | Not checked. | No. |
| **BGA Band 6** (ed. Julius Rietz, Breitkopf & Härtel 1856) | The first critical edition. kuwitt's file follows it. | Counts below (as kuwitt typed them). | Yes: IMSLP #103364 (306 pp.; p. 139 replaced). Also Eulenburg No. 959 (Rietz's text, #33302-6) and CCARH's typeset BG (CC BY-NC, #24490; check only). | Not opened. Its preface would say which marks Rietz took from the parts. |
| **NBA II/1** (ed. Friedrich Smend, Bärenreiter 1954) | The old Neue Bach-Ausgabe. Rifkin calls it and the BGA "inadequate". | | IMSLP #465397 exists, but D366 allows the NBA only as a private check. | No. |
| **NBA revised edition 1** (ed. Uwe Wolf, Bärenreiter 2010, BA 5935) | Edited from the autograph. The Dresden parts' extra markings and part-writing are printed **in grey** (Wolf 2015). Not "NBA II/1 (Rifkin)": Rifkin's edition is a different one (below). | The best map of Bach's marks against the parts' marks. | Copyright: a private check only (D366). | No. |
| **Rifkin** (Breitkopf & Härtel 2006; critical report pp. 254-73) | The Mass as Bach left it about 1750, kept apart from the 1733 *Missa*; Emanuel's additions removed. | | Copyright: a private check only. | Only his interview (Breitkopf PDF, 2006). |
| **Carus 31.232** (ed. Ulrich Leisinger) | Part I follows **only the Dresden parts** (Wolf 2015). | The parts' marks, edited. | Copyright: a private check only. | No. |

**What the game can lawfully use:** the BGA's marks (public domain), as typed in kuwitt's CC0 file, and Bach's own marks read
by eye from the public-domain scans of the Dresden parts and P 180. The modern editions are used only to check readings privately.

**The marks kuwitt's file holds, per movement** (counted by me from the four `.mxl` files; I = instruments, V = voices; slur
starts; staccato dots; *p*/*f*/*pp*; my script, nothing shipped). These are the BGA's marks as kuwitt typed them, not checked
against the print. A spot check of Kyrie I bars 7-8 against the Dresden violin I part (p. 40) found the slurs over three and four
quavers in the same places. Whether the parts have *more* slurs than the BGA could not be settled by eye from one page.

| No. | Movement | Game sound (D1192) | I slurs | I dots | I *p*/*f* | V slurs | Note |
|---|---|---|---|---|---|---|---|
| 1 | Kyrie I | SWITCHED-ON | 791 | 0 | 6 | 9 | "Largo ed un poco piano" (the parts: "Largo è un poco piano"; seen) |
| 2 | Christe | ORCH & ORGAN | 424 | 222 | 24 | 2 | |
| 3 | Kyrie II | SOLO VOICES | 148 | 0 | 0 | 91 | stile antico |
| 4 | Gloria | CLASSIC CHIP | 2 | 0 | 0 | 2 | almost bare |
| 5 | Et in terra | CLASSIC CHIP | 607 | 0 | 0 | 51 | the parts: slurred pairs (seen) |
| 6 | Laudamus | ORCH & ORGAN | 436 | 95 | 27 (with *pp*) | 1 | violin solo |
| 7 | Gratias | ORCH & ORGAN | 0 | 0 | 0 | 18 | stile antico |
| 8 | Domine Deus | ORCH & ORGAN | 346 | 50 | 24 | 50 | the parts: Lombard pairs, *forte*/*piano* (seen) |
| 9 | Qui tollis | SWITCHED-ON | 341 | 147 | 0 | 27 | "coll'arco e staccato" |
| 10 | Qui sedes | ORCH & ORGAN | 350 | **609** | **90** | 2 | the most marked |
| 11 | Quoniam | ORCH & ORGAN | 186 | 0 | 12 | 15 | 60 trills |
| 12 | Cum Sancto | SID 64 | 441 | 0 | 0 | 7 | |
| 13 | Credo | ORCH & ORGAN | 0 | 0 | 0 | 62 | stile antico |
| 14 | Patrem | SID 64 | 0 | 0 | 0 | 43 | |
| 15 | Et in unum | ORCH & ORGAN | 128 | 110 | 7 | 6 | |
| 16 | Et incarnatus | ORCH & ORGAN | 272 | 116 | 0 | 30 | |
| 17 | Crucifixus | ORCH & ORGAN | 109 | 0 | 0 | 65 | V *p* 4 |
| 18 | Et resurrexit | CLASSIC CHIP | 467 | 153 | 0 | 25 | |
| 19 | Et in Spiritum | ORCH & ORGAN | 475 | 0 | 6 | 1 | |
| 20-21 | Confiteor + Et expecto | ORCH & ORGAN / SID 64 | 42 / 26 | 0 | 0 | 79 / 29 | stile antico, then the Vivace |
| 22 | Sanctus + Pleni (one count) | SWITCHED-ON | 22 | 0 | 0 | 53 | the 1724 parts have more |
| 23 | Osanna | CLASSIC CHIP | 0 | 0 | 8 | 1 | V *p*/*f* 30 (not checked against the print) |
| 24 | Benedictus | ORCH & ORGAN | 152 | 7 | 0 | 21 | |
| 26 | Agnus Dei | ORCH & ORGAN | 214 | 0 | 6 | 36 | |
| 27 | Dona nobis | ORCH & ORGAN | 0 | 0 | 0 | 50 | = Gratias |

## 2. Performance practice

**Scoring and forces.** Rifkin (recording, Nonesuch, early 1980s; *Bach's Choral Ideal*, 2002) and Andrew Parrott (*The
Essential Bach Choir*, Boydell 2000) argue for one singer to a part. Butt's Dunedin Consort recording (Linn CKD354, made Sept
2009, issued 2010) follows them, sopranos doubled in a few trumpet movements (FT review), using Rifkin's 2006 edition. Gardiner,
Herreweghe, Koopman and Suzuki use small choirs. For the game the point is clarity: each line is shaped like a solo line, which
is what the game already does (one line, one sound).

**Articulation, the shared view.** Period performers shape small figures in the surface rather than long crescendos (Schulenberg
1992, quoted in Golomb, "Performance in Theory and in Practice: Helmuth Rilling's Interpretations of Bach's B minor Mass", pp. 77-107,
PDF at arts.tau.ac.il; Golomb's survey of the Mass on record is his Cambridge PhD, 2004, which I could not reach). Golomb traces
even Rilling's move toward "faster tempi, brighter timbres … greater local variety of articulation" under period-instrument
influence (p. 105). The standard study of Bach's own marks is John Butt, *Bach Interpretation: Articulation Marks in Primary
Sources of J. S. Bach* (Cambridge 1990), drawn from over 100 concerted vocal works; his Cambridge Music Handbook *Bach: Mass in
B Minor* (1991) has a chapter on proportions and continuity. George Stauffer's *Bach: The Mass in B Minor* (Schirmer 1997; Yale
2003) has a section on performance practice. I saw only catalogue entries for these, not their text.

**Per-movement prescriptions in print.** Rilling's monograph (*Johann Sebastian Bach's B-Minor Mass*, trans. Gordon Paine,
Princeton: Prestige 1984) gives performance instructions movement by movement. This makes it a text source like Keller or
Bodky for the fugues (D272), though it is not a period-practice book. The quotations below are from Golomb's article:
- Qui tollis: "the nearly static beginning of the theme" (the repeated notes) clearly articulated, *miserere nobis* and
  *deprecationem nostram* "consistently legato" (Rilling 1984: 37). In his later recording: cellos staccato, the violas' quaver
  pairs as "sigh-like legato", the voices "upbeat-to-downbeat".
- Qui sedes: the staccato quavers "definitely detached, but played relatively long" (40).
- The D-major trumpet choruses: fast, light articulation (87 and passim).
- Et expecto: avoid "a gentle legato and the playful informality of a too-short staccato" (114). In the 1999 recording: a
  staccato upbeat, then an accented downbeat sung tenuto ("ex-PE", "et VI-", "resu-RE-cti"). In the game the accent would be a
  longer note, not a louder one.

**Choral melismas.** In older practice the singers "aspirated" each note of a run ("he-he-he", Golomb's note 12). Period choirs
avoid that: the run is one vowel, lightly separated by the beat, and the syllables carry the stress. This is the basis of the
words rule below.

**Stile antico against the galant.** Kyrie II, Gratias/Dona, Credo and Confiteor are *alla breve* (4/2 or 2/2) in the old
church style: a slow half-note pulse, voice-like lines, suspensions joined to their resolutions, little written articulation
(the counts above confirm it). The galant and dance-like movements (Christe, Laudamus, Domine Deus, Qui sedes, Et in
Spiritum, Benedictus) carry most of the printed marks. Little and Jenne's *Dance and the Music of J. S. Bach* (Indiana 1991)
is the source for which dance lies under which movement; I could not check which types they assign.

**Continuo.** Rilling asks that the continuo's own rhythm be heard and that its change be audible where it joins the voices at
cadences (1984: 37; best realised, per Golomb, by Hengelbrock 1996 and Junghänel 2003). Period continuo plays quaver basses a
little apart and joins at cadences, which is what the game's E rule already does (D1164).

**Trumpets and timpani.** Natural trumpets and hard-stick timpani give short, speaking notes: fanfare figures tongued
apart, long notes with a decaying, not held, attack. The synthesized sounds are free here (D1108); on ORCHESTRA & ORGAN the
trumpets are violins (D1092).

**Tempo.** The game's tempi come from recordings (data/tempi/more-bach.json; e.g. Kyrie I ♩ = 66, the fast choruses slower than
the median for the note cap). The tempo words in the sources (Kyrie I's four-bar *Adagio* then *Largo*, Gloria *Vivace*, Et
expecto *Adagio* then *Vivace e Allegro*) and the proportion theories (Butt 1991) are out of scope here. They would be recorded,
not played, as whole-reading.ts already does with tempo words.

Recordings named above other than Butt's are from memory, not re-verified. I listened to none.

## 3. Per-movement plan

**Three routes, all within wtc-reading/2** (no engine change for the prototype; render.cjs's `READING=` plays a file, D1166):

- **P, "the print".** The BGA's slurs, dots and fermatas from kuwitt's file, kept where a second witness agrees (as D871): CCARH's
  BG encoding (a check only), sangerforum's for nos. 3, 4-5 and 7, Mutopia's for no. 11. This needs one tool that reads the
  marks from MusicXML (tools/touch/musicxml.ts reads notes only) and maps kuwitt's parts to the game's voices and doublings.
  Medium effort, once for all 27.
- **D, "the parts".** For nos. 1-12, Bach's 1733 marks read by eye from the Dresden scans to confirm route P and add what the
  BGA lacks. This is the most authoritative route and the most laborious (21 parts; about 1-2 hours a movement). Do it for the
  prototype's opening bars, then decide.
- **W, "the words and the rules".** For the sung lines, computed from the game's own Latin (`lyrics` in more-bach.json): a
  melisma becomes one slur, a new syllable a fresh start, a stressed syllable a little longer. For unmarked notes everywhere,
  D1169's layer: E by the music, S the subject alike at every entry (the Mass pieces have entries), M the beat by length only.
  For the stile antico, the alla-breve pulse (the half note) is the beat M weighs.

*p*/*f* marks are left out of every route until you rule on them (see above).

**How it meets the sounds.** practice.ts plays a sung line by the "sung" table only on VOCAL SYNTH and SOLO VOICES. On
SWITCHED-ON, SID 64 and ORCHESTRA & ORGAN the singers' lines get the organ's (sustaining) table, and on CLASSIC CHIP the
harpsichord's, so the words play no part. Route W gives the synthesized choruses speech: a slur is played as one envelope with
no retrigger, a fresh syllable as a gap and a new attack. A synthesizer could also glide within a slur (D1108 allows it), but
that should be offered only as a separate clip. A side benefit: shorter, articulated notes free voices under the phone's note cap
of 28, which still cuts sung notes in the Osanna, Pleni and Cum Sancto (D1100).

| No. | Character | Route | Difficulty | Order |
|---|---|---|---|---|
| 1 Kyrie I | great lament-fugue, sighs in pairs | P + D + W + S | medium | **1 (prototype)** |
| 5 Et in terra | pastoral, slurred pairs | P (+D) + W | medium | 2 |
| 10 Qui sedes | oboe d'amore aria, 6/8, detached quavers, echo *p*/*f* | P (+D); Rilling's words | low (most marked) | 3 |
| 4 Gloria, 18 Et resurrexit, 23 Osanna | trumpet dances, 3/8 and 3/4 | P where marked, else W + M light; the Gloria is almost bare | medium | 4 |
| 9 Qui tollis | slow chorus, flutes, staccato strings | P + W + Rilling's legato on *miserere* | medium | 5 |
| 12 Cum Sancto, 14 Patrem, 21 Et expecto | driving fugal choruses | W + S + M (few marks); Et expecto's upbeats | medium | 6 |
| 22 Sanctus/Pleni | six voices, triplets | W + S; the 1724 parts' slurs later | medium-high | 7 |
| 3, 7/27, 13, 20 stile antico | white notes, voice-like | W + S + M at the half note | low | 8 |
| 2, 6, 8, 11, 15, 16, 17, 19, 24, 26 arias, duets, Crucifixus | instrument-led | P (+D for 2-11); Domine Deus waits for the Lombard ruling | low-medium each | after |

Priority follows the owner's words: the Kyrie liked on SWITCHED-ON (D1192); Kyrie I is the big choruses' prototype (D1096) and
the movement every player meets first. No other favourite is recorded; the owner was "not the biggest fan of solo voices" (Kyrie
II, 29 Nov).

## 4. First prototype: Kyrie I on SWITCHED-ON

**Why Kyrie I:** the sound the owner liked for it; the first and most exposed movement; 791 printed instrumental slurs (BGA) and
the Dresden violin I part already seen to carry them; simple, repeated words; a fugue with known entries (the subject from
Oboe d'amore I bar 5, more-bach.ts), so every layer can be heard.

**Work (tools and docs only):** read kuwitt's marks for no. 1 with CCARH's encoding as the second witness, mapped to the 13 game
voices. Check bars 1-40 of the violin I, oboe d'amore I and soprano I parts against the Dresden scans and note every difference.
Compute the words' slurs for the five sung lines. Write the result as wtc-reading/2 files under docs/wtc/readings/mass/, outside
the game's readings, as D1166 did.

**The listening page** (workshop/listening/mass-kyrie-articulation/, linked from the waiting-for-your-ear page). Two passages: bars 1-12
(the Adagio and the instruments' fugue opening) and bars 28-40 (the tenor's and alto's entries with the words). Each is rendered
on SWITCHED-ON at the game's tempo, in the phone mix with headphones noted (the project's rule), at matched loudness:
- **A** today.
- **B** the print and the parts: instruments' slurs and dots only.
- **C** B + the words for the singers + E/S/M for unmarked notes.
- **D** C on ORCHESTRA & ORGAN, to hear whether the gain belongs to the music or the sound.
- One picture: the Dresden violin I part's first lines (public domain), with a sentence on what the marks mean.

The questions on the page: which of A-C, the *p*/*f* ruling, and whether to go on with Et in terra pax next.

## Not seen, not verified

Bach Digital (503; its Leipzig mirror is outside the network); P 180 itself; the BGA scan and its preface; the 1724 Sanctus
parts; any modern edition (copyright; D366); Butt's, Stauffer's, Rifkin's and Little and Jenne's books and Golomb's PhD
(blocked); any recording. Only four of the 142 Dresden pages were viewed. kuwitt's mark counts are not checked against the
print. Scans viewed are kept outside the repository.
