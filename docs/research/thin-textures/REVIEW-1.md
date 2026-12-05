# Review 1: the thin-texture research (48 WTC preludes, general rules)

Reviewer's brief: a critical professional review of `GENERAL-RULES.md` and the 48 prelude profiles, judged for a game that is
not only a period-performance game. Docs only; nothing in the game changes. 5 Dec 2026.

## What you need to decide

1. **Keep D1188 as it stands, or narrow it?** D1188 bars period rules from PIANO and STRING CONSORT. I recommend keeping the
   ban on *period* values (paired slurs, short detached notes) but letting the *figure engine* reach those instruments with
   modern values (see section 3). Articulating by figure is not a period habit; every good pianist does it.
2. **II/5's dotted figures as triplets: yes.** This is a question of how Bach's notation is read, not of period style, so it
   should apply on every instrument. The Henle/Tomita quotation in the profile is plausible; the page is unverified.
3. **The first trial: keep I/20 and II/12, change the third** (section 5). Test the cheap cure for "doesn't carry" before
   paying for the hold-over.

## 1. What is sound, what is not

**Sound.** The central diagnosis is right and is what any harpsichordist would say: a prelude repeats one figure for
dozens of bars, so a touch chosen by interval alone becomes a pattern the ear catches within two bars. Articulating by
figure (paired steps slurred, sighs leaned on, runs swept into their goal, leaps and walking basses detached, dissonances
held) is the mainstream of both the treatises and present-day period playing. The broken-chord point is also right:
I/1, I/2, II/3 and the like are written-out polyphony, and a dry, note-for-note rendering removes the harmony Bach meant
to sound. The format discipline (rules that find figures in the notes, with counts) is good.

**Spot-checks against `data/touch/pieces.json`.**
- **I/2:** the hold-over rule claims 408 notes in bars 1-27; the data gives exactly 408. The pivot figure is described
  correctly (72 63 62 63 60 63...). Good.
- **I/20:** counts agree within one or two (broken-chord eighths by leap: 71 + 87 against the claimed 72 + 88; repeated
  LH eighths 16, exact). Description of the opening is correct. Good.
- **II/12: not reliable as written.** The profile counts 17 "sigh" pairs (a downbeat eighth falling a step). I find 4 per
  voice on the beat; 18 only if any eighth in the lower voice counts. Worse, its own example, bar 11 (A♭/C to B♭/D♭), is
  a *rising* step in the data (C/A♭, C/A♭, D♭/B♭), so it is not a sigh, and the rule "Bach slurs sighs in bars 11, 57f
  and 60" mixes a rising slur with falling ones. One rule has an empty "why"; the only breath says "check in data". This
  profile must be redone before it goes on a listening page, since it is one of the three proposed trials.
- **II/1** (bar 21 bass slur, Tomita on Altnickol's lessons) and **II/5** (Tomita's triplet note) are quoted with a source;
  I find them plausible and consistent with what I know of the Henle prefaces. No page numbers, as the profiles admit.
- **No fabrication found** in what I checked. The flags ("not verified") are honest. One inconsistency: GENERAL-RULES §3
  says Bach's tempo words are few and lists I/24, II/16 and II/3, but omits I/2's Presto-Adagio-Allegro and I/10's Presto,
  which are in the autograph and which the I/2 profile itself records. These are source-level tempo changes, and they
  raise the priority of the "tempo change at a bar" ability.

**Overstated or under-sourced.**
- **"120 rules from treatises"** overstates the footing. Most treatise citations are paraphrases with "chapter/paragraph not
  verified". Read the tally as 14 from Bach's sources, about 120 from *general practice*, 76 judgement. That is a fine basis
  for a game, but it is not 120 citations.
- **"Found independently by all four researchers"**: they worked from one brief with the same model; that is agreement,
  not independent confirmation.
- **"A main cause" of the instruments not carrying the piece** is a hypothesis, not a finding. Dry rendering, no room
  sound, and pairing two melody-only timbres would each produce the same complaint. It should be tested (section 5).
- **"A violin cannot carry a broken-chord prelude"** is too strong. Bach's solo violin and cello works are exactly that:
  broken chords on a bowed instrument, carried by held left-hand fingers, ringing open strings and bariolage (the G major
  cello suite prelude is the textbook case). Strings carry such a line less fully than a keyboard, not "not at all".
- **Couperin's *suspension*** is a slightly delayed *attack*, not a lengthened note. The game's "lean" can do both; the
  name should not claim more than Couperin said.
