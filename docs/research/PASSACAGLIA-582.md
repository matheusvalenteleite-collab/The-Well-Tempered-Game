# Bach's Passacaglia and Fugue in C minor (BWV 582) in the game: first research

Research only, written 28-30 November 2026 by a second-account research session (branch `claude/research-orgelbuechlein-582`).
Nothing was built, no game code changed, no decision number taken. Method and layout follow `docs/research/ORGAN-TRIO-SONATAS.md`
(on `claude/zen-newton-g6qk06`) and its brief.

## Summary

1. **A clean, public-domain source exists and the game's reader takes it whole:** Mutopia 741 (Urs Metzger, from Edition
   Peters), one LilyPond file, 292 bars. Two independent typesettings agree with it note for note: a CC0 organ score in PDMX
   (98.8-99.4% of every line) and Carl Bolstad's string-quartet arrangement on Mutopia (99.8-100%, octaves aside). Kept in
   `data/sources/bach-582/` (SOURCE.md there).
2. **Shape:** the 8-bar ground alone on the pedal, then **20 variations of 8 bars each** (bars 1-168), then the **fugue**
   ("Thema fugatum", bars 169-292), played without a break. Four lines most of the time (two per hand, pedal), five in the
   last variation; about 6,150 notes; about 12-14 minutes (**estimate**).
3. **The ground moves:** pedal in the theme and variations 1-10, **soprano in 11 and 12, alto in 13, tenor in 14, broken up
   among the voices in 15** (11 and 13-15 without pedal), back in the pedal for 16-20. Found in the file by matching the ground's
   14 notes in every voice of every 8-bar block.
4. **The player's line:** never the ground (a slow line of 14 notes), except as the short opening solo. In each variation a
   busy upper line is the part to play (table in section 3): usually the soprano, the tenor where the figure is there (11, 16),
   the pedal in 12 (where it runs in semiquavers).
