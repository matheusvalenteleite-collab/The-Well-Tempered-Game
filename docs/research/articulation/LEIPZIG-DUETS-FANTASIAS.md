# Leipzig chorales, Four Duets, keyboard fantasias and fugues: one articulation dossier

Researcher dossier, 7 Dec 2026. Research and docs only: no sound, data or code changed. It joins and extends three earlier dossiers in this folder (LEIPZIG-CHORALES.md, FOUR-DUETS.md, FANTASIAS-FUGUES.md), adds the edition and treatise side they left thin, and ranks what the game could do. Nothing here is built; every rule is a proposal. Decision rows, if any, are `Dnew-articulation-leipzig-duets-fantasias-<n>`.

## In plain words (for the owner)

1. **41 pieces** in three groups: the Great Eighteen (18, BWV 651-668), the Four Duets (4, BWV 802-805) and the "Fantasias and fugues" group (19: 903-2, 951, 906-1, 906-2, 998-1/2/3, 952, 895-1/2, 944-1/2, 953, 914, 917, 961, 904, 902-1/2). The toccata 910, the Applicatio 994 and the Italian Concerto 971 sit in other groups and are only mentioned.
2. **The game's data holds only ornament signs, no slurs or dots.** The signs are very uneven: the Great Eighteen's florid hymns carry dozens (654: 60, 662: 58, 652: 46, 664: 46, 653: 39), the Duets carry none in the data, and most free works carry none. That unevenness, not Bach's slurs, is the main fact about these groups.
3. **Bach's own marks are nearly absent everywhere here.** The one clear exception is Duet 2 (803): 16 printed slurs (relayed from the earlier thin-textures pass, not rechecked). So for almost every piece the order is: ornaments as printed, then the shape of the music, then the instrument's habit.
4. **Three groups, three situations.** Great Eighteen: ornaments are the articulation in the florid hymns; the plain ones follow the Orgelbüchlein rule; the two trios need figure rules. Duets: one hard rule (Duet 2's slurs), then the figure reading that already exists. Fantasias and fugues: a miscellany, half of it files from MuseScore that have never been compared with a print; the first job there is trust, not touch.
5. **Biggest single finding for action:** the Duets' ornament data is probably short by 15 (Duet 2) and 32 (Duet 4) signs that the Peters/Mutopia files show. Fixing that is a data question that precedes any articulation work, and printed trills are always played (your rule).

## Sources: what I saw and what I did not

| Source | Seen? | Used for |
|---|---|---|
| data/touch/more-bach.json (all 41), figure-readings.json (802-805) | **Yes** | metre, bars, voices, ornament counts, credits (counted by a small node script) |
| docs/research/articulation/ LEIPZIG-CHORALES, FOUR-DUETS, FANTASIAS-FUGUES, ORGELBUECHLEIN; docs/research/thin-textures/ | **Yes** | earlier findings; the Duet counts below are relayed from them |
| Autographs, 1739 and 1735 prints, BG, NBA, Henle, Peters | **No** | not reachable; every print-level claim is relayed or unverified |
| Books and treatises | **No (memory)** | listed below by author, title, year only; no page numbers; every statement about what they say is **unverified** until a session can open them |

### Secondary and period literature (cited by author, title, year; none opened this session)

- **Organ, general:** Peter Williams, *The Organ Music of J. S. Bach* (Cambridge University Press, 1980-84; second edition 2003). Standard commentary piece by piece, including touch and registration where evidence exists. Unverified what it says on each Leipzig chorale.
- **Great Eighteen:** Russell Stinson, *J. S. Bach's Great Eighteen Organ Chorales* (Oxford University Press, 2001). I recall it on the manuscript history (Weimar origins, Leipzig revision, the late fair copy and the pupils' copies) and on how few performing marks survive. Unverified in detail.
- **Clavier-Übung III:** Gregory Butler, *Bach's Clavier-Übung III: The Making of a Print* (Duke University Press, 1990). I recall it on how the 1739 print was engraved and on the Duets as late additions to the volume. Unverified what it says on touch, if anything.
- **Keyboard touch, period:** C. P. E. Bach, *Versuch über die wahre Art das Clavier zu spielen* (Berlin, 1753 and 1762): the part on performance and on ornaments; the famous remark that unmarked notes are neither slurred nor detached but held somewhat less than their value, as I recall it. Daniel Gottlob Türk, *Klavierschule* (1789): slurs, staccato, and the line-end lift. Friedrich Wilhelm Marpurg, *Anleitung zum Clavierspielen* (1755). Johann Joachim Quantz, *Versuch einer Anleitung die Flöte traversiere zu spielen* (1752): tempo and character by time signature and by note value, useful for tempo, less for keyboard touch. Jacob Adlung, *Anleitung zu der musikalischen Gelahrtheit* (1758): organ practice. All wording unverified.
- **Bach's own teaching:** the ornament table in the *Clavier-Büchlein vor Wilhelm Friedemann Bach* (1720) is first-hand and ties to the game's ornament engine (D1164); Johann Nikolaus Forkel, *Über Johann Sebastian Bachs Leben, Kunst und Kunstwerke* (1802), on Bach's touch ("neither too long nor too short", as the earlier ORGELBUECHLEIN dossier recalls it). Forkel is a late second-hand witness; treat as colour, not law.

