# The instruments, the sound picker and the playing: the night revamp (4-5 December 2026)

*Written by the night session (Opus 5.5) while the owner slept. Read-only research by three Sonnet 5.5 helpers; code changes by
this session on the dev branch. Nothing was deployed.*

## Cover note for the owner

**What I changed tonight (on the test copy of the game, not the live one):**

1. **The Busoni switch** was already gone: an earlier session removed it on 4 December. Busoni's markings are always on; an old
   saved setting does nothing. I only tidied the to-do list.
2. **The sound picker, four small repairs** (no sound changes, safe to ship with the next release):
   - CAPELLA · RECORDED showed on the piece card as plain "CAPELLA", so you could not tell it from the soloists. Now it reads in full.
   - The new GENERATED VOICES family had no colour in the sound grid (it looked like a leftover grey). It now has its own.
   - The sound list showed HARPSICHORD while another sound was playing (WITH KIMIKO, where her flute is not in the list). It now
     shows the sound you actually hear, at the top.
   - Spanish and Portuguese names for CAPELLA CHOIR, CAPELLA · RECORDED and POP CHOIR.
3. **Instruments that played like other instruments** (a sound change, so it waits for your ear). In the bands, some players
   behaved like someone else when you joined or slid notes:
   - the trumpets, trombones, flutes and saxophone in SALSA, CHORINHO, ABBEY ROAD and BOSSA NOVA let the previous note ring on
     under the next one, as a guitar or piano does. A wind player cannot sound two notes at once. Now they join with the tongue,
     as the winds in BAROQUE BAND already do;
   - ABBEY ROAD's trumpet and the BEATLES singer slid like a bass guitar; BOSSA NOVA's flute and sax made the piano's little grace
     notes; CHORINHO's bandolim made the piano's too. Each now slides the way its own player would;
   - the singers of CAPELLA and POP CHOIR slid like a game-console chip (a fast electronic glide). They now slide like singers.
   I left the Hammond organ, the Moog and the mellotron alone: they are electric or synthesized, and your rule leaves those free.

**Listen before anything ships:** https://claude.ai/artifact/FNZCKUfgPeYshyMUUw6W42 (before/after clips, checked by machine first).

**The three bold ideas I recommend most** (not built; each needs your ear or your yes):

1. **"Your instrument, and the band."** Today one choice sets every voice. Let the player pick *their own* instrument for the line
   they play (a Baroque flute, a violin, an oboe) and, separately, the band around it (harpsichord and cello, string consort, and
   so on). It is how Bach's music was actually played (a soloist over a continuo), it is how WITH KIMIKO already works for her
   flute, and it gives the gestures a clear home: the bow on the violin, the breath on the flute. Each instrument offered only where
   the line fits its real range. *Recommendation: yes to a listening prototype on four fugues (three solo instruments over harpsichord
   and cello), then decide by ear.*
2. **"Hear it in this piece."** The sound grid's sample clips are all the same three and a half seconds of Fugue I/2, whatever
   piece you are about to play. Instead, each sound's clip would be the opening of the piece you chose. You decide by ear; this lets
   you decide on the right music. No sound changes. *Recommendation: yes; a modest build (the game can play the opening itself, no
   new recordings).*
3. **"A shoot-out to fewer, better ensembles."** You asked for "x optimized ensembles" and for knowing which sounds suit two, three
   or four voices. Render all sixteen ensembles on the same three pieces (a two-voice invention, a three-voice and a four-voice
   fugue), one page, and you strike out by ear; ZELENKA TRIO, FLUTE & HARP and BACH BRASS stay whatever happens. The survivors get
   a small mark on their card: "best in few voices", "best in many". *Recommendation: yes, after you have heard tonight's page; it
   costs one Sonnet session and an hour of your listening.*

**One thing for you to decide:** listen to tonight's page and say yes or no to the instrument repairs (point 3 above).

---

## Part 1. The instrument work so far, honestly assessed

There is already a careful consultant's account of this (docs/INSTRUMENT-REPORT.md, written on 4 December: eight kinds of work,
your words on each, seven ideas). I do not repeat it; I add what it does not say.

