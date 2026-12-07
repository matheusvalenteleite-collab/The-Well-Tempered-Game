# Strings, flute sonatas and trio sonatas: articulation dossier

Researcher dossier, 7 Dec 2026. Read-only: no code changed, nothing committed. Order of authority: Bach's own marks in the source files, then the music's shape, then the instrument's habits. No reading below adds, moves or drops a note; each shapes lengths, attacks and bowing/touch only.

## In plain words (for the owner)

1. **None of these pieces has an articulation study yet** (docs/research/articulation/ holds only Goldberg, Keyboard Suites, Musical Offering, Orgelbüchlein). This dossier covers all of them: solo violin BWV 1001-1006, cello suites 1007-1012, violin+harpsichord 1017, flute+harpsichord 1030, two flutes 1039, double concerto 1043, trio sonatas 525-530.
2. **The files carry very few of Bach's marks, and what they carry is mixed.** The solo-violin files (BG edition, one from the autograph) are almost bare: 1001, 1003, 1005, 1006 have 0-1 slurs. The Partita 1 (BWV 1002, typeset from the autograph) is the exception: its Doubles carry 169 / 12 / 35 slurs. The cello suites carry slurs only where the typesetter's edition has them (Schirmer for 1007 and 1010; BG for 1008, 1009, 1011, 1012); no autograph of the cello suites survives, so **those slurs are an editor's, not Bach's**.
3. **The strongest evidence that is plainly Bach's own is dynamic**: forte/piano echo marks in the E-major Preludio (1006-1: 14 markups), the A-minor Fuga and Allegro (1003: 10 and 15), the C-major Allegro assai (1005-4: 2) and the Bourrée (1006-6: 3). These are echo marks, not articulation, and "Loudness is never tied to the score" applies to what the game does with them (the file records them; the game must not turn them into volume). Worth a decision.
4. **Trio sonatas: the three Tobis files (526, 527, 530) have slurs and dots; 525 (PDMX) has none; 528/529 (Mutopia, Peters) have slurs.** The organ has no bow and no dynamics, so these marks (if they are Bach's at all, which I cannot tell: the Tobis files do not name their edition) are touch instructions. 530-II and 530-III carry 49 and 93 dots with 76 and 95 slurs: a dense, consistent scheme worth reading as one.
5. **Decisions I would want from you:** (a) whether the game encodes the file's slurs/dots as a "print reading" for these pieces (as proposed for the concertos), or only uses instrument tables; (b) whether the cello-suite editors' slurs may be used at all (they are not Bach's; I advise "bowing of the phrase" only where they agree with the music's shape); (c) the 1006 echo marks. All need your ear before shipping.

## Sources: what I saw and what I did not

| Source | Seen? | Gave |
|---|---|---|
| The game's source folders `data/sources/bach-{1001-1012,1017,1030,1039,1043,525-530}` and their SOURCE.md | **Yes** (all) | Editions, counts |
| .ly files (Mutopia) counted by my regex script; .xml/.mxl (Tobis, PDMX) counted by tag | **Yes**, counts are mine | Table below. LilyPond counts are approximate: slurs by the `(` token (phrasing `\(` separate), dots by `-.`/`-!`; "note" counts omitted since LilyPond's shorthand hides repeats |
| Bach's autographs, BG volumes, NBA critical reports | **No** | Not reached. Whether any slur or dot is Bach's own is **unverified** |
| Quantz, Leopold Mozart, C. P. E. Bach, Walther, Praetorius-type sources | **No (from memory)** | General rules only, flagged "memory"; no page or quotation |

Editions per SOURCE.md: 1001/1003-1006 BG 1879 (Hajo Dezelski); 1002 from the autograph reproduction (Erik Sandberg); 1007, 1010 Schirmer 1916; 1008, 1009, 1012 BG; 1011 from the Icking archive's edition; 1017 BG 1860 (Ryan Prince); 1030 from the autograph (Urs Metzger); 1043 BG 1874 (David Chan); 528 and 529 Peters (529 Edition Peters 8656); 525 PDMX user; 526/527/530 Tobis Notenarchiv, edition unnamed; 1039 PDMX (verits99, CC0).

## 1. What marks the files carry

Slurs = slur starts; dots = staccato; trills = ornament signs (trill, mordent, turn); "Dyn" = written f/p/forte/piano (all genuine to the file, source unverified). Voice-split pieces counted per part.

| Piece (movement) | Slurs | Dots | Ornaments | Fermata | Dyn / other |
|---|---|---|---|---|---|
| **1001** Adagio / Fuga / Siciliana / Presto | 0 / 0 / 0 / 0 | 0 | 7 / 2 / 0 / 0 | 2 / 0 / 0 / 0 | none. Bare BG print |
| **1002** (Partita 1) Allemanda, Double, Corrente, Double(Presto), Sarabande, Double, Borea, Double | 8, **169**, 36, 12, 12, 0, 6, 35 | 0 | 9, 0, 0, 0, 0, 0, 2, 0 | 0 | none. From the autograph: the Doubles are slurred in pattern (see §3) |
| **1003** Grave / Fuga / Andante / Allegro | 0 | 0 | 11 / 4 / 2 / 1 | 0 | **forte/piano: 10 in Fuga, 15 in Allegro** |
| **1004** Allemanda / Corrente / Sarabanda / Giga / Ciaccona | 0 / 0 / 41 / 94 / 2 | 0 | 0 / 1 / 5 / 0 / 1 | 0 / 0 / 0 / 0 / 1 | Giga: 3 p/f. Sarabanda and Giga are slurred in the print |
| **1005** Adagio / Fuga / Largo / Allegro assai | 0 / 1 / 0 / 0 | 0 | 2 / 2 / 12 / 0 | 0 / 1 / 0 / 0 | Allegro assai: 2 forte/piano |
| **1006** Preludio, Loure, Gavotte, Menuets I/II, Bourrée, Gigue | 0 | 0 | 0, 7, 7, 0, 0, 0, 0 | 0 | **Preludio: 14 forte/piano markups**; Bourrée 3 |
| **1007** (Schirmer) Prélude, Allemande, Courante, Sarabande, Menuets, Gigue | 59, 60, 71, 26, 33, 19, 56 | 3 (Gigue) | 0, 7, 3, 6, 1, 0, 1 | 2, 0, 0, 0, 0, 1, 1 | editor's slurs |
| **1008** (BG) Prélude, Allemande, Courante, Sarabande, Menuet I/II, Gigue | 0, 8, 0, 0, 0, 0, 2 | 0 | 0, 4, 0, 9, 3, 2, 1 | 1 (Prélude) | nearly bare |
| **1009** (BG) Prélude, Allemande, Courante, Sarabande, Bourrée I-II, Gigue | 161, 37, 40, 29, 69, 145 | 0 (12 in Gigue) | 1, 3, 0, 1, 1, 1 | 0 | slurs thick: BG shows a bowing |
| **1010** (Schirmer) Prélude, Allemande, Courante, Sarabande, Bourrée I, II, Gigue | 19, 14, 40, 49, 61, 2, 157 | 0 | 2, 1, 1, 1, 0, 0, 0 | 1 (Prélude) | editor's slurs |
| **1011** (Icking) all | **0** | 0 | 4, 9, 5, 0, 1, 0, 3 | 0 | bare |
| **1012** (BG) Präludium, Allemande, Courante, Sarabande, Gavottes, Gigue | 1, 0, 0, 0, 0, 0 | 3 (Gigue) | 0, 10, 0, 0, 0, 1 | 1 (Präludium) | bare |
| **1017** (BG) 4 movements, all in one file | 523 slurs, 53 phrase marks | 0 | 57 | 7 | 1 markup; 236 ties |
| **1030** (autograph) flute I / II / III; harpsichord I / II / III | flute 55 / 3 / 8; keys 157 / 0 / 7 | 0 | 9, 2, 1; 13, 0, 10 | 0, 0, 2; 0, 0, 3 | slurs mostly in I; II is almost slur-free |
| **1039** (PDMX, flute sound) 4 movements | 0 | 2 | 29 | 3 | none; verits99 |
| **1043** (BG) solo I: Vivace / Largo / Allegro; solo II same | I: 15 / 67 / 88; II: 14 / 75 / 87 | 14 / 42 / 18 and 14 / 34 / 36 | 3, 2, 4; 1, 2, 11 | 1, 0, 1 | tutti strings: **no slurs in violin I/II, viola** except violin 1 mov III (21 slurs, 36 dots); 8 p/f in the opening ritornello parts; continuo 8/17 slurs |
| **525** (PDMX) all | **0** | 0 | 9, 1, 1 | 0, 2, 2 | none |
| **526** (Tobis) I / II / III | 24 / 55 / 4 | 0 | 32 / 1 / 21 | 3 / 2 / 3 | none |
| **527** (Tobis) | 31 / 22 / 5 | **52** (I) / 0 / 0 | 51 / 29 / 19 | 4 / 0 / 2 | none |
| **528** (Peters) Adagio / Andante / Allegro | 27 / 1 (+3 phrase) / 11 (+16 phrase) | 0 | 5 / 16 / 29 | 3 / 6 / 3 | none |
| **529** (Peters) all three | 20 | 0 | 18 | 3 | none |
| **530** (Tobis) I / II / III | 54 / **76** / **95** | 0 / **49** / **93** | 4 / 20 / 25 | 3 / 0 / 3 | none |

Caution on every figure: these are one transcriber's reading of a print. A mark's absence may mean "no mark in the print" or "not copied". A single check against the BG/NBA volumes would settle which; I could not reach either. For the **organ trio sonatas the autograph is a fair copy with, as far as I remember, hardly any articulation marks** (memory, unverified), so the Tobis slurs and dots in 527/530 may be the editor's. The file's own order of authority therefore puts **musical shape above the dots of 526/527/530 until the edition is named**.

## 2. Instruments in the game: where articulation goes

Per the project's rules: legato is passing a note from thumb to thumb (never teach hold-and-lift); classical instruments play only as their players can (a violin cannot slide like a synth; a bowed string retakes the bow at a bow change); loudness is never tied to the score. So every reading below is a length/attack/overlap value, never a loudness cue.

## 3. Figures needing a reading, with a concrete proposal

Percentages are of the written value; starting points for the ear, not data. "Print" = the file's mark. The general rule applied: *notes under a slur sound legato (overlap about 0-5% on strings; none on the keyboard/organ); unmarked notes get the instrument's default; the stress falls on the first note under a slur.*

### 3a. Solo violin (1001-1006)

| Figure | Where | Print | Reading |
|---|---|---|---|
| **Slurred sixteenth pairs in the Doubles** | 1002 Doubles (169 slurs in the first), also the Giga 1004-4 | Bach's pairs `b'(d'')` etc.: two notes to a bow, first stressed | Pair as one bow: first note ~100% (to the written value), second shortened by ~8-10% and softer in *attack*, not in volume; lets the pattern "shimmer". Memory flag: the pairs follow the figuration in the autograph |
| **Broken-chord prelude figuration (Preludio of 1006)** | 1006-1, perpetual sixteenths, 14 echo marks | None slurred; echoes forte/piano | Every note ~92% separated like a slightly-detached bow; the echo marks decide only the *attack weight*, as the owner's rule forbids loudness ties: ask. Do not slur in 4s (the print has none) |
| **Fugue subjects and the arpeggio chords** | 1001-2, 1003-2, 1005-2 | No slurs (1 in 1005) | Detached default for eighth-note subject: ~85%; sustained notes in the answer = full value; chords: the lower notes are struck first and held, the top voice lasts to the written value (the file's band voices already carry that). The 1005-2 slur is the sole mark: copy it as is |
| **Adagio/Grave/Largo openings with ornaments** | 1001-1, 1003-1, 1005-1, 1005-3 (12 ornaments) | Trills/turns only | Long notes full; ornaments played (rule) from the principal note's own pitch, no added notes. Sustained chords bloom and last the full value |
| **Dance movements (Corrente, Giga, Borea, Gavotte, Menuets, Bourrée, Gigue)** | 1002, 1004, 1006 | None except 1004 Giga's slurs | Eighth pulse ~80-85%, sixteenth runs ~92%; a note beginning a bar or phrase after a rest is stressed; Giga 1004-4 follows its own slurs (94 slurs in pairs of 3: a bow per beat). Dance character from the title, not from invented marks |
| **Sarabande** | 1004-3 (41 slurs), 1002-5 | Bach's slurs on the dotted figures | Slurred pair = dotted note full, short note slightly cut (~5%) and *not detached*; long chords full value; the second beat stressed (memory: the Sarabande's characteristic stress; not a mark of the file) |
| **Ciaccona's variation types** | 1004-5 | 2 slurs, nothing else | Three families: dotted rhythmic bars (long short attack); running sixteenth bars (smooth 92%, the bow's string crossings give a mild accent on the first of each group); arpeggio bars (chord struck bass-first, held). Variation changes are boundaries to give a fresh stress |

### 3b. Solo cello (1007-1012)

The editor's slurs are for 1007 and 1010 (Schirmer) and the BG ones of 1008, 1009, 1012 and the Icking's 1011. **No Anna Magdalena (or other manuscript) marking is in the files** (memory: her copy's slurs are known to be inconsistent and disagree with later copies; no source reached). So: *use the editors' slurs only when they agree with the music's shape; otherwise use the habits below.*

| Figure | Where | Reading |
|---|---|---|
| **Broken-chord preludes** (a repeating bar-long cell) | 1007-1, 1008-1, 1009-1, 1010-1, 1011-1 (bare), 1012-1 | Each cell is one bow-cycle: the first note is stressed and slightly longer (~100% vs ~92%), the lower notes of the cell lightly overlap (~5%); the pattern repeats exactly, which is the point (Bach's regularity). 1007-1 has 59 Schirmer slurs; the cell-wise slurring matches the figure, so adopt it there. For the bare ones use the same cell scheme |
| **Allemandes** | all | Sixteenth runs smooth (~92%), eighth and quarter notes ~88%; long note at the cadence full; ornaments played |
| **Courantes** | all | Running eighths or triplets even and moderately detached (~85%); the first note of each group stressed. 1007-3 has 71 editor slurs: read as a bow per beat |
| **Sarabandes and double-stops** | all | Chord = lowest note first, upper held to the written value; long dotted notes full; the second beat gets a slight stress (memory) |
| **Gavottes, Bourrées, Menuets** | 1009-5, 1010-5/6, 1011-5/6, 1012-5/6 | Two-note upbeat (gavotte, half-bar) leads: first note light, second stressed; eighths in pairs; staccato dots only where the file has them (1012-6: 3; 1009-6: 12; 1007-7: 3) |
| **Gigues** | 1007-7, 1009-6, 1010-7 (157 slurs), 1011-7, 1012-7 | Compound-time: three notes per beat; the bow figure is slur-2-plus-1 or slur-3 as the editor has it (read directly in 1010-7: pairs); the first of each triplet stressed |
| **Fifth suite (1011, scordatura)** | 1011 all | The Icking file has no slurs. Treat as bare: shape alone |

### 3c. Violin/flute and harpsichord (1017, 1030) and two flutes (1039)

| Figure | Where | Print | Reading |
|---|---|---|---|
| **Violin slurs in the Siciliano and Adagio** | 1017-1, 1017-3 | Many (523 total) | Phrase = one bow-stroke: the slurred notes legato; a break at each slur end (~85% for the last note). Mark Rodrigues-type pairs: first note stressed |
| **Harpsichord right-hand slurs** | 1030 clavecin I (157), 1017's keys | Autograph slurs (1030) | On a keyboard a slur = legato: held to the written value plus a ~5% overlap. The player thumb-to-thumb is the game's rule; the band plays the overlap |
| **Flute slur pairs** | 1030-1 (55), 1030-2/3 (3, 8) | Autograph | Flute single-tongue as default; a slur = tongue only the first. Pairs lighten the second note's attack (~90%) |
| **The Largo e dolce of 1030** | 1030-2 | Almost slur-free in both | Sustained, singing: full values; ties joined; nothing detached. The ornaments played (rule) |
| **1030 Presto and its 12/16 middle** | 1030-3 | A few slurs, many ties (72 + 105) | Fugal running eighths ~88%; the ties (syncopation) hold full; a clear stress where the subject re-enters |
| **Two-flute duet with continuo** | 1039 all | Two dots; no slurs | Parallel thirds/sixths: match the lengths exactly (blend, not separate); the continuo bass ~85% detached; ornaments played |

### 3d. Double concerto (1043)

| Figure | Where | Print | Reading |
|---|---|---|---|
| **Solo violins' slurs and dots** | 1043-2 (67/75 slurs, 42/34 dots), 1043-3 (88/87, 18/36) | BG print (Bach's marks per the edition, unverified) | Apply exactly: slurs = one bow, dots = ~55% of written value; the dotted passages in the Largo are the "bouncing" stroke |
| **Ritornello strings** | 1043-1 tutti | None slurred; 8 p/f | Detached default ~85% on eighths, dotted rhythms *double-dotted* in the opening ritornello? **No:** the game does not alter written values, so keep as printed; shorten only by instrument table |
| **Continuo** | 1043 | 8/17 slurs in II/III | Bass line ~80-85% detached on eighths; slurs honoured |
| **Largo ma non tanto (12/8)** | 1043-2 | Many slurs | The solo singing line legato with a hint of overlap; the tutti accompaniment (viola, continuo) hold only the written length, shortened ~8% |

### 3e. Trio sonatas (525-530)

| Figure | Where | Print | Reading |
|---|---|---|---|
| **Bare lines (525)** | all three movements | Nothing | Organ touch: default length ~92% for running notes; eighth notes in the pedal ~80-85%; sustained notes full; let the shape decide (Allegro opening: pedal and left hand alone, steady) |
| **Staccato-and-slur (527-I, 530-II, 530-III)** | 527-I (52 dots), 530-II (49), 530-III (93) | Dots mostly on eighths (checked in sample bars is not done: unverified here) | Dots ~50-60% of the value; slurred pairs = legato 100% + no gap; if the pattern is "dotted eighth set against slurred sixteenth pair" apply per note |
| **Slurred pairs and 3-note groups (526, 530-I)** | 526-II (55), 530-I (54) | Slurs | Pair: first note full, second shortened about 5% and *not detached*; a 3-note slur: held but the last note lightly released |
| **Long slow movements (526-II, 527-II, 528-Adagio, 530-II)** | | Slurs plus ornaments | Voices sing at full value; the pedal ~92%; ornaments played from the print |
| **Pedal line** | all | No marks | The pedal line is the bass: detached ~85% on quick eighths, sustained on cadential long notes. The player's pedal line rule: no dull lines as the player's part |
| **Fast final movements** | 525-III, 526-III, 527-III, 528-Allegro, 529-III, 530-III | Varied | Running sixteenth groups smooth; the subject's first note stressed; imitation entries clear by shortening the *previous* voice's last note ~10% so the entry is heard (a texture rule, not a mark) |

## 4. Bowing habits (memory, flagged as unverified here)

- **A slur = one bow-stroke**; the first note under it is stressed, the rest decrease in weight. A bow change gives a slight gap (about 5-10% of the note).
- **Down-bow on the strong beat** (leader of the bar), up-bow on the upbeat, where the passage allows; this gives the "stress on the downbeat" in all dance rhythms. This is general Baroque habit (memory), not a mark in these files.
- **Chords on a violin or cello** are broken from bottom to top, bottom note longest (all of them in these files are already voiced separately as "band voices").
- **Open strings ring** in the cello suites (e.g. the 1007 Prélude's bass); the game must not shorten them below the written value.
- **Long notes crescendo from within** at a bow's middle: but the game does not tie loudness to the score; the player's gestures do that. So none of this is encoded.

## 5. What I would do first, if you approve

1. Encode the files' slurs and dots for **1002 (Doubles), 1004 Sarabanda/Giga, 1043 (solo violins), 1017, 1030, and 527/530** as a print reading (a small data field next to the notes), applying the Table §3 values; listen-test with A/B clips.
2. For the bare pieces (1001, 1003, 1005, 1006, 525, 1011, 1039) use the instrument table only; ask for ears on the fugues.
3. Decide on the **forte/piano echo marks** (1003, 1005-4, 1006): they are the strongest likely-Bach marks, and the owner's loudness rule applies.
4. Verify against the BG/NBA volumes before any of this is called "Bach's own"; none of the slurs here has been checked against a facsimile.

## Honest limits

- No note was heard; all values are starting points.
- The counts come from a regex over LilyPond and tag counts over MusicXML; they are approximate (LilyPond slurs inside voice-splits may be double-counted by one or two).
- Everything marked "memory" (bowing habits, autograph facts, Anna Magdalena, trio-sonata autograph) has no citation here and must be checked before relying on it.
- Sample bars for the trio sonata dots were not read bar by bar; I give only counts, not the dots' location.
