# The instruments: what kind of work we have done, and where to go next

*A second consultant's report, 4 December 2026. Read-only: nothing in the game was changed, and nobody listened to anything for it.
Part 1 is built from the records (INSTRUMENT-PROJECT.md, the decision log, BACKLOG, the audits and findings files). Part 2 adds
outside research and new ideas.*

## Cover note: what you need to decide first

1. **Q1. May an ornament take over the start of its note?** French practice requires it: the trill starts *on the beat* from the
   note above, and the port de voix leans *into* the beat. Today the plain note sounds first and the ornament comes 150-400 ms late.
   My recommendation: **yes.** Every other harpsichord idea below depends on this answer.
2. **Q2. May the phone's motion sensor come back, to read how hard you tap?** Your own logs (D335) told soft taps from hard ones
   almost perfectly. It was dropped (D506) only because the effect allowed then was too small to hear. Under your new rule (D1383)
   it can be large. It costs one iPhone permission pop-up, asked once. Recommendation: **yes, as a prototype.**
3. **Q3. May the band follow your timing a little** (wait when you hold back, as a good accompanist does)? It is the boldest idea
   here and the biggest build. Recommendation: **a study and a prototype first; decide after you have played it.**
4. **Q4. Couperin and Rameau: teachers or repertoire?** I recommend teachers: their ornament tables and rules shape how *Bach's*
   French-style pieces are played (French Suites, Partitas, French Overture, Goldberg). Adding their own pieces would be a new rule.

---

## Part 1. The kinds of work done on instruments so far

Grouped by kind. One line on what was done, then what you said, quoted where the records keep your words.

**1. Recorded instruments (samples).**
- *Done:* the harpsichord (one anonymous free recording set, thinned on phones: "slim"), the piano, the bowed strings (soft, middle
  and loud recordings blended by bow speed, D1056), the winds, the guitars (four rounds for GUITAR QUARTET, D1283-D1390).
- *You said:* the harpsichord is "robotic, toy-like"; later "not great, not awful; sounds ok when the piece has articulation".
  Guitars: one bass sample "horrible"; CHORINHO's guitar "robotic and artificial"; GUITAR QUARTET line-up B, with more articulation,
  "sounded much better" (now parked, D1390).
- *Open:* harpsichord slim against full (the page exists in part); a better harpsichord recording set has not been looked for.

**2. Synthesized sounds (synths, chips, breath).**
- *Done:* fixes to faults heard everywhere (the low "hiss" of synthesized breath, D1178/D1191; a click at each note's end, live since
  WTC 3.63, D1194); a shared gesture grammar for synths (flick = bite, push = tone knob, shake = motion, D1152-D1159).
- *You said:* "i like your ideas. everything is better now. i specially like the echo space delay features" (D1190). SID 64:
  "little reason of existence". SOLO VOICES on fugue 10: "a machine that is broken". SWITCHED-ON's I/7 prelude "so cool".

**3. Bands and the mix (who plays which voice, balance, the phone).**
- *Done:* each voice its own instrument; the balance that keeps inner voices heard (D508); a phone mix for the small speaker;
  CHORINHO's percussion and flute seat (D1176-D1185).
- *You said:* CHORINHO "sounds quite cool" on the C major prelude; on the Canon "really cool". FLUTE & HARP pleasing but
  underdeveloped. SUPER 16-BIT made you ask for instruments "good for few voices, for many voices, and good for all". Many items wait
  (ABBEY ROAD, ACCORDION, the "x optimized" ensembles).