## Group 1: the Leipzig chorales, the Great Eighteen (BWV 651-668)

### What the sources say (all from memory, unverified)

- **Provenance matters for the print question.** The Great Eighteen exist in Bach's own late fair copy plus pupils' copies, with 651 and 664 typeset by Mutopia from the autograph (per SOURCE.md) and the rest from Peters or the BG (Stinson and Williams discuss this; details unchecked). Whether Bach's copy carries a single slur is the open fact. My expectation, from the Orgelbüchlein autograph, is that it carries essentially none beyond ornament signs and an occasional tie.
- **Organ touch.** Period organ practice (Adlung, Forkel at second hand, Williams on the evidence): the organ cannot swell, so phrasing is made by length and gap; repeated notes are separated; the hymn tune is sung (joined where it moves by step, shortened at the line end for the congregation's breath); running accompanying notes are lightly detached. This is the rule already adopted for the Orgelbüchlein (ORGELBUECHLEIN.md).
- **Ornaments.** The florid hymns (652, 653, 654, 662, 664 especially) write the decoration out in signs and in notated melisma; C. P. E. Bach and Türk's rule that a sign is executed on the beat from the written note, and the Clavier-Büchlein table, govern the shakes and appoggiaturas. The game's ornament engine already does this; the point for articulation is that between two signs the connecting notes must not be made to sound like a different style.
- **Tempo.** No tempo marks in the Great Eighteen as far as I recall; character is carried by the metre and the hymn. Stinson and Williams discuss tempo by affect only (unverified). Quantz's tempo-by-note-value scheme (Versuch, 1752) is a rough guide, not evidence for these pieces.
- **Registration is not touch.** Several settings are for two manuals and pedal with the hymn on its own manual (651's fantasia, the trios 660 and 664, and the florid hymns). One registration per piece, vary touch only.

### Counts (ornament signs in the data, voices, bars, source)

| BWV | Piece | Meter, bars | Signs | Voices | Shape |
|---|---|---|---|---|---|
| 651 | Fantasia, Komm, Heiliger Geist | 4/4, 106 | 5 | S A T B | fantasia (autograph source), imitative, pedal in the bass line |
| 652 | Komm, heiliger Geist, Herre Gott | 3/4, 201 | 46 | S A T B | florid hymn (A) |
| 653 | An Wasserflüssen Babylon | 3/4, 83 | 39 | S A T B | florid hymn (A) over steady lines |
| 654 | Schmücke dich | 3/4, 129 | 60 | S A T B | florid hymn (A), the most ornamented |
| 655 | Herr Jesu Christ | 4/4, 73 | 9 | RH LH Ped | trio-like (B) |
| 656 | O Lamm Gottes | 3/2, 153 | 11 | five | plain hymn, flowing lines (B) |
| 657 | Nun danket alle Gott | 4/4, 71 | 7 | S A T B | hymn lines between ritornelli (B) |
| 658 | Von Gott will ich nicht lassen | 4/4, 39 | 2 | S A T B | (B) |
| 659 | Nun komm, der Heiden Heiland | 4/4, 34 | 18 | S A T B | florid hymn (A), short |
| 660 | Nun komm (trio) | 4/4, 42 | 14 | Hymn, LH, Ped | trio (C) |
| 661 | Nun komm (pedal hymn) | 2/2, 92 | 0 | S A T B | pedal tune (B) |
| 662 | Allein Gott (I) | 4/4, 57 | 58 | S A T B | florid hymn (A) |
| 663 | Allein Gott (II) | 3/2, 127 | 8 | S A T B | hymn with a flowing tenor line (A/B) |
| 664 | Allein Gott (trio) | 4/4, 97 | 46 | RH LH Ped | trio (C), autograph source |
| 665 | Jesus Christus (I) | 4/4, 52 | 2 | five | (B) |
| 666 | Jesus Christus (II) | 12/8, 38 | 0 | S A T B | (B) |
| 667 | Komm, Gott Schöpfer | 12/8, 27 | 1 | five | (B) |
| 668 | Vor deinen Thron | 4/4, 45 | 1 | S, middle voices, Ped | (B), the late "deathbed" chorale of the 1751 print by repute (unverified) |

Totals: 18 pieces, 327 signs. Family letters as in LEIPZIG-CHORALES.md (A florid hymn, B plain hymn, C trio). Counts above come straight from `ornaments.length`.

### Proposals, ranked (Great Eighteen)

1. **Family A (652, 653, 654, 659, 662, part of 663): ornament-led.** Play every sign as printed (the engine already does); between signs join stepwise notes and detach leaps; hold the hymn note to its written value; shorten only the final note of a hymn line, and do not shorten a note that is itself the end of a written ornament. Highest value: five pieces carry 221 of the 327 signs, so this family is where trill quality is heard.
2. **Family B (655-658, 661, 665-668, 651): the Orgelbüchlein hymn rule.** Tune joined and sung, other lines lightly detached by figure, pedal lighter and shorter than the hands, line ends shortened, repeated notes separated.
3. **Family C (660, 664): figure rules per line**, as the Inventions and Sinfonias have, with the hymn line (in 660) held distinct. 664 is the best test: 46 signs and an autograph source, so the printed signs can be trusted from Bach's hand.
4. **Print check, small and cheap:** 651 and 664 are typeset from the autograph; compare their signs with the autograph facsimile (Berlin) before building on any of the 327.
5. **Do not give the hymn line a dynamic**; the loudness rule stands, and the organ has none anyway.

## Group 2: the Four Duets (BWV 802-805)

### What the sources say (memory, unverified; the earlier dossier relays the BG reading)

- **Bach printed almost no articulation.** Duets 1, 3 and 4 show ties only; Duet 2 shows 16 slurs over chromatic eighths into a tie or syncope (bars 37, 38, 41, 42, 52, 53, 56, 57, 81, 82, 85, 86, 97, 100, 101, relayed from thin-textures; 1739 print not seen).
- **Instrument.** The volume's title page (as I recall) names the organ for the chorales; the Duets have no pedal and no stated instrument. Butler discusses why they were added (unverified); they are normally played on harpsichord, clavichord or organ manuals. The game plays them on the harpsichord.
- **Period touch.** C. P. E. Bach's rule for unmarked notes (held less than their value, neither slurred nor detached), Marpurg and Türk on slurs over pairs: the first note of a slurred pair is leaned on, the second shortened. For the Duets this matters in 804 (288 stepwise 16th pairs), where the print marks none.
- **Duet 4 (805)** is a stile antico alla breve fugue; period sources treat that style as sustained and singing, suspensions held and resolved lightly.
- **Ornaments.** The Peters-based typesettings show 15 trills or mordents in 803 and 32 in 805 that the data lacks; the BG-based files (802, 804) show none. Whether these are Bach's or an editor's is unverified.

### Counts

| BWV | Meter, bars | Data signs | Notes (RH/LH) | Print marks relayed | Source |
|---|---|---|---|---|---|
| 802 | 3/8, 73 | 0 | 498/491 | ties only | Mutopia, from the BG |
| 803 | 2/4, 149 | 0 | 719/683 | 16 slurs; Peters shows 15 trills | Mutopia, from Peters |
| 804 | 12/8, 39 | 0 | 715/649 | ties only | Mutopia, from the BG |
| 805 | 2/2, 108 | 0 | 526/548 | mostly ties; Peters shows 32 trills | Mutopia, from the BG (12 notes corrected) |

A figure reading ("figure rules", join, short and accent flags per note) already exists for all four in data/touch/figure-readings.json.

### Proposals, ranked (Duets)

1. **Settle the trill data first** (a data fix, not a sound change): compare 803's 15 and 805's 32 Peters signs with the BG; adopt those that agree. After that, the owner's rule applies: printed trills are always played.
2. **Duet 2's 16 slurs are the one hard rule.** Each slur plays as one connected group, last note a little short; they outrank the figure reading where they fall. Machine check, cheap: confirm the existing figure reading already joins those notes (not done here).
3. **Duet 2 is the first listening clip**: the only one where marked and unmarked material can be compared in one piece (A: slurred bars as printed; B: the same bars plain).
4. **804's stepwise 16th pairs** (lean-and-lift against even touch) is the largest unproven rule; it is a listening question, not a research one.
5. **805's suspensions**: held to value and resolved lightly in the answering voice, but the sources give no mark; keep the figure reading until an A/B says otherwise.

## Group 3: keyboard fantasias, fugues and free works (19 pieces)

### What the sources say (memory, unverified)

- **Few Bach marks survive.** The autographs of the free keyboard works are mostly bare; where articulation exists it comes through copyists. The Chromatic Fantasia and Fugue (903) has a rich copy tradition, and Forkel (1802) describes its character; the game holds only the fugue (903-2), 161 bars. The Fantasia and fugue in C minor 906 is Bach's own but the fugue breaks off, as the data says.
- **Toccatas and fantasias** (914, 917, 904, 944-1, 906-1): period practice allows free time in the fantasia sections (C. P. E. Bach's chapter on free fantasia, in the *Versuch* part two, 1762, recalled, unverified); the printed notation is a skeleton. Arpeggiated passages in the keyboard fantasias were commonly played with the notes held on (a harpsichord rule), which is a sound-engine question, not a note-adding one.
- **Fugues** (903-2, 906-2, 944-2, 951, 952, 953, 895-2, 902-2): subject, countersubject and free parts; the same subject should be articulated alike in every voice. This is the Inventions' method, which already exists in the game.
- **Lute and clavichord pieces.** 998 (prelude, fugue, allegro in E-flat) is lute or lute-harpsichord music by tradition (autograph title as I recall it, unverified); the owner's rule on classical instruments says a plucked line rings and a long leap is a fresh pluck. 961 and 994 are teaching or clavichord-style pieces (994 sits in another group).
- **Authenticity.** From memory only: 953, 952 and 961 are doubtful or of uncertain date in the literature; 951 is Bach's arrangement of an Albinoni theme, so genuine; 906-2 is genuine but unfinished. All unverified; the files are marked provisional where they come from MuseScore.

### Counts

| BWV | Piece | Meter, bars | Signs | Voices | Source of file |
|---|---|---|---|---|---|
| 903-2 | Chromatic fugue | 3/4, 161 | 0 | S A B | Mutopia, BG |
| 951 | Fugue on Albinoni | 4/4, 112 | 0 | S A B | PDMX corrected from the BG |
| 906-1 | Fantasia | 4/4, 40 | 0 | RH LH | transcribed from the BG |
| 906-2 | Fugue, unfinished | 4/4, 48 | 0 | S A B | transcribed from the BG |
| 998-1 | Prelude | 12/8, 48 | 0 | RH LH | PDMX corrected from the BG |
| 998-2 | Fugue | 4/4, 103 | 0 | S A B | PDMX corrected from the BG |
| 998-3 | Allegro | 3/8, 96 | 0 | RH LH | PDMX corrected from the BG |
| 952 | Fugue in C | 4/4, 34 | 0 | RH LH | Mutopia, unnamed edition |
| 895-1 | Prelude in A minor | 4/4, 13 | 5 | four | Mutopia, Naumann |
| 895-2 | Fugue in A minor | 4/4, 34 | 5 | four | Mutopia, Naumann |
| 944-1 | Fantasia in A minor | 4/4, 10 | 0 | four | Mutopia, BG |
| 944-2 | Fugue in A minor | 3/4, 198 | 8 | four | Mutopia, BG |
| 953 | Fugue in C | 4/4, 36 | 0 | S A B | PDMX, provisional |
| 914 | Toccata in E minor | 3/2, 142 | 0 | four | PDMX, provisional |
| 917 | Fantasia in G minor | 4/4, 61 | 4 | four | PDMX, provisional |
| 961 | Fughetta in C minor | 12/8, 27 | 19 | two | PDMX, provisional |
| 904 | Fantasia in A minor | 2/2, 85 | 2 | four | PDMX, provisional |
| 902-1 | Prelude in G | 3/4, 33 | 0 | three | PDMX, provisional |
| 902-2 | Fughetta in G | 3/8, 60 | 1 | four | PDMX, provisional |

Total 19 pieces, 44 signs. Twelve carry no sign at all. The seven PDMX-provisional files and the two Mutopia files "from an unnamed edition" have never been compared with a print.

### Proposals, ranked (fantasias and fugues)

1. **Trust before touch.** Rank the 19 by edition quality (BG-based first: 903-2, 906, 944, 998, 951) and apply articulation work only to those; the provisional PDMX pieces wait for a print check (the owner's whole-works rule applies, so a wrong note would be the worse fault).
2. **Fugues by figure rules** (903-2, 944-2, 951, 906-2, 895-2, 998-2, 902-2): the Inventions' method, with the subject articulated alike in every voice. 903-2 and 944-2 first, being long, BG-based and heard most.
3. **Fantasias and toccatas** (906-1, 944-1, 914, 917, 904): keep the printed notes in strict time as now; offer a "free" reading only if the owner asks (no notes added, no loudness tie). Arpeggiated runs held on, on the harpsichord only.
4. **Lute pieces (998):** A/B on the lute against the harpsichord; the lute needs plucked decay and fresh plucks on long leaps (owner rule D1108 for classical instruments).
5. **Doubtful pieces (952, 953, 961):** flag in the picker rather than remove, until authorship is checked.

## What the game could do, all three groups, in one ranking

1. **Fix the Duets' trill data** (803: 15, 805: 32) against the BG. Data task; no sound change.
2. **Print-check 651 and 664** against the autograph and see how many of their 51 signs agree.
3. **Duet 2's slurs as a hard rule**, checked against the figure reading (a script, not a sound change); then one A/B clip.
4. **Great Eighteen Family A rule** (ornament-led, line-end shortened) as an A/B clip on 654 or 662.
5. **Fugue figure rules** for 903-2 and 944-2, then the rest.
6. **Picker flags** for the doubtful pieces.

Each of 2-5 needs the owner's ear before any sound change ships (standing rule); 1 and 6 do not touch sound.

## Questions for the owner (one line each)

1. Florid hymns (654, 662): how short may the connecting notes between ornaments be, and may the hymn line's last note shorten for breath?
2. Trios 660 and 664: one touch for both manual lines, or the hymn line distinct?
3. Duets: shall I settle the 15 and 32 trill signs against the BG first (a data fix)?
4. Duet 3 (804): lean-and-lift on the stepwise 16th pairs, or plain even touch? (A clip would decide.)
5. Duet 4 (805): should the held suspension sing at full length while the answering voice stays light?
6. Which Duet first for a listening page: 803, the only one with Bach's own slurs?
7. Free fantasias (906-1, 944-1, 914): strict time as now, or a free reading? (No added notes either way.)
8. Lute pieces (998): lute, harpsichord, or both for A/B?
9. Doubtful pieces (952, 953, 961, and 751 among the organ chorales): flag in the picker or remove until authorship is checked?
10. Is the Italian Concerto's forte and piano a colour change, not loudness, if the 1735 print really has them? (Carried from FANTASIAS-FUGUES.md.)

## Not verified

The autographs and every print (BG, Peters, NBA, 1735 and 1739 originals); that Bach's Great Eighteen autograph carries no slurs; Duet 2's slur bars beyond what thin-textures reported; whether the Peters trills are Bach's or an editor's; the provenance and authorship claims for 951, 952, 953, 961, 998, 668 and 751; what each book and treatise named above actually says (every one is cited by author, title and year from memory, with no page numbers); the ornament counts are the files', not the prints'. The Duet note counts above are the sums of the two hands' notes in the data.
