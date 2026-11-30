# Bach's six Schübler Chorales (BWV 645-650) in the game: first research

Research only, written 28 November 2026 by a second-account research session (branch `claude/schuebler-research-pzwxs4`).
Nothing was built, no game code changed, no decision number taken. Method and layout follow
`docs/research/ORGAN-TRIO-SONATAS.md` and `docs/research/RESEARCH-BRIEF.md`. Files: `data/sources/schuebler/` (SOURCE.md there).

## Summary

1. **The notes are all there, free, in one format the game already reads.** Mutopia has all six chorales as LilyPond files:
   five public domain (646-650), one CC BY-SA 2.5 (645, credit line needed). The game's MORE BACH reader takes them, apart
   from two invisible typing slips (a byte-order mark in 647 and 648, a stray space in a MIDI-only tempo in 650), easily
   fixed in the import step.
2. **The music fits the game's shape well.** Each piece is a trio (in 647 and 648, four lines): one line carries the hymn
   tune in long notes (the *cantus firmus*); around it run one or two lively lines (in the cantatas they come from, a violin,
   a cello piccolo, or the voices of a duet) and a bass. One note at a time in every line, no chords to divide (D363).
3. **The player's part is the lively obbligato line, not the hymn tune.** The hymn line is silent about two-thirds of the
   time (up to 12 bars at a stretch in 645) and moves in slow notes: by the "no dull lines" test it suits the band. The best
   parts: 645's right hand (the famous "Sleepers, wake" melody), 649's left hand (the cello-piccolo line, constant
   semiquavers), 650's right hand (the violin line, the most brilliant), 646's two hands, 647's duet lines and bass.
4. **Five of the six come from cantata movements Bach wrote earlier** (BWV 140/4, 93/4, 10/5, 6/3, 137/2; 646's model is
   lost). The organ versions are close transcriptions: same lines, the voice's part played instead of sung. So a cantata
   version **beside** the organ one is possible, but the notes would be nearly the same; what changes is the sound and the
   words. Only one cantata movement has a free note file so far: **140/4, by verits99 (CC0)**, the game's usual source,
   and it matches organ BWV 645 to within about 1% in every line (section 1b).
5. **The hymn tunes are already in the game.** All six tunes appear among the game's 370 chorales (CHORALES tab), five by
   name and the sixth under another text; for 645, 648 and 649 the game even has the closing chorale **of the very cantata**
   the organ piece comes from (140/7, 10/7; 6/6 is that cantata's chorale but on another tune). Measured note by note in section 5.
6. **Three things a build must settle:** the octave of the hymn line where Bach asks for a 4-foot pedal stop (646, probably
   647 and 650: it sounds an octave higher than written, which changes which line is on top); the pedal's octave (16-foot, an
   octave lower, as the print asks in 645; in 649 the cello line otherwise dips below the bass 16% of the time); and the
   **"dal Segno" return in 649 and 650**: the opening comes back to end the piece, and must be played out (whole works).
7. **Suggested first slice: BWV 645 "Wachet auf"** (section 7), then 649 and 650.

## 1. Sources