5. **The fugue reads cleanly in the game's analysis:** its subject is the ground's first half; it enters 12 times (found by the
   subject's notes and rhythm), always with a first countersubject starting half a beat later, and from the second entry with
   a second countersubject (running semiquavers) a bar later. In the game's terms a fugue with one subject plus two
   countersubjects, or a "multi" fugue (D493's grammar) if the owner wants the countersubjects shown (section 4).
6. **Showing variations without words:** the ground drawn as the subject is now (its colour and effect, whoever's voice), so
   the eye follows it into the soprano at bar 89 and back down at bar 129; and one world scene per variation (section 5).
7. **One tempo change:** "Adagio" in bar 291 (the last two bars), and a fermata on the rest of bar 285 (the famous break before
   the end). D1078 already rules that the game must learn tempo changes inside a piece.

## 1. Sources

| Source | What | Rights | Checked |
|---|---|---|---|
| **Mutopia 741** (Urs Metzger, from Edition Peters 8656) | the whole work, LilyPond, organ (two manual staves, pedal) | Public domain | read whole by `tools/touch/lily_json.py` (after removing a byte-order mark the reader stops on) |
| **PDMX, MuseScore 4820047** (2017) | the whole work, MusicXML, organ | CC0 | read by `tools/touch/musicxml.ts`; against Mutopia, same onset and pitch: pedal 99.4%, soprano 99.0%, alto 98.8%, tenor 98.8-99.0%; differences scattered over about 35 bars |
| **Mutopia 1775** (Carl M. Bolstad, 2010), string quartet | the whole work, four parts, octaves moved for the instruments | CC BY 3.0 | pitch class at the same onset: 99.8-100% of each Mutopia line is in the quartet; 11 quartet notes not in Mutopia (bars 23-24, 112, 130-143) |
| PDMX arrangements (accordion duo, brass quintet, an orchestration) | arrangements | CC0 | not kept |
| IMSLP | Bach-Gesellschaft Band 15 (1867), later editions | old prints PD | **not opened**: the print to settle the ~35 bars of disagreement and the ornament signs |
| Humdrum / KernScores, OpenScore, Bricault's MIDI | none found for BWV 582 | | GitHub code search, 30 Nov |

Ornament signs in Mutopia 741: 16 short trills (`\prall`) and 3 mordents, in bars 20, 23, 39, 43, 44, 47, 63, 72, 108, 119, 138,
143 (passacaglia) and 190, 196, 252, 255, 281, 286 (fugue). To check against the print, as for the fugues (D206).

## 2. The work measured

The ground (pedal, bars 0-8): C | G-Eb | F-G | Ab-F | G-D | Eb-B | C-F | G | (C). In 3/4, a half note and a quarter each bar.

| section | bars | lines | busiest | notes per quarter |
|---|---|---|---|---|
| Passacaglia | 1-168 (plus the upbeat) | 4 (5 in variation 20) | soprano 945 notes | soprano 1.9, alto 1.3, tenor 1.0, pedal 0.6 (whole passacaglia) |
| Fugue | 169-292 | 4 (S, A, T, pedal from bar 180) | tenor 703 notes | tenor 1.9, alto 1.9, soprano 1.7, pedal 1.4 |

Ranges (MIDI): soprano 55-84, alto 50-84, tenor 36-80, pedal 36-60. The file writes the tenor in two LilyPond voices
(`left/v6`, `left/v14`) that take turns by variation; they are one line except in variation 20, where both sound. A handful of
chord notes (about 30) stand in short voices of their own: band-only (D363). No chords inside the main lines.

## 3. The 20 variations, the ground, and the player's line

"Ground in": the voice holding the ground's 14 notes (share found, 1.0 = all). "Busy": notes per quarter in that variation.

| var. | bars | ground in | pedal? | busy (S / A / T / pedal) | suggested player's line |
|---|---|---|---|---|---|
| theme | 1-8 | pedal (1.0) | alone | — / — / — / 0.6 | pedal (the opening solo, the one place the ground is the part) |
| 1 | 9-16 | pedal (1.0) | yes | 1.0 / 0.8 / 0.7 / 0.6 | soprano (the off-beat chords' top) |
| 2 | 17-24 | pedal | yes | 1.1 / 0.7 / 0.8 / 0.6 | soprano |
| 3 | 25-32 | pedal | yes | 1.2 / 1.4 / 1.6 / 0.6 | tenor or alto (the quavers begin) |
| 4 | 33-40 | pedal | yes | 2.3 / 1.7 / 2.0 / 0.6 | soprano |
| 5 | 41-48 | pedal (0.86, moving) | yes | 2.0 / 1.2 / 1.5 / 0.9 | soprano |
| 6 | 49-56 | pedal | yes | 1.7 / 1.5 / 1.7 / 0.6 | soprano or tenor |
| 7 | 57-64 | pedal | yes | 2.5 / 2.0 / 2.0 / 0.6 | soprano |
| 8 | 65-72 | pedal | yes | 2.6 / 2.6 / 2.8 / 0.6 | any upper line |
| 9 | 73-80 | pedal (in quavers) | yes | 1.8 / 1.4 / 1.6 / 1.3 | soprano, or the pedal |
| 10 | 81-88 | pedal | yes | 4.0 / 0.7 / 0.7 / 0.7 | soprano (semiquavers) |
| **11** | 89-96 | **soprano** (1.0) | **no** | 0.6 / — / 4.0 / — | tenor (the semiquaver figure under it) |
| **12** | 97-104 | **soprano** (1.0) | yes, running | 0.7 / 2.2 / 2.6 / 2.4 | pedal (semiquavers) or tenor |
| **13** | 105-112 | **alto** (1.0) | no | 2.0 / 2.3 / 1.8 / — | soprano |
| **14** | 113-120 | **tenor** (1.0) | no | 2.6 / 0.1 / 2.5 / — | soprano (the broken chords) |
| **15** | 121-128 | **broken up** (0.5 in alto and tenor alike) | no | 1.4 / 1.2 / 0.7 / — | soprano |
| 16 | 129-136 | pedal (1.0), back | yes | 1.0 / 1.5 / 1.7 / 0.6 | tenor |
| 17 | 137-144 | pedal | yes | 4.8 / — / 4.8 / 0.6 | soprano or tenor (the triplet runs shared between hands) |
| 18 | 145-152 | pedal | yes | 2.0 / 1.3 / 1.8 / 0.7 | soprano |
| 19 | 153-160 | pedal | yes | 2.0 / 1.4 / 1.6 / 0.6 | soprano |
| 20 | 161-168 | pedal | yes | 2.2 / 2.5 / 2.4 + 2.1 / 0.6 | any upper line (five voices) |

What this means for play:
- **A part that changes character every 8 bars.** If the player keeps one voice (the game's way), the soprano gives the best
  ride through the passacaglia: it is busy in 14 of the 20. The tenor is the second choice. The pedal is a dull part for 16 of
  the 20 variations (the ground, 0.6 notes a quarter), so the pedal should be offered only for the whole fugue, where it is a
  real fugal voice (1.4 a quarter, three subject entries).
- **The player's voice can fall silent:** the alto rests in variation 11 and 17, the pedal in 11 and 13-15. The game already
  copes with rests; worth a look at how long silences feel (8 bars, about 20 seconds).
- **The ground is the "subject" of the passacaglia;** the game's scoring of entries (the performance score counts the
  subject's entries) could count the ground's 21 statements in the player's voice, which happens only where the ground reaches
  that voice (soprano in 11-12, alto in 13, tenor in 14).

## 4. The fugue in the game's analysis

**Subject:** G-Eb-F-G-Ab-F-G (half note, quarter, ...), the ground's first half without its opening C, then a free tail.
**Countersubject 1:** quavers off the beat (Eb-B-B-C-C | Ab-D-D-E-E ...), entering half a beat after every subject.
**Countersubject 2:** running semiquavers, entering a bar after the subject from the second entry on.

Entries found in the file (subject by its intervals within a semitone and its half-quarter rhythm; countersubjects by their
first notes; bars as the whole piece numbers them, fugue bar = bar - 168). Keys by the note the subject starts on
(the subject starts on the key's fifth): **not checked against a published analysis**.

| bar (fugue bar) | subject in | key | CS1 in | CS2 in |
|---|---|---|---|---|
| 169 (1) | alto | C minor | tenor | — |
| 174 (6) | soprano | G minor | alto | tenor (bar 175) |
| 181 (13) | pedal | C minor | soprano | alto (182) |
| 186 (18) | tenor | G minor | pedal | soprano (187) |
| 192 (24) | alto | C minor | tenor | pedal (193) |
| 198 (30) | tenor | E♭ major | not found intact | soprano (199) |
| 209 (41) | alto | B♭ major | not found intact | tenor (210) |
| 221 (53) | pedal | G minor | alto | not found intact |
| 234 (66) | tenor | C minor | pedal | alto (235) |
| 246 (78) | soprano | G minor | tenor | pedal (247) |
| 256 (88) | pedal | F minor | alto | tenor (257) |
| 272 (104) | soprano | C minor | alto | pedal (273) |

Three false hits were thrown out (bars 232, 236, 250: semiquaver figures with the subject's steps but not its rhythm). The
"not found intact" places are probably altered forms; the score decides.

In data/wtc/expert-entries.txt's grammar (D493) this would read, if all three are shown as subjects:

```
== bwv582-fugue | G multi
169 A                 # subject 1: the ground's first half
169+0.5 T t2          # countersubject 1, with it from the start
174 S ans
174+0.5 A t2
175 T t3              # countersubject 2 (its first bar not yet read off the score)
181 B
...                   # and so on, from the table above
```

**The choice for the owner:** the game marks subjects (subject 1 red, 2 blue, 3 yellow, each with its own effect) and does not
mark countersubjects. Bach wrote one "Thema fugatum"; many analyses call the fugue a double fugue (subject and first
countersubject always together). Options: (a) the subject alone, the game's usual rule; (b) subject and countersubject 1 as a
double fugue (two colours, always paired); (c) all three. Suggested: (a) or (b); (c) would light most of the box all the time.

## 5. Showing the variations without words in play

The owner's rule: no words or tags drawn in play. Ways that need none:
1. **The ground drawn as the subject is drawn in the fugues:** its colour and effect on whichever voice carries it. The player
   sees it climb from the pedal to the soprano at bar 89, to the alto, the tenor, dissolve in variation 15, and fall back to
   the pedal at bar 129. In the fugue the subject (the ground's first half) keeps the same colour, so the eye joins the two
   parts of the work. This uses the existing entry display (D320, D352, D372), nothing new.
2. **A world of 21 stations:** the picture-world changes at each variation (the worlds already follow a piece's sections):
   e.g. a procession through 21 arches, or a rose window that fills one pane per variation, so the count is seen, not read.
   The fugue as the arrival (a new room).
3. **A heavier barline every 8 bars** in the music box (the variation's start), the only mark on the score itself.
4. **Practice mode by variation:** the bar picker steps by 8 bars (choose a variation by its picture).
5. Not suggested: louder or softer variations (loudness is never tied to the score, D508); a change of organ colour per
   variation would be a sound change, so only after the owner has listened.

## 6. Fit with the owner's rules

- **Whole work, no added notes:** one piece of 292 bars, as printed; or two cards (PASSACAGLIA, FUGUE) if the owner thinks 12-14
  minutes too long for one round (the two halves run on without a break in the music, so splitting them is a presentation
  choice, like the Goldberg's variations). Ornaments from the print.
- **The bass stays audible:** the pedal is the ground; the balance check as usual (D1046).
- **Tempo change:** the Adagio of bar 291 and the fermata of bar 285 (D1078).
- **No repeats.**
- **Sound:** organ (PIPE ORGAN; D437 and D302 make the owner's ear the judge), or a consort: Bolstad's quartet shows the strings
  take it; ORCHESTRA & ORGAN, BAROQUE BAND or BACH BRASS are worth hearing. A listening page first.
- **MORE BACH, behind the ricercar,** under its real name.

## 7. Suggested first slice

**The whole work as one piece, the soprano as the default player's line, the ground and the fugue's subject marked as
subject 1 (option a).** Reasons: the source is clean and checked twice; the reader takes it as it is (once the byte-order mark
is stripped); the analysis is done here (the ground's place in each variation, the twelve entries). The new work is the
Adagio (D1078's tempo map, already ruled) and the ground's entries in the passacaglia (21 statements, placed by the table in
section 3). Rough effort: medium; the riskiest parts are the sound and whether 13 minutes is one round or two.

## 8. Questions for the owner

1. One piece of about 13 minutes, or PASSACAGLIA and FUGUE as two cards?
2. Mark the fugue's subject only, or subject and first countersubject (a double fugue), or all three?
3. The ground in the passacaglia drawn as a subject (the same colour as the fugue's subject): yes?
4. A world with 21 stations (one scene per variation)?
5. Sound: organ, a consort, or both to hear first?
6. The pedal as a player's part: the fugue only, or the whole work (dull for 16 of the 20 variations)?

## Not verified (nothing above rests on it)

The duration (estimated from usual tempi, about ♩ = 66-80); the keys of the entries and the altered countersubjects against a
published analysis; the ~35 bars where PDMX differs and the 11 notes where the quartet differs, against the print; the
ornament signs against the print.

## 9. The owner's rulings (30 November 2026)

1. **One piece** (passacaglia and fugue together, about 13 minutes).
2. **The fugue as a double fugue:** the subject (subject 1) and the first countersubject (subject 2), always paired; the second
   countersubject not marked.
3. **Sound: organ, following historically informed practice** (as for the Schübler chorales: where historically informed
   organists put a line on another manual or stop, the game does too).

## 10. Registration: sources and practice

- **No autograph survives;** the work is known from copies, the one closest to Bach's lost autograph in the Andreas Bach Book
  (copied by his elder brother Johann Christoph, c. 1706-1713). No stop marks are known from Bach. Forkel (1802) lists it as a
  Passacaglia "with pedal", and one modern study treats it as playable on the pedal clavichord (Speerstra, *Bach and the
  Pedal Clavichord*, Cambridge, ch. "J. S. Bach's Passacaglia in C minor, BWV 582: a case study"): a practice instrument, so
  the organ remains the usual choice.
- **Common historically informed practice** (general knowledge, **not checked recording by recording**): the full principal
  chorus (organo pleno) throughout, with the pedal's 16′ reed or principal; variations 11 and 13-15, which have no pedal, often
  played on a second manual of a lighter colour (and the hymn-like variation 12 back on the main one); the fugue on the pleno.
  Changing stops every variation (with swells) is a 19th- and 20th-century habit, not Bach's, and the game would not follow it
  (and loudness tied to the music breaks D508). So for the game: **one plenum colour for the whole work**, perhaps a second,
  lighter manual colour for the manual-only variations 11 and 13-15 (a manual change, as an organist makes it), the pedal
  with its own 16′. The owner hears it first (a listening page: plenum alone against plenum with the manual change).
- Links for the owner: IMSLP's page (Bach-Gesellschaft Band 15, 1867, and later editions):
  https://imslp.org/wiki/Passacaglia_in_C_minor,_BWV_582_(Bach,_Johann_Sebastian)

Sources for this section: [Cambridge, Bach and the Pedal Clavichord](https://cambridge.org/core/books/bach-and-the-pedal-clavichord/j-s-bachs-passacaglia-in-c-minor-bwv-582-a-case-study/FE0371C518F8286DF8CBB4B64C046D30),
[Wikipedia, BWV 582](https://Www.wikipedia.org/wiki/BWV_582), [Netherlands Bach Society, BWV 582](https://www.bachvereniging.nl/en/bwv/bwv-582).
