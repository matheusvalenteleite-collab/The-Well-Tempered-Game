# The instrument research project (opened 1 December 2026, D1165)

The owner (1 Dec 2026), after the instrument listening session (https://claude.ai/artifact/KvWUeW39abytuQvo93rxRo; its
renderer and page are in tools/touch/listening-session/): "this massive instrument research project, aiming at improving all
of them in all relevant ways". **This file records the brief only; no analysis was done in the session that opened it.** The
next session starts on the items below that the owner has already written down, one instrument at a time, and waits for the
owner's input on the instruments not yet discussed (the rest of the 25). Standing rules in CLAUDE.md apply throughout (no
sound change ships without the owner listening; classical instruments play only as their players can, D1108; loudness never
tied to the score; the bass stays audible). Plan and show prototypes (listening pages) before building.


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

## CAPELLA's singers: where things stand (Baroque singers session, 1-2 Dec 2026; D1270-D1274)

**What exists** (all on dev; a listening-page PROTOTYPE, not offered: `presets.ts` PROTOTYPES, which the every-sound test sweeps leave out):
CAPELLA (soloists), CAPELLA CHOIR (three to a part), CAPELLA 440 (comparison) for Kyrie I (`bwv232-01`) and Cum Sancto (`bwv232-12`)
(`capellaPreset`, the seats; the orchestra's patches are the Baroque orchestra session's, `capella.ts` CAPELLA_ORCHESTRA).
- The words: `src/touch/vox.ts` (German Latin read into vowel, onset, coda), `src/touch/sung.ts` (Play.sung per note: syllable,
  first/last, breath; the phrase's shape PHRASE; `pieceVowels`), `src/touch/chip/vox-cons.ts` (consonants and breath around the
  vowel; the unvoiced from the singer's recorded cuts, `chip/vox-cons-load.ts`, `vox-cons-data.ts`), the vowel set chosen in
  `chip/voice-note.ts` (SampledInstrument.vowels), the choir's twins there too (Patch.vox.section), runs as one tone in
  `bench/game/step.ts` (`voxRun`, VOX_RUN; Play.steps/dips), the run's vibrato and fall in `chip/sampled-note.ts`.
- Recordings: `public/samples/voxSop_a` … `voxBas_u` (VocalSet f7, f8, m3, m8 on five vowels; 16 extremes from other singers,
  `tools/playback/vocalset/build_vowels.py`, `build_fill.py`); `voxCons_S/A/T/B` (`build_cons.py`, `cons-table.json`).
- Renders: `tools/touch/listening-session/render.cjs` with TUNING=1 DRUMS=none MIX=phone|computer MUTE=instruments UNSET SETS;
  articulation C = READING=docs/wtc/readings/mass/<piece>-words.json ARTIC=subject,metre,words (Cum Sancto's by `mass-print.py`).
  **Restart vite before every render batch** (a stale module renders a fallback sound silently).
- Pages: 1 https://claude.ai/artifact/V4siGzCXW5qSZL2nDoXWjK (the owner: "definitely in the right direction … far way to go"),
  2 https://claude.ai/artifact/XUtjbAfeMEhraFJzy5uHUM (singers round 2; judge the singers only: the orchestra under them is being
  redone by the orchestra session, D1276).
- Rulings: D1271 phrasing for the band's singers only; D1272 soloists and choir both, A = 415 default and today's pitch by TUNING;
  D1274 memory ceiling about 60 MB for CAPELLA, three conditions (loads only when chosen; the figure on each page; not shipped until
  a whole big chorus has run on the owner's iPhone); D1253 (coordinator) the non-commercial choir datasets usable, credited.
- Measured memory (budget.ts, phone): about 89 MB Kyrie I, 112 MB Cum Sancto slimmed; the singers' vowels 60-75 MB of it.

**Done since (2 Dec):** real consonants, measured vibrato, CAPELLA CHOIR on real sections (Choral Singing Dataset; `voxChoir*`, SampledInstrument.fallback to the soloist), memory to the ceiling (16 kHz, 2.3 s), page 3 https://claude.ai/artifact/RLRyDeXYL9dDChK5BnBq1H (with the orchestra session's D1277; ARTIC adds `short`).

**The iPhone trial (D1274), on dev from 2 Dec:** the developer view's SETTINGS › CAPELLA (TRIAL), OFF by default, unlocked devices
only (`src/bench/capella-trial.ts`, replaced by capella-sounds.ts in D1310; SoundFold's `extra`): ON, MORE BACH › MASS IN B MINOR › KYRIE I and CUM SANCTO offer
CAPELLA (TRIAL) and CAPELLA CHOIR (TRIAL) in ⚙ SOUND. CAPELLA ships to players only after a whole big chorus has run on the owner's
iPhone without a crash or reload. **This session paused here (2 Dec, its context long).**

**Night of 2-3 Dec (CAPELLA 2 session, D1305-D1308):** the owner on page 3 and the trial: "i like it! cool! but make the voices a little bit more front in the mix … just a touch" → D1305 (singers +1.2 dB, a presence lift on the vowel, drier send; live in 3.70's trial). The whole Mass: the orchestra session's line-up by movement (capella-seats.ts, D1278) with the trial switch on all 27 pieces and CAPELLA CHOIR's fallback by vowel (D1306; worst Et in terra pax 60.5 / 61.3 MB); the arias' soloists lifted to the choruses' margin, the continuo with them for D645 (D1307); the player's own line sings the words and the push bends its vowel (D1308, vox-bend.ts; render.cjs PLAYER=, BEND=1). Page 4: https://claude.ai/artifact/TLZBUhmgq55xYXwviBa2pM (voices forward before/after; Gloria, Et resurrexit, Credo on both sounds, Qui sedes, Domine Deus, Quoniam; the player's sung alto plain and bent). Not yet: the printed marks (mass-print.py readings) for movements other than 01 and 12; a default soloists/choir by movement for players.

**D1309 (same night, the coordinator's job):** the printed marks for every remaining movement: `mass-print-all.py` (the same kuwitt-and-CCARH agreement as mass-print.py, generalised; reproduces 01 and 12 exactly; CCARH fetched for the run from bitbucket.org/musedata/bach `bg/vocal/0232/stage2`, sparse clone, not kept) wrote docs/wtc/readings/mass/<id>-print/-words.json for all 25 others; `capella-readings.cjs` packs them into data/touch/capella-readings.json, which the game fetches only for CAPELLA's sounds and plays only on them, with the band's articulation by the music (subject, metre, words, short 0.3) for the 27 movements on those sounds. Weak spots: the Gloria (kuwitt has 4 of the print's 424 slurs: the words rule alone there) and the Pleni (11 of 75); Et in terra pax 357 of ~460 (some lines matched to a doubling part's CCARH file, so fewer agreements, never a wrong mark).

**Handoff (paused 3 Dec, waiting for the owner's verdict on page 4).** Live in the trial (3.71): D1305-D1308; D1309 on dev, not yet deployed. The page's questions: the amount of "forward"; each new movement; soloists or choir in the choruses; the player's sung line and the bend. Then: a default soloists/choir per movement for players; D1274's last condition (a whole big chorus on the owner's iPhone without a crash or reload); the cantatas and Passions (the orchestra session's list). Tools: render.cjs PLAYER=<voice> BEND=1 (the player's line), MUTE with explicit indices for pieces without `families` (MUTE=instruments mutes everything there); measure balances only where the singers sing (the scratchpad's pair.py method: K-weighted blocks gated by the singers' own). D1310-D1314 free.

**D1310 (3 Dec, the owner: "Add Capella as an instrument already"):** no more switch: MORE BACH › MASS IN B MINOR › any movement › SOUND › CAPELLA or CAPELLA CHOIR, for every player (src/bench/capella-sounds.ts). The Mass's default sound unchanged. **D1311 (the coordinator):** D1310 shipped a bug: sound.ts `playerSound` keeps only PRESETS ids and turned CAPELLA into CLASSIC CHIP; `offered` now admits the two (test d1311). Lesson: when a sound leaves PROTOTYPES for players, check it survives playerSound/soundFor, not only the picker. This session's next number: D1312.

**D1320-D1322 (2 Dec, research): singers rendered in advance.** A free neural voice (DiffSinger, "Chiaki", Ecclesiastical Latin) sang Kyrie I's Soprano I from the game's own score on this container's CPU; routes ranked in docs/research/SINGERS-ROUTES.md; page https://claude.ai/artifact/1txLWTQ4M5qrP2mCaBbei9 (today's CAPELLA soprano against it). The owner: "a thousand times more" like a person, but pop; page 2 (D1323) https://claude.ai/artifact/UV6B6bXWzhjqtv6kb7RLrU casts a free AI choir (UFR pack); voice conversion blocked twice (D1322, D1324). Round 3 (in D1323): POP CHOIR, SWINGLE and a Baroque setting of the AI choir, and every free singer found: https://claude.ai/artifact/Qm31exBAAaegCKxQTxQ5HX (docs/research/SINGERS-ROUTES.md); POP CHOIR in the game waits for the owner's go-ahead.

**Next, in order:** the owner's verdict on page 3 and on the iPhone trial; the player's own line singing the words (play.ts: Play.sung for the player's notes) with the vowel bent by a gesture
(push/sway: toward o-u darker, e-i brighter, crossfading to the neighbour vowel's recording; consonants and words untouched); a
default by piece (choir in the big choruses, soloists in arias); then the other movements and cantatas.

## CAPELLA's orchestra: where things stand (Baroque orchestra session, 1 Dec 2026; D1275-D1277)

**What it is now (D1277, `src/touch/sound/capella.ts` CAPELLA_ORCHESTRA; trial, not offered):** ORCHESTRA & ORGAN's own strings
(VSO2 violins, TinySOL viola mf, the Freesound cello; STRING_BOW; its room, send 0.16) with two changes: Bach's own winds on the
wind lines (the flute VSO2's, the oboes and oboes d'amore on ZELENKA's brighter Iowa oboe, ZELENKA's bassoon), each at the loudness
of the string it replaces and lifted 8 dB over 2.5 kHz; and quick notes more detached (music-articulation.ts `short` 0.3, by the
metre; render with `ARTIC=subject,metre,words,short`). Trumpets (BACH BRASS's Iowa non-vibrato), horn and timpani for the trumpet
choruses and the Quoniam. A = 415 (CAPELLA's pitch). Slim: BAND_SLIM (as ORCHESTRA & ORGAN), the orchestra 25 MB of Cum Sancto.

**How it got there.** D1275 (a "period" orchestra: least-vibrato pp strings, swells, a dark straight flute and darkened oboes,
violone 16′, organ on the bass, a wetter church) lost to today's ORCHESTRA & ORGAN by the owner's ear ("the older version actually
had better polyphony … better articulation, its brighter sound helps polyphony"). The diagnosis by measurement (D1276): the dark
winds lost 10-20 dB of 2-5 kHz presence on their lines; the pp strings spoke slower with shallower gaps and carried rumble under
200 Hz; the room was 1.5 times wetter. The lesson: for a sampled orchestra on a phone, "period" clarity comes from articulation
(detached quick notes, real gaps, quick onsets), bright recordings, a dry room and a light bass, never from soft or dark recordings.
A one-change-at-a-time page from A (https://claude.ai/artifact/Fkbr6SgsNnkgSZ5QhAiQ6E) was built; the owner said "choose best",
so each change was kept or dropped by measurement (D1277).

**Measurements (Kyrie I bars 12-16, each line rendered alone; tools in this session's scratchpad, method in D1276/D1277):** against
ORCHESTRA & ORGAN, 2-5 kHz share -9.8 dB against -9.5, centroid 872 Hz against 811, the upper lines heard clear of the others 45% of
the time against 40%, deeper gaps and quicker onsets on every upper line, each line within 1 dB of today's loudness. Cum Sancto
bars 1-20 on a phone: 9 notes cut early with soloists, 69 with the choir (58 of them the choir's extra bass singers, 11 orchestral
doublings, a trumpet note and a timpani ring; never a principal singer, the continuo or a bass-line note).

**Unused, kept:** the VSCO non-vibrato violone and flute sets (capViolone, capFluteNV; D1275), `Patch.sub` (a line an octave below),
the wind-art rows baroqueFlute/Bassoon/Trumpet/Horn.

**2 Dec night (D1278):** the owner liked page 3 ("i like it! cool!"). The orchestra's line-up for every movement of the Mass is in
`src/touch/sound/capella-seats.ts` (`capellaPieces`, the one source presets.ts reads; CAPELLA 2 builds the singers on it): Bach's
instrument on every line and every colla parte doubling, trumpets and timpani, the Quoniam's horn and bassoons, the arias' obbligati,
the Domine Deus's continuo pizzicato (to check against the Dresden parts), soloists in the arias on both sounds. Measured on a phone,
every movement: no singer's or continuo's note ever cut. Memory: the continuo cello, violins, viola, flute and trumpets on CAPELLA's own
copies of their sets kept to their looped length (capCello, capVln, capVla, capFl, capTpt; the same sound, -102 dB); the biggest
chorus Et in terra pax 60.5/61.3 MB, the rest at or under ~60. Test: test/d1278-capella-seats.test.ts.

**2 Dec, after the owner's "artificial, robotic, digital" (D1316-D1317):** the A/B/C ceiling page,
https://claude.ai/artifact/ENbk3sHu388qmxUM4b7dQx (answers in its db: `answers/<kyrie|gloria|domine|crucifixus>` → best, why).
B's engine is on capella-wip and inert unless a patch sets it (`ensemble`, `humanize`, `phrase` in patch-types.ts; band-phrase.ts);
C's renderer is `tools/playback/capella/offline_render.py` (VSCO 2 CE full; the docstring says exactly what it does). Scratch renders
were in /tmp and are gone with the container; re-render with render.cjs (PRE must call `loadCapellaReadings()`, restart vite first).
A finding from C worth testing whatever wins: the game's articulation detaches nearly every note; a more legato reading of the
long-note lines may matter as much as the samples.

**2 Dec, the recorded Gloria (D1312, D1318-D1319; the owner chose C):** CAPELLA · RECORDED (`capellaRec`) on bwv232-04 only. How to
remake the band's files (after a change to the notes, the articulation or the mix):
1. The notes: `render.cjs` with `LIST` = [["capellaRec","bwv232-04",true]], `NOTES=1 STEP=<slow|default|fast> MUTE=9,10,11,12,13
   MAXS=400 MIX=computer TUNING=1 DRUMS=none`, PRE loading the CAPELLA readings (`loadCapellaReadings`), into a log dir; and at
   `STEP=default` each orchestral voice alone (MUTE every other) into a per-voice log dir (the levels). Render from a separate worktree:
   an edit in the tree reloads vite mid-render.
2. The singers: CAPELLA 2's stems (claude/capella2-gloria-stems, D1313: FLAC, 48 kHz, 0.5 s before tick 0, dry).
3. `python3 -I tools/playback/capella/recorded_band.py stems <VSCO-2-CE> <log> <logv> <stems>` then `... mix <St Nicolaes IR>
   <stems> <singers> <log> public/recorded/bwv232-04`, and copy each step's `len` from index.json into recorded-band.ts
   RECORDED_BANDS.seconds (the test checks them).
The sync check: `render.cjs REC=1 STEP=default SR=48000` renders the game playing the recording (compare its onsets with the live band's).
A recorded band on another piece: its files the same way, a RECORDED_BANDS row and capella-sounds.ts RECORDED_PIECES.

**Next:**
1. The owner's verdict on CAPELLA's morning page (CAPELLA 2's: Gloria, Et resurrexit, Qui sedes, Domine Deus, Credo, Quoniam).
2. The line-up by piece for Bach's other vocal and orchestral works: the cantatas, the Passions, the Magnificat, the orchestral
   suites, the Brandenburgs. CAPELLA's seats are per piece (presets.ts capellaPreset `pieces`, the singers session's file); the
   orchestra's patches cover strings, flutes, oboes, oboes d'amore, bassoon, trumpets, horn and timpani. Missing: recorders, oboe da
   caccia, violino piccolo, viola da gamba, lute, harpsichord continuo for the secular works (the game's own harpsichord can serve),
   and the Brandenburgs' solo instruments. The rule from D1277 applies: bright, quick-speaking recordings; measure each line against
   today's sound before the owner listens.
3. Memory: the singers' vowel sets (78 MB) are what keeps CAPELLA over D1274's ~60 MB.

## ABBEY ROAD as "the Beatles playing Bach": the analysis and the plan (2 Dec 2026, D1260)

**Today** (D544, `abbeyRoad`): by voice count 1 guitar; 2 guitar, bass; 3 Moog, guitar, bass; 4 Moog, guitar, Hammond (tenor, +3 dB), bass;
5 Moog, guitar, trumpet, Hammond, bass; the rock kit. The Gretsch (George's, left) is the only guitar; v1 (D523) had two guitars
(Gretsch and Karoryfer's electric) and a rock piano; v2 dropped them for the Moog and the Hammond.

**What the pieces ask of each seat** (data/touch, every piece the sound can play; seat 0 = top; median MIDI, lowest-highest):
| voices | pieces | seat 0 | seat 1 | seat 2 | seat 3 |
|---|---|---|---|---|---|
| 2 | 66 | 70-71 (38-86) | 53-54 (33-86) | | |
| 3 | 111 | 72-73 (38-90) | 64-66 (36-86) | 53 (24-86) | |
| 4 | 83 (+370 chorales) | 71-73 (45-86) | 65-67 (38-84) | 58-59 (36-86) | 50-51 (24-81) |
| 5 | 11 | 72-76 | 67-69 | 61-63 | 55-56, bass 50 (36-63) |
The bass seat dips below E2 (a guitar's lowest string) in 407 of 711 pieces and below the bass guitar's E1 (28) in only three
(BWV 645, 646, 648: C1-D1), so a bass guitar covers the whole repertoire; the top seat passes C6 only in 17 of the extra pieces (the
guitar's top E6 is 88); a guitar covers the other seats' whole range. The 4-voice tenor (median A#3) is the seat the Hammond
fills, and the one the inner-voices audit found weakest (8.5 LU under the loudest voice, 4.3 for the harpsichord).
The chorales (370, always four voices) take the same four seats.

**What fits "The Beatles" and what does not** (the instruments by the idea; the facts about the records to be checked against
Lewisohn, *The Complete Beatles Recording Sessions*, 1988, and Babiuk, *Beatles Gear*, 2001, before the page claims any of them):
- **Bass (Paul)**: keep, and play it as he does: melodic and legato, round flatwound tone with the upper partials of a
  Rickenbacker or a Höfner, a pick on the early records and fingers on the later; his notes run into each other (a short slide
  between joined notes is allowed on an electric bass; no note added). Today's bass is recorded as a short picked note that decays
  (rockBass); the owner's notes ask for more of McCartney: the hold and the join.
- **Guitars (George, John)**: two guitars of two characters. George's, the top voice: singing sustain, vibrato and slow bends (the
  lead of the late records: a Les Paul or Stratocaster, a Leslie, a volume swell); the Gretsch is George of 1963-65, not of 1969.
  John's, the second voice: the hollow-body (Casino) rhythm player, a cleaner or lightly crunching picked line, right of the
  stereo image. Both exist as recordings (Gretsch; Karoryfer's electric); the difference is the amp, the pick and the joining.
- **The Moog**: the 1969 record's (Because, Here Comes the Sun, I Want You). It fits Abbey Road, not a quartet of four men; keep
  it as the *fifth-voice* colour or drop it for the top voice: a question for the owner, not for me.
- **The Hammond (the fourth instrument; the owner: fits least)**: Billy Preston's organ is a guest, not a Beatle. Candidates
  for the tenor: (a) **rock piano**, Paul's or George Martin's (Lady Madonna, Golden Slumbers; v1's abPiano on the Salamander grand,
  brighter); (b) **the Mellotron** (Strawberry Fields; PSYCH already has a synthesized Mellotron flute, D543); (c) **an electric
  piano** (Preston's on Get Back; v1's FM piano); (d) **strings** as George Martin scored them (Eleanor Rigby: a double quartet; a
  cello on the tenor). The piano is the one that sounds a *tenor line* clearly (percussive onset: the audit's weak seat).
- **The trumpet (five voices only)**: "Penny Lane"'s piccolo trumpet (David Mason, 1967, who played it in the manner of the
  Brandenburg Concerto 2 that Paul heard on the radio) is the one Beatles' Baroque trumpet: a piccolo trumpet in the soprano seat.
- **Ringo's kit (the drums)**: a Ludwig kit, tuned low, damped heads (a tea towel on the snare), left-handed feel (the fills fall
  across the toms the other way), a laid-back, behind-the-beat time. The kit is already the rock kit (abbeyRock); to check: the
  snare damped and the toms low, the time slightly late.

**The plan** (one listening page, A against B/C/D; phone and headphones mixes):
1. A: today's ABBEY ROAD. B: the Beatles: George (top), John (second), the fourth instrument the **rock piano**, Paul's bass (joined
   notes, longer hold). C: as B with the **Mellotron strings** on the tenor. D: as B with an **electric piano** on the tenor.
   (Moog and trumpet as in A on the five-voice piece.)
2. Pieces: a 3-voice (I/2 fugue), the 4-voice Goldberg 4 and I/16 (the weak-tenor pieces), a 5-voice (I/4), a chorale, a prelude with
   a long bass line (Prelude I/1) so Paul's bass is heard alone.
3. The questions for the owner: which fourth instrument; the Moog in or out; the guitars' two characters.
Constraints held throughout: no notes added; loudness never by the score; the bass audible on a phone (D645's 6 LU).

**Built (D1261, 2 Dec; since D1262 a sound in the picker named BEATLES, for every player, the switch withdrawn):** the owner's "choose best": rock piano on the tenor, George's guitar on top (no Moog), John's guitar second, Paul's bass held. Reach it: the sound picker, BEATLES beside ABBEY ROAD. Measured on a phone (D1261). Still to do: D645's bass gap and D1097's inner-voice audit on the new seats; the owner plays it in the game.

## ACCORDION: the research and the plan (2 Dec 2026, D1263)

**The owner (1 Dec):** VAUDEVILLE is "a pointless instrument; its one interest is the accordion's first appearance"; rework it into **ACCORDION**, a solo instrument "as a classical accordionist on a top instrument, recorded for a top label, would play Bach". (Today's VAUDEVILLE has no accordion in it: xylophone, clarinet, bassoon, tuba. The accordion of D545's PET SOUNDS v2 went with PET SOUNDS, D890.)

**What the sources say** (read; what a page does not say is not claimed):
- The repertoire exists on the instrument as a *concert accordion* (the free-bass or two-manual converter instrument, not the standard-bass one): complete Goldberg Variations recorded by Samuele Telari (Delphian DCD34257, Queen's Hall, Edinburgh, Aug. 2020, 2 CDs, released 2021: MusicWeb's reviewer calls the instrument "heavily modified" and Presto notes its fitness for a work of two-manual origin), by Philippe Thuriot (Warner Classics, 23 Jan. 2015), Vincent van Amsterdam, Janne Rättyä (Ondine, arranged), with selections by Øivind Farmen (Laerdal, 1995) and Lena Rist-Larsen (Aura, 1996) (bach-cantatas.com's listings of the Goldberg discography). Hugo Noth teaches in Trossingen (Stefaniak's thesis). Susanne Kujala recorded the Well-Tempered Clavier on an accordion tuned to Bradley Lehman's temperament; Giorgio Dellarole plays one tuned to Vallotti at a'=415 (Stefaniak, ch. 3.7).
- Thuriot's own words on the Warner page: the questions are how far to go in dynamic differences "in such a baroque work", whether to aspire to the simple tone of a harpsichord or "play out the characteristics of the accordion", how to express the transparency between voices; "the passionate temperament of the accordion (and accordionist) must be tempered. There is only one guideline: Bach's music."
- Stefaniak (doctoral dissertation, Moniuszko Academy of Music, Gdansk, 2025, ch. 2-3): the accordion is "ideally suited" to early music for its wide dynamic range, its scale and "its extensive register disposition"; the bellows to be used "as a tool for active sound creation", like a bow (messa di voce as Quantz asks); registration: single registers where the music is subtle (sarabandes, adagios), combinations "with greater volume and timbre" where the texture is full, as Bach's own concerto transcriptions treat the orchestra; articulation by the treatises (variability; leaps usually separated).
- Not found: a source for the typical register by name (clarinet, master, musette) on a given record. The three registers below are the instrument's own and an accordionist's usual choices, not a claim about one recording.

**The sound** (synthesized: no accordion recording is in the game, and the free reed is simple to build; `accClar`, `accMaster`, `accMusette`, `accBass`): reeds speak a little flat and settle within 20 ms (`scoop` -14 cents), an even tone with the bellows' soft attack (30 ms), no key click, a slight wander. One instrument for all the voices, as the harpsichord and the piano: the right hand's register on the upper voices, the left hand's reeds (the 8' and the 16') on the lowest.
**The listening page** (A = today's VAUDEVILLE, B = the clarinet register (one 8' reed, the transparent register for a keyboard work), C = the master (16', 8', 4' together: the full texture), D = the musette (two 8' reeds a few cents apart and the 16': the French sound); phone and headphones mixes, seven pieces from the Aria to a chorale). The questions for the owner: which register for the default (or by piece: clarinet for the thin pieces, master for the full); whether VAUDEVILLE is retired for good now; the tuning (equal 440 as built; a'=415 and a Vallotti or Lehman temperament are possible, as Dellarole and Kujala play).
**Not yet done:** the bellows' dynamics under the player's thumb (a swell on a long note: the gestures' batch for the keyboards); articulation by the treatises (the generic table applies); a real two-hand registration by piece.

## BEATLES' fourth voice: the options (2 Dec 2026, D1264)

The owner (2 Dec): "I'm not sure if PIANO was the best choice for the fourth voice … so many bands already have the piano." His ideas: a third electric guitar of distinct character (a fully electric guitar-bass ensemble), or two rock vocals with the two guitars and bass (four voices: 2 guitars, bass, 1 voice; five: 2 voices; three: bass and two guitars); the Beatles double-tracked their voices, "so they sound like electric instruments in some sense". His standard: only good instruments earn their keep.
**What can be built from what the game has** (no new recordings): *B, a third guitar*: only two electric guitar recordings exist (the Gretsch is George's; Karoryfer's electric is John's), so a third of distinct character can only be made by the amplifier: the fuzz of the PSYCH guitar's pedal (a Revolution or Taxman fuzz), centre-left. It will sound like John's guitar through a fuzz, not a third player; the honest weakness of B. A twelve-string (Rickenbacker) jangle would need an octave-doubled layer the engine does not have for samples; an acoustic would be the nylon recording (not electric). *C, rock voices*: SOLO VOICES' recorded tenor and baritone (VocalSet), singing the vowel "oh" through the automatic-double-tracking delay (the engine's `adt`, Abbey Road's own invention) and tape; one voice on four voices, two on five. The singers are trained and clean: the double-tracking and the vowel are what make them rock-like, and whether that works is a question of ear. No words. *D*: on five voices the fuzz guitar on the alto seat and one voice on the tenor, four voices as C.
**Levels (phone model, each voice alone, under the loudest, 4 and 5 voice fugues):** B within 4.5 LU, C within 5.6 (the second voice trimmed 2 dB, the bass +1.6 dB on five voices); every voice audible.
**The listening page:** https://claude.ai/artifact/X4ajvboncjHzn5YquuLPzb (A today's piano; B, C, D; four- and five-voice pieces; phone and headphones mixes). I have not heard them. Not built into the game: waiting for the owner's pick.

**Sample-set integrity audit (D1269, 2 Dec):** after the Hofner import turned out corrupted (a repository whose .gitattributes rewrites line feeds in WAVs), every pitched set in public/samples was checked (tools/touch/import/pitched-sets-audit.py: the autocorrelation peak at each note's pitch). All pass (medians 0.82-0.99, no pitched set has a note under 0.5). The sets that fail are the unpitched or noise sets by nature, not corrupted: bossaKit, jazzBrushes, latinPerc, timpani (percussion), harpsichordRel (key-up noises). Rule for any import from a git repository: take the files from the blobs (`git cat-file blob`), never a working tree, and run the audit.

## Where things stand (2 Dec 2026, the other account's session: every sound except the Baroque ensemble; D1280-D1289)

**2 Dec, later (D1287):** TOMITA's trills studied; the listening page (A today, B the envelope repair, C B plus each band ornament as one
tone): https://claude.ai/artifact/Lk4P9XEPZ38eJ9D8Za4evz. **The owner chose C; shipped in WTC 3.74 (D1288)**: `fit` on every synth, `oneTone` on TOMITA. The switches are `SYNTH_TRILL.fit` / `.oneTone` in
`src/touch/synth-lab.ts` (off). When the owner picks: set the default, render once more to confirm, then the player's own shaken trill as
one tone (if C wins) and every other instrument's trills (item 1's second half). Free number: D1289.

**Order changed by the owner (2 Dec, later): "quartet should jump the queue": item 2, GUITAR QUARTET (docs/BACKLOG.md, HIGH PRIORITY), comes before item 1's remaining steps.** **Handoff.** Used: D1280-D1286; free: D1287-D1289. Built on dev (D1286, the owner's picks): TRAVERSO's breath C, BOSSA NOVA's prelude
drums B. **Next, in this order:**
1. **TOMITA's trills (the owner, 2 Dec: "horrible … we keep on finding problems with trills in the game")**: render TOMITA's trills
   (its default pieces; the unfinished fugue, fugue 11) and find what goes wrong (speed, the scoop/slide and echo on each repeated
   note, the synth's envelope restarting, the click fix); then the tracker's "trills and ornaments on every instrument" (D1164's organ
   trills the model). A listening page before any change.
2. **GUITAR QUARTET** (D1283-D1285; **round 6: the owner picked clip C, D1289; the build is now a HIGH PRIORITY item in docs/BACKLOG.md**): the owner chose round 5's clip 3 (https://claude.ai/artifact/KFtfbyAUPKkatQhLGMTCUW: Vaquero's
   guitar with the hands). The sketch exists only in the render's PRE: patches copied from `c27` with `sample: "cvGuitar"` (+1.5 dB
   shelf over 3 kHz) for the upper two players and `"cvGuitarLow"` (−2 dB over 2.5 kHz) for the lower two, `SAMPLED[k].pedal`
   `{ short: 0.2, shortTau: 0.04, tau: 0.28 }`, room `salon` 0.35, seats −0.3/−0.1/+0.1/+0.3, slim `{ rate: 32000, pluckedS: 6,
   stride: 1, oneLayer: true }`, no drums (kept as tools/playback/vaquero/quartet-pre.js, D1289). **Round 6 (D1289):** vibrato on long notes
   built (classical-vib.ts, only the quartet's guitar sets carry it) and the spread as `humanize` on the four patches; page
   https://claude.ai/artifact/FNTKD9jVZn1uF895ZAZcUJ (A/B/C/D, C proposed), waiting for the owner's pick. Then the real preset (presets.ts,
   piece-sound/the picker, credits: Carlos Vaquero, CC BY-NC 4.0; the 2-, 3- and 5-voice line-ups; the guitars' `extend` as the
   D633 test requires), a listening page before it ships.
Render tips: a dev server on its own port; `PRE=<js>`, `DRUMS=none`, `BY_SOUND=1` in tools/touch/listening-session/render.cjs; restart the
server after editing a module PRE imports (Vite's hot reload otherwise gives the page a second copy); encode with
data/sources/schuebler/listening/encode.cjs; never run transcode.mjs with `--force` (it re-encodes every sample in the game).
After GUITAR QUARTET, the tracker's order: PSYCH's soprano and alto, SUPER 16-BIT's harpsichord, the few-voice/many-voice audit,
CLASSIC CHIP's voices, then the redesigns (MUZAK low priority, D1283).

## Where things stood (1 Dec 2026)

**Paused 1 Dec, ~19:45 UTC, at the coordinator's request (usage limit).** Done and live (3.62-3.63) or on dev: see the tracker. Waiting for the owner via the coordinator: the Kyrie I page (handed to the Baroque ensemble session). This session's next items when resumed: the breath-as-air rollout and the click check (D1210 on), then BOSSA NOVA's drum hiss and held bass, PSYCH's soprano and alto, SUPER 16-BIT's harpsichord, the few-voice/many-voice audit, CLASSIC CHIP's voices, BERLIN SCHOOL/DUB, ABBEY ROAD, GUITAR QUARTET and MUZAK, ACCORDION, FLUTE & HARP vs the ensembles, BWV 903's trills, the harpsichord.

Nothing in the game has changed. The listening session (2 versions) renders every instrument on its default piece (A) and a researched
fugue (B); WTC II/1 (prelude) and II/7 are clips of the pieces discussed above.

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

