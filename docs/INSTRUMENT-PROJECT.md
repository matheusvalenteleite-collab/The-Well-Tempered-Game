# The instrument research project (opened 1 December 2026, D1165)

The owner (1 Dec 2026), after the instrument listening session (https://claude.ai/artifact/KvWUeW39abytuQvo93rxRo; its
renderer and page are in tools/touch/listening-session/): "this massive instrument research project, aiming at improving all
of them in all relevant ways". **This file records the brief only; no analysis was done in the session that opened it.** The
next session starts on the items below that the owner has already written down, one instrument at a time, and waits for the
owner's input on the instruments not yet discussed (the rest of the 25). Standing rules in CLAUDE.md apply throughout (no
sound change ships without the owner listening; classical instruments play only as their players can, D1108; loudness never
tied to the score; the bass stays audible). Plan and show prototypes (listening pages) before building.


## LIVE GOAL (owner, 6 Dec 2026): good articulation for every important piece

Standing aim: every important piece gets researched articulation, not only notes and lengths. Coverage today (estimates): Mass 50%, WTC fugues 45%, Art of Fugue 40%, organ fugues 35%, Inventions/Sinfonias/Duets 30%, WTC preludes with figure rules 30%, other preludes 15%, everything else 10%. 460 of 545 MORE pieces have notes and lengths only. The gap is per-instrument tables, which exist only for harpsichord, piano and organ. Cheapest first step: switch layer-2 "by the music" articulation on for all fugues. Proposed order: Goldberg, suites, Musical Offering, organ chorale books. Map: docs/PIECE-KNOWLEDGE-REPORT.md.

## TOP ITEM (coordinator, 6 Dec 2026): three sounds fail the lift study's own clarity checks with no lift at all

The second per-instrument lift page (docs/reviews/study-ornaments-lift/L4-performers-lift-plan.md; checks in
tools/touch/listening-session/lift-family-2/CHECK.md, commit 2c33bd56) rendered each sound plain (clip A) and checked every voice.
- **GUITAR QUARTET** (guitarQuartet): the alto alone is clear in 39 of 50 notes (needs 90%); 42/48 in another 4-voice fugue.
- **SOLO VOICES** (soloVoices): each voice alone is clear in only 9-22 of its 25-53 notes; the lines mask one another; **the bass is not audible**.
- **BACH BRASS** (bachBrass): the bass is masked (clear in 13 of 45 notes).
**Possible rule break in the live game:** solo voices and Bach brass may break "the bass stays audible" (CLAUDE.md). Confirm on
the live mix first (these were study renders); a level refit that fixes that rule may ship without the owner listening.
Their lift page waits until these sounds pass.

## SECOND ITEM (owner, 6 Dec 2026, D1969): the chip sound is harsh and fatiguing

On the chip lift page the owner chose no lift and called the lift "too coarse, nagging to the ear", "and so is the whole chip
sound". Make the chip timbre gentler (CLASSIC CHIP first; check its relatives). The owner hears it on a listening page before
anything ships.

## PRIORITY ORDER (the owner and the coordinator, 1 Dec 2026, late evening; supersedes the tracker's order)

The owner: "i made the other account focus solely on GUITAR ENSEMBLE for now (the successor of BOSSA NOVA, MUZAK was put to low or
no priority, i lost faith in it). next in priority on instrument research and development should be: ABBEY ROAD as 'the Beatles
playing Bach': replace the organ. VAUDEVILLE reworked into ACCORDION. JAZZ QUARTET's piano: blues and jazz gestures … Ideas from here
might also affect the solo PIANO instrument, on which we haven't worked for a long time, and thus, currently lacks mechanic
sophistication vis a vis gameplay's new features. FLUTE & HARP … a smaller set of well-tuned ensembles, keeping ZELENKA TRIO, FLUTE &
HARP and BACH BRASS. you decide the rest of the order with the things i haven't mentioned."

