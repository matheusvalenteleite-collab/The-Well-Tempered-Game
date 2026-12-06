# Goldberg Variations (BWV 988): articulation dossier

Researcher dossier, 6 Dec 2026. Read-only: no code changed. First work of the articulation gap (docs/ARTICULATION-AUDIT.md, section E; step 10 of that plan is this job).

## In plain words (for the owner)

1. **Bach left almost no articulation marks in the Goldberg print.** The one source I could read in full, the Henle Urtext's list of Bach's own hand-corrections to his copy (the Strasbourg Handexemplar, now in Paris), names only these: a slur over the 32nds in the Aria (bar 19), slurs over the eighths in Variation 5 (bar 19), staccato dots in Variation 14 (bars 9-12, 15-16, 25-28, 31-32), and articulation signs in Variation 13 (bars 15-16, copied from 31-32; the sign type is not stated). Everything else the print offers is ornaments, tempo words and manual indications.
2. **So a "print reading" would be tiny** (4 movements, a handful of bars). The other 28 movements can only get period rules, not Bach's hand. That is the honest limit.
3. **The game does nothing for Goldberg articulation today.** No reading is attached, the layer that shapes note lengths by the music (music-articulation.ts) never touches these pieces, and only the instrument's own table applies.
4. **Decision I would want first:** whether to build audit steps 1 and 2 (the missing engine work) before any Goldberg articulation is switched on, and whether the small print reading (item 1) is worth encoding on its own. Details at the end.

## Sources: what I saw and what I did not

| Source | Seen? | What it gave |
|---|---|---|
| Henle HN 1159 (Goldberg Urtext, Steglich 1973, revised 1978) Vorwort and Bemerkungen, PDFs read in full | **Yes** | Bach's Handexemplar entries listed below; the editorial note that the print's appoggiatura slurs are kept because a missing slur may mean "distinct" rather than "slurred"; the Clavierbüchlein ornament table as a guide |
| Henle HN 159 preface text | Yes (short) | Same editorial line |
| Cambridge Music Handbook, Williams (excerpt only) | Partly | General account; no bar-level marks |
| Wikipedia list of manual indications | Yes | Manual indications; Var. 21 not stated |
| NBA V/2 critical report (Bärenreiter) | **No** | Not reachable. Anything only the NBA would say stays "unverified" |
| Bach's 1741 print itself (facsimile) | **No** | IMSLP blocks automated reads; I did not work around it. "No other marks in the print" is therefore **unverified**: it rests on Henle listing only the Handexemplar's additions |
| Quantz (1752), C. P. E. Bach (Versuch 1753), Türk (1789) | **No (from memory)** | General rules only; wording is paraphrase, not quotation. Check before relying on any number |

Discrepancy to settle: data/sources/bach-988/SOURCE.md lists the two-manual variations as 5, 8, 11, 14, 17, 20, 23, 26, 28. Henle's eleven plus Wikipedia give 8, 11, 13, 14, 17, 20, 23, 25, 26, 27, 28, with 5, 7 and 29 "1 or 2". Not resolved here.

## What Bach's own hand adds (verified, Henle Bemerkungen)

| Movement | Entry | Kind |
|---|---|---|
| Aria | bar 19: slur over the 32nds, treble | slur (articulation) |
| Aria | bar 20: Anna Magdalena's copy has a long appoggiatura g2 before a2 and an inverted mordent on g | ornament, from a copyist, not Bach |
| Var. 5 | bar 19: slurs over the eighths, treble | slurs (articulation) |
| Var. 7 | tempo "al tempo di Giga" | tempo word |
| Var. 13 | bars 15-16: articulation signs added to match bars 31-32 | articulation (type not stated: unverified) |
| Var. 14 | bars 9-12, 15-16, 25-28, 31-32: staccato dots | staccato (articulation) |
| Var. 25 | tempo "adagio"; appoggiaturas on eighths (bars 1-2, 5-6, 14) | tempo, ornament |
| Var. 26 | appoggiaturas (bars 2, 4, 6, 12-23, 25-27), mordents (bars 10-11, 24) | ornament |
| Var. 8, 10, 12, 16, 17, 20, 22, 23, 24, 25, 29 | accidentals, ornament signs, stem or notation corrections | not articulation |

Var. 16: Henle says the original notation of a figure "was then played thus" (a rhythm shown as an image I could not read) and was amended in the edition. Which figure and bar I could not verify. This is the one place where the print's notation is a performance instruction; check it before any dotted treatment.