- **"Voices contrast" as a rule.** True as a tendency in invention writing, but it is a *consequence* of articulating each
  figure correctly, not a rule to enforce. When the hands move in parallel thirds or sixths (II/12's dyads, many cadences)
  or pass one figure from hand to hand, they share a touch. A builder must not implement "make the other voice opposite".
- **The "lean" on every downbeat** in a moto perpetuo (I/2's "lean on each bar's first note", 51 places) risks becoming a
  new mechanical lilt. Leans belong on changes of harmony and on the strong bar of a phrase, not on every bar.

## 2. Which rules on which instruments

The research is right that period rules should govern the baroque families, and right to keep them off the modern ones.
What it lacks is the modern half: a "no period rules" line leaves piano and string consort with the same mechanical touch.

| Family | Policy |
|---|---|
| **Harpsichord** | Period rules in full. Hold-over is its natural way of sounding; spreading of written chords by default. |
| **Organ** | Period rules, but shorter detachment values (the room carries); hold-over only on slow broken chords; never spread. |
| **Lute, harp** | Period rules; every note a fresh pluck; ring-over comes from the instrument (no hold-over needed if notes are allowed to decay naturally instead of being cut at their written end). Lute ligados only by step. |
| **Baroque band strings and winds** | Period rules translated into bows and tonguing, as the profiles do. Give them the melodic lines, not the broken chords, when the player chooses the pairing. |
| **Piano** | No period values (D1188), but the same figure engine with modern values: real legato in slurred groups, gentler detachment, sighs and runs shaped. Hold-over becomes **pedal-like resonance**: chord notes ring until the harmony changes, which is how most pianists play I/1 and I/2. One engine, two settings. |
| **String consort (modern)** | Long-bow legato by default; figure groups become bowings; little detachment except in leaps and walking basses; no hold-over beyond what bowing gives. |
| **Synthesized sounds** | Free (D1108). Hold-over, long release and sustain are the obvious way to make a synth carry a thin texture; offer them as part of the sound. |
| **The player's own line** | The recipes govern the **game's** voices. The player's thumbs decide lengths (legato = thumb to thumb). An instrument's natural ring (lute, harp, piano resonance) applies to the player's notes too, as part of the instrument, but no recipe should shorten or lengthen what the player plays. Better still, the game's voice could take its contrast from what the player actually does: if the player plays legato, the partner detaches. |

## 3. Is "mechanical" fully diagnosed? No

Articulation is half of it. Six other causes, none of which articulation fixes:

1. **Grid timing.** Every game note falls exactly on the grid. A few milliseconds of variation (not tied to the score, so
   within the rules), and a slight slowing at section ends and the final cadence, remove much of the machine. Cadential
   slowing is timing, not loudness, and is universal practice on every instrument.
2. **The partner does not listen.** If the game's voices keep strict time while the player's line breathes, the partner
   *is* the machine, however well articulated. Whether the game follows the player's timing should be checked; if not,
   this matters as much as anything in the research.
3. **Identical attacks.** The same sample on every note of a repeated figure sounds like a sequencer. Small random variation
   in the pluck or attack (random, not score-driven) helps.
4. **No room.** A harpsichord in a dry room sounds thin whatever the touch. Reverb is the cheapest form of "carry" and must
   be compared with hold-over before hold-over is built.
5. **Tempo.** A wrong default tempo makes a moto perpetuo dull faster than any articulation. The profiles' tempo classes
   should be checked against the game's present tempi.
6. **Repeats played identically.** Book II's binary preludes repeat each half note for note. Period players vary the
   repeat (registration, touch); added ornaments are barred by the owner, but a change of touch or colour on the repeat is
   not. Registration changes loudness a little, so it belongs to the player's gestures or to a timbre-only change.

Voicing balance between the two game voices is already handled by the automatic balance; the research should not add to
it, but every trial clip must pass the masking check, because hold-over makes the held voice fuller and can bury the player.

## 4. Order of building the missing abilities

1. **Figure articulation, breaths and per-section touch** in the present format (no new ability). It covers the 22 preludes
   that need nothing else and is the core of the cure.
2. **Micro-timing and cadential slowing**, built with **lean** and **rhythm alteration** as one per-note timing field:
   one mechanism serves leans, II/5's triplets, II/13 and II/16's over-dotting.
3. **Hold-over**, built once and used four ways: harpsichord overlegato, piano pedal-resonance, plucked ring (letting
   lute and harp notes decay instead of cutting them), synth sustain. Largest gain for the broken-chord preludes, but
   build it after the cheap "room and ring" test in section 5 shows how much it adds.
4. **Tempo change at a bar** (I/2, I/10 from Bach's own words; II/3). Small and source-backed.
5. **Chord spreading** (I/8, I/21): few pieces, last.

## 5. The first listening trial

- **I/20: keep.** Figure articulation alone, harpsichord, A = now, B = recipe. Add one piano clip with the modern values,
  so you can judge decision 1 by ear.
- **II/12: keep, but only after the profile is redone** (sigh count, the bar-11 example, the breaths). It tests sighs and
  galant grouping, which nothing else in the set does.
- **I/2: change the test.** Instead of waiting for hold-over, compare A = now, B = recipe with the game's voice on lute or
  harp allowed to ring, C = B plus room sound. If B or C already "carries", hold-over can wait; if not, hold-over goes up
  the list with a clear case. Both B and C need no new ability (if letting a plucked note ring past its written end is
  not already possible, that is a one-line finding for the builder, much smaller than hold-over).

All clips through the machine check first (note counts, each tested part rendered alone, masking), as CLAUDE.md requires.
