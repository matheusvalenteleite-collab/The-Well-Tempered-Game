# The instrument research project (opened 1 December 2026, D1151)

The owner (1 Dec 2026), after the instrument listening session (https://claude.ai/artifact/KvWUeW39abytuQvo93rxRo; its
renderer and page are in tools/touch/listening-session/): "this massive instrument research project, aiming at improving all
of them in all relevant ways". **This file records the brief only; no analysis was done in the session that opened it.** The
next session starts on the items below that the owner has already written down, one instrument at a time, and waits for the
owner's input on the instruments not yet discussed (the rest of the 25). Standing rules in CLAUDE.md apply throughout (no
sound change ships without the owner listening; classical instruments play only as their players can, D1108; loudness never
tied to the score; the bass stays audible). Plan and show prototypes (listening pages) before building.

## Across the project

- **Researched articulation is a priority (the owner).** PSYCH's B clip (WTC II/22, researched articulation: Busoni's marks, a
  character, the instrument's table) "sounds much better, even in band instruments"; the A clips, which are pieces without it, sound
  stiffer. Extend researched articulation beyond the WTC fugues and the Art of Fugue.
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

## Where things stand (1 Dec 2026)

Nothing in the game has changed. The listening session (2 versions) renders every instrument on its default piece (A) and a researched
fugue (B); WTC II/1 (prelude) and II/7 are clips of the pieces discussed above.