**What worked.** The wins share one pattern: a single, audible change you could judge in one listen. The flutes played as flutists
play ("Ship flutes! I loved all new versions"), researched articulation on PSYCH's II/22 ("sounds much better, even in band
instruments"), the echo and space gestures on the synthesizers ("i specially like the echo space delay features"), CHORINHO's new
balance and percussion ("all approved"), TOMITA's trills as one tone. Each was a narrow fix, heard on a short A/B page.

**What was wasted.** Most of the waste came from three causes, not from bad ideas:
- *Building before the ear.* The synthesized ACCORDION was built and retired within a day; the live CAPELLA orchestra went
  through three rounds before you called it "robotic", and became the pre-recorded band; the Hofner fuzz guitar was chosen and
  withdrawn, then its recordings turned out to be hiss. A clip of one bar would have saved each.
- *Pages that misled.* Three listening pages failed on 2 December, and two earlier ones had wrong notes from the test player, not
  the music. The machine checks in the rules came from this; they are still not a single command that every page must pass.
- *Hiding.* CAPELLA and the BEATLES sat behind switches you could not find. Your rule now forbids it, and tonight I found nothing
  else hidden.

**What was chased that you do not care about.** Measurement for its own sake: loudness budgets, the "subtle" cap on your gestures
(which you overturned: "freedom of expression ... the more the better"), long audits of how loud each seat is. You decide by ear,
on what you play; the work that pleased you was always about how an instrument *speaks*, not how it measures.

**What tonight's audits found that nobody had noticed.** The game describes each sound's behaviour in four separate tables, written
at different times by different sessions. They had drifted apart: new sounds (CAPELLA, POP CHOIR) were added to the picker but not
to the tables, and bands were described as a whole ("plucked") although they mix plucked and blown players. That is why a trumpet
behaved like a guitar. Tonight's fix includes a test that fails if any future acoustic sound is added without its own playing rules.

## Part 2. Research, choices and ideas

### The roster (what a player can choose today)

Seven families in the picker: INSTRUMENTS (harpsichord, piano, pipe organ), ENSEMBLES (sixteen, three of them only on the Mass),
GAME CONSOLES (four), SYNTHESIZERS (three), VOICES (two), GENERATED VOICES (three, on a few pieces). Parked or retired, and correctly
absent: GUITAR QUARTET, ACCORDION, VAUDEVILLE, the lute and clavichord. (Your verdicts of 4 December night, recorded by the coordinator, take DDSP STRINGS and DDSP STRINGS + YOU out of the
picker and SID 64 to the developer view at the next release; that work is queued for a builder after this session.) No picker entry points to a missing sound and no piece's
default points to a withdrawn one; old saved choices of withdrawn sounds fall back safely.

My reading of the roster against your taste (authentic Baroque, real instruments, decided by ear):
- **The centre is thin where you care most.** Of 31 sounds, only the harpsichord, organ, STRING CONSORT, BAROQUE BAND, ZELENKA TRIO,
  BACH BRASS and FLUTE & HARP are period ensembles, and none lets the player be a soloist over a continuo, the commonest Baroque
  texture of all. Idea 1 addresses this.
