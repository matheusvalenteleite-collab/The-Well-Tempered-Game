# The harpsichord played like a French harpsichordist: research and design (4 December 2026, night)

## For the owner (plain English)

**What you need to hear first, and my recommendation.** One listening page: the opening of the **Goldberg Aria** on the harpsichord, the same printed ornaments played three ways: (A) as the game plays them today, (B) "in the French manner", (C) the French manner plus the accompaniment's chords gently spread and its broken chords allowed to ring. Nothing is added to the score in any clip. I recommend we build B first; it is the biggest gain for the least risk.

**The good news.** Bach learned his ornaments from the French: his own little table of ornaments (1720, for his son) is modelled on d'Anglebert's French table of 1689. So most of "playing like a French harpsichordist" is not adding anything: it is playing the trills, mordents and grace notes *Bach printed* the way Couperin describes: the trill leaning on its upper note before it shakes, starting slowly and speeding up, then stopping cleanly on the main note; long mordents repeated; grace notes struck on the beat and held as long as feels right.

**How the thumbs would do it.** Mostly with gestures the game already has, given French meaning:
- **Hold still, then shake** = the leaning trill. The upper note sounds when you land; it leans as long as your thumb stays still; the shake starts when you start shaking; it gets faster if you shake faster; stopping your thumb stops the trill on the main note. (This turns the game's present weakness, the delay before a shake is recognised, into the music.)
- **Keep shaking down** on a long mordent = the repeated French mordent.
- **Land on a grace note, slide one step** = you decide when the grace note resolves.
- **Land late on purpose** on a long note in a slow dance = Couperin's "suspension": the game must stop calling that a mistake.

**Three things only you can decide** (they change timing, not notes, or they add notes):
1. **Unequal notes ("inégalité", the French swing)** and **sharpened dotted rhythms** in the overture. Scholars disagree whether Bach wanted them. I recommend **no by default**; maybe later as a player's choice in a few French dances. Yes or no?
2. **Ornaments Bach did not print.** Your rule says no, and Bach is the one composer who wrote his ornaments out (his contemporaries complained of it). I recommend **no automatic added ornaments anywhere**. Your existing free ornaments (the player's own shakes) stay as they are. Should the harpsichord's free ornaments gain the French forms (leaning trill, grace note plus mordent)? I recommend yes, because the player adds them, not the game.
3. **Spread chords and ringing broken chords in the accompaniment** (clip C). Adds no notes; it changes how long and how together notes sound. Yes after you hear it?

**One thing I found that blocks the French suite.** French Suite No. 5 in the game carries almost none of Bach's printed ornament signs (the score file came without them). Before any French playing can matter there, the signs must be read in from the print. That is a cheap job (a Sonnet worker); I recommend doing it now.

---

## 1. What the game does today (the baseline)

- Written ornaments follow Bach's *Explication* (src/music/ornaments.ts; docs/playback/ORNAMENTS.md): trill from the upper note on the beat, alternating at about ten notes a second for the whole note, the main note settling only at the end (D319); mordent quick and on the beat (D408); turn ("Cadence"); Doppelt-Cadence from below or above, with or without "und Mordant" (D870); grace notes, short on the beat or long (half the note, two thirds of a dotted one). A second style, C. P. E. Bach's, can be chosen (P24).
- The player plays a written ornament by shaking the thumb (D278, D353); free ornaments the player adds at will (D314), read earlier and repeatable since D1396 (not yet deployed).
- The harpsichord's slide is a **coulé** (D426, lab only, under MECH.glenn): a slide over a third or more fills the scale steps between. Historically the French coulé fills a **third**; filling a fourth or more is a run, not a coulé (see 6, point 3).
- Recognition delay: the plain note sounds at the strike; a shaken ornament replaces it 60-400 ms later (docs/design/PLAYER-ORNAMENTS-FINDINGS.md, A).

## 2. The sources: what is verified and what is not

**Verified by reading the text** (Couperin, *L'Art de toucher le clavecin*, Paris 1716, 2nd ed. 1717; read in N. Sceaux's transcription for the Mutopia Project, 2007, CC BY 2.5, https://www.mutopiaproject.org/ftp/CouperinF/ArtDeToucherLeClavecin/ArtDeToucherLeClavecin-a4.pdf; page numbers of the original print not checked):
- **Trills accelerate.** "Quoi que les tremblements soient marqués égaux, dans la table des agréments de mon livre de pièces, ils doivent cependant commencer plus lentement qu'ils ne finissent ; mais, cette gradation doit être imperceptible."
- **Trills start above.** "Sur quelque note qu'un tremblement soit marqué, il faut toujours le commencer sur le ton, ou sur le demi-ton au dessus."
- **Three parts of a longer trill:** "1. L'appui qui se doit former sur la note au dessus de l'essentielle. 2. Les battements. 3. Le point d'arrêt." Other trills "sont arbitraires. Il y en a d'appuyés, d'autres si courts qu'ils n'ont ni appui, ni point d'arrêt, on en peut faire même d'aspirés."
- **Mordents:** the note value determines the length of "pincés doubles, des ports-de-voix doubles, et des tremblements"; "Tout pincé doit être fixé sur la note où il est posé", the beats and the stopping note "compris dans la valeur de la note essentielle". "Le pincé double, dans le toucher de l'orgue, et de clavecin, tient lieu du martèlement dans les instruments à archet."
- **Grace notes on the beat:** "Il faut que la petite note perdue d'un port-de-voix, ou d'un coulé, frappe avec l'harmonie, c'est-à-dire dans le temps qu'on devrait toucher la note de valeur qui la suit."
- **Suspension and aspiration:** the harpsichord's expressive effect "doit son effet à la cessation, et à la suspension des sons"; aspiration: "détacher la note sur laquelle elle est posée"; suspension is used "guère que dans les morceaux tendres, et lents. Le silence qui précède la note sur laquelle elle est marquée doit être réglé par le goût de la personne qui exécute."
- **Inégalité:** "nous écrivons différemment de ce que nous exécutons … Les Italiens écrivent leur musique dans les vraies valeurs qu'ils l'ont pensée. Par exemple, nous pointons plusieurs croches de suites par degrés-conjoints, et cependant nous les marquons égales."
- **Tender pieces** on the harpsichord: not quite as slow as on other instruments, "à cause du peu de durée de ses sons".

**Verified bibliographically, contents not read by me** (catalogue or publisher pages; see the URLs in scratch notes, summarised here):
- J.-H. d'Anglebert, *Pièces de clavecin* (Paris, 1689): its table of 29 ornaments (the count from a search snippet of an Indiana University Press study of d'Anglebert, publish.iupress.indiana.edu; **the study's author and page not verified**). Bach's *Explication* (Clavier-Büchlein vor W. F. Bach, 1720; autograph at Yale, facsimile ed. R. Kirkpatrick, Yale UP 1959) is widely described as modelled on it; Bach's own copy of d'Anglebert's table survives with his copy of Grigny (reported in secondary sources; **not checked against the NBA or Bach Digital**).
- Bach's table (as already read for the game, docs/playback/ORNAMENTS.md, from J.-P. Lecaudey's 2024 reproduction): Trillo, Mordant, Trillo und Mordant, Cadence, Doppelt-Cadence (from below, from above), with Mordant; and the "Accent" entries (appoggiaturas rising and falling, and their combinations with mordent and trill). **The exact wording and count of the Accent entries I give from memory; check against the facsimile before quoting.**
- J.-P. Rameau, *Pièces de clavessin avec une méthode pour la méchanique des doigts* (Paris, 1724): has a "Table des agréments" (twelve cases, per a French study, HAL halshs-00759702); *Nouvelles suites*: date disputed (1726-1728 in the sources found). Table contents **not read**.
- M. de Saint-Lambert, *Les principes du clavecin* (Paris, 1702; an earlier 1697 issue is argued by Panov and Rosanoff, 2023); English tr. R. Harris-Warrick (*Principles of the Harpsichord*, CUP). What he says on inégalité and on adding ornaments: **not read**.
- F. Couperin, *Troisième livre* (1722), preface: asks players to play his ornaments as marked, neither more nor less (reported by a secondary source; **French wording not read**).
- Secondary literature (existence and publication data verified): F. Neumann, *Ornamentation in Baroque and Post-Baroque Music, with Special Emphasis on J. S. Bach* (Princeton UP, 1978); F. Neumann, "The French Inégales, Quantz, and Bach", *JAMS* 18/3 (1965), 313-358; S. Hefling, *Rhythmic Alteration in Seventeenth- and Eighteenth-Century Music: Notes Inégales and Overdotting* (New York: Schirmer, 1993), reviewed by D. Fuller, "Last Words on Inequality and Overdotting", *Performance Practice Review* 7/2 (1994); D. Ledbetter, *Harpsichord and Lute Music in 17th-Century France* (London: Macmillan, 1987) and *Bach's Well-tempered Clavier: The 48 Preludes and Fugues* (Yale UP, 2002); W. Emery, *Bach's Ornaments* (Novello, 1953); P. Aldrich, *Ornamentation in J. S. Bach's Organ Works* (Coleman-Ross, 1950); P. Badura-Skoda, *Interpreting Bach at the Keyboard* (Oxford: Clarendon, 1993). Their theses as I state them below are **my knowledge of the literature, not re-read tonight**: Neumann argues against a universal on-beat, upper-note rule for Bach and confines inégalité to French music; Hefling and Fuller take inégalité and overdotting as wider practice; Ledbetter documents French style (style brisé, French dance types, French ornament practice) throughout the WTC.
- Bärenreiter's preface to BWV 831/831a: the 1735 print notates the dotted rhythms of the earlier C minor version more precisely (sharper), which is the standard evidence that Bach wrote overdotting out when he wanted it (verified via the publisher's preface summary).
- J. A. Scheibe's complaint (*Der critische Musikus*, 1737) that Bach writes out in notes all the ornaments other composers leave to the player: **well known; wording not re-checked**.

**Not done tonight (the web tools could not read the scans):** d'Anglebert's and Rameau's tables sign by sign, Saint-Lambert, Loulié, Hotteterre. A Sonnet worker with the IMSLP scans (page images) can fill these in; nothing below depends on them except the exact speed and shape of a few compound ornaments.

## 3. Judgement: three layers, kept apart

### (a) Ornaments printed by Bach, played in the French manner (within the owner's rule)

| Bach's sign | French name and manner | Default (automatic, band and player) | Player's gesture |
|---|---|---|---|
| Trill (tr, the wavy sign) on a long note in a French or slow piece | **Tremblement appuyé**: upper note leaned on, beats slow then faster, stopped on the main note (point d'arrêt), all inside the note's value (Couperin) | appui about a third of the note (shorter on short notes), beats accelerating from about 7 to 12 a second, point d'arrêt the last 15% (today's D319 settle) | **Land = upper note (the appui). Still thumb = appui continues. Shake = the beats, speed following the thumb within limits. Stop = point d'arrêt.** |
| Same sign on a short note | Trill "si court qu'il n'a ni appui, ni point d'arrêt" | as today (Bach's short Trillo / Pralltriller) | as today |
| Trillo und Mordant; Doppelt-Cadence (D, U, R) | **Tremblement lié / double cadence**, the closing turn | as today, with the accelerating beats | as the trill; the closing played when the thumb stops |
| Mordent | **Pincé**; on a long note **pincé double** (several beats), fixed on its note | single pincé, quick, on the beat (D408); double on notes of a beat or more in slow pieces | **Keep shaking down = more beats; stop = point d'arrêt.** |
| Small note from below (Bach's Accent steigend) | **Port de voix**, on the beat (Couperin: "frappe avec l'harmonie") | on the beat, length by the note (as today) | **Land = the small note; slide one step up = its resolution, when you choose** (bounded: at least a 16th, at most the main note's half; default length if the thumb never moves) |
| Small note from above filling a falling third (Accent fallend) | **Coulé**, on the beat | as today | as the port de voix, sliding down |
| Accent und Mordant | **Port de voix et pincé** | appoggiatura then pincé | land, slide up, shake down |
| Written arpeggio sign (where printed) | **Arpègement** | spread from the bass, speed by tempo | (chords are the band's, D363) |

Why this is legitimate and not invention: the signs are Bach's; the realisations are Couperin's own words; and Bach's table descends from the French one. Where Neumann objects (pre-beat grace notes in Bach), the safe course is: on-beat as default (Couperin, and the game's present practice), never pre-beat automatically.

### (b) Unmarked French practice that adds no notes but changes timing or length

| Practice | Where it fits in the game's pieces | My verdict |
|---|---|---|
| **Suspension** (a long melody note struck a little late, the bass on time) | slow French movements: Goldberg Aria, Var. 13, Var. 25; French Suite 5 Sarabande and Loure | **Yes, as the player's freedom**: it is only the player's own timing. Needs the judging to forgive a deliberate late landing on long notes in slow pieces (no "late" penalty within, say, a 16th). Ask the owner; small job. |
| **Aspiration** (a note detached) | everywhere | Already free (the player's lift). |
| **Arpègement** of chords | the band's chords on the harpsichord (D363 gives chords to the band); final chords; Sarabandes | **Yes for the band, after listening**: bottom to top, 15-30 ms per note by default, longer at cadences and in slow pieces. No note added. |
| **Tenues / style brisé** (broken-chord notes held over, the harpsichord's way of sustaining) | BWV 998 Prelude; French Suite 5 Allemande; WTC I/1 Prelude (a harpsichord piece in the game); Sinfonias' broken figures | **Yes for the band, after listening**; the player's own hold-over already exists (D364). This is likely the largest single gain in how the harpsichord sounds ("sounds ok when the piece has articulation"). |
| **Inégalité** | in principle stepwise eighths of French dances (Gavotte, Bourrée, Sarabande, Menuet; the Loure is already dotted in Bach's notation) | **Not by default.** Bach writes in "the true values" in the Italian way more than the French (Couperin's distinction); scholars divide (Neumann against, Hefling/Fuller wider). A swing in the band against an even player (or the reverse) would clash in imitation. If the owner wants it: player-led, in named French dances only, the band following the player's degree. |
| **Overdotting / synchronised upbeats** in French overtures | Goldberg Var. 16; WTC I/5 fugue (in the overture style); Partita 4 when it comes | **Not by default.** Bach's 1735 re-notation of BWV 831 shows he wrote sharper dots when he wanted them. Possible as a question. |

### (c) Added ornaments (breaks the owner's rule: questions only, never defaults)

- Cadential trills on unmarked cadences; ornamenting the repeats; ports de voix and pincés on unmarked notes. French practice allowed some of this (Saint-Lambert reportedly, **not verified**), Couperin forbade it for his own pieces (1722 preface, **wording not read**), and Bach notated his ornaments (Scheibe). The case for adding is weakest for Bach of all composers. **Recommendation: none automatic.**
- Where Bach himself wrote an ornamented version (e.g. English Suites 2 and 3, "Les agréments de la même Sarabande"), playing it is not adding. Not in the game yet; note for when the English Suites come.
- The player's own free ornaments (D314, D1396) are the owner's earlier decision and stay. The question: may the harpsichord's free set gain the French forms (appuyé trill, port de voix et pincé, pincé double)? I recommend yes, because the player, not the game, adds them.

## 4. Which pieces

| Piece in the game | French character | What applies | Ready? |
|---|---|---|---|
| **Goldberg Aria** (bwv988-00) | French sarabande with dense printed ornaments (45 ornamented notes in the game's data) | (a) all; (b) suspension, arpègement in the band | **Yes: the first listening page** |
| Goldberg Var. 13, 25 | ornate slow melodies | (a); (b) suspension | yes (14 and 19 ornamented notes) |
| Goldberg Var. 16, Ouverture | French overture | (a) trills, mordents, turns (29 ornamented notes); (b) overdotting = question | yes for (a) |
| **French Suite 5** (bwv816-1 to -7) | French dances (Allemande, Sarabande, Gavotte, Bourrée, Loure; the Courante and Gigue are, as I recall, of Italianate type: check) | (a) all; (b) suspension, tenues, arpègement; inégalité = question | **No: the print's signs are almost absent** (the game's data has one trill in the Allemande, one grace note in the Sarabande; a Mutopia list in data/sources/bach-suites-ornaments seems not merged; to check against the Bach-Gesellschaft print) |
| BWV 998 Prelude | lute style, style brisé | (b) tenues above all | yes |
| WTC on the harpsichord (I/1 and I/2 prelude and fugue, II/2, II/9 and others; I/5 fugue in overture style) | French elements as Ledbetter describes | (a) printed trills, appuyé where the note is long; (b) tenues in I/1 | yes for (a) |
| Sinfonias (e.g. No. 5 in E flat, No. 9 in F minor) | aria-like ornamented melody | (a) | signs in data/wtc/ornaments.json (not counted tonight) |
| Partitas (being read from the print) | French dances, Partita 4 Ouverture | as French Suite 5 | later |
| Concertos, organ works, Art of Fugue, chorales | Italian or German | none of the French specifics | — |

## 5. Small build plan (each step ends with tests; anything audible waits for the owner's ear)

1. **Data (Sonnet worker, cheap, now):** merge French Suite 5's printed signs (the existing Mutopia list, checked by eye against the Bach-Gesellschaft print, as done for the Partitas); confirm the Goldberg Aria's signs against the 1741 print. No sound change.
2. **The French realiser (one builder, medium):** a third ornament style "french" beside "explication" and "cpe" (src/music/ornaments.ts), harpsichord only, automatic: appuyé trill on long notes in slow or French pieces, accelerating beats, point d'arrêt; pincé double on long mordents; grace notes on the beat. Band and player alike. **Listening page 1** (below). Tests: note counts unchanged outside the ornaments; nothing added beyond the sign's own notes.
3. **The player's French gestures (medium; after D1396 is approved, since it builds on the early read):** land = appui for a written trill on the harpsichord; still = appui continues; shake speed = beat speed (bounded); keep shaking down = pincé double; slide a step = port de voix or coulé resolved. Hit-tests at 932×430 and 667×375. **Listening page 2** (scripted thumb).
4. **The band's performance layer (medium):** arpègement of band chords, tenues in broken figures. **Listening page 3.**
5. **Suspension forgiven (small):** long notes in slow pieces accept a deliberate late landing. Owner's yes first.
6. **Questions** (inégalité, overdotting, French forms in the free set) as the owner answers.

## 6. Things the owner did not ask about (joker)

1. **Done:** found that French Suite 5 lacks Bach's ornament signs in the game; without step 1 the French work cannot show there. *Who:* a Sonnet worker; cost small.
2. **Suggested:** the shake delay (findings doc) is exactly the French appui: for a written trill on the harpsichord, strike the *upper* note at the landing and let the shake begin the beats. This removes the "late ornament" problem for trills on this instrument without the large landing-time redesign. *Who:* the step 3 builder; cost included.
3. **Suggested:** D426's harpsichord coulé (lab only) fills any leap of a third or more; a harpsichordist's coulé fills a third. Under D1108 (instruments played as their players can), limit it to thirds on the harpsichord, before it ever leaves the lab. *Who:* any builder; cost tiny. Note too that it adds notes the print does not have, so it is category (c): the owner's yes is needed before it reaches play.html.

## 7. The first listening page (to build in step 2)

**Goldberg Aria, bars 1-8, harpsichord**, rendered by the real game offline as the D1396 page was (tools/touch/listening-session/):
- **A** today (Bach's Explication as realised now);
- **B** French manner of the same signs (appuyé trills accelerating, point d'arrêt, pincé double where the note is long, grace notes on the beat);
- **C** B plus the band's chords spread and broken chords held;
- **A-solo / B-solo:** the melody alone, so the ornaments are heard clearly.

Machine checks before the owner hears it (CLAUDE.md): each clip has the Aria's written notes and only the ornaments' own notes (counts per ornament against the realiser); each tested line alone has a clear fundamental at the written pitches, no hiss, no silence, harpsichord timbre; B differs from A exactly at the ornamented notes (onsets and counts listed), C from B at the band's chord onsets and note lengths; the bass audible and no line masking the others in C (spread chords must not smear the melody). Nothing ships without the owner's yes.

Decision numbers D1450-D1459 are reserved for this work; none is used yet, since nothing is decided until the owner answers.
