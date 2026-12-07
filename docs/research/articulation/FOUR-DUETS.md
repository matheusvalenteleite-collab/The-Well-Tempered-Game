# The Four Duets (BWV 802-805): articulation dossier

Researcher dossier, 7 Dec 2026. Research and docs only: no code changed. Same format as GOLDBERG.md. Decision rows, if any, use `Dnew-<branch>-<n>`. Builds on docs/research/thin-textures/two-part/ (the four per-piece files and FINDINGS-PRINTS.md), which already did most of the print work; this file gathers it for the articulation project and adds the instrument question.

## In plain words (for the owner)

1. **Bach printed almost no articulation in the Duets.** Per the earlier thin-textures pass (Bach-Gesellschaft Band 3 read by eye; the 1739 print itself not seen): Duets 1, 3 and 4 have ties only, no slurs, no dots. Only **Duet 2** has slurs: 16 of them, over chromatic eighths running into a tie or syncope, in the B section (BG p. 246; Mutopia's Peters edition agrees). The A section of Duet 2 is bare.
2. **So the rule order is short.** Bach's own marks: Duet 2's 16 slurs. Then the shape of the music (running 16ths, sighs, syncopes, the invertible subject). Then the harpsichord's habit. Almost everything is the second and third.
3. **The game already reads these by figure.** data/touch/figure-readings.json has a "figure rules" reading for all four (join, short and accent flags per note), built in thin-textures round 2. Nothing here replaces it; this dossier says which parts of it rest on Bach and which on treatise or judgement.
4. **Trills.** The data has 0 ornament signs in all four, but the thin-textures files count 15 in Duet 2 and 32 in Duet 4 in Mutopia/Peters (flagged there, not resolved). That is a data question before it is an articulation one (see questions).

## Sources: what I saw and what I did not

| Source | Seen? | What it gave |
|---|---|---|
| docs/research/thin-textures/two-part/bwv802-805.md and FINDINGS-PRINTS.md | **Yes** | Per-duet counts of figures and what the BG and Mutopia mark; the "what Bach's prints teach" summary |
| data/touch/more-bach.json (bwv802-805), figure-readings.json | **Yes** | Metre, bars, voices; the figure reading's flags |
| docs/research/CLAVIER-UEBUNG-III.md ("The Duets" section) | **Yes** | How the Duets were imported; 12 notes of Duet 4 corrected from the BG |
| 1739 print (Clavier-Übung III), NBA, Henle | **No** | Not reachable this session; every print-level claim rests on the BG as read by the earlier pass |
| Quantz, C. P. E. Bach, Türk, Forkel | **No (memory)** | General rules only; paraphrase, no quotation, no page numbers |

## What the print marks

| Duet | Bars, metre | Marks (BG, by eye, from thin-textures) | Notes |
|---|---|---|---|
| 802 E minor | 73 b, 3/8 | ties only | CC BY-SA 3.0 edition (Mutopia, from BG) |
| 803 F major | 149 b, 2/4 | **16 slurs**, bars 37, 41, 53, 57, 82, 86, 97, 100 (upper) and 38, 42, 52, 56, 81, 85, 97, 101 (lower): chromatic eighths into a tie | A section and A' bare; Peters shows 15 trills/mordents, the data none |
| 804 G major | 39 b, 12/8 | ties only | 288 stepwise 16th pairs make the texture |
| 805 A minor | 108 b, 2/2 | mostly ties; a few short arcs near bars 20-24 that could not be told from ties | Peters shows 32 trills/mordents, the data none; 12 notes corrected from the BG |

Everything above is "as the earlier session saw it"; I did not reopen the BG.

## The music's shape

- **802**: severe, restless; falling chromatic subject against running 32nds, answered by itself inverted. Tirata runs into goal notes (17), broken groups, syncopes (31).
- **803**: bright dancing A, grieving chromatic B (canonic), da capo. The one piece where Bach's slurs say how the chromatic line is phrased: the slur follows the harmony into the dissonance, not the beat.
- **804**: pastoral, giga-like, 12/8, invertible counterpoint; mostly paired stepwise 16ths.
- **805**: a strict alla breve fugue in the old style; 47 syncopes across the half note (suspensions), 53 sighs, many eighths by leap.

## Instrument habit

The Duets sit with the harpsichord in the game (the thin-textures work assumed two hands, one voice each). Period habit (memory, unverified wording): unmarked running notes are lightly detached (C. P. E. Bach's "neither slurred nor detached, held somewhat less than their value"); in a quick dance quavers separate and slower stepwise notes join; leaps detach; repeated notes always separate; suspensions are held across the bar and resolved lightly (for 805, the stile antico: sustained and singing). The harpsichord cannot lean, so lengths and gaps do all of it, which suits the game's loudness rule. The Duets have no pedal line, so the harpsichord is the natural voice; I did not check what the 1739 title page says about the instrument.

## Proposal (nothing is built or switched on)

1. **Duet 2's 16 slurs are the one hard rule**: play each as one connected group, last note a little short; they outrank the figure reading where they fall. Check that the figure reading already joins those 50 notes (thin-textures says all 16 slurs were matched by pitch).
2. **Everything else keeps the figure reading** (round 2), as listed in PER-PIECE-DEFAULT.md, until an A/B clip says otherwise.
3. **Largest unproven rule**: slurred pairs of stepwise 16ths (576 notes in 804). No printed slur supports it; FINDINGS-PRINTS.md says it is the rule most worth a listening A/B (pairs against plain non-legato).
4. **Repeated eighths**: carried by default, short where the repeated-note figure is the motive (not in these four; it matters for the Goldberg).

## Open questions for the owner's ear

1. **Pairs of stepwise 16ths in Duet 3**: lean-and-lift pairs, or plain even touch? (the clip that decides the biggest rule).
2. **Duet 4's suspensions**: should the held note sing (full length) while the answering voice stays light, or should both voices be evenly light? Bach marks nothing.
3. **Trills**: the data has none, the print editions have 15 (803) and 32 (805). Settle the data against the BG first (a data fix, not a sound change); then the owner's rule applies (printed trills are always played).
4. Which Duet to try first: I would pick 803, the only one with Bach's own slurs, so the clip can test the marked against the unmarked.

## Not verified

The 1739 print and any NBA critical report; the BG arcs in 805 bars 20-24; whether the two Peters trill counts are Bach's or an editor's (Peters is a 19th-century-based edition); all treatise wording.
