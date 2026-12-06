# Articulation research: solo violin (BWV 1001-1006), solo cello (1007-1012), lute (995-1000, 1006a)

## In plain words

The game holds all six violin works (36 movements), all six cello suites (40 movements) and one lute work, the Suite in C minor BWV 997 (5 movements, played in the guitar transcription in A minor). The lute works BWV 995, 996, 999, 1000 and the lute version 1006a are NOT in the game (no ids, no sources). BWV 998 (Prelude, Fugue, Allegro, "pour la luth ò cembal") and the Applicatio BWV 994 are in, but as keyboard-notated pieces on other sounds (998 on CHORINHO, SALSA, GAMEBOY), so they are outside this report.

The data has notes, bars, metre, ornament signs, keys and repeats. It has no slur, dot or articulation fields. Every movement is one melodic line ("Violin", "Cello", "Lute", or "Lute, upper / lower" in 997-2 and 997-3). Chords and two-voice bars are carried as band voices (D363 divisi), so a chord sounds as simultaneous notes. All violin, cello and lute pieces sound on SUPER 16-BIT (piece-sound.ts lines 430-446, D1865 onwards, "until the owner has heard it").

Print marks: every source is a Mutopia typesetting, and the SOURCE.md files say the slurs and ornament signs are "as the LilyPond has them". The cello suites have no autograph (see below), so there the slurs are an editor's or a copyist's. Only the violin set has an autograph, and the game's data does not carry its slurs. So this report cannot say bar by bar what Bach marked. Proposal in one line: bow-stroke classes for violin and cello by figure and metre, rolled chords, and for the lute a pluck-and-ring model; all numbers are hypotheses for the owner's ear.

## Sources

| Source | Status |
|---|---|
| Game data `data/touch/more-bach.json`, `src/touch/piece-sound.ts`, `data/sources/bach-1001...1012, bach-997/SOURCE.md` | Seen. Game facts below come from these. |
| Wikipedia, "Sonatas and Partitas for Solo Violin (Bach)" | Seen. Autograph made 1720 at Koethen, called "very detailed"; an early copy (c. 1723-26) has editorial markings that may reflect Bach's intentions; Adlung says the works suit the keyboard; Agricola says Bach often played them on the clavichord adding harmonies; the opening of Sonata 3 (chords) was once thought impossible on bowed instruments; Westhoff's 1696 solo partitas are an influence; BWV 1006a is listed as the version for lute or keyboard (no details); Nigel North and Hopkinson Smith each transcribed the set for lute. The article does not discuss slurs or bowing. |
| Wikipedia, "Cello Suites (Bach)" | Seen. No autograph survives; editions rely on Anna Magdalena Bach's copy and others, which are deficient in slurs and articulations and lack bowings and dynamics; Michael Bach holds her slurs match the harmonic development (not universally accepted); recent work suggests her copy may come from a lost intermediate source, so her slurs may not be Bach's (marked "citation needed" there); Kurtz (1983) follows her text exactly; Bach arranged Suite 5 for lute, an autograph of that is BWV 995. |
| Wikipedia, "Inventions and Sinfonias (Bach)" | Seen (used in the other file). |
| IMSLP | Blocked. No facsimile or print seen. |
| Leopold Mozart (1756), Quantz, Geminiani, Baillot, Mattheson, Weiss lute sources, Dreyfus, Boyden, Stowell, Butt | Not read. Everything attributed to them below is from memory and marked hypothesis. |
| Recordings | None heard or cited. |

## What the print adds (game data only)

