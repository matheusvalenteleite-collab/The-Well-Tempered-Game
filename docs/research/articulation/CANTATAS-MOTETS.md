# Cantata BWV 54 and Motet BWV 228: articulation dossier

Researcher dossier, 7 Dec 2026. Research and docs only: no code changed. Same format as GOLDBERG.md. Decision rows, if any, use `Dnew-<branch>-<n>`. The Mass already has its method (docs/research/MASS-B-MINOR-ARTICULATION.md, "route W": the words drive the singers); this file applies that method to the four vocal pieces in MORE BACH and asks what is different.

## In plain words (for the owner)

1. **Four movements are in the game**: BWV 54's first aria (55 bars, E-flat, solo alto with strings) and third aria "Wer Sünde tut" (72 bars, a four-part fugue); BWV 228 as two pieces (bars 1-77 for double choir; bars 78-154, three-voice fugue under a chorale in the sopranos). All four carry the German words as syllable data (`lyrics` in more-bach.json), so a words-first reading is possible without any new source.
2. **No print articulation is in our data** (0 ornament signs, no slurs). The editions we hold are modern engravings (Casadesus-Masanell for 54; Brodersen's WIMA edition for 228); I did not see Bach's parts or scores for either. So **nothing here is "Bach's own mark"**; the order of authority collapses to the words, then the music's shape, then the instrument.
3. **For singers the words are the articulation** (the Mass doc's finding, from Golomb's survey of Rilling and others): a melisma is one connected gesture, a new syllable a fresh start, a stressed syllable held a little longer, never louder. That fits the loudness rule.
4. **In the game, the sung lines are played by the organ's table today, which ignores the words** (the Mass doc's finding; I did not recheck the code). The first gain here would be the word rule, not any new data.

## Sources: what I saw and what I did not

| Source | Seen? | What it gave |
|---|---|---|
| data/touch/more-bach.json (bwv54-1, 54-3, 228-1, 228-2) | **Yes** | Voices, bars, syllable-by-syllable lyrics |
| data/sources/bach-54/SOURCE.md, bach-228/SOURCE.md | **Yes** | Editions (CC BY-NC-SA 4.0; CC BY-NC 3.0), what each holds, checks against MuseData |
| docs/research/MASS-B-MINOR-ARTICULATION.md | **Yes** (sections 2 and 3, skimmed) | The words rule, the melisma practice, Butt and Golomb as references |
| Autographs, original parts, NBA, Butt's *Bach Interpretation* (1990) | **No** | Not reachable; Butt is the standard study of Bach's marks in vocal works (cited as in the Mass doc: catalogue only, text unseen) |
| Quantz, C. P. E. Bach, Türk, Rilling, Rifkin, Parrott | **No (memory)** | General views only; paraphrase, no quotations |

## What the print marks

Unknown from our files. The two Mutopia-style notes say lyrics are in the MusicXML for both works and were "not read" at import; the game's lyric data is separate. Hypothesis, **unverified**: BWV 54 survives in later copies rather than in a Bach autograph (I recall the sources as copies, not certain), so any slurs in the strings are an editor's or copyist's; BWV 228's parts may be mostly bare for the voices. Both claims must be checked in Bach Digital before they are relied on.

## The music's shape

| Movement | What it is | Where articulation comes from |
|---|---|---|
| 54/1 Aria | Alto, two violins, two violas, continuo; E-flat, 4/4; da capo (not taken in the data) | the words ("Widerstehe doch der Sünde", repeated), a rising-and-falling chain of suspensions in the strings; I recall the aria opens on a famous dissonant harmony, not verified |
| 54/3 Aria "Wer Sünde tut" | four voices; strings in unison; 2/2 | a fugue: subject set to "Wer Sünde tut, der ist vom Teufel"; words are short and heavy, in slow notes then runs |
| 228/1 | double choir (8 voices), A major, 4/4 | "Fürchte dich nicht, ich bin bei dir": block entries in alternating choirs; the data's first syllables are long (1920 ticks), then quick (480) |
| 228/2 | alto, tenor, bass fugue under the sopranos' chorale | chorale line sung long and plain; the fugue free and moving |

The syllable data shows the contrast the music uses: long notes on stressed syllables ("Fürch-", "Hirt", "Freu-") and short ones on the unstressed.

## Instrument habit

**Sung lines**: the Mass doc's practice list applies: no aspiration of melisma notes (one vowel, lightly separated by the beat); consonants and word accent shape the line; the continuo is detached and lighter than the voices. **Instruments** (strings in 54): bowed, so a slur means one bow and the bow decides the lift; a short repeated or detached stroke is shorter than on the voice. **Choral doubling in 228**: whether Bach had instruments double the voices is disputed (memory; unverified), and our edition prints voices only. The game plays the voices on whatever sound is chosen; the word rule is what makes them speak.

## Proposal (nothing is built)

1. **Words rule on all four**, computed from the lyric data exactly as the Mass doc's route W: melisma = one slur; new syllable = fresh start with a small gap; stressed syllable = longer, never louder. Include the repeated words ("Wi-der-ste-he doch der Sün-de" repeats on the same notes).
2. **Strings in 54**: lean-and-lift on slurred pairs (the Duets and Goldberg dossiers' rule), tied suspensions held and resolved light, continuo detached.
3. **Chorale in 228/2**: even, joined, the last note of each line shortened for the breath (as the Orgelbüchlein dossier says for hymn lines); the fugue under it moves.
4. **No dynamics**: Bach's forte/piano, if the parts have any (unchecked), fall under the owner's loudness ruling as for the Mass (loudness, colour change, or not at all).

## Open questions for the owner's ear

1. **Word-driven articulation on a synthesizer sound**: a clip of the 54/3 fugue with and without the words (the biggest effect, the clearest test).
2. **How strict a break between two syllables on the same note?** (e.g. "Sün-de" held vs separated); in speech the second syllable is fresh, in singing often joined.
3. **Should the chorale in 228/2 be sung plain** (as the congregation would) **or lightly shaped** (breath at each line end)?
4. Data check: confirm in Bach Digital whether BWV 54's strings have any slurs in Bach's own source before building anything on them.

## Not verified

Everything about the original sources and Bach's own marks; BWV 54's date, authorship doubts and provenance (I recall some, not certain); the instruments for BWV 228; all treatise wording; the claim about today's code (taken from the Mass doc).