**Movements with verified articulation marks: 4** (Aria, 5, 13 (type unstated), 14). Other verified print-level performance marks (tempo, appoggiaturas, mordents): 7, 25, 26.

## Period rules that apply (from memory, wording unverified)

- **Good and bad notes (Quantz, C. P. E. Bach, Türk):** strong beats and longer notes lean and sound fuller; weak beats lighter and a little shorter.
- **Unmarked notes (C. P. E. Bach):** neither slurred nor detached; held for somewhat less than their value, so the line breathes. I did not re-read the Versuch; take no percentage from this note.
- **Slurred pairs:** the first note leans, the second is shorter and lifts.
- **Detached quaver in dances (Quantz):** dance quavers in an allegro are detached; slower stepwise notes joined.
- **Notes inégales:** French-style movements only (Aria as sarabande, Var. 16 overture; Var. 1 and 4 only if the owner agrees they are dance-like). Var. 16's dotted rhythms are played sharply, the short notes late (double-dotting is a modern research position, not a Bach mark). Not for the canons or the toccata variations.
- **Dotted staccato in Var. 14** is Bach's own and outranks all of the above.

## Proposal: how long to hold each class of note

Fractions of the written value, for a harpsichord-like attack. These are my proposals for the owner's ear; none comes from a source.

| Class | Proposed hold | Why |
|---|---|---|
| Repeated note | 70% (cap an eighth) | Needs a gap or it sounds as one note; matches the layer-2 table (25% cut) |
| Step (stepwise run) | 90-95% | Joined line, small gap (layer-2: 5%) |
| Leap | 85% (cap a sixteenth) | Distinct (layer-2: 15%) |
| Strong beat, long note | 95% | Leans and sings |
| Last note of a slurred group or pair | 50-60% | Lifts |
| Bach's staccato dots (Var. 14 only) | 40-50% | Marked |
| Dotted overture (Var. 16) | long note full minus a breath; short note late and short | Overture style |

**Canon leader and follower are articulated alike, always**, with the same hold on the same note shape. The follower is the leader displaced in time (and by an interval or inversion), so the rule is a function of the note's own shape and its metre position in the leader, never of the voice. The existing canon-echo.ts legs (Var. 3, 6, 9, 12, 15, 18, 21, 24, 27) already pair the notes; the articulation should read from them so a follower note is held exactly as its leader note. Wrinkle: when the follower enters half a bar or a bar late the follower's metre position differs; rule by the leader's position.

## The 32 movements

Metre and bar counts are from data/touch/more-bach.json (`bwv988-NN`, collection "goldberg"). Textures are the standard descriptions; where I am not certain, "unverified". "Game" is what the code attaches today: every Goldberg piece has `entries: []` except Var. 10, and none has a reading. Nothing below was checked against the 1741 print itself beyond the Henle list above.