| Source | What | Rights | Checked |
|---|---|---|---|
| **Mutopia**, all six (Golsteijn; Pouillon; Metzger ×4), section "Mutopia" of SOURCE.md | LilyPond + MIDI, three staves (manual, manual, pedal) | 646-650 public domain (typesetters' dedication); 645 CC BY-SA 2.5 | all six read whole by `tools/touch/lily_json.py` (two after the small fixes above) |
| Their editions | 645 Bach-Gesellschaft (1878); 646 Fauré (Durand, c. 1917-20); 647, 648, 650 Peters *Bach-Album* (Wolfram, 19th c.); 649 Peters 8661 (Griepenkerl, 19th c.) | all old prints, public domain | from the files' headers and Mutopia's pages |
| **PDMX** (MuseScore files) | **only BWV 645** (two piano copies without the hymn line, PD Mark and CC0) and **cantata 140/4** (verits99, CC0, A = 415 Hz) | PD Mark / CC0 | CSV searched for all six numbers and titles, "Schübler", and the cantatas; see section 1b |
| A public GitHub MIDI folder (ianbacus) | 649 and 650 ("schub5", "schub6"), two 645 guitar arrangements | unclear | **not a second witness**: re-scored copies of Mutopia's own MIDI (identical counts and repeats) |
| IMSLP | scans: **the original Schübler print (Zella, c. 1748)**, BGA 25, Fauré, Riemenschneider, Dupré, NBA IV/1 (1983); Gouin's typeset urtext PDFs of 645/647/649/650 (CC BY-SA 4.0); no note files | old prints PD | file lists read through IMSLP's API; downloads sit behind its human check, **not fetched** |
| CPDL (cantata movements) | probably has some | | **not reached**: this session's network refused it |
| Humdrum/KernScores, MuseData, OpenScore | none found or not reachable | | |

**The weak point: no independent second witness for 646-650.** Mutopia is the only machine-readable source for five of
the six. Its editions are respectable (Peters, Fauré), but the Peters *Bach-Album* and Fauré editions are 19th/20th-century
performing editions: they may add or drop ornament signs and phrasing, and Fauré adds registration and fingering. The cheap
check is the one used for the fugues (D206): someone looks at the **original 1748 print** on IMSLP for the ornament signs and
for a handful of doubtful places. That needs a human click through IMSLP's check (URLs in SOURCE.md).

## 1b. BWV 645 against PDMX

Three PDMX files, kept in `data/sources/schuebler/pdmx/`, compared with Mutopia's 645 in pitch order, line by line (my own
small MusicXML reader in the scratchpad; ties joined, grace notes left out):

| file | what | right hand (obbligato) | hymn (tenor) | pedal |
|---|---|---|---|---|
| 5931288 (ron44123, CC0) | piano score of the organ piece, plus a "voice" part that is not the hymn | 478/478 (100%) | **missing** | 276/277 (99.6%) |
| 146953 (FPCO, PD Mark) | piano score, two staves | 474/478 (99.2%) | **missing** | 274/277 (98.9%) |
| **457396 (verits99, CC0)**: **the cantata movement 140/4**, A = 415 Hz (a semitone low) | violins-viola line, tenor, continuo | 660/664 (99.4%) | **97/98 (99.0%)** | 376/378 (99.5%) |

So: the obbligato and the pedal of Mutopia's 645 are confirmed by two independent files; the hymn line by the cantata (Bach
set the same notes for organ). The few differences are single notes and one 12-note stretch where the piano files write out
the second ending (to look at against the print). The cantata's string line has 34 more notes than the organ's: ornaments
written out or small decorations (not inspected one by one). **In plain terms: for 645, the organ version and the cantata
version are the same piece, note for note, within about 1%.**

## 2. The six measured

Read with `tools/touch/lily_json.py`; repeats unfolded as the reader does by default; "quarters" are quarter-note beats.
"Per quarter" counts notes per beat while the line is sounding. Ranges are MIDI numbers (60 = middle C) **as written**,
except the hymn lines marked 4′, given an octave up as they would sound.

