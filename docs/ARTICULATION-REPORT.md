# Articulation in the game: a report (4 Dec 2026)

*Articulation* here means how long each note is held before the next: joined, slightly apart, clearly apart.
Loudness is never part of it (the standing rule). Research only: nothing was built or changed.

## The short answer

The game has **three layers** of articulation, from most researched to least:

1. **A reading of the whole piece** (marks printed by an editor or in Bach's own print). Only a few pieces have one.
2. **Articulation "by the music"** (D1164, D1169, D1173): rules that read the music itself (repeated note, leap, step; the subject; the beat).
   The owner liked it ("much greater"), but it is switched on for **only a handful of pieces and sounds**.
3. **The instrument tables** (D309): a fixed rule per kind of instrument, measured from 84 piano recordings of WTC fugues.
   **Every piece and every sound gets this layer**, and it is all most pieces have.

The band (the voices you are not playing) follows these layers. Your own voice is yours: the game asks you to play the marks but never shortens your notes for you.

## 1. Pieces with their own study

| Pieces | What they get | Decision |
|---|---|---|
| The 48 WTC fugues | Busoni's printed reading (slurs, dashes, dynamics), a character per fugue, the instrument table | D385-D394, D309 |
| Art of Fugue (19 pieces, not Contrapunctus XIV) | "The Print": Bach's printed slurs and dots, kept only where two sources agree | D871 |
| WTC II/1 prelude | "Period rules" (C.P.E. Bach and Türk, applied by rule), on harpsichord, organ and period bands only; withheld from piano, STRING CONSORT and the other modern groups | D1166, D1187, D1188 |
| Organ fugues BWV 537, 542, 543, 544, 578 | Articulation by the music, full version ("SM"), on PIPE ORGAN and BACH BRASS only | D1164, D1169, D1173 |
| Mass in B minor (27 movements) | Bach's printed marks plus the words rule (a melisma joined, a new syllable a fresh start, a stressed syllable held a little longer), on CAPELLA only (a trial); the recorded Gloria much less detached after the owner said "too much detaching" | D1189, D1251, D1309, D1318 |
| Harpsichord concertos | Written-out trills played (ornaments, not articulation) | D367 |

**Everything else** (the other 47 preludes, Inventions, Sinfonias, Goldberg, suites, concertos, motet, cantata, most organ works) has
**only the instrument tables** plus the print's ornaments. The Goldberg's 1741 print articulation was noted "to follow" (D867) and never done.

## 2. The general knowledge, used everywhere

**The instrument tables (D309, `src/touch/practice.ts`).** Each note of the band is held a share of the time to the next note, by what
comes next. Harpsichord: quick steps joined, walking steps 94%, leaps of a fourth or more 72%, octaves 55%, repeated notes 55-65%.
Piano: a little more joined on steps, more apart on leaps and octaves. Organ: steps 92%, leaps 72%, repeats 50%. On every table a
dissonance is joined to its resolution, a voice arriving at a cadence lifts before the next start, and the bass's leaps are a little apart.
There are **only three tables: harpsichord, piano and organ.** Every other sound borrows one:
plucked sounds (harp, guitar, lute) take the harpsichord's; **every sustained sound (strings, winds, brass, voices, synths) takes the organ's.**

**Articulation by the music (D1164 E, D1169 S and M; in the game as `src/touch/music-articulation.ts`).**
E: a repeated note let go a quarter early, a leap a little, a step barely. S: the subject planned once and articulated the same at
every entry, so the ear recognises it. M: notes on strong beats held a little longer, off-beat notes a little shorter (length only).
It was written for any instrument (each would carry it out in its own way: key, bow, tongue), but today it is **on only for the five organ
fugues (organ, brass) and the Mass (CAPELLA)**. Wider use was planned "after the owner's pick" and has not been built.

## 3. Each instrument family

- **Keys.** Harpsichord and organ: the best-served (their own tables, period rules on II/1, SM on the organ fugues, the organist's trill as an
  option, D1164). Piano: its own table and Busoni; the owner asked for a **modern** articulation for piano (BACKLOG, D1188): **not started**;
  a design exists (D1350: hammer flick, pedal push, finger legato) but no listening page yet.
- **Strings, including STRING CONSORT.** No table of their own: the band's strings are timed like an organ. Every joined band note is a new
  bow (D424); there is no bowing plan (which notes share a bow, down-bow on the strong beat, light off-the-string bowing for quick notes).
  The player's thumb is the bow (D1055-D1060): sway colours the tone, reversing the thumb changes bow, a two-thumb join is a slur, a
  vertical slide a glissando. Five stop buttons (ARCO, SPICC., PIZZ., SORD., TREM.) sit at the bars' feet (D472, D512); they switch the whole
  sound from the next note, they are not a gesture. *(docs/STRINGS-GAMEPLAY-REPORT.md says pizzicato cannot be chosen; the code shows
  these buttons in play. The likely meaning: no gesture for it, only a button.)* The "modern articulation" for STRING CONSORT is **not started**.
- **Plucked (harp, guitar, lute).** The harpsichord's table; plucked as players can (a harp never slides, D1108). No study of their own, and
  guitar and lute have no gestures yet (GUITAR QUARTET is the top-priority build).
- **Winds.** The most recent progress: since D1182/D1183 every wind is played "by the piece", as its own players do (a choro clarinet, a
  baroque oboe, a swing sax): soft tongue on joined notes, onsets where the recording speaks, vibrato by style. But *which* notes are joined
  still comes from the organ's table, not from a study of the piece.
- **Brass.** BACH BRASS has SM on the organ fugues, a lip trill (D1164), and its low brass shortened in quick notes (D612). Elsewhere, the organ's table.
- **Voices.** SOLO VOICES and VOCAL SYNTH have their own sung phrasing (D305). The words rule exists only for the Mass on CAPELLA.

## 4. What the player controls, and what not

**Can:** legato (passing a note thumb to thumb), the gap between notes, set-and-release (a slur on sustained sounds, D424), note length,
on strings the bow's colour and glissando, the stop buttons on STRING CONSORT, timing. The game scores a good legato and well-held notes (D218),
and asks for the reading's marks note by note where a piece has a reading.

**Cannot:** loudness (by rule), free ornaments, double stops, choosing pizzicato or spiccato *by gesture*, shaping the band's articulation.

## 5. STRING CONSORT: why it feels underwhelming and inscrutable

The owner (4 Dec): "too many thumb acrobatics", and little impression of a real violinist bowing. Articulation is a large part of the reason:

1. **The band does not bow like string players.** It is timed by the organ's table, and every note is a fresh bow. Real players group
   notes under one bow, lean on the down-bow, and play quick notes lightly off the string. None of that is there, so the ensemble sounds like
   an organ with string samples, and the player's own bowing has nothing like it to match or contrast with.
2. **The player's bowing has no clear sound reward.** Sway changes colour, not loudness (correctly, by rule), and a bow change and a slur
   differ subtly. Much effort, little audible result: that is exactly "inscrutable".
3. **The stops are switches, not playing.** Spiccato and pizzicato are buttons that change the whole sound; a violinist chooses them note by
   note. And the stops do not follow the music (a quick passage does not become spiccato by itself).
4. **The owner hears the consort as a modern string quartet** (D1188), and its modern articulation is not started.

So a better STRING CONSORT is mostly a **bowing plan for the band** plus **fewer, clearer gestures for the player**, not a new sound.

## What I would do next, ranked

1. **A string bowing layer for the band** (strings get their own rules instead of the organ's: slurs grouped under a bow, the down-bow on
   strong beats, quick detached notes played lightly), built on the music-articulation layer, as the STRING CONSORT expert session's first step.
   A listening page first (A today / B the bowing layer / C B plus a modern legato).
2. **Turn on articulation by the music (E, or SM) for every piece on every sound** that has no reading, carried out per family (key release,
   bow, tongue, breath). It is already built and approved in sound on two families; the gap is coverage. One listening page across families.
3. **The modern articulation for piano** (and the same page answering it for the consort), as the instrument session's handoff proposes:
   an A/B page needing no engine work.
4. **Readings for the most-played pieces without one:** the Goldberg's 1741 print, then the preludes (Busoni's preludes print little, so period
   rules where the sound allows them).
5. **Plucked instruments their own table** (harp and guitar now borrow the harpsichord's), with GUITAR QUARTET.

**The one thing for the owner to decide:** whether articulation by the music (the organ fugues' E/SM, which he liked) should become the
default for every piece and sound without a reading, so that the next listening page tests it everywhere rather than piece by piece.