- **The ensembles overlap.** BAROQUE BAND, ZELENKA TRIO, FLUTE & HARP, STRING CONSORT and ORCHESTRA & ORGAN cover similar ground with
  different strengths (you liked ORCHESTRA & ORGAN's middle voices on I/8, FLUTE & HARP pleases but is "underdeveloped"). Idea 3.
- **The harpsichord.** Two reports run tonight on it (French ornaments; slim against full recordings). One question of yours is still
  open and belongs here: you said the same harpsichord should be heard wherever a piece uses a harpsichord, but each piece today keeps
  its own default sound (an old decision). My recommendation: one harpsichord everywhere, the best one (full recordings on a computer,
  the best slim set on a phone), and each piece keeps its own *default* sound as now. These do not conflict: the rule concerns which
  harpsichord, not which sound a piece starts on.

### How sounds are chosen (the selection system)

The flow today: you tap a piece card; its SOUND knob shows the piece's own sound; tapping it opens the grid by family, where a tap
chooses a sound and plays a short sample. On play.html the choice is unlocked after a B on the fugue and forgotten when you leave the
piece.

What I would change, in order of value:
1. **Piece-specific samples** (Idea 2).
2. **Say which sound is the piece's own on the card itself.** Today the word HOME appears only inside the grid, and the list calls the
   same thing "THIS PIECE" with a star. One word, and one mark on the knob ("★ BACH BRASS") would do. *Small; needs your yes because
   it changes what you see.*
3. **Keep the piece's own sound in its family too.** The list lifts the piece's own sound out of its family into "THIS PIECE", so a
   player looking under ENSEMBLES for BACH BRASS does not find it there. *Small; your yes.*
4. **On the Mass, put CAPELLA first.** It is the Mass's special offer but sits last in ENSEMBLES. *Small; your yes.*

### The playing tied to each instrument

What the audit confirmed is right: the harpsichord, piano, organ and harp never bend or slide in pitch; the harp's glissando crosses
strings; the guitars bend and slide as guitars do; the bowed strings change bow on a thumb-to-thumb join and slur on a held slide;
the winds tongue; your loudness gestures are free on every sound.

What was wrong is fixed tonight (Cover note, point 3). What remains, as proposals:
- **CAPELLA's and POP CHOIR's singers do not answer the sideways sway** (SOLO VOICES' singers swell and bloom into vibrato). Giving
  them SOLO VOICES' sway is a small change, but a sound change: *proposal, for a later page.*
- **FLUTE & HARP's viola and cello sway like a flute** (a breath swell with vibrato), while the same recordings in STRING CONSORT
  sway with the bow. *Proposal: give them the bow; a later page.*
- **Trills on brass and sax outside BACH BRASS re-tongue every note**, where BACH BRASS's trumpet trills with the lip. *Proposal.*
- **Idiomatic gestures not yet given** (from the audit; all within what the real players do): the harpsichord and harp spreading a
  chord at the speed of your thumb; the organ's registration by sway (adding the 4' and the mixture) rather than a swell pedal, which
  a Baroque organ mostly lacked; a winds' tongued attack against a soft legato tongue by the landing flick. The first and second
  overlap with the French-harpsichord and organ work; I leave them to those sessions.

### Three extra points (the joker)

1. **One table per instrument, not four per sound** (done in part; suggest the rest). The drift that made a trumpet act like a guitar
   will recur with every new sound unless each *player* (trumpet, bandolim, soprano) carries one card saying what it can do: pluck or
   blow, bend or not, ring on or not, slide how. Tonight's test catches the worst cases; the rewrite is a Sonnet job of a session or
   two, with no change you would hear. *Who: a Sonnet builder, after your verdict on tonight's page.*
2. **The listening-page checks as one command** (suggest). Every page has to pass four machine checks by hand today; three pages
   failed on 2 December. One script that every page runs would end that class of waste. *Who: a Sonnet builder; about one session.*
3. **Risk for the next deploy** (noted, nothing to do now): tonight's repairs sit on the test branch beside the ornaments-at-will
   work, which also waits for your ear. If you approve one and not the other, the coordinator must ship them separately; both are
   small and separable.

## Handoff (for the next session)

- Decisions: D1400-D1406 (docs/decisions/D1400-D1499.md). D1407-D1449 free.
- Done on dev, safe to ship: D1401-D1404 (picker). Waiting for the owner's ear: D1405-D1406 (the page above).
- Not done, proposals: CAPELLA/POP CHOIR sway (touch-expr.ts TOUCH_KINDS), FLUTE & HARP strings' bow (touch-expr.ts holdMode, "band"
  kind; chains.ts), brass/sax trill voice (shake-voice.ts), the selection marks (SoundSelect.tsx, Selection.tsx), the three ideas.
- The listening page's machine checks: docs/reports/INSTRUMENT-REVAMP-NIGHT-checks.json (8 pairs, all passed; nobody has listened).
  Two notes from building it: (1) a join only changes the sound when the old thumb stays down a moment after the new one lands; the
  gesture renderer (tools/touch/gesture/render-hands.cjs) lifts the old thumb at once, so A and B were identical (-89 dB) until the
  render lifted it 0.25 s later. Any future check of joins needs that overlap. (2) Pair 8's band is SOLO VOICES standing in for POP
  CHOIR's pre-recorded band (that band is not in the render path); the player's singer is the real one.
- Audit notes kept in this file; the helpers' working files were in the session's scratchpad (temporary).
