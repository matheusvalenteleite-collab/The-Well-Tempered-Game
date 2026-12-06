# The Musical Offering (BWV 1079): articulation dossier

Researcher dossier, 6 Dec 2026. Research and docs only: no code changed. Same format as GOLDBERG.md and KEYBOARD-SUITES.md in this folder. Decision rows, if any are wanted later, go in as `Dnew-<branch>-<n>`; none is claimed here.

## In plain words (for the owner)

1. **The game holds all 16 movements of the Offering** (two ricercars, nine canons and fuga canonica, four trio-sonata movements; the game's "Canon a 4" and "Quaerendo" are included). Nothing in the game articulates any of them today: they get only the instrument's own table.
2. **Bach's print marks very little, and I could not read the print.** The game's notes come from a 1885 Breitkopf edition (the two ricercars) and from amateur MuseScore files (everything else). What those files hold: trill signs (the trio sonata, a few canons) and, in the trio sonata, a small set of other ornament codes. They hold no slurs and no dots that I could find in the data. Whether the 1747 print itself has slurs or dots in the trio sonata is **unverified** (IMSLP and library scans are out of reach); my hypothesis is that the trio sonata's print has some slurs and some dots, the ricercars and canons almost none.
3. **Hantaï: I could not find what he does.** Reachable reviews say only that he plays both ricercars (on Savall's 2001 Offering disc) and praise them; none describes his touch. So I describe no Hantaï articulation. Section "Hantaï" lists what to listen for, so the owner's ear can fill it in.
4. **My proposal:** two families. The ricercars and the canons in long notes (stile antico, "alla breve") get a smooth, sustained touch with the lightest possible separation of repeated notes, and every canon voice articulated alike. The trio sonata gets the full period vocabulary (flute and violin style, continuo detached), because it was written for real instruments and has fast movements.
5. **Decision I would want first:** the same as for the Goldberg: whether the engine groundwork (audit steps 1 and 2) comes before any reading is switched on; and whether the owner will listen to Hantaï's Ricercar a 3 and a 6 with the six questions below, so the plan is tuned to his ear rather than to my guesses.

## Sources: what I saw and what I did not

| Source | Seen? | What it gave |
|---|---|---|
| data/touch/more-bach.json (the game's own data) | **Yes** | metre, bars, voices, entries, ornament lists, note-value mix (counts below) |
| data/sources/musical-offering/SOURCE.md | **Yes** | where each piece comes from, how it was checked, the metre difference of the Ricercar a 6, the pitch notes |
| src/touch/piece-sound.ts, canon-echo.ts, seats | Yes | which sound each piece has, which canons carry echo legs |
| docs/coordinator/reports/SEVEN-TEMPOS-DRAFT.csv | Yes | draft default tempos (all "thin-data") |
| MusicWeb International review of Savall's Offering (Kirk McElhearn, 2001) | **Yes (via fetch)** | Hantaï plays both ricercars solo; the reviewer calls them excellent; registration remark; nothing on articulation |
| Bachtrack review of Hantaï's recital, Salle Cortot, Jan 2025 | **Only the programme and one epigraph** | Ricercar a 6 was in the programme; review text did not come through |
| Wikipedia "The Musical Offering" | Partly (scores disabled) | trio sonata scored for flute, violin, continuo; tempo words Largo, Allegro, Andante, Allegro; the order of the 1747 print is uncertain |
| Bach's 1747 print, Bach-Gesellschaft 31.2, NBA VII/1 and its critical report | **No** | IMSLP blocked, no library access. Every claim about the print's own marks is therefore **unverified** |
| Forkel (1802), Quantz (1752), C. P. E. Bach (1753), Türk (1789) | **No (from memory)** | general rules only; wording is paraphrase, never quotation |
| Craig Sapp's kern of the Offering | No (used earlier by the data session as a check only) | SOURCE.md's figures |

Everything marked "(memory)" is background I hold but could not check. Everything marked "hypothesis" is my guess.

## What the print marks (as far as the data shows)

Ornament counts are the game's `ornaments` lists, as read from the MuseScore files by the importer. In those files a trill the editor wrote out in notes was folded into one trill sign (SOURCE.md, `foldTrills`), so **these signs are the edition's, not necessarily Bach's.** The note-value mix is the share of the commonest values in the game's data (a tick of 1920 is a quarter note; so 960 is an eighth, 480 a sixteenth, 3840 a half).

| Game id | Piece | Metre / bars (game) | Voices (game) | Ornament signs in data | Commonest values |
|---|---|---|---|---|---|
| bwv1079-ric3 | Ricercar a 3 | 2/2, 185 | Soprano, Alto, Bass | none | eighths 58%, quarters 21%, halves 8% |
| bwv1079-ric6 | Ricercar a 6 | 2/2, 206 | six (Soprano to Bass) | none | eighths 39%, quarters 30%, halves 17%, dotted halves 6% |
| bwv1079-3a | Canon cancrizans | 4/4, 18 | Forwards, Backwards | none | eighths 72%, halves 16% |
| bwv1079-3b | Canon a 2 violini in unisono | 4/4, 25 | Violin I, II, Bass (theme) | 6 trills | eighths 61%, quarters 12%, 16ths 10% |
| bwv1079-3c | Canon per motum contrarium | 4/4, 12 | theme, upper, lower | none | sixteenths 63%, eighths 24% |
| bwv1079-3d | Canon per augmentationem | 4/4, 37 | upper, theme, lower | 23 trills | sixteenths 36%, 32nds 15%, dotted quarters 13% |
| bwv1079-3e | Canon per tonos | 4/4, 49 | theme, upper, lower | none | sixteenths 55%, eighths 27% |
| bwv1079-4 | Fuga canonica in Epidiapente | 2/2, 78 | upper, middle, continuo | 6 trills | eighths 67%, quarters 17%, halves 10% |
| bwv1079-2 | Canon perpetuus super Thema Regium | 4/4, 15 | upper, theme, lower | 8 trills | sixteenths 55%, halves 16% |
| bwv1079-9 | Canon perpetuus (contrario motu) | 2/2, 75 | upper, lower, continuo | 4 trills | eighths 60%, quarters 27% |
| bwv1079-6 | Canon a 2 "Quaerendo invenietis" | 4/4, 41 | upper, lower | 5 trills | eighths 58%, quarters 29%, halves 13% |
| bwv1079-7 | Canon a 4 | 4/4, 50 | four, all alike | none | eighths 64%, sixteenths 16% |
| bwv1079-8a | Trio sonata I, Largo | 3/4, 48 | Flute, Violin, Continuo | 36 signs (trills and other codes) | sixteenths 50%, eighths 36% |
| bwv1079-8b | Trio sonata II, Allegro | 2/4, 249 | same | 75 signs | sixteenths 58%, eighths 24% |
| bwv1079-8c | Trio sonata III, Andante | 4/4, 30 | same | 6 signs | sixteenths 62%, eighths 25% |
| bwv1079-8d | Trio sonata IV, Allegro | 6/8, 113 | same | 26 signs | eighths 44%, sixteenths 40% |

**What the print itself marks (hypothesis, from memory, unverified):** the ricercars and most canons carry no slurs or dots; the canons carry Bach's riddle texts (for example the Latin mottos on the augmentation canon and the per-tonos canon), which are puzzle instructions, not performance marks; the trio sonata is the one movement group where I expect real articulation signs (slurs on pairs, dots under repeated notes, trill signs), as in other instrumental chamber works of Bach. Whether so is for the Bach-Gesellschaft print to say. **Do not encode a "print reading" until two independent scans agree** (the Art of Fugue method, audit section D).

The ornament codes in the trio sonata (`""` with a "QC5" tag in one case) are importer codes whose meaning I did not trace; I count them but do not interpret them.

## The music's shape

**The royal theme** is the shared subject of the whole Offering: a chromatic, minor-mode head (C, E flat, G, A flat, B natural, then a falling line) in long notes. In the ricercars it appears in half notes (game values) and is the hierarchy anchor: it starts on a strong beat, and each entry runs about 2.5 bars (Ric. a 3: 19200 ticks) to 3 bars (Ric. a 6: 23040).

- **Ricercar a 3** (185 bars, 3 lines, 14 entries listed): a learned fugue (the three-voice "ricercar" Bach is said (memory) to have improvised for Frederick at Potsdam on one of Silbermann's early fortepianos, 7 May 1747). Texture is the subject in half notes against flowing eighth-note counterpoint (58% of notes are eighths). Beat hierarchy: strong on beats 1 and 3 of the 4-quarter bar, eighths pair off in beat groups of four; suspensions on beat 1 and 3 give the strong-beat lean. The long subject notes are the places a player would keep full value.
- **Ricercar a 6** (206 game bars, six lines, 12 entries listed): the stile antico showpiece (Bach gave it in open score on six staves, memory) in even half-note entries and quarter and eighth counterpoint; 17% halves and 6% dotted halves, a slower surface than Ric. a 3, with stretto and a diminution entry (bar 131, voice 2, `scale 0.5`). All six lines have equal rank.
- **Canons (nine):** each is a short subject-driven line imitated at a fixed delay; the game's canon-echo legs list the delay and interval. In 3b, 3c, 3d, 3e, 4, 2 and 9 two canonic voices sit over a third, free line that carries the royal theme (3b's "Bass (the theme)", 3c and 3e's "The theme", 2's "The theme") or a continuo. In 3a the two lines are the same melody forward and backward; in 6 and 7 all lines are the canon. **The rule for every canon: follower and leader are articulated alike**, a function of the note's shape and its place in the bar, not of the voice (the Goldberg rule).
- **Trio sonata** (four movements; flute, violin, continuo): Largo (3/4, sigh figures, 36 ornament signs), Allegro (2/4, fugal, 249 game bars, 3519 notes, the longest piece of the Offering), Andante (4/4, 30 bars, walking continuo), Allegro (6/8, gigue-like, 113 bars). Bach's own scoring makes this the only movement group with a period instrument for each line.

**Default speeds (draft, "thin-data", not authoritative):** Ric. a 3 88 and Ric. a 6 72 beats per minute on the quarter (SEVEN-TEMPOS-DRAFT.csv), so a half-note subject sounds at about 44 and 36 pulses a minute; an eighth lasts about 0.34 s and 0.42 s. This matters for every gap proposed below.

## Period practice for the instrument the game assigns

Defaults are from `src/touch/piece-sound.ts`. The Ricercar a 3's live default is the sampled **piano** (line 292 overrides the harpsichord at line 238, whose comment is stale); the Ricercar a 6's is the **chamber organ**.

| Piece | Sound | What period practice says (memory, unverified) |
|---|---|---|
| Ric. a 3 | piano (harpsichord offered) | Both the fortepiano story and the harpsichord are historical possibilities (hypothesis: the improvisation was on a Silbermann fortepiano). Keyboard rule (C. P. E. Bach): unmarked notes neither joined nor detached, sounded slightly under their value; slurred pairs lean on the first. On the harpsichord the touch is the whole articulation: a repeated or leaping note needs a lift; on the piano a modern pedal blurs it, so the engine's held-note length does the work. |
| Ric. a 6 | chamber organ | Organ practice in the old style: notes at full value in a breath-like detached way; repeated notes always separated; no swell. Long pedal-like lines keep the flow; short lifts at phrase ends. In the print the six lines share one stile antico voice-leading; an organ articulates by release time only. |
| 3a | GAME BOY | Synthesized; free to try anything (D1108). Articulation proposal tests the engine, not a period rule. |
| 3b | FLUTE & HARP | Flute: tonguing syllables (Quantz, memory: a quick "ti/di" for detached, "ti-ri" for pairs). Harp: a pluck decays; "a harp never slides" and repeated notes need a re-pluck. A band choice that D1067 keeps. |
| 3c | SALSA | Synthesized/band; free. |
| 3d | BERLIN SCHOOL | Synthesized; free. |
| 3e | ABBEY ROAD | Band; free. |
| 4 | OBOE TRIO | Woodwinds: Quantz tonguing; dotted eighth + sixteenth: sixteenth short and late (hypothesis for this movement). |
| 2, 6 | BACH BRASS | Trumpet/horn/trombone: tongue every unslurred note, little legato; Baroque brass could not slur (hypothesis: modern horn can, natural trumpet cannot); phrases breathe at the end of each entry. |
| 7 | VOCAL SYNTH | Voices: a syllable per note, each note beginning on a consonant; melismas legato. Free sound, but sung practice is the model. |
| 9 | CHORINHO | A band sound; free. |
| 8a-8d | SUPER 16 | Synthesized; free. The trio sonata's own scoring (flute, violin, continuo) is the period model: flute tonguing, violin bowing (slur pairs, détaché on running notes), continuo detached with decaying harpsichord notes. |

Rules shared by every row: the owner's standing rules apply (never add notes; written trills are played; legato = passing a note thumb to thumb; no sound change ships unheard).

## Hantaï

**What I could reach.** Pierre Hantaï plays the Ricercar a 3, the Ricercar a 6 and (reportedly) two canons on the Savall Offering disc (a 2001 disc, from the review's address; label not checked; the MusicWeb review is by Kirk McElhearn). That review says only that his two ricercars are "so excellent that it is worth buying this disc for these two pieces alone" and that in the Ricercar a 3 "with the two registers coupled" the resonance is "even more astounding". Nothing else. Bachtrack's January 2025 review of his Salle Cortot recital lists the Ricercar a 6 in the programme; the review text did not load. **Nothing reachable describes his articulation.** I will not invent it.

**What I would hypothesise, flagged as hypothesis only:** harpsichordists in his school (Leonhardt's) play stile antico lines with detached, finger-articulated notes and a short lift at every repeated note, strong-beat notes held full, and coupled registers (two manuals, four-foot coupled) for the Ricercar a 3. None of this is sourced to Hantaï.

**Six questions for the owner to answer while listening, so the plan can be tuned:**
1. In the Ricercar a 3's long subject notes, does he hold them to the full value or let them thin early?
2. In the eighth-note counterpoint, are the notes detached by a clear gap, lightly separated, or joined?
3. Does the gap grow on leaps and repeated notes, and shrink on steps?
4. Are the ends of subject entries shaped (a release, a breath), or do they run on?
5. Is there rhythmic give (a stretched strong note, a rushed run), or is the pulse level?
6. Does the registration or the coupling change at the entries?

## Proposed articulation plan

Fractions are of the written value, for the instrument's own attack; all are **proposals for the owner's ear**, taken from the Goldberg dossier's table where the class is the same, not from a source.

**A. Ricercars (a 3 on piano and harpsichord; a 6 on organ).**

| Class of note | Proposed hold | Why |
|---|---|---|
| Subject half notes | 95-100% | the royal theme sings; the next note begins at once |
| Strong-beat quarter / eighth | 90-95% | leans |
| Step run of eighths | 85-90% | connected but not slurred |
| Leaps and repeated notes | 70-80%, cap an eighth gap at about 60 ms (a guess, to test by ear at 88 bpm) | needs a lift (the engine's layer-2 table cuts 15-25%) |
| Last note of an entry / cadence | 70% then a breath | shapes the entry |
| Suspension tie | tied note held full; resolution light | keep the dissonance |

The organ (Ric. a 6) takes the **same table but shifted shorter**: an organ cannot decay, so every release is audible; hypothesis: raise the leap and repeat gap by one step.

**B. Canons.** One table, indexed by note shape and metre position, applied to the voice and its follower identically. Eighth runs in 4/4 (3a, 3b, 4, 9, 6, 7) as in A; sixteenth runs (3c, 3d, 3e, 2) 90% on steps, 75% on leaps. The augmentation canon (3d) is the leader at double length: its follower should get the same fractions, **not** double the gap. Add a test: for each canon leg in canon-echo.ts, paired notes get identical release fractions.

**C. Trio sonata (flute, violin, continuo).** Largo: sigh figures with the first of the pair leaning (first note 95%, second 60%); slurs only where the print has them (unverified). Allegro 2/4 and 6/8 gigue: fast sixteenth runs at 85% (joined by bowing or one breath), detached eighths in the 6/8 at 70%; continuo notes 60-70% so the harpsichord can sound as a decay. Andante: walking continuo at 70%, upper lines smooth.

**D. Brass, flute+harp, oboe, voices on the canons.** Use the instrument's own table (practice.ts) unless the player's line needs the shared rule; the plan above fixes only the **relative** gap between leader and follower.

**Recommended order of work (nothing built):**
1. Owner listens to Hantaï's two ricercars with the six questions; I (or the coordinator) write down his answers.
2. Decide on audit steps 1 and 2 (engine groundwork) before wiring anything.
3. Get two independent encodings of the trio sonata's marks (BG 31.2 and NBA) from the owner's side, if he can download them; the data session's Nuno Rodrigues edition (IMSLP 936489, on the deploy branch, data/source/bwv1079/) might already show the printed slurs and dots, and is the first place to look.
4. Ricercar a 3 and a 6 first: they are the owner's reference pieces, long enough to hear a difference.
5. A/B listening clips before anything ships.

## Data fixes to check

1. **Ricercar a 6, metre and bar numbers.** The game has 206 bars of "2/2"; SOURCE.md records Sapp's kern at 103 bars of 4/2. The game's bars are half the printed bar's length, so the bar numbers the player sees (and `entries[].bar`) are twice the print's. Check which numbering the display should use before any bar-based rule; if the print's numbers are wanted, halve them and relabel the metre 4/2.
2. **Ricercar a 3, metre.** The label is 2/2, 185 bars; SOURCE.md says it matches Sapp's 185. If the print has the same bar count, the label is right; a 4/2 print would show half as many bars. **Unverified** which is right: check against the scan.
3. **Trio sonata II (8b), 2/4, 249 bars.** An unusually high bar count for a 2/4 movement in a work whose other movements run 30 to 113 bars. If the print is 4/4, the game's bars are half the printed ones (the same situation as the Ricercar a 6). Check the print's metre and bar count.
4. **Trio sonata, ornament codes.** 8a, 8b, 8c and 8d carry importer signs with an empty or "QC5" tag next to the plain "T" (trill). Identify what they are (mordent? appoggiatura? a tied trill?) before any ornament rule.
5. **Capital-letter keys on entries.** In `entries`, some answers carry keys such as "G" or "C" (capital) whose notes (for example bar 37 of Ric. a 3: A flat, G, B, C, E; bar 86: C, C an octave below, E, F, A) do not have the royal theme's shape. Check whether these are entries at all, altered (modal) forms, or the countersubject mislabelled.
6. **Entry lists look incomplete.** Ric. a 3 lists 14 entries, Ric. a 6 12; the printed ricercars have more entries of the theme than that (hypothesis, from the length of the pieces). Check against the score before any "subject plan" is attached.
7. **Stale comment.** `piece-sound.ts` line 238 sets `bwv1079-ric3` to the harpsichord and the later assignment (line 292) sets the piano; the code works (the later wins) but the header comment (D340/D246) still reads as if the harpsichord were the default.
8. **Voice names.** Canons 3b and 3c to 3e and 4 carry three voices although titled "a 2": the third is Bach's free line (the royal theme or the continuo). This is right, but `voice-mode.ts` lists only 3b (as `[2]`), so the player's choice of two voices exists for 3b alone. Check whether the other canons should offer the two canonic voices.
9. **Pitch and octaves still open** (BACKLOG, 6 Dec): canons 3b-3e, fuga canonica, 2, 6, 9 and the trio sonata are unverified bar by bar; the Canon a 4's octaves wait for the Bach-Gesellschaft. Articulation fractions assume the notes are right.
10. **Tempo.** Default tempos for every Offering piece are marked "thin-data" in SEVEN-TEMPOS-DRAFT.csv. Gap fractions above depend on them.

## What the game does in code today

- **Layer 1 (a whole reading):** none for BWV 1079.
- **Layer 2 (articulation by the music):** music-articulation.ts lists no Offering piece.
- **Layer 3:** the sound's own table, as for the Goldberg.
- **Canon pairs:** canon-echo.ts holds echo legs for 3b, 3c, 3d, 3e, 4, 2, 6, 7 and 9: the place to hang the "same hold" rule and its test.
