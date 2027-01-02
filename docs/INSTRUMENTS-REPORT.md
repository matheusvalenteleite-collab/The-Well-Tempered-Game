# The game's instruments: a plain-English report (4 December 2026)

Written from the project's notes and the code (the instrument project, the backlog, the sessions list and the decision log). **Nobody
listened to anything for this report.** "How good it sounds" below is what you have said about each sound, plus what the work
log records. Where I am guessing, I say so. "Worked on" counts how many decision-log entries mention the sound; it shows effort,
not quality.

## The short version

- The game has about 40 sounds. Some are one instrument (piano, harpsichord, organ). Most are small bands that give each of
  Bach's voices (soprano, alto, tenor, bass) its own instrument.
- **Most worked on and most trusted:** CHORINHO, the winds, the guitars, the bowed strings, the organ (for the organ works), the
  WTC fugues' articulation, POP CHOIR.
- **Needs a decision from you:** the harpsichord, SID 64, BERLIN SCHOOL, the "AI sounds" group in the picker.
- **Weakest:** VOCAL SYNTH, SOLO VOICES, SID 64, and (in your own words) the harpsichord. VAUDEVILLE was retired; ACCORDION is parked.
- **Biggest gap across the game:** only the WTC fugues, the Art of Fugue and CHORINHO's C-major prelude have researched
  articulation (how notes are joined, shortened and weighted). Everything else uses general rules.

## Who plays each voice

Voices run soprano, alto, tenor, bass (a fifth seat in five-voice pieces).

**Keyboards.** HARPSICHORD (SAMPLED), PIANO (SAMPLED): one recorded instrument plays every voice. PIPE ORGAN: a principal stop on
the upper voices, a pedal stop on the bass.

**Synthesizers and chips.**
- CLASSIC CHIP: three kinds of square-wave voice over a triangle.
- GAME BOY: lead, harmony, wave, thin, bass.
- SWITCHED-ON (the Wendy Carlos sound): lead, square, nasal, "bloop", bass.
- SUPER 16-BIT: violin, flute, harpsichord, strings, bassoon.
- SID 64: lead, thin, saw, triangle, bass.
- TOMITA: whistle, strings, flute, choir, bass.
- BERLIN SCHOOL: lead, sequencer, strings, sequencer, bass.
- VOCAL SYNTH: five synthetic vowel-like voices.

**Classical ensembles.**
- STRING CONSORT: 2 violins, 2 violas, cello.
- BAROQUE BAND: 2 violins, oboe, viola, cello.
- ZELENKA TRIO: 2 oboes, harpsichord, bassoon, cello.
- BACH BRASS: 2 trumpets, horn, trombone, bass.
- FLUTE & HARP: flute, viola, 2 harps, cello.
- ORCHESTRA & ORGAN: strings with the organ, built for the Mass in B minor.
- TRAVERSO: three baroque flutes and an organ flute.
- WIND QUINTET: flute, oboe, clarinet, horn, bassoon (a trial; no player hears it).

**Jazz, Latin and popular bands.**
- JAZZ QUARTET: vibes, piano, double bass, brush drums.
- SALSA: trumpet, trombones, tres guitar, bass, percussion.
- CHORINHO: flute, two bandolims, cavaquinho, seven-string guitar, choro percussion.
- BOSSA NOVA: flute, electric piano, sax, guitar, bass, drums.
- ABBEY ROAD: Moog, guitar, trumpet, Hammond organ, bass, drums.
- BEATLES: George's guitar, John's guitar, a 12-string, Paul's bass, Ringo's drums.
- PSYCH: Mellotron flute, synth, clean guitar, fuzz guitar, Moog.

**Voices and "made in advance" sounds.**
- SOLO VOICES: recorded singers.
- CAPELLA and CAPELLA CHOIR: singers who sing the words (the Mass).
- CAPELLA · RECORDED: a recorded Gloria; the player's line is live.
- POP CHOIR: AI singers (Saiun, Mimosa, Luther, Tiger Royal) sing every line in advance; on 38 pieces.
- DDSP STRINGS and DDSP STRINGS + YOU: AI-played strings on Fugue I/2 only.

## How far each has come

**Well developed**
- **CHORINHO.** The most recent, thorough work. Its flute is played the way choro flautists play (Carrilho's tonguing, vibrato
  by the piece). Its percussion was rebuilt around a real pandeiro, tamborim, agogô and ganzá. The guitar-over-flute balance on
  headphones was measured and fixed. The C-major prelude has a researched reading you approved. Still open: a better tamborim recording.
- **The wind instruments** (clarinets, alto flute, sax, oboe). Each is now played as its tradition plays it: notes joined under one
  breath, tongued as players tongue, vibrato by the piece. You approved this ("all winds are sounding much better"). ZELENKA TRIO is unchanged.