- **Separate tracks:** CAPELLA (the Baroque ensemble and singers, the Mass; two sessions, top priority). The other account: GUITAR
  ENSEMBLE only (BOSSA NOVA's successor). MUZAK: low or no priority.
- **This account's instrument queue, in order** (the owner's four first, then the coordinator's order):
  1. ABBEY ROAD as "the Beatles playing Bach" (replace the organ; the analysis over all its pieces, the owner's notes above).
  2. VAUDEVILLE reworked into ACCORDION.
  3. JAZZ QUARTET's piano: blues and jazz hands (BACKLOG; the piano cannot bend, never add notes: options for the owner), and from
     it the solo PIANO brought up to the game's newer mechanics (gestures, joins), with its modern articulation (BACKLOG, D1188).
  4. FLUTE & HARP and the ensembles: a smaller set of well-tuned ensembles (ZELENKA TRIO, FLUTE & HARP, BACH BRASS stay, D1067).
  5. Cheap faults, swept in one round: the click check on CHORINHO's winds and BACH BRASS; the breath as air; PSYCH's buried soprano
     and alto; SUPER 16-BIT's loud harpsichord and shy I/19 voice.
  6. STRING CONSORT's modern articulation (BACKLOG, with the piano's).
  7. SWITCHED-ON's I/7 prelude: articulation, into the main game.
  8. "Hold grows an echo" (TOMITA, BERLIN SCHOOL, SUPER 16-BIT, ABBEY ROAD's guitars; GESTURES-NEXT.md item 2), with BERLIN
     SCHOOL's dub question put to the owner.
  9. The synths and chips: CLASSIC CHIP's voices, TOMITA's balance and bass, SID 64 rebuilt or retired.
  10. Cross-cutting: trills and ornaments on every instrument; the 2-, 3-, 4-voice audit.
  11. Drums offered on every piece, the organ included (BACKLOG).
  12. Prelude II/1's plucked bass on a sustaining instrument (an A/B).
  Then the gesture batches still to come (voices and winds; brass, organ, harpsichord, piano), and the USER'S MANUAL.
- Open for the owner: the harpsichord, slim or full.
- Open for the owner (D1880, 6 Dec): the harp's damping, A today / B rings with clashes stopped / C resonant; page https://claude.ai/artifact/WC1LsUPaYN9zWoXC1dmdE8, report docs/reports/INSTRUMENT-NEXT.md.

## Across the project

- **Researched articulation is a priority (the owner).** PSYCH's B clip (WTC II/22, researched articulation: Busoni's marks, a
  character, the instrument's table) "sounds much better, even in band instruments"; the A clips, which are pieces without it, sound
  stiffer. Extend researched articulation beyond the WTC fugues and the Art of Fugue.
  - **A general articulation layer, prototyped on BWV 578 (D1164, D1169; the organ fugues' listening harness):** E, by the music (a
    repeated note apart, a leap a little apart, a step nearly joined: the owner, "much greater than what we initially had"); S, the
    subject articulated alike at every entry (from the game's entries); M, strong and weak beats by length only. Written for any
    instrument; a build would carry it out per instrument (key release, bow, tongue). Next candidates: dissonance and resolution
    joined, a breath before an entry, the room and the tempo setting the amount.
  - Covered today: the 48 WTC fugues (Busoni's whole-piece reading, D385-D394; per-fugue character, D309; instrument tables
    from 84 piano performances of 29 fugues, D309) and the Art of Fugue's 19 pieces (the print's slurs and dots, D871; not
    Contrapunctus XIV, the unfinished fugue). Everything else has only the generic instrument tables (practice.ts) and the
    print's ornaments: the preludes, Inventions, Sinfonias, Goldberg (its 1741-print articulation was noted "to follow" in D867,
    not done), French Suite 5, BWV 998, 903, 951, 906, the concertos, motet, cantata, Mass, Orgelbüchlein, Schübler, CU3.
- **The sampled harpsichord (the owner: robotic, toy-like; performance and instrument both).** The diagnosis so far (from the code,
  not by ear): one unnamed VCSL set, one registration; on a phone the slim policy (BAND_SLIM/KEYS_SLIM, D540/D560: mono, 24 kHz,
  notes cut at 3 s, a recording every third key, one layer) so most notes are a neighbour re-tuned up to a semitone; the same
  sample on every strike; the stops simulated; the two-manual script only for WTC II/2 (harpsi-manuals.ts SCRIPTED); the time
  shaped only ±18 ms. The listening page's last section plays WTC II/2 and BWV 816/1 slimmed against the full set
  (`UNSLIM=1`; they differ little in brightness by measure). To do: the owner's verdict on that pair, then a better set and/or a
  historically informed performance layer (rhetorical timing, chord spreading, registration beyond II/2), as A/B prototypes.
- **Also in the owner's list below:** every ensemble to be compared and merged toward "x optimized ones".

## Per instrument (the owner's words, 1 Dec 2026, summarised)

**CHORINHO** (clip 10; A = WTC II prelude 1, B = fugue 1). The band "sounds quite cool on the C major prelude"; the lack of
articulation is "damning" to the performance.
1. Articulation and overall performance of the prelude by the band: what is needed; **if not too difficult, the next listening
   page adds an improved version of the C major prelude (II/1) with CHORINHO.**
2. Percussion: more research and realism; a better pandeiro (essential to choro; "shy and bland, almost invisible" now); consider
   a **cuíca only at subject moments of a fugue**. The one thing that works in BOSSA NOVA's drums is its bass-drum (surdo) beat,
   "characteristic of bossa nova and samba": the improved CHORINHO may use it with the other percussion.
3. On headphones the guitar overcomes the flute in volume or presence (the owner cannot judge the specifics): measure it.

**ABBEY ROAD** (clip 11). Replace the organ; the aim is "The Beatles playing Bach". Do the initial analysis over **all** the
instruments (the organ is only the one that fits the idea least): a bass more like McCartney's; one guitar like John's, the other
like George's; the fourth instrument undecided.

**PSYCH** (clip 12; A = WTC I/20 fugue, B = II/22).
1. Check whether the flute's first notes sound laggy, as if the instrument is still loading (lead: sampled.ts plays the
   synthesized patch until a note's recording is decoded; the render harness waits 1.5 s and the phone loads by range).
2. Soprano and alto are buried in the mix; the alto "doesn't have a lot of character": improve or substitute the alto.
   Bass and tenor "sound great"; this pair is one of the owner's favourites in the game. What to do about PSYCH overall.
3. B (II/22, researched articulation) sounds great (see "Across the project").

**BOSSA NOVA** (clip 13; A = II/7 prelude, B = II/7 fugue).
1. In the prelude the drums "sound more like noise hiss than proper drums": find what happened.
2. In fugue II/7 the bass sounds terrible: D1095/D1103 made the plucked double bass (jazzBass, jazzBassHard: JAZZ QUARTET,
   BOSSA NOVA, SALSA) hold its long notes (3 dB a second, HELD_BASS) after a player's report; the owner now calls the result weird and
   unnatural. What happened, and how to improve it.
3. Split the two ideas BOSSA NOVA mixes: **GUITAR QUARTET** (or a better name): classical character, an established group
   published by a good label (e.g. Deutsche Grammophon) playing Bach in that setting; and **MUZAK**: a preset with strong bossa nova
   qualities but not an acoustic bossa group, smooth, "muzak-ey", a soothing beat. Initial study of both.
   The bossa bass-drum beat is to be reused in the new CHORINHO.

**VAUDEVILLE.** "A pointless instrument"; its one interest is the accordion's first appearance. Rework into **ACCORDION**: a
solo instrument as a classical accordionist on a top instrument, recorded for a top label, would play Bach. The research of that
repertoire and recordings is for the session.

**Chromatic Fugue BWV 903/2** (FLUTE & HARP's default piece). Little is known of its articulations and performance details:
"stiff"; it lacks crucial trills. Research the sources (the 1730s/Bach-circle copies, editions' trills) and its performance.

**FLUTE & HARP.** A misnomer: for 3+ voices (nearly all pieces) it is a strings, harp and flute ensemble. It sounds pleasing but
underdeveloped. How does it differ from BAROQUE BAND, ZELENKA TRIO and similar ensembles? Take the best features of each to arrive at
**x optimized ensembles**. Standing rule: ZELENKA TRIO, FLUTE & HARP and BACH BRASS stay (D1067), so merging must not drop a
player's favourite without asking.

**ORCHESTRA & ORGAN.** Its reason for being: pieces of many voices (the Mass in B minor). On Fugue I/8 the owner was impressed by the
quality and clarity of the middle voices (question: which instruments are used there? answer it from presets.ts and the stage plan,
stage.ts); there is room for improvement and he is "not in love" with the instrument as a whole. Analyse and improve.

**Every other instrument** (the harpsichord above; piano, organ, string consort, baroque band, Zelenka, brass, jazz, salsa, the
chips and consoles, synthesizers, voices): the owner's input is awaited.

## The owner's second round of notes (1 Dec 2026, on the listening session; summarised)

**CLASSIC CHIP.** Give each voice a subtly distinct character, like different settings of one synthesizer: better polyphony, a more
attractive face; it stays a good-for-all synth.

**SUPER 16-BIT.** The "piano" stands out far too much (in three and four voices the alto is `s16Harpsi`, the 16-bit harpsichord, which the
owner hears as a piano): perhaps the wrong instrument for the band; analyse, with possible changes of instruments. The soprano (violin)
is liked. Fugue 19's first voice is too shy (find which instrument). It sounds more interesting on the six-line concerto than on a
three-voice fugue: **perhaps designed for many voices, not for trios and quartets, a design problem that may touch many instruments**
(most pieces have 3-4 voices). The owner asks for a clear distinction: instruments good for few voices, for many voices, and good for all.

**SID 64.** The brassy instrument that starts I/24 is bad and uncomfortable; the set sounds bad on few-voice fugues, uninteresting, an
unhappy choice of instruments: "little reason of existence". The owner asks my view.

**SWITCHED-ON (with machine drums), the E-flat prelude I/7 and fugue I/7.** The prelude "so cool"; with an articulation and performance
study it would be "incredibly cool"; **it is fugal: a priority among the new pieces for the main game.** The fugue on it is a model of a
piece made musically and as a game good. Its trills still sound weird: the trill and ornament work (D1164's organ trills) concerns every
instrument.

**BERLIN SCHOOL.** Invention 2's top voice is uninteresting, above all in two voices; fugue 2 better in three, with "a bit of a dub vibe"
the owner likes. Improve toward dub, or a separate DUB instrument? Refresh the concept.

**TOMITA.** The unfinished fugue's first instrument (a slapback-like echo on every note): let the gameplay control how present the echo is.
TOMITA unimpressive on the unfinished fugue, cuter and more distinctive on fugue 11; the soprano a little low (headphones?); in 11 the
bass too unlike the flute-like alto and soprano; the fourth instrument (only in the unfinished fugue) perhaps the best of all.

**VOCAL SYNTH and SOLO VOICES.** Still very unhappy with both: some voices sometimes human, many more like artificial instruments. Fugue
10 on SOLO VOICES sounds super weird: quick runs artificial, no vowel features, "a machine that is broken". The owner is no expert in how
they ought to be built: the study must find what he may be missing.

**Headphones and the phone mix (the owner, 1 Dec 2026; a standing rule of the project).** The game gives every touchscreen the phone mix
(isPhone: maxTouchPoints > 0), tuned for a phone's small speaker (the bass lifted above 500 Hz, phoneGain, the trims, a shorter room);
the owner often listens to it on headphones, where those corrections are heard as they are not on the speaker. So: (1) a balance or tone
complaint heard on headphones is checked against the phone-speaker model (D645's tool) before the phone mix is changed: a fix must not
spoil the speaker; (2) listening pages say which mix each clip is and, where balance is the question, give both (the phone mix, for the
iPhone's speaker, and the computer mix, for headphones); (3) a HEADPHONES setting (a browser cannot detect headphones) is a candidate
for workstream 3: the phone's player with headphones would get the computer mix.

## The plan (D1167, 1 Dec 2026: how the project is run)

**Workstreams.** Every item above belongs to one of five, each with its own tools and expertise:
1. **Articulation** (cross-cutting, the owner's priority): readings for the pieces that have none (preludes, Inventions, Goldberg, suites,
   concertos, organ works). Route per piece: a whole-piece edition where one prints real articulation (Busoni for the fugues); otherwise
   period rules (D1166's trial) checked by ear. First test case: CHORINHO's II/1 prelude (D1166).
2. **Percussion**: CHORINHO's pandeiro and cuíca, the samba/bossa surdo beat, BOSSA NOVA's drum hiss; later every band's drums.
3. **Engine and mix faults** (measurable, often bugs, cheap to fix): PSYCH's flute lag, CHORINHO's guitar over the flute on headphones,
   BOSSA NOVA's held bass, PSYCH's buried soprano and alto.
4. **Ensemble redesigns** (big builds, each needs a study and prototypes first): ABBEY ROAD as the Beatles, GUITAR QUARTET and MUZAK
   from BOSSA NOVA, VAUDEVILLE into ACCORDION, FLUTE & HARP against the other ensembles toward "x optimized ones", ORCHESTRA & ORGAN.
5. **The harpsichord** (the samples, then a performance layer), and BWV 903's articulation and trills (workstream 1's sources).

**Order.** Faults first (3), because they are cheap and they distort every comparison; articulation (1) and percussion (2) next, CHORINHO
first; redesigns (4) one at a time, study then prototype, after the owner's input on each; the instruments not yet discussed wait for
the owner.

**Rounds.** The project moves in listening rounds: a round is one page of at most about eight comparisons (A = today, B/C = candidates,
loudness-matched), the owner's picks, then the builds of what was picked, all logged as D-numbers. A build ships only after its round.

**Workers.** The coordinating session plans, briefs, checks and assembles each round's page; at most two workers at a time (CLAUDE.md),
each with a narrow brief, its own worktree, a dev server port of its own (5320, 5330; the coordinator 5300), and no sound change outside
a switch that is off by default. Workers report findings and clips, never progress. Research workers cite sources; nothing invented.

**Decision numbers:** this project takes D1181-D1189, then D1210 on (the Batch 3 gestures session D1190-D1199, the organ fugues session D1200-D1209; agreed 1 Dec).

**Tracker** (update with every round):

| item | workstream | status |
|---|---|---|
| Mass in B minor: articulation and performance (HIGH PRIORITY, the owner; docs/BACKLOG.md) | 1 | research, a reading per movement, A/B pages; not started (its big choruses now default to SWITCHED-ON, CLASSIC CHIP or SID 64 by movement, D1192) |
| CHORINHO II/1 prelude articulation | 1 | round 1 page https://claude.ai/artifact/BWu1hTEt5EjL5JvhtNxRP8 (D1166); round 2: A/B/C re-rendered with D1177's flute and D1185's balance (bars 1-14, phone mix). The flute's slur-or-tongue stays its own by-the-piece pattern under any reading (step.ts: a reading's slurs do not reach CHORINHO's flute); a reading changes which of its notes are joined, their length and weight: of 127 flute notes, detached/slurred/tongued-in-legato A 51/29/47, B 4/53/70 (Busoni's "legato" joins nearly all; notes +1.9 dB), C 65/29/33 (its pair slurs' short last notes and portato eighths detach 14 more; eighths 0.23 s against 0.28; notes -0.8 dB); page https://claude.ai/artifact/TsS7tff92NQajUxDq3ciJo; **the owner approved C (D1186): built as the game's reading, PERIOD RULES (D1187, docs/wtc/readings/period/), the piece's default while Settings' markings switch is on; checked on the harpsichord, PIANO and STRING CONSORT (no note lost; −0.3/−1.0/−0.6 LU); before/after clips waiting for the owner's ear before it ships**; **by the sound since D1188 (the owner, 1 Dec: not on PIANO and STRING CONSORT, modern instruments in today's style): withheld also on ORCHESTRA & ORGAN, FLUTE & HARP, BACH BRASS and the WIND QUINTET trial (modern concert instruments); taken on the harpsichord, the organ, the period bands (BAROQUE BAND, ZELENKA TRIO, TRAVERSO), SOLO VOICES, CHORINHO and the other popular bands, the consoles and the synthesizers (`readings.ts` NOT_PERIOD); a modern articulation for PIANO and STRING CONSORT in BACKLOG** |
| CHORINHO pandeiro | 2 | the owner chose B (D1176's MeanRaccoon pandeiro with its jingles), then: too high in the mix, and no tamborim, agogô or ganzá heard. D1181 ("pandeiro" choice, still off for players): the pandeiro 4 dB and the surdo 5 dB down (the whole percussion 3 dB under B, -16.7 LU under the band), the tamborim, agogô and ganzá from the first bar, light (they had played only in fills, or never in a prelude; the ganzá 34 dB under the pandeiro). Clips A/B/P and each part alone; page https://claude.ai/artifact/DFRBUS99TPoxyABpEzbv4v. **Approved** ("new balance is great") and made the game's (D1183; PANDEIRO 2 withdrawn). The tamborim to be bettered (the owner: "look for a better recording"): D1184, a real tamborim (MeanRaccoon's, Freesound 844752, CC0) behind `MECH.choroTamborim` (OLD by default), its level matched; clips old/new waiting for the owner's ear (scratchpad tamborim-clips) |
| CHORINHO on the Canon perpetuus (BWV 1079/9) | note | the owner: "sounded really cool with those chorinho instruments" |
| CHORINHO flute: "puffed" blows (wtc2p01's near-solo opening); choro flute playing (Carrilho) | 1/3 | done (D1177, on dev): played by the piece (fast slur two/tongue two and drier, moderate slur three/tongue one, slow more legato; vibrato on long notes by the style); the game's default, OFF in the developer view; confirmation clips; next: the other winds the same way (later job); APPROVED by the owner (1 Dec: "Ship flutes! I loved all new versions"); to be released with the next batch of approved work (the owner chose to wait) |
| every wind instrument: the flute's lessons (joined notes under one breath, tongued as players tongue, onsets where the recording speaks, vibrato by the piece) | 1/3 | done (D1182, D1183: `MECH.windArt` BY THE PIECE the default): CHORINHO's clarinet (choro), VAUDEVILLE's clarinet (ragtime), BOSSA NOVA's alto flute and sax (bossa), FLUTE & HARP's alto flute (classical), JAZZ QUARTET's sax (swing), BAROQUE BAND's oboe (baroque), the WIND QUINTET trials (classical; heard by no player); the joined notes' string bow change gone (dips 8-18 dB → 2.5-8 dB), the clarinets' late onsets fixed; ZELENKA TRIO unchanged (its own join); page https://claude.ai/artifact/1UQ2mZhGgCpH1N6wWPBZUc. **Approved** ("all winds are sounding much better as well") and made the game's (D1183); OFF in the developer view the old sound |
| synthesized breath noise ("a weird low hiss" on low notes: patchNote's noise band-passed at twice the pitch; ~30 patches: TOMITA, synth flutes, organ pipes, sing*) | 3 | found by the Batch 3 session (D1178); candidate BREATH_LAB.air on its page https://claude.ai/artifact/KkYgWWymNreQ3PXTcc8ZYs; if approved, rolled out here sound by sound; D1191: TOMITA's flute and whistle given the air (Patch.breathAir) and their breath cut to 18% (the owner: "still too much air"); the other ~28 breath patches are this project's to roll out; PAUSED 1 Dec evening (the coordinator thinned the sessions): the rollout to the ~28 other breath patches not begun (a worker had only started listing them; nothing kept); next: `Patch.breathAir` per patch, the breath at least 18 dB under the band in every band (D1191's method), clips old/new, decision D1210; **2 Dec (the other account, D1280): far fewer than thought: seven unused patches deleted, the singers' breath the voices' own, anaWind only in the Mass; PIPE ORGAN's breath measured inaudible (36-68 dB under) and left; TRAVERSO A/B/C (C: air, 40% of the breath) on round 3's page https://claude.ai/artifact/LNUnJBTMUf6dennhD3AjSW, waiting for the owner's pick** |
| a click and low thump when a synthesized note is stopped (Chrome's cancelAndHoldAtTime: the old note cut ~95% in 10 ms; 48 of 75 synthesized voices: SWITCHED-ON, SID 64, TOMITA, BERLIN SCHOOL, BACH BRASS, CHORINHO's flute and clarinet stand-ins, SALSA's brass, ...) | 3 | found by the Batch 3 session (D1180); candidate STOP_LAB.smooth, on the same page; if approved, rolled out here with checks; live for every player since WTC 3.63 (D1194, the gesture session); the check on CHORINHO's flute and clarinet and BACH BRASS not yet done (PAUSED with the breath rollout); **checked 2 Dec (D1280): on CHORINHO's flute and clarinet and BACH BRASS no difference and no click added; done** |
| CHORINHO guitar over flute (headphones) | 3 | done (D1185, on dev, the game's default): re-measured with D1177's flute on six pieces (phone path, speaker model, computer path): level in loudness but the bandolim's plucks 5-15 dB sharper at the attack; the flute's seat +2 dB (+3 dB took the 7-string past D645's 6 LU on the speaker model; a softer pick edge changed little and dulled the steel); clips before/after (the Canon perpetuus) for the owner's ear; a HEADPHONES setting still a candidate |
| PSYCH flute's late first notes | 3 | done (D1177, on dev): detached notes entered where the recording speaks (Patch.speaks on k2Tron), nothing else on PSYCH changed; the owner's yes (round 1, question 2); clip I/20 new vs old |
| CHORINHO flute "puffed" (II/1) | 1/3 | found (D1174): every joined note was a string's bow change; the owner loved B and C; made the game's by the piece (D1177) |
| PSYCH soprano and alto buried; the alto's character | 3/4 | waiting |
| BOSSA NOVA drum hiss; held bass (D1095/D1103) | 2/3 | round 3 (the other account, 2 Dec): the hiss found (D1282: a prelude read as one long episode, the brush's stir throughout; `BOSSA_LAB.noEntries`, off); the bass (D1281: the hold's loop a steady tone; `BASS_LAB.mode` plain/natural, off); page https://claude.ai/artifact/LNUnJBTMUf6dennhD3AjSW (drums A/B, bass A/B/C, C proposed), waiting for the owner's pick; then build the picks (one line each: the switch's default). **The owner (2 Dec): "i'm not a fan of the bossa nova bass. maybe by trying to fix it we're actually losing time … what it needs is modification. i'm also not a fan of the guitars in bossa nova, they're so artificial." So the bass fix is parked (`BASS_LAB` stays "held"); the bass and the guitars go to BOSSA NOVA's redesign (new instruments, with GUITAR QUARTET and MUZAK)** |
| GUITAR QUARTET and MUZAK | 4 | GUITAR QUARTET: study approved (D1283, 2 Dec): four classical guitars, the bottom a seven/eight-string playing the bass where written; round 4 page https://claude.ai/artifact/Q1tmcB6KLUDjq8hCtYCjsX (D1284): Meatbass rejected ("horrible"), removed; CHORINHO's classical guitar preferred but "robotic and artificial"; the owner accepted CC BY-NC; round 5 page https://claude.ai/artifact/KFtfbyAUPKkatQhLGMTCUW (D1285: Vaquero's guitar imported as cvGuitar/cvGuitarLow; plain and with the hands, against CHORINHO's), waiting for the owner. MUZAK: low priority (the owner: "we don't need a muzak sound") |
| ABBEY ROAD as the Beatles | 4 | study, after round 2 |
| VAUDEVILLE into ACCORDION | 4 | study (repertoire, recordings) |
| FLUTE & HARP and the other ensembles | 4 | comparison study |
| ORCHESTRA & ORGAN (I/8's middle voices: which instruments) | 4 | waiting |
| BWV 903/2 articulation and trills | 1/5 | sources |
| the harpsichord | 5 | the owner's verdict on slim vs full |
| CLASSIC CHIP: one synth, a setting per voice | 4 | study |
| SUPER 16-BIT: the harpsichord too loud; I/19's first voice shy | 3/4 | measure, then study |
| few-voice / many-voice / all-round instruments (every sound's 2-4-voice layouts audited) | 3/4 | audit (cross-cutting) |
| SID 64: rebuild around the chip's idioms or retire | 4 | waits until after the CHORINHO, PSYCH and fault rounds (the owner) |
| SWITCHED-ON I/7 prelude: articulation study; into the main game | 1 | priority piece |
| trills and ornaments on every instrument (I/7 fugue; D1164) | 1 | study (cross-cutting) |
| BERLIN SCHOOL: top voice; a DUB instrument? | 4 | the owner decides |
| TOMITA: echo by gameplay; balance; the bass | 3/4 | the echo by gameplay taken by the Batch 3 gestures session (D1170: the push sets the echo's presence, behind MECH.synth); balance and bass: study |
| VOCAL SYNTH and SOLO VOICES (II/10 on SOLO VOICES) | 4 | study (big); waits until after the CHORINHO, PSYCH and fault rounds (the owner) |
| every other instrument | | the owner's input awaited |

## Handoff to the Baroque ensemble session (1 Dec 2026)

The coordinator split off one project for a dedicated session (decision numbers D1270-D1279): **(a) ORCHESTRA & ORGAN rebuilt toward
historically informed performance, (b) the VOCAL SYNTH / SOLO VOICES study (singers that sound like singers), (c) the Mass in B minor's
articulation**. The owner's words: docs/BACKLOG.md's TOP PRIORITY item ("a canonic baroque instrument able to play through all of these
pieces in a style close to historically accurate performance … integrate the voices/singing … to clearly mark the difference between
orchestra and singers"). This session keeps everything else in the tracker.

**The Mass's articulation, done so far**
- Study and plan: `docs/research/MASS-B-MINOR-ARTICULATION.md` (sources: the 1733 Dresden parts, D-Dl Mus.2405-D-21, public domain,
  https://digital.slub-dresden.de/id278110185; the autograph P 180 not seen, Bach Digital was down; editions: Smend NBA II/1 1954, Rifkin
  Breitkopf 2006, Wolf Bärenreiter 2010, Leisinger Carus: a private check only, D366; per-movement plan; order after Kyrie I: Et in terra
  pax, Qui sedes, the trumpet choruses).
- The owner's rulings (1 Dec): Bach's p/f played as modest terraced loudness (as Busoni's levels in the fugues); the Domine Deus keeps
  the later score's even notes (no Lombard rhythm).
- **Kyrie I prototype (D1189)**: page https://claude.ai/artifact/59xjhHfqwQkxmuEbwxLA2M (bars 1-12 and 28-40: A today on SWITCHED-ON,
  B the print's marks, C B + the words rule + D1169's SM on unmarked instrument notes, D C on ORCHESTRA & ORGAN, with A on ORCHESTRA &
  ORGAN as reference; the owner's pick pending, via the coordinator).
  - The print's marks: `docs/wtc/readings/mass/bwv232-01-print.json` (618 slurs and 6 p/f kept where kuwitt's CC0 encoding of the 1856
    BGA and CCARH's MuseData agree; CCARH is rights-reserved, a check only; Dresden violin I bars 1-13 checked by eye: every printed slur
    there), built by `tools/touch/listening-session/mass-kyrie1-print.py`; `docs/wtc/readings/mass/README.md`.
  - The words rule: `docs/wtc/readings/mass/bwv232-01-words.json` (the print + 369 melismas joined) and `src/touch/music-articulation.ts`'s
    `words` option (a new syllable a fresh start, a stressed syllable held a little longer, never louder; a rough Latin stress rule). The
    game has the full Latin underlay for the Mass's sung lines.
  - Renders: `tools/touch/listening-session/render.cjs` (READING=, NO_READING=1, FROM_BAR, TO_BAR, PAD, ARTIC); the clips were in this
    session's scratchpad (ephemeral): the page holds them.
  - Nothing is loaded by the game yet: the readings sit outside the editions tools/touch/readings.ts reads.
- Related: the Mass's big choruses default to SWITCHED-ON, CLASSIC CHIP or SID 64 by movement (D1192); the Mass's voice colours (BACKLOG);
  the period reading's sound gate (D1188, `readings.ts` NOT_PERIOD: ORCHESTRA & ORGAN is among the modern sounds that do not take the
  period rules; revisit when it becomes a HIP ensemble).

**ORCHESTRA & ORGAN and the singers: what is known**
- The owner: ORCHESTRA & ORGAN "very low quality", "not in love with the instrument as a whole", but impressed by the clarity of I/8's
  middle voices (this file, "Per instrument"); VOCAL SYNTH and SOLO VOICES: "some voices sometimes human … many more often sound like
  artificial instruments"; II/10 on SOLO VOICES "a machine that is broken": quick runs artificial, no vowels.
- The winds' joined-note fault (a string's bow change at every join) was fixed for every sampled wind (D1182, default D1183): check the
  orchestra's winds benefit; ZELENKA TRIO and BAROQUE BAND are the period-instrument references in the game.
- A plan study was started here and stopped unfinished at the split: nothing from it was committed.

## Handoffs and "where things stand" (moved verbatim, 4 Dec 2026)
Open only the file for your task:
- docs/instrument/singers.md
- docs/instrument/orchestra.md
- docs/instrument/abbey-road.md
- docs/instrument/accordion.md
- docs/instrument/beatles-fourth-voice.md
- docs/instrument/where-things-stand-2dec.md
- docs/instrument/where-things-stood-1dec.md

## PIANO and JAZZ QUARTET's piano: design note (D1350, 2 Dec 2026; queue item 3)

**Where the piano stands (read from the code):** landing = the three touch zones (pianoZone: soft, normal, strong; the soft zone the softer recording); a held note: nothing (holdMode "none": a struck note has nothing to bend); a join is key to key (a new attack, no overlap); slides are the grace notes and the turn; WTC pieces play Busoni's reading, the rest the band's own tables (D1188 withholds PERIOD RULES from PIANO: "today's style, an improved one still to be worked out"). What the newer sounds have and the piano lacks: the flick (the attack's bite), a held push, a shake, a real legato.

**What a piano can do (the only things we may give it, D1108):** how fast the hammer strikes (touch: level and brightness together), how long the damper stays off (the sustain pedal: the note rings on after the key lifts, with the sympathetic halo of the other strings), the soft pedal (una corda: a veiled, darker, slightly quieter tone), and the overlap of one note with the next (finger legato; the second of a slurred pair a touch lighter). It cannot bend, vibrate or swell. A jazz pianist's "blue note" is a crushed note (a grace note a semitone below), a slide off the neighbouring key, a rolled chord, a tremolo: all but the last add notes.

**Proposal for the solo PIANO (nothing added, nothing timed except by the player's own thumb):**
1. FLICK = the hammer's hardness: a fast landing flick strikes brighter (the hard hammer's upper partials and the thump), within 1 LU on the phone model (D508).
2. HELD PUSH = the pedals: pushed one way the sustain pedal (the note rings on after the thumb lifts, a halo of sympathetic resonance, up to about 1.2 s), the other way una corda (darker, veiled). Neither moves a pitch.
3. SHAKE = none on the piano (the vertical shake stays the ornaments).
4. JOIN = finger legato: thumb to thumb the second note comes in as the first is released, an overlap of 40-60 ms, the second 1 dB lighter (the pianist's voicing within a slur); a tap after a gap stays a fresh, separate note.
5. MODERN ARTICULATION (BACKLOG): more legato in the lyrical voices and the detached subject kept (the existing articulation by the music, music-articulation.ts), the pedal changing with the bass (a halo until the bass note moves: it lengthens ringing, never adds a note), the pedal off in fast passages. A listening page decides the amounts.

**JAZZ QUARTET's piano (the owner's "blues-y and jazz-y"):** the same hands with the jazz idiom: the push = the pedal's halo shorter and drier (a club piano), the join = swung (the second note late and lighter) only if the owner rules that a join may be retimed. The owner's ruling needed (as with GAME BOY's arpeggio, D1178): (a) only pitches the band is sounding at that moment: a rolled voicing of the band's chord under the thumb; (b) the same pitch only: accents, ghosted weight, a swung join; (c) an explicit exception for the crush and the licks, adding notes (not recommended: Bach's notes are the work). **My choice, "wherever there's doubt choose best":** (b) for the first page, with (a) as one extra candidate; (c) not offered unless he asks.

**Listening page (next):** A today; B the solo PIANO with hammer flick + pedal push + finger legato; C B plus the modern articulation; for JAZZ QUARTET: A today, B (b) swung join + short pedal, C (a) the rolled voicing. Machine checks as the rule: note counts equal to A's (no note added), each variant differs from A, no part masked, the player's voice within 1 LU.

### HANDOFF (instrument session, 2 Dec 2026, after BEATLES): the PIANO build, where to start (D1351-D1359 are free for it)

Done and pushed: BEATLES (D1261-D1269, D1347-D1349), the sample audit, the design note above (D1350), approved by the coordinator: build the listening page with (b) plus (a), not (c). Not started in code. What I found reading the engine, so the next session need not:
- **The harness exists:** `tools/touch/gesture/render-hands.cjs <out> <jobs.json>` drives a player's line through the real engine, touch event by touch event (`g.down/move/up`), with gestures `flick`, `push`, `shake`, `sweep`, `pushshake` and `mech`: {…} flags held for the job (`lockMech`, src/bench/mechanics.ts). A piano job needs only `{sound: "pianoSampled" (or "jazzQuartet"), player, hands: {gesture, amp, minDur}}`. Vite on PORT, bench.html.
- **How a gesture reaches a sound (the guitar's way, to copy):** `touch-expr.ts` (`holdMode(kind…)`, `pianoZone`; the piano's holdMode is "none", the jazz kind's is per instrument) → the Play fields `landPlay` sets → `chip/sampled-note.ts`: `guitarCmd` (~line 690: `cmd.kind === "hard"` is the flick: a snap gain and an accent on the note's first ms; `bend`/`fx` the push) driven by `src/touch/guitar.ts` (`PickTracker`: the thumb's speed in the first 40 ms) and `src/bench/guitaring.ts`. A piano needs the same three pieces: (1) a flick reader reusing PickTracker; (2) a push reader (guitar's bend reading) mapped to the pedal; (3) the commands in sampled-note.ts.
- **The pedal is already modelled:** the piano's dampers (`SampledInstrument.damper`, `damping.ts`, D339): the release tau by register, a slur's end, and `Play.dampMul` (D385: "a palette's sparing half pedal": the dampers slower, `dampMulFor(midi, mul)`). The push = set `dampMul` (and, for una corda, a lowpass + about -1 dB with the soft layer) at the note's release from the push value; nothing new to synthesize except the sympathetic halo (a short low-passed, very quiet send of the undamped strings: optional).
- **The finger legato:** the join (thumb to thumb) today is a new attack with the previous note's own release; the overlap is the previous note's release delayed by 40-60 ms and the new note -1 dB (`Play.legato`/`lift`/`handover` at sampled-note.ts ~600-615 already distinguish a slur's end).
- **The modern articulation:** the existing articulation by the music (`src/touch/music-articulation.ts`, render.cjs `ARTIC=subject,metre,words,short,join`) with `join` longer and the pedal from the bass; a listening comparison of ARTIC settings is possible without any engine change (render.cjs, PIANO sound, WTC fugues + one Goldberg).
- **JAZZ (b):** a swung join needs a decision on retiming the player's own join (the owner's ruling (b) says yes only as his thumb's own timing: it is his thumb, so the engine adds nothing); the rolled voicing (a) = the band's currently sounding pitches struck in a quick upward roll under the thumb (`ch.note` calls with `pl` copies; counts must stay: the machine check is the band's note count + the rolled pitches ⊂ sounding pitches).
- **Machine checks the page needs:** per variant the clip's NOTE COUNT equals A's (no note added) except (a)'s rolled pitches (each a pitch sounding at that moment); each variant differs from A (residual); the player's voice within 1 LU on the phone model (D508); each seat alone pitched (seat-check.py); the pedal tails not masking (measure the band's other voices' level under the halo).
- **Order I would take:** (1) the articulation comparison page (no engine work, answers "modern articulation" first); (2) the flick and the finger legato; (3) the pedal push; (4) JAZZ's drier halo and (b), then (a). Each behind `MECH.pianoHands` (default off) until the owner picks; then default on, no settings switch (CLAUDE.md).