**4. Articulation (how long each note is held).**
- *Done:* three layers: whole-piece readings (Busoni for the 48 fugues, Bach's print for the Art of Fugue); "by the music" rules
  (D1164-D1173), switched on for only a few pieces; and fixed tables per instrument for everything else. Winds tongued and slurred
  as players do (D1177, D1182).
- *You said:* "much greater than what we initially had" (by the music); PSYCH's researched clip "sounds much better, even in band
  instruments"; flutes: "Ship flutes! I loved all new versions"; the Mass "too much detaching"; the five-piece test "moderately
  positive, but sometimes dubious. not impressed, but there was progress."

**5. Gestures (what the thumbs do to the sound).**
- *Done:* where the thumb lands sets a colour (D311); sideways sway shapes a held note; slides with each instrument's own sound
  (D424, D486); the flick/push/shake grammar; guitar hands (D1066); harp glissando (D1141); organ stops at one touch (D357);
  "hold grows an echo" (D1240); tilt and the hard tap tried and retired (D1071, D506).
- *You said:* organ stops "every single example is DRAMATICALLY better"; harp "Love the harp glissando"; echo "i really like it";
  tilt "didn't work"; hard tap "I couldn't detect any differences"; slides "very far behind … I barely can pull them off"; strings
  "too many thumb acrobatics … inscrutable"; the shake "gotta have a more noticeable effect" (D1240). And today: freedom of
  expression "the more the better" (D1383).

**6. Ornaments.**
- *Done:* only ornaments printed in the score; you play them with a vertical shake on the note; the hold-over appoggiatura (D364);
  written-out trills always played.
- *Found (PLAYER-ORNAMENTS-FINDINGS.md):* ornaments arrive late and cannot be repeated on one note, because the game waits for the
  gesture to finish. A fix (Option 1) is designed and waits for your answers (Q1 above is one of them).
- *You said:* SWITCHED-ON's trills "still sound weird"; ornaments are two jobs, the whole game and the French harpsichord (4 Dec).

**7. Voices and singers.** CAPELLA and the Mass, VOCAL SYNTH, SOLO VOICES, POP CHOIR (D1360: "sounds good"). Handled by their
own sessions; not reviewed here.

**8. The method.** Listening rounds of A/B clips, a machine check before you hear anything (three pages failed it on 2 Dec), one
decision row per choice.

**What this shows, in one line:** the work that won your praise gave the thumb **one clear event you can hear** (a stop, a
glissando, an echo, a tongued flute). The work that disappointed gave it **a faint constant shading** (bow colour, the old hard tap,
the first wah) or **asked for coordination** (slurs, slides).

---

## Part 2. New research, choices and bold ideas

### What the outside world teaches (the research, briefly)

- **Expressive controllers split a touch into separate musical questions.** ROLI's Seaboard names five: *strike* (how it lands),
  *press* (how hard while held), *glide* (sideways: pitch), *slide* (up and down: brightness), *lift* (how it leaves). Each goes to
  each note separately (MPE). Our game already reads strike, glide (sway) and slide (vertical); **press is missing (phones have no
  pressure) and lift is unused.**
- **Phones can feel tap strength without a pressure screen.** GarageBand estimates it from the motion sensor (Apple patent
  US 8,884,888, "accelerometer determined input velocity"). Your own iPhone logs did the same, almost perfectly (D335).
- **The ondes Martenot puts expression in the other hand.** One hand plays the notes; the other presses an "intensity key" that acts
  as the bow. Lesson: expression should sit where the hand is *already resting*, not demand a new skill. On our phone, that is the
  thumb that is holding a note.
- **The clavichord had what the harpsichord lacks.** Loudness by touch and *Bebung*, a vibrato made by rocking pressure on a held key
  (C.P.E. Bach's *Versuch*, 1753). A shake on a held note is exactly that motion.
- **Harpsichordists cannot play louder, so they play with time.** Delay, overlap, spreading. Couperin's own sign table includes
  a *suspension* (the note deliberately late) and an *aspiration* (the note cut short). These are printed signs, so they are
  "from the print". Couperin: *L'Art de toucher le clavecin* (1716) and the *Explication des agréments* (1713).
- **Bach's own ornament table is French.** His *Explication* in the 1720 Clavier-Büchlein for Wilhelm Friedemann is copied from
  d'Anglebert (1689). So French ornament practice applied to Bach's signs **adds no notes and breaks no rule**. It is Bach's practice.
- **Accompanists that follow.** Score-following systems (Christopher Raphael's *Music Plus One*; IRCAM's *Antescofo*) let a
  soloist lead the tempo and the band follows. Smule's *Magic Piano* made tapping the pace into a hit game.
- **Web Audio can do all of this:** per-note gain, filter and pitch curves scheduled to the millisecond. Nothing below needs a
  native app.

### The seven ideas, ranked

Costs follow CLAUDE.md: any Opus 5.5 job needs your yes first. "Machine check" means the CLAUDE.md check before you hear a page.

**1. Ornaments that answer at once: the French harpsichordist's thumb.** *(Needs Q1.)*
- *What you feel:* shake and the ornament is already sounding. For a French trill the thumb's first move up lands on the upper note
  *on the beat*. How long you stay there is how long the note leans (the *appui*). The speed of your shake is the trill's speed;
  stopping still gives the closing turn where the print has it. Pincé (mordent), port de voix, coulé and arpègement follow the sign
  and the direction you move. You can ornament again on the same note.
- *Instruments:* harpsichord first; then every instrument with Bach's table (each as its players would: a harp re-plucks, a bow
  does not).
- *Pieces:* those whose print carries the signs: French Suites, Partitas, French Overture, Goldberg, WTC.
- *Cost:* **large, in three steps.** (a) The findings file's Option 1 (react at once, repeatable): medium, Sonnet 5.5.
  (b) A research note on French realisations of Bach's signs: Sonnet gathers, Opus 5.5 judges. (c) The French forms: medium, Sonnet.
- *Page/test:* the same eight bars of a French Suite allemande: A today, B immediate, C immediate + French forms. The machine check
  measures that the ornament's first note starts within 30 ms of the first move.
- *Risk:* the thumb's settling roll after landing looks like a tiny mordent. False ornaments would be worse than late ones.
- *Beyond my opinion:* measure upper-note dwell and trill speed in published harpsichord recordings of the same bars (a timing study,
  no audio copied); check your play logs for false triggers.

**2. "Weight": how hard you tap, translated by each instrument.** *(Needs Q2.)*
- *What you feel:* tap harder and the note means more. Each instrument says it its own way. Piano: louder and brighter (its real
  loud recording). Strings: the bite. Harpsichord, which cannot be louder: the note is placed a hair late, held into the next and,
  in a chord, spread. That is the harpsichordist's accent (D1108-faithful). Organ: a breath of silence before it.
- *Instruments:* all; piano and harpsichord first.
- *Cost:* **medium**, Sonnet 5.5 (the sensor reader, motion.ts, already exists and is tested); Opus 5.5 only to judge the harpsichord
  translation.
- *Page/test:* the same phrase played soft-soft-hard-soft from recorded thumb data, A flat / B weighted, on piano and harpsichord.
  Machine check: the hard note measurably louder (piano), measurably later and longer (harpsichord).
- *Risk:* phone cases and grip blur the reading (GarageBand users report this); some players will refuse the pop-up. Without the
  sensor, nothing changes.
- *Beyond my opinion:* your D335 logs already separate soft from hard; a fresh log on your current phone and case would confirm it.

**3. The bow made a real bow.** *(Already being redone by the strings session; my additions, not a rival plan.)*
- *What you feel:* bow faster and the note swells, fully (D1383 lifts the cap); stop and it settles. Hold still on a long note and the
  vibrato blooms (the clavichord's lesson: the resting thumb is where expression lives). Slurs by the music, not by acrobatics.
- *My additions:* make the swell **large** (6-8 dB, not 3) and let the automatic balance duck the band, not cap you. Use the same
  grammar for winds (breath) and voices.
- *Cost:* small-medium, Sonnet 5.5; Opus 5.5 for the page judgement.
- *Page/test:* the strings audit's own §5 measurement (a held note alone and in the consort, through the phone-speaker model).
- *Risk:* a huge swell can bury the alto, the very complaint behind D508. The balance must be heard on the page.
- *Beyond my opinion:* a recorded violinist's messa di voce spans 10-20 dB; measuring a free recording sets the honest target.

**4. You lead the time; the band breathes with you.** *(Needs Q3; the boldest.)*
- *What you feel:* hold back before a cadence and the band waits a little; push a run and it comes along. Unequal pairs (*inégales*)
  and Couperin's *suspension* become yours to play, and the harmony follows instead of leaving you behind.
- *Instruments:* every one, but it matters most on the harpsichord, where time is the only loudness.
- *Cost:* **large.** Opus 5.5 for the design (the judging windows, the tempo model), Sonnet 5.5 for the build.
- *Page/test:* the band rendered against two recorded performances of yours, one strict, one with rubato, A fixed / B following.
  Machine check: the band's onsets track the player's within a set limit.
- *Risk:* the game becomes sluggish or loses its pulse; judging (early/late) needs rethinking. A fixed limit on how far the band can
  bend is essential.
- *Beyond my opinion:* how far human accompanists bend is measured in the score-following research above. Use their limits, not
  ours.

**5. Stops and keyboards at one touch, for the harpsichord.**
- *What you feel:* what you loved on the organ, on the harpsichord: lute stop, 4-foot, coupled manuals, one touch each, mid-play.
  Where Bach prints *forte/piano* (Italian Concerto, French Overture), they mean two keyboards, and the echo is yours to take.
- *Cost:* small-medium, Sonnet 5.5 (the stops and the two-keyboard machinery exist, harpsi-manuals.ts; only WTC II/2 uses them).
- *Page/test:* Italian Concerto's first bars: A one stop / B the print's manual changes. Machine check: the two keyboards differ in
  brightness and level.
- *Risk:* the stops are simulated from one recording; a fake lute stop may sound cheap. That argues for a better sample set first
  (Extra point 2).
- *Beyond my opinion:* your organ verdict (D357) shows that the same mechanism works for you.

**6. Lift: how the thumb leaves.**
- *What you feel:* the end of a note becomes playable. Leave slowly and it rings off. Leave quickly and it is damped, with the
  harpsichord's small quill-and-damper sound (the recording set already has it). On guitar it is a palm-mute against a ring; on
  strings, a bow lifted with the room ringing on.
- *Cost:* small, Sonnet 5.5 (lift speed is in the touch data; only the sound response is new). Joins (thumb to thumb) are untouched.
- *Page/test:* a detached passage, A today / B lift-shaped. Machine check: the decay tails differ.
- *Risk:* players mostly lift without thinking. It may go unnoticed, or punish careless lifts.
- *Beyond my opinion:* the Seaboard's makers found it worth a whole dimension; your play logs can show whether lift speeds vary
  enough to be used.

**7. The clavichord as the most expressive keyboard.**
- *What you feel:* the one keyboard in Bach's house that sang. Weight (idea 2) is its loudness. A shake on a held note is
  *Bebung*, its vibrato, which no other keyboard here can do.
- *Cost:* small-medium, Sonnet 5.5 (a synthesized clavichord with Bebung exists as a trial; a recorded one would be better).
- *Page/test:* an Invention or a slow WTC prelude, clavichord flat against weighted with Bebung. Machine check: the vibrato depth
  appears only where the thumb shook.
- *Risk:* very quiet by nature. It must be lifted on a phone speaker without losing its character.
- *Beyond my opinion:* C.P.E. Bach's *Versuch* describes Bebung and the clavichord touch directly. It also tests ideas 2 and 1 on a
  second keyboard cheaply.

**My recommended order:** answer Q1 → build 1(a) and 2 in parallel (two Sonnet builders, the cap) → 5 and 6 (cheap, harpsichord) →
1(b-c) → 4's study. Idea 3 stays with the strings session.

### Extra points (at most three)

1. **Blind A/B on listening pages** (done: no; suggested). Shuffle which clip is A and reveal after you choose. It guards against
   preferring the familiar and gives a check "beyond opinion" for every idea above. Sonnet 5.5, small.
2. **Look for a better harpsichord recording before the performance layer** (suggested). Every idea above is heard through the
   present anonymous set, which you called toy-like. A licensed, multi-sampled French or Flemish copy, with stops recorded, would
   lift all of it. Sonnet 5.5 to search and license-check, medium; you judge by ear.
3. **One short "instrument card" per instrument with your own words** (suggested). This report's Part 1, split by instrument, so a
   new session starts from what you care about and doesn't chase what you don't (your complaint about the earlier report).
   Haiku or Sonnet 5.5, small.

## Sources

- In the repository: docs/INSTRUMENT-PROJECT.md; docs/STRINGS-GAMEPLAY-AUDIT.md; docs/HARPSICHORD-REPORT.md;
  docs/design/PLAYER-ORNAMENTS-FINDINGS.md; docs/design/GESTURES-MAP.md; docs/ARTICULATION-REPORT.md; docs/BACKLOG.md (4 Dec);
  decisions D311, D335, D357, D364, D424, D425, D486, D506, D508, D1016, D1056, D1066, D1071, D1108, D1141, D1190, D1240,
  D1360, D1383, D1390; src/touch/motion.ts.
- Outside:
  [ROLI, five dimensions of touch (MIDI Association)](https://midi.org/roli-keyboards-feature-five-dimensions-of-touch);
  [ROLI support: what MIDI messages Seaboards transmit](https://support.roli.com/support/solutions/articles/36000019142-what-midi-messages-do-seaboards-and-lightpads-transmit-);
  [Patent US 8,884,888, accelerometer determined input velocity](https://patents.justia.com/patent/8884888);
  [GarageBand for iPhone: touch sensitivity](https://support.apple.com/guide/garageband-iphone/chs39282dbe/ios);
  [Couperin, L'Art de toucher le clavecin (IMSLP)](https://imslp.org/wiki/L%27Art_de_toucher_le_clavecin_(Couperin%2C_François));
  [Performing history: ornamentation in French music](https://pages.stolaf.edu/performinghistory/?p=1638);
  [Intensity key of the ondes Martenot (Sorbonne)](https://hal.sorbonne-universite.fr/hal-01587642);
  [Ondes Martenot history (Perfect Circuit)](https://www.perfectcircuit.com/signal/ondes-martenot-history).
- From general knowledge, to be checked before any build: Bach's Explication and d'Anglebert; C.P.E. Bach on Bebung; Couperin's
  suspension and aspiration signs (an article on *Les Baricades Mistérieuses* confirms printed suspension signs); Raphael's
  *Music Plus One*; IRCAM's *Antescofo*; Smule's *Magic Piano*; the messa di voce range of a violin.