| # | Metre / bars | Type | Bach's marks (verified) | Period rules | Game today |
|---|---|---|---|---|---|
| Aria (00) | 3/4, 32 | French sarabande, heavily ornamented (45 ornament marks in data) | Bar 19 slur over 32nds; ornaments from print | Inégales, ornaments, weight on beat 2 | French-manner accompaniment (voices 1-2); ornaments played |
| 1 (01) | 3/4, 32 | Dance-like, two voices over a bass (polonaise character often said; unverified) | None found | Detached quavers | Nothing |
| 2 (02) | 2/4, 34 | Trio, imitating voices | None | Good/bad notes, steps joined | Nothing |
| 3 (03) | 12/8, 16 | Canon at the unison, pastorale | None | Lilt of 12/8 groups; leader = follower | Canon echo |
| 4 (04) | 3/8, 34 | Imitative, passepied-like (unverified), 4 voices | None | Light, detached | Nothing |
| 5 (05) | 3/4, 32 | Two manuals (or one), toccata-like | Bar 19 slurs over eighths | Runs joined or lightly detached | Nothing |
| 6 (06) | 3/8, 36 | Canon at the second | None | Leader = follower | Canon echo |
| 7 (07) | 6/8, 32 | Gigue, "al tempo di Giga" | Tempo word | Detached dance quaver, gigue lilt | Nothing |
| 8 (08) | 3/4, 32 | Two manuals, hand-crossing toccata | None found | Runs joined, leaps distinct | Nothing |
| 9 (09) | 4/4, 16 | Canon at the third | None | Leader = follower | Canon echo |
| 10 (10) | 2/2, 32 | Fughetta | None | Subject plan would apply if wired; 8 entries already encoded | Entries only; no articulation attached |
| 11 (11) | 12/16, 32 | Two manuals, gigue-like | None | Detached dance | Nothing |
| 12 (12) | 3/4, 32 | Canon at the fourth, contrary motion | None | Leader = follower | Canon echo |
| 13 (13) | 3/4, 32 | Two manuals, sarabande-like, ornamented | Bars 15-16 signs (type unverified) | Inégales, ornaments | Nothing |
| 14 (14) | 3/4, 32 | Two manuals, trills, hand-crossing | **Staccato dots**, bars 9-12, 15-16, 25-28, 31-32 | Dots outrank all | Nothing |
| 15 (15) | 2/4, 32 | Canon at the fifth, contrary motion, G minor | None found | Leader = follower; slow, sustained | Canon echo |
| 16 (16) | **2/2, then 3/8 from bar 17**, 47 bars | French overture, then fugato | Dotted notation altered by Henle (detail unverified) | Dotted rhythms sharp; fugal half detached | Nothing. **The "2/2" label is wrong for the second half** (bars of 2880 from bar 17); a bar-based rule would misplace the beats |
| 17 (17) | 3/4, 32 | Two manuals, hand-crossing | None | Runs joined | Nothing |
| 18 (18) | 2/2, 32 | Canon at the sixth | None | Smooth; leader = follower | Canon echo |
| 19 (19) | 3/8, 32 | Minuet-like (unverified), no ornaments in data | None | Light | Nothing |
| 20 (20) | 3/4, 32 | Two manuals, hand-crossing | None | Runs joined | Nothing |
| 21 (21) | 4/4, 16 | Canon at the seventh, chromatic G minor | None | Leader = follower | Canon echo |
| 22 (22) | 2/2, 32 | Alla breve, four voices, old style | None | Smooth, non legato | Nothing |
| 23 (23) | 3/4, 32 | Two manuals, hand-crossing, ornaments | None | Runs joined | Nothing |
| 24 (24) | 9/8, 32 | Canon at the octave, pastorale | None | Leader = follower | Canon echo |
| 25 (25) | 3/4, 34 | "Adagio" (Henle), chromatic, very ornamented | Tempo word; appoggiaturas | Slow, sustained | Nothing |
| 26 (26) | 3/4, 32 | Two manuals, 18/16 against 3/4 (game keeps 3/4) | Appoggiaturas, mordents | Smooth running line | Nothing |
| 27 (27) | 6/8, 32 | Canon at the ninth | None | Leader = follower | Canon echo |
| 28 (28) | 3/4, 32 | Two manuals, trills | None | Trills articulate the line | Nothing |
| 29 (29) | 3/4, 32 | Two manuals (or one), chords | Chord stems (notation only) | Chords short and full | Nothing |
| 30 (30) | 4/4, 18 | Quodlibet, folk tunes | None | Song-like, free | Nothing |

The game holds the Aria once (bwv988-00); the Aria da capo is the same notes, so there is no second piece.

## What the game does in code today

- **Layer 1 (a whole reading):** none for BWV 988. Print readings exist only for the Art of Fugue; the Goldberg falls through to the instrument's table.
- **Layer 2 (articulation by the music, src/touch/music-articulation.ts):** lists five organ fugues and the 27 Mass movements; no Goldberg piece. Even if listed, the subject plan needs `entries`, which only Var. 10 has.
- **Layer 3:** the sound's own table in practice.ts (measured from modern pianists). This is all the Goldberg gets.
- **Piece sound defaults (piece-sound.ts):** each piece has a default sound; unrelated to articulation.
- **Canon pairs (canon-echo.ts):** Var. 3, 6, 9, 12, 15, 18, 21, 24, 27 have leader/follower legs: the place to hang a "same hold" rule.
- **Audit steps 1-4:** step 1 (move the music layer's rewrite after phrase()) not done; 2 and 3 not done; 4 only partly. I found no commits or D-numbers for any.

## Recommended order of work (nothing built here)

1. Decide whether to do audit steps 1 and 2 first (engine groundwork); without them any Goldberg reading is hard to switch on.
2. Encode the verified marks as a tiny "print" reading for the Aria, 5, 13 and 14, by two independent encodings that agree plus a facsimile spot-check (the Art of Fugue method, audit section D). Var. 13 needs the NBA or the facsimile to say what the signs are.
3. For the canons, one shared hold table by note shape; test that leader and follower notes get identical releases.
4. Fix Var. 16's metre label before any bar-based rule.
5. Period-rule readings for dance movements (1, 4, 7, 11, 19) and the overture (16) only after the owner has heard A/B clips (house rule: no sound change ships unheard).