| | key, metre, length | lines (role: notes per quarter; silent; range) | ornament signs in the file |
|---|---|---|---|
| **645** Wachet auf | E♭, 4/4, 74 bars with the repeat (296 quarters) | RH obbligato 2.5, silent 11%, 55-77 · **LH hymn (tenor)** 1.0, silent 66%, 51-67 · pedal 1.3 (walking quarters and quavers), 36-60 | 9 trills, 3 double mordents, 2 others, 20 appoggiaturas (BGA-based: plausible as the print's) |
| **646** Wo soll ich fliehen hin | E minor, 4/4, 33 bars (132) | RH 3.1 (semiquavers), 55-76 · LH 2.6, 38-64 (Fauré: 16′) · **pedal hymn, 4′** 0.9, silent 65%, 64-74 | **none** (Fauré prints fingering instead): to read off the print |
| **647** Wer nur den lieben Gott | C minor, 4/4, 50 bars with the repeat (200) | RH duet upper 2.0, 65-79 · RH duet lower 2.0, 58-74 · LH bass 2.3 (steady quavers), 36-61 · **pedal hymn** (4′ probably; not marked in the file) 0.8, silent 68% | **none**: to read off the print |
| **648** Meine Seele erhebt den Herren | D minor, 6/8, 35 bars (105) | **RH hymn** (the 9th psalm tone, the Magnificat tune) 0.6, only 20 notes · RH alto 1.9 · LH tenor 1.8 · pedal 1.6, 36-62; alto, tenor and pedal enter in imitation (pedal first) | 1 trill, 2 appoggiaturas |
| **649** Ach bleib bei uns | B♭, 4/4, 46 bars + the dal-segno return (184 + 49 quarters) | **RH hymn** 0.5, silent 61%, 67-77 · LH obbligato 2.9 (semiquavers, wide leaps), 43-72 · pedal 1.0, 41-62 | **none**: to read off the print |
| **650** Kommst du nun, Jesu | G, 9/8, 54 bars + the dal-segno return (243 + 54 quarters) | RH obbligato 3.0 (semiquaver runs), 55-84 · LH bass 1.6, 38-64 · **pedal hymn, 4′** 0.75, silent 64%, 62-74 | 2 trills (RH), the hymn line's trills (3) and dotted turns |

Rough durations at usual tempi (estimates, not from recordings): 645 about 4½ minutes, 646 2, 647 3¼, 648 under 2,
649 3½ (with the return), 650 3½. The whole set about 18 minutes (IMSLP gives 20).

**Crossings** (how often one line sits below the one that is normally under it, measured on the beat grid):
- 646: with the hymn at 4′ it sits **inside** the right hand's range, below it 49% of the time; at written pitch it would sit
  under it. Which octave is Bach's is a question for the print (the original has no stop marks here, I believe; **not verified**).
- 648: the hymn and the alto share the right hand and cross 53% of the time.
- 649: the cello-piccolo line goes **below the pedal 16% of the time if the pedal sounds as written**; with a 16′ pedal (an
  octave lower, as organists play it and as Mutopia's MIDI doubles it) it never does. The bass must stay audible: 16′.
- 645, 647, 650: the lines stay in their lanes (under 10% crossing, 650's violin over the hymn 81%).

## 3. Which line suits the player, piece by piece

| | best part | also good | to the band |
|---|---|---|---|
| 645 | **RH obbligato** (the ritornello everyone knows; slurred pairs, appoggiaturas: legato by passing thumb to thumb) | pedal (steady, plain) | the hymn (tenor): 12-bar silences |
| 646 | **RH** (running semiquavers) | **LH** (as lively; a two-part invention over the hymn) | the hymn |
| 647 | **the duet's upper line** | the lower duet line; the LH bass (quavers throughout, a real line) | the hymn |
| 648 | **LH tenor** or **RH alto** (imitative, quavers; silent a third of the time between entries) | the pedal (enters first with the theme) | the hymn (20 notes) |
| 649 | **LH obbligato** (the cello piccolo: the piece's life) | | the hymn; the pedal (walking quarters) |
| 650 | **RH obbligato** (the violin: the hardest and brightest of the six) | LH bass | the hymn |

Should the hymn line ever be the player's? It is the tune the piece is "about", and the game's CHORALES tab already lets the
player sing (play) a hymn's soprano. But here it is a slow line with long silences: by the D964 yardstick it is dull. My
advice: not offered, or offered only in an easy mode if the owner wants one (question 4).

## 4. The cantata movements

| organ | from | in the cantata (standard literature; **not checked against a score here**) |
|---|---|---|
| 645 | **BWV 140/4** "Zion hört die Wächter singen" (1731) | tenor sings the hymn; violins and viola in unison play the obbligato; continuo. The organ version is almost note for note. |
| 646 | unknown (a lost cantata, presumably) | — |
| 647 | **BWV 93/4** "Er kennt die rechten Freudenstunden" (1724) | soprano and alto duet; the hymn on the strings in unison; continuo |
| 648 | **BWV 10/5** "Er denket der Barmherzigkeit" (1724) | alto and tenor duet; the psalm-tone hymn on trumpet (or oboes); continuo |
| 649 | **BWV 6/3** "Ach bleib bei uns, Herr Jesu Christ" (1725) | soprano sings the hymn; violoncello piccolo obbligato; continuo |
| 650 | **BWV 137/2** "Lobe den Herren, der alles so herrlich regieret" (1725) | alto sings the hymn (decorated); solo violin; continuo |

**Instead, or beside?** Not instead: the Schübler set is one of the few things Bach himself published (Zella, c. 1748), and it
is the organ version that has the clean, free sources. **Beside** is possible and attractive, but what the cantata adds is
mostly *sound and words*, not new notes: the obbligato would be strings or violin, the hymn line a voice with its verse,
the bass a continuo line (the continuo's chords are figures, not notes: the game plays the bass line only, as in the Musical
Offering's trio, D964; "never add notes"). Two ways:
- **A "cantata dress" for the organ notes:** the same files, played by the band with the cantata's instruments (strings or a
  violin for the obbligato, a sung or wind sound for the hymn), and the hymn verse drawn under the hymn line the way the
  CHORALES tab draws words (D679). Cheap; needs no new source; the owner judges the sounds by ear.
- **The true cantata movements as separate pieces**, beside the organ ones in the same MORE BACH section. Only 140/4 has a
  free note file now (verits99, CC0, A = 415 Hz as usual for his files: a semitone low, as in the game's other verits99
  pieces). The other four would need CPDL (not reachable from here) or a typeset edition; IMSLP's typeset cantata editions are
  mostly CC BY-NC (usable only like the chorales, D728's terms) and PDFs. For 140/4 the difference is measured: about 1% of
  the notes (section 1b). Elsewhere expect small differences too (key in some, ornaments, the voice's rhythm on the words;
  not verified).

Words: the hymn texts are public domain. For the organ versions the natural verse is the one in the title (Nicolai's
"Wachet auf", Neumark's "Wer nur den lieben Gott", Luther's German Magnificat, Selnecker's "Ach bleib bei uns", Nachtenhöfer's
"Kommst du nun, Jesu" for 650 on the "Lobe den Herren" tune; for 646 "Wo soll ich fliehen hin" or "Auf meinen lieben Gott",
the same tune). The cantata versions use other verses (e.g. 140/4 "Zion hört", 137/2 "Lobe den Herren, der alles").
Where the syllables fall under the notes would be the game's own work (as with BWV 54 and 228, D347).

## 5. The hymn tunes and the game's chorales

Each piece's hymn line was compared with the soprano of the game's chorales (`data/touch/chorales.json`, Sapp's 370), in pitch
order at the best transposition (the share of the chorale's soprano found, in order, in the organ hymn line):

| organ | tune | the game's chorale(s) with the same tune | match |
|---|---|---|---|
| 645 | Wachet auf | **no. 179, BWV 140/7**, the closing chorale of the same cantata, same key (E♭) | **62 of 62** notes |
| 646 | Wo soll ich fliehen hin = Auf meinen lieben Gott | nos. 25 (148/6), 281 (89/6), 331 (136/6), 304 (5/7, as "Auf meinen lieben Gott") | 40 of 41 in 281 and 331; 39 of 40 in 304 |
| 647 | Wer nur den lieben Gott | nos. 62 (197/10), 104 (88/7), 112 (84/5), 146 (434), 339 (179/6) | 33 of 35 (94%); the differences are the tune's usual variants |
| 648 | Meine Seele erhebt den Herren (tonus peregrinus) | **no. 358, BWV 10/7**, the closing chorale of the same cantata | all 20 organ notes in it (the chorale sings the tone twice: 20 of 43) |
| 649 | Ach bleib bei uns | no. 177 (BWV 253) | 35 of 39 (90%); BWV 6's own closing chorale (no. 72) is "Erhalt uns, Herr", another tune |
| 650 | Lobe den Herren (= "Kommst du nun", "Hast du denn, Jesu") | no. 90 (BWV 57/8, "Hast du denn, Jesu, dein Angesicht") | 30 of 41 (73%): Bach's organ line decorates the tune, and 57/8 is a variant |

What this offers the game (ideas only; the owner decides): the CHORALES card of a tune could point to the organ piece built
on it and back ("the same hymn, as Bach set it for organ"); a player who has played chorale 179 meets the same tune in the
tenor of 645. No words or tags drawn in play (the owner's rule); this belongs on the cards or in the pop-ups.

## 6. Fit with the owner's rules

- **Whole works, no added notes:** each chorale whole, with 645's and 647's repeated first part (the hymn's own form,
  Stollen twice: the hymn's second line of words; skipping it would cut the tune) and 649's and 650's dal-segno return
  played out. Octave doublings (16′ + 8′ pedal, as Mutopia's MIDI does) are registration, a sound question, not notes;
  safer to choose one octave per line and leave doubling to the instrument's own sound.
- **Repeats (D1078):** the owner ruled "no repeats in play" with a REPEAT button, for the suites. Here the repeat is the
  hymn's form, not a dance's binary repeat; I recommend playing it always (question 2). The dal-segno return is not optional.
- **Ornaments from the print:** Mutopia has signs only in 645 (rich), 648 and 650 (few). 646, 647 and 649 have none, and
  the NBA confirms they have none (section 9).
- **The bass audible:** the pedal at 16′ (645's print asks for it); the usual bass-phone check (D1046).
- **Sound:** organ pieces, and the owner found the old organ trio "horrible" (D437); the cantata instruments (STRING CONSORT,
  BAROQUE BAND, a violin) are the natural alternative. A listening page first.
- **MORE BACH, real names, behind the ricercar:** a section SCHÜBLER CHORALES (or ORGAN CHORALES).
- **Tempi editorial.**

## 7. Suggested first slice: BWV 645

- The famous one; the cleanest trio (three lines, staying in their lanes); the player's line is the melody people know.
- Its source is clean and read as served; ornament signs present; registration marked as in the print.
- Its chorale (179) is already in the game, same key; its cantata movement (140/4) has a free CC0 file for a later
  "beside" version.
- Cost of the CC BY-SA licence: one credit line and share-alike on the derived note data (the precedent of the other CC BY-SA
  files in MORE BACH).
- Rough work: the piece table in `tools/touch/more-bach.ts`, the repeat (unfolded), editorial tempo, card picture, a sound
  choice by ear (organ against strings), tests in the style of the Musical Offering's. Small to medium.
- Then **649 and 650** (public domain; the best obbligato parts; need the dal-segno return written out and the 4′ hymn octave),
  then 646-648 once the print has been read for their ornaments.

## 8. Questions for the owner

1. Organ sound, a "cantata dress" (strings, violin, and a sung or wind hymn line), or both to hear first?
2. The hymn's repeated first part in 645 and 647: always played (my advice: it is the tune's own form), or the REPEAT button?
3. Cantata versions: only the "dress" on the organ notes, or real cantata movements beside them later (140/4 first)?
4. Is the hymn line ever offered to the player (e.g. an easy mode), or always the band's?
5. Hymn words drawn under the hymn line, as in the CHORALES tab, or none?
6. First slice BWV 645 alone, or 645 + 649 + 650?
7. May someone (you, with a click) download the original 1748 print from IMSLP for the ornament check of 646, 647 and 649?

## 9. The owner's rulings (30 November 2026) and the registration

The owner agreed with every suggestion above, and on sound: **follow historically informed organists: if they put this or
that line on a different manual or stop, the game does too.** It may be the game's PIPE ORGAN, or new organ colours.
Also a standing request: **whenever the owner must download something, give the exact link.**

What the markings say. **Read first-hand on 30 November** in the Neue Bach-Ausgabe IV/1 (Löhlein, 1983; the owner put the
scan in Google Drive; a modern critical edition, so used only as a check, never shipped, D366), which prints the 1748 print's
own markings; plus, for Bach's handwritten additions, Bach Digital and the Oxford chapter via web search (**not seen first-hand**):

| | marked in the NBA (from the print) | Bach's handwritten additions | what it means for the game |
|---|---|---|---|
| 645 | "à 2 Clav. et Pedal", "Canto fermo in Tenore", "Dextra 8 Fuß" (and, per Mutopia's BGA-based file, "Sinistra 8 Fuß", "Pedal 16 Fuß") | manual/pedal/pitch marks in his Princeton copy (not seen) | obbligato and hymn on **two different manuals** (two colours, same octave); pedal an octave below written |
| 646 | "1. Clav. 8 Fuß", "2. Clav. 16 Fuß", "Ped. 4 Fuß" | | RH as written; **LH an octave lower**; **the hymn in the pedal an octave higher** |
| 647 | "Pedal 4 Fuß" | | the hymn an octave higher; the manuals unmarked (the two duet lines in the right hand, the bass in the left, as in Mutopia) |
| 648 | "Pedale" (the pedal begins), "Sinistra" (the left hand takes **both** duet lines, alto and tenor), "Dextra forte" (the right hand plays **the hymn alone, on a strong stop**) | Princeton copy adds marks (not seen) | **the hymn gets a loud solo colour; the two duet lines share one quieter manual.** Mutopia's Peters edition gives the alto to the right hand; the NBA's layout is Bach's |
| 649 | none | | free choice: hymn on a solo colour (top), cello line on the other manual, pedal 16′ by usage |
| 650 | "Ped. 4 Fuß" (and a note that the print's notation is discussed in the critical report) | Princeton copy: hymn in the pedal "4 Fuß und eine Oktav tiefer"; his Vienna copy accepts the hymn in the left hand and the bass in the pedal | the pedal-4′ layout (the hymn an octave higher, in the alto register) |

Note on loudness: "Dextra forte" in 648 is a stop choice (a louder colour for the hymn), fixed for the whole piece; it is not a
loudness that follows the score, so it does not conflict with the owner's rule (the colour is set once, as an organist does).

**Ornament check (30 November, read in the NBA scan, every bar):** **646, 647 and 649 carry no ornament signs in the NBA
either.** So Mutopia's files are complete on this point and nothing needs adding; "ornaments from the print" means none
for these three. (The NBA's only extras there are dotted slurs, which mark an editor's suggestion, not Bach's.) The NBA also
**writes 649's return out in full** (59 bars, ending on a fermata), which confirms that the dal-segno return is part of the
piece and how long it runs. 645, 648 and 650 keep the signs Mutopia has; a bar-by-bar check of those three against the NBA
is left for the build.

General practice of historically informed organists (my summary of common knowledge, **not checked recording by
recording**): "à 2 Clav. e Pedale" means each hand on its own keyboard, so each line has its own colour; the hymn usually
gets a solo colour that carries (a reed such as a Trompete or Krummhorn, or a Sesquialtera/cornet-like mixture), the
obbligato a flute or principal 8′ (sometimes with a 4′), the pedal a soft 16′ + 8′. For the game: one organ colour per line,
chosen from these, and each line at its marked octave. The owner hears it before it ships (a listening page with the hymn
on two or three candidate colours).

Next research step for registration: the print itself (links below), and if the owner wants, a short list of named
recordings (e.g. on period organs) with their registrations from the booklets.

## 10. Links for the owner (downloads that need a human click)

The owner has put the NBA IV/1 scan in Google Drive (30 Nov); that is enough for the stop marks and ornaments. For the 1748
print itself: the link below opens IMSLP's file page, which **shows only the cover as a preview**; the whole print (all six
pieces) comes from the page's **"Download"** button, after IMSLP's wait/human check.

- The original print, Zella c. 1748:
  https://imslp.org/wiki/File:PMLP10093-Bach_-_Sechs_Chorale_von_verschiedener_Art,_auf_einer_Orgel_mit_2_Clavieren_und_Pedal_vorzuspielen.pdf
- The Bach-Gesellschaft edition (1878): https://imslp.org/wiki/File:Bach_-_BGA_-_BWV_645-650.pdf
- The IMSLP work page (all editions): https://imslp.org/wiki/6_Chor%C3%A4le_von_verschiedener_Art,_BWV_645-650_(Bach,_Johann_Sebastian)
- Bach Digital, the Vienna copy with Bach's handwritten corrections:
  https://www.bach-digital.de/receive/BachDigitalSource_source_00000136 (unreachable from this session even with the
  environment's network unrestricted; Wikipedia is reachable)

## Not verified (nothing above rests on it)

The original print's stop marks for 646, 647 and 650 (the 4′ pedal); the cantata movements' scorings and keys (from the
standard literature, not from scores); the 645 MIDI's repeat layout; durations (estimates); the 1983 NBA's rights status (only
looked at, never used).