Ornament signs read (count of signs in the data): 1001-1 7, 1001-2 1; 1002-1 7; 1003-1 8, 1003-2 1, 1003-3 1, 1003-4 1; 1004-3 1, 1004-5 1; 1005-3 5; 1006-2 6, 1006-3 1, 1006-5 2; 1007-2 9, 1007-3 3, 1007-4 4, 1007-5 1, 1007-7 1; 1008-2 2, 1008-4 3, 1008-5 1, 1008-6 2, 1008-7 1; 1009-2 3, 1009-4 1, 1009-5 1, 1009-6 1; 1010-1 1, 1010-2 1, 1010-3 4, 1010-4 3; 1011-1 4, 1011-2 8, 1011-3 3, 1011-7 3; 1012-2 7, 1012-7 1. Others none. Written trills are always played (owner rule). 997 has 2 in the Fuga and nothing else (the Gigue's 38 acciaccaturas are kept as ornaments).

Editions: 1001, 1003-1006 (violin) and 1008, 1012 (cello): Hajo Dezelski from the Bach-Gesellschaft 1879, CC BY-SA 3.0 (1010, 1011 public domain, see below). 1002: Erik Sandberg from a reproduction of the autograph, public domain. 1007 and 1010: Schirmer 1916 (modern editor, slurs are the editor's). 1009: Stelios Samelis from the Bach-Gesellschaft. 1011: Hajo Dezelski, source Werner Icking's edition. 997: Megginson, a guitar transcription, source edition not named. None checked against a second source.

Repeats are played unfolded as printed. Da capos (Menuet I after II; Gavotte rondeau returns in 1006-3; the 1004-3 second half; cello menuets, gavottes, bourrées) are mostly not written out, see Data fixes.

## Instrument practice (hypotheses unless marked)

Violin (all from memory):
1. Unmarked notes are played with separate bow strokes ("detache", slightly sounding off); Bach's autograph is detailed about slurs (marked on Wikipedia), but the game cannot read them, so I cannot say what he slurred. The autograph's slur pattern in a given bar is therefore NOT claimed here.
2. Chords of 3-4 notes are not sounded together on a bow: they are spread (lower pair first, then upper, or bottom to top) across a short bow stroke. This is a fact of the instrument (the bridge is curved); only the exact speed is a hypothesis.
3. Fugues (1001-2, 1003-2, 1005-2): each voice keeps its own detached subject, and the subject sounds alike each time it enters (owner rule); chords break at the entries.
4. Sustained notes in slow movements are carried across string crossings; fast broken-chord preludes (1006-1) are played with slurred groups or off-the-string strokes (hypothesis).
5. Dances: weight on strong beats by bow weight and slightly longer length; sarabande beat 2 stressed, courantes and gigues light.

Cello (memory): same as violin, but the figuration of the preludes (1007-1, 1008-1, 1009-1, 1012-1) is a bowed broken chord: each group is played in pairs or fours, with the last note of each bow stroke slightly shorter. Open strings ring after a stroke ends (hypothesis). Suite 5 was written for a lowered A string (scordatura, from memory), and Suite 6 for a five-string instrument (memory). The game's data is at sounding pitch as typeset; I did not check the transposition notes.

Lute (memory, 997 is a guitar transcription): a plucked note rings; there is no legato in the bow sense. A "slur" on the lute is left-hand only (hammer-on, pull-off), and a repeated or leaping note is a fresh pluck (the owner's rule: a lute's long leap is a fresh pluck). Chords are strummed or arpeggiated, bass note first. Bass notes are let ring. Held-note length is therefore "ring until damped", not "gap": a shorter hold ratio on stepwise runs is wrong for a lute; length is set by the instrument's decay, with a damped note only where the rest or the voice-leading demands it.

## Proposed hold classes (hypotheses, same scale as GOLDBERG.md)

| Class | Hold | Use |
|---|---|---|
| Detache step | 90% | bowed steps, violin and cello |
| Detache leap | 85% | bowed leaps and string crossings |
| Repeated note | 70% | bowed; on the lute a fresh pluck at 100% ring |
| Strong long note | 95% | downbeats, long notes |
| Last of a bow stroke or group | 55-60% | broken-chord figuration, groups |
| Chord, rolled | low to high over 40-80 ms (guess) | band voices that start together |
| Lute pluck | 100% ring, damped only at rests | 997 |

Untested; no sound change ships without the owner listening to A/B clips.

## Violin

Voices: one line each; band voices carry chords (in 1001-1: Adagio chords; 1001-2: fugue chords). Metres and bars from data.

| id | movement | metre, bars | Shape | Plan |
|---|---|---|---|---|
| bwv1001-1 | Adagio | 4/4, 22 | Chordal opening with improvisatory ornamental line, 7 ornament signs | Rolled chords (slow, 80 ms), top line 95%, last of each phrase 55%. Check bar count. |
| bwv1001-2 | Fuga | 4/4, 94 | Subject and answer with chords; band 524 notes | Subject detached and alike at every entry; chords rolled; countersubject steps 90%. |
| bwv1001-3 | Siciliana | 12/8, 20 | Dotted lilt over a simple line | Long note of each pair 95%, short note light; strong beats 1 and 7. |
| bwv1001-4 | Presto | 3/8, 136 | Running 16ths, repeats 1-54 and 55-136 | Steps 90%, string-crossing leaps 85%, one stress per bar. |
| bwv1002-1 | Allemanda | 4/4, 27 | Ornamented dance, repeats | Steps 90-95%, upbeat a pickup, trills played. |
| bwv1002-2 | Double | 2/2, 25 | Running 16ths on the allemanda's harmony | Steps 90%, light. |
| bwv1002-3 | Corrente | 3/4, 81 | Fast triple, repeats | Light, steps 90%, strong first beat. |
| bwv1002-4 | Double (Presto) | 3/4, 81 | Running notes | As 1002-3, steps 90%. |
| bwv1002-5 | Sarabande | 3/4, 33 | Slow, chordal | Rolled chords, beat 2 weighted. |
| bwv1002-6 | Double | 9/8, 34 | Triplet flow | Groups of three, last 60%. Metre to check. |
| bwv1002-7 | Tempo di Borea | 2/2, 69 | Fast, many chords | Detached, repeated notes 70%, upbeat pickup. |
| bwv1002-8 | Double | 2/2, 69 | Running 8ths on the Borea | Steps 90%. |
| bwv1003-1 | Grave | 4/4, 23 | Dotted, ornate, 8 signs | Rolled chords, dotted pairs long and short, trills played. |
| bwv1003-2 | Fuga | 2/4, 289 | Long fugue on a chorale-like subject (Christ lag in Todesbanden is stated in some sources; hypothesis, unchecked here) | Subject alike at each entry, chords rolled, steps 90%. |
| bwv1003-3 | Andante | 3/4, 29 | Steady 8th accompaniment figure with a melody; repeats | Accompaniment notes detached and light (85%), melody 95%. |
| bwv1003-4 | Allegro | 4/4, 58 | Running 16ths | Steps 90%, one stress per bar. |
| bwv1004-1 | Allemanda | 4/4, 33 | Dance, 16th runs | Steps 90-95%. |
| bwv1004-2 | Corrente | 3/4, 55 | Fast triple | Light, strong beat 1. |
| bwv1004-3 | Sarabanda | 3/4, 30 | Chordal, slow | Rolled chords, beat 2 weighted. Repeat incomplete, see fixes. |
| bwv1004-4 | Giga | 12/8, 41 | Running triplets | Groups of three, last 60%. |
| bwv1004-5 | Ciaccona | 3/4, 257 | Ground bass variations with chords | Variation changes the class: chord variations rolled, 16th variations steps 90%, major-key middle section more legato (95%). Dotted sarabande rhythm of the theme (long second beat) is a hypothesis. |
| bwv1005-1 | Adagio | 3/4, 47 | Chordal/ornamental slow movement | Rolled chords, long notes 95%. |
| bwv1005-2 | Fuga | 4/4, 355 | Long fugue, chords | Subject alike at each entry; the long episode runs steps 90%. |
| bwv1005-3 | Largo | 4/4, 21 | Slow song on accompaniment, 5 signs | Melody 95%, accompaniment 85%. |
| bwv1005-4 | Allegro assai | 3/4, 102 | Fast broken chords, repeats | Steps 90%, string crossings 85%. |
| bwv1006-1 | Preludio | 3/4, 138 | Continuous 16ths, perpetual motion | Steps 90%, groups of four with last 80%, no gaps at the string crossings. |
| bwv1006-2 | Loure | 6/4, 25 | Slow, heavy dotted | Dotted pairs long/short, rolled chords. |
| bwv1006-3 | Gavotte en Rondeau | 4/4, 102 | Rondeau theme returns | Theme alike at every return, upbeat pickup, steps 90%. |
| bwv1006-4 | Menuet I | 3/4, 34 | Dance | Beat 1 weighted, light. |
| bwv1006-5 | Menuet II | 3/4, 32 | Dance | As above. |
| bwv1006-6 | Bourree | 2/2, 37 | Light dance, pickup | Detached, repeated notes 70%. |
| bwv1006-7 | Gigue | 6/8, 33 | Fast dance | Two stresses per bar, steps 90%. |

## Cello

Voices: one line; band voices carry chords and two-voice bars.

| id | movement | metre, bars | Shape | Plan |
|---|---|---|---|---|
| bwv1007-1 | Prelude | 4/4, 42 | Continuous broken chord | Each bar a figure of 16ths: steps 90%, last of figure 60%; keep the bass note audible. |
| bwv1007-2 | Allemande | 2/2, 33 | Ornamented, 9 signs | Steps 90-95%, trills played. |
| bwv1007-3 | Courante | 3/4, 43 | Running 8ths | Light, steps 90%. |
| bwv1007-4 | Sarabande | 3/4, 16 | Chordal | Rolled chords, beat 2 weighted. |
| bwv1007-5 | Menuet I | 3/4, 24 | Dance | Beat 1 weighted. |
| bwv1007-6 | Menuet II | 3/4, 24 | Dance in G minor? (key shown G; unchecked) | As menuet I. |
| bwv1007-7 | Gigue | 6/8, 35 | Light | Two stresses per bar. |
| bwv1008-1 | Prelude | 3/4, 63 | Broken chords, then free passages | As 1007-1, free passages steps 90%. |
| bwv1008-2 | Allemande | 4/4, 25 | Ornamented | Steps 90-95%. |
| bwv1008-3 | Courante | 3/4, 33 | Triple dance | Light. |
| bwv1008-4 | Sarabande | 3/4, 28 | Chordal | Rolled chords. |
| bwv1008-5 | Menuet I | 3/4, 24 | Dance (minor) | Beat 1 weighted. |
| bwv1008-6 | Menuet II | 3/4, 24 | Dance (key shown D major) | As above. |
| bwv1008-7 | Gigue | 3/8, 77 | Fast | One stress per bar. |
| bwv1009-1 | Prelude | 3/4, 88 | Broken chord, long pedal passages | Figure 16ths 90%, last of figure 60%. |
| bwv1009-2 | Allemande | 4/4, 25 | Dance | Steps 90-95%. |
| bwv1009-3 | Courante | 3/4, 85 | Running 8ths, 85 bars | Light. |
| bwv1009-4 | Sarabande | 3/4, 24 | Chordal | Rolled chords. |
| bwv1009-5 | Bourree I and II | 2/2, 53 | Two bourrees merged in one piece | Detached, repeated notes 70%. |
| bwv1009-6 | Gigue | 3/8, 109 | Fast | One stress per bar. |
| bwv1010-1 | Praeludium | 2/2, 91 | Broken-chord prelude | Figure steps 90%. |
| bwv1010-2 | Allemande | 2/2, 41 | Dance | Steps 90-95%. |
| bwv1010-3 | Courante | 3/4, 65 | Dance, 4 signs | Light. |
| bwv1010-4 | Sarabande | 3/4, 32 | Chordal | Rolled chords. |
| bwv1010-5 | Bourree I | 2/2, 49 | Dance | Detached, repeats 70%. |
| bwv1010-6 | Bourree II | 4/4, 13 | Dance | As above. |
| bwv1010-7 | Gigue | 12/8, 43 | Triplet dance | Groups of three, last 60%. |
| bwv1011-1 | Praeludium | 4/4, 223 | Slow overture, then a fast fugue | Two parts: the overture in rolled chords and dotted pairs; the fugue subject detached, alike at every entry. The game treats it as one piece; the split bar is a data question. |
| bwv1011-2 | Allemande | 4/4, 37 | Ornate, 8 signs | Steps 90-95%. |
| bwv1011-3 | Courante | 3/2, 25 | Triple, slow | Strong beat 1. |
| bwv1011-4 | Sarabande | 3/4, 20 | Chordal | Rolled chords. |
| bwv1011-5 | Gavotte I | 4/4, 37 | Dance with half-bar upbeat | Pickup lighter; beats 1 and 3. |
| bwv1011-6 | Gavotte II | 4/4, 23 | Dance | As above. |
| bwv1011-7 | Gigue | 3/8, 73 | Fast | One stress per bar. |
| bwv1012-1 | Praeludium | 12/8, 104 | Long continuous figure | Groups of three, last 60%. |
| bwv1012-2 | Allemande | 4/4, 21 | Ornate, 7 signs | Steps 90-95%. |
| bwv1012-3 | Courante | 3/4, 73 | Light dance | Light. |
| bwv1012-4 | Sarabande | 3/2, 32 | Slow chordal | Rolled chords, beat 2 weighted. |
| bwv1012-5 | Gavotte I | 4/4, 29 | Dance | Pickup, beats 1 and 3. |
| bwv1012-6 | Gavotte II | 4/4, 25 | Dance | As above. |
| bwv1012-7 | Gigue | 6/8, 69 | Fast | Two stresses per bar. |

## Lute (BWV 997 only)

The game plays the guitar transcription in A minor, keyboard-free, lute original in C minor (SOURCE.md). The sound is SUPER 16-BIT, not a lute or guitar, so the "classical instruments play only as their players can" rule is a design guide here, not a sound match.

| id | movement | metre, bars | Voices | Shape | Plan |
|---|---|---|---|---|---|
| bwv997-1 | Prelude | 4/4, 56 | 1 + band | Free arpeggiated prelude | Arpeggio notes ring: hold 100%, bass note first in each chord, no gap on steps. Leaps are fresh plucks at full level. |
| bwv997-2 | Fuga | 6/8, 109 | upper and lower + band | Fugue | Subject alike at every entry, plucks ring, the lower voice a little longer. 2 ornament signs. |
| bwv997-3 | Sarabande | 3/4, 64 | upper and lower + band | Slow, chordal | Chords arpeggiated bass first; beat 2 weighted. |
| bwv997-4 | Gigue | 6/8, 97 | 1 + band | Fast gigue, 38 acciaccaturas | Acciaccaturas as crushed notes before the main note (kept as ornaments), plucks ring. |
| bwv997-5 | Double | 6/8, 97 | 1 + band | Running figuration | Steps ring, no shortened hold. |

## What the game does in code

Three layers apply (print reading, `music-articulation.ts`, the instrument table in `practice.ts`). From what the earlier dossiers say, the first two list only organ fugues and the Mass; so these pieces are played by the instrument default alone. Any plan above needs a new row in the articulation layer plus a solo-string table in `practice.ts`.

## Recommended order

1. Settle the data fixes (cheap, and a wrong bar breaks any beat rule).
2. Test movement: 1006-1 (Preludio, perpetual 16ths) and 1007-1 (cello prelude) with one A/B clip each.
3. Then fugues (1001-2), dances, slow movements; the Ciaccona last.
4. Lute 997: a pluck-and-ring clip on one movement (997-1).

## Data fixes to check

1. 1001-1 Adagio has 22 bars; my memory says the printed movement is 27 bars: check. I did not verify the print.
2. 1002-6 Double of the Sarabande is 9/8, 34 bars: unverified against the print.
3. 1002-5, 1004-3: the repeat after the first 8 bars only; for 1004-3 the second half's repeat is missing (SOURCE.md says so). 1004-3 original LilyPond reads 287 notes against 307 patched.
4. 1003-2 Fuga is typeset 2/4, 289 bars; my memory is that the print is alla breve; check.
5. 1005-2 Fuga 4/4, 355 bars (alla breve in the print? unverified).
6. 1007-2 Allemande (2/2), 1010-1 and 1010-2 (2/2) and 1009-5 (2/2): check the metres against the print; the Schirmer and Bach-Gesellschaft editions may differ.
7. 1007-6, 1008-6, 1010-6: keys and metre of the second menuet/bourree (data shows 1007-6 G, 1008-6 D major) - check.
8. 1011-1: 223 bars covers a slow overture and a fugue as one piece; the split bar is not in the data.
9. 1009-5: Bourree I and II merged as one piece with four repeat spans.
10. Da capos are not written out in cello menuets, gavottes, bourrees and 1006-4/5: the game plays them once.
11. 1006-3: only the first strain is a repeat; rondeau returns "beyond what the typeset prints" are not played (SOURCE.md).
12. 997: guitar transcription in A minor of a lute suite in C minor: pitch differs from Bach's; ornament signs not compared with a print.
13. BWV 995, 996, 999, 1000, 1006a (lute) are absent from the game; 998 is in as a keyboard piece on other sounds (not lute).
14. Chords as simultaneous band voices (D363): decide whether to roll them for the string sounds.
15. Editions mix Bach-Gesellschaft (1879), Schirmer (1916), Icking and Sandberg's autograph reproduction: slurs differ in authority, and no movement was checked against a second source (SOURCE.md).
16. Ornament counts are a floor: signs other than trills may be unread.