- **The guitars in the main game.** Pick position, hard picks, bends, hammer-ons, pull-offs and slides. You are testing them.
- **The strings' bowing and slide** (STRING CONSORT, BAROQUE BAND): bow changes, and a slide timed by your thumb.
- **SWITCHED-ON, GAME BOY, TOMITA** have thumb gestures (flick, push, shake) and echo effects, released to players. TOMITA's
  flute breathing was cut back and its trills fixed (you approved the fix).
- **The WTC fugues and the Art of Fugue** have researched articulation (Busoni's whole-piece reading, a character per fugue, tables from 84 piano performances).
- **PIPE ORGAN** carries a large body of organ work: the organ fugues, all of Clavier-Übung III, the Schübler chorales and many
  Orgelbüchlein preludes, each with its own registration.
- **POP CHOIR** is the newest voice work. Each line is checked by machine, before you hear it, to sound at its written pitch.
- **TRAVERSO**: its breath is now air at 40%, your pick.

**Solid, with known gaps**
- **STRING CONSORT, BAROQUE BAND, BACH BRASS, JAZZ QUARTET, SALSA, PSYCH, PIANO, CAPELLA.** Long histories. Recent fixes include
  raising weak inner voices and PSYCH's flute no longer entering late. Open items: PSYCH's buried soprano and alto; a modern
  articulation for the piano and strings; jazz and blues gestures for the piano. CAPELLA is waiting for your verdict on its fourth
  listening page.
- **DDSP STRINGS.** You said these AI strings sound "significantly better" than STRING CONSORT. They exist only on Fugue I/2.

**Partly done or undecided**
- **HARPSICHORD (SAMPLED).** You called it robotic and toy-like. The suspected causes (from code, not by ear): one recording set,
  one registration, the same sample on every strike, and the phone version re-tunes neighbouring notes. Waiting on your verdict
  (slim or full) and a better set.
- **BERLIN SCHOOL.** Invention 2's top voice is dull. Open question: does it become a separate DUB instrument?
- **TOMITA.** The echo should respond to your playing; the bass and the soprano need balancing.
- **BOSSA NOVA.** The drum hiss is fixed. You disliked its bass and guitars, so it is being replaced by GUITAR QUARTET (four
  classical guitars, the lowest a seven- or eight-string); round 5 is waiting for your ear. MUZAK was dropped.
- **ORCHESTRA & ORGAN.** You are "not in love" with it. It is being superseded by CAPELLA.
- **FLUTE & HARP.** Pleasing but underdeveloped, and its name is a misnomer for pieces of three or more voices. It stays (a
  player's favourite). A comparison with the other ensembles has not been done.
- **SUPER 16-BIT.** Its harpsichord stands out like a piano, and Fugue 19's first voice is shy. Measured faults, not yet fixed.
- **ABBEY ROAD** is kept as it was; **BEATLES** is its successor, waiting on a real 12-string recording and the fifth voice.

**Weak, parked or retired**
- **VOCAL SYNTH and SOLO VOICES.** You are "very unhappy" with both; fugue 10 on SOLO VOICES sounds like a broken machine. The AI
  singers (POP CHOIR) are the intended answer.
- **SID 64.** "Little reason of existence." Rebuild or retire is undecided.
- **CLASSIC CHIP.** Its voices could each be given a distinct character; not yet done.
- **ACCORDION.** Parked until real recordings exist. **VAUDEVILLE** is retired.

## What is missing across the game

- **Articulation outside the fugues:** the preludes, Inventions, Sinfonias, Goldberg, suites, concertos, the Mass and the organ
  works use general rules only. The Mass is flagged high priority.
- **Trills and ornaments** keep turning up as a weak point; TOMITA's were fixed first.
- **Breath noise** on the other synthesized sounds: the rollout was paused after it turned out far fewer sounds were affected than thought.
- **Gestures** for brass, organ, harpsichord, piano and the voices are still to come.
- **Percussion** beyond CHORINHO.
- **Few versus many voices:** you asked which sounds suit few voices and which suit many. That table has not been made.

## Decisions for you

1. Harpsichord: slim or full? Should the better performance layer go ahead?
2. SID 64: rebuild or retire?
3. BERLIN SCHOOL: keep it, or split off a DUB instrument?
4. Listening pages waiting for your ear: GUITAR QUARTET round 5, CAPELLA page 4, CHORINHO's tamborim. They are collected at
   https://claude.ai/artifact/WwjUhsuaPW7T52LZ6my2Jz
5. Add an "AI" group to the sound picker (POP CHOIR, DDSP STRINGS)? It is in the backlog, waiting for a session.

## Next steps already planned

- Three session prompts were written in `docs/archive/before-clean-version/prompts/`: a full instruments audit, a POP CHOIR + YOU analysis (the choir sings
  every line but yours, which you play live on an instrument), and the coordinator setup.
- The first POP CHOIR + YOU would use one fixed instrument on the 38 POP CHOIR pieces; a chooser among several comes later.
