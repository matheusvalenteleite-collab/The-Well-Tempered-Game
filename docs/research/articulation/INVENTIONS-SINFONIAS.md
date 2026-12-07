# Articulation research: Inventions and Sinfonias (BWV 772-801)

## In plain words

The game holds the 15 Inventions (BWV 772-786, two voices) and the 15 Sinfonias (787-801, three voices) from Mutopia typesettings (Bach-Gesellschaft for the Inventions; the Sinfonias' source edition is "not stated" for 14 of 15). The data has notes, bars, metre, keys and entries, but no slurs, dots or articulation fields and, as far as the data shows, no ornament signs for any of them (all read 0). So there are no print marks to follow. What Bach says in words: the title page asks for a "cantabile" way of playing (Wikipedia, seen). Nothing else is claimed from Bach here.

Proposal: harpsichord/organ-style articulation by figure (steps, leaps, repeated notes) with the subject alike at every entry; these are hypotheses for the owner's ear.

## Sources

| Source | Status |
|---|---|
| Game data `data/touch/more-bach.json`, `data/sources/bach-inventions/SOURCE.md`, `src/touch/piece-sound.ts` | Seen. |
| Wikipedia, "Inventions and Sinfonias (Bach)" | Seen. Title page: the collection teaches clear two-voice playing, then three obbligato parts, then good ideas and composition; "especially a cantabile style of playing". Autograph fair copy dated 1723; first written as Praeambula and Fantasiae in the Klavierbuechlein for W. F. Bach. Says nothing on articulation or ornaments. |
| docs/research/articulation/GOLDBERG.md and the other dossiers | Seen in part; hold classes reused. |
| Quantz, C. P. E. Bach, Tuerk, Marpurg (on articulation); Bach's autograph and its ornament table | Not read. Statements from them are from memory (hypotheses). IMSLP blocked. |

## What the game does

Each piece is a "fugue" kind entry with voices Right hand and Left hand (Inventions) or Soprano, Alto, Bass (Sinfonias). Sounds (piece-sound.ts lines 294-323), one per piece, as the D731 colour plan: 772 GAMEBOY, 773 BERLIN SCHOOL, 774 CHORINHO, 775 SID 64, 776 JAZZ QUARTET, 777 and 778 BOSSA NOVA, 779 ANALOG, 780 BERLIN SCHOOL, 781 GAMEBOY, 782 OBOE TRIO, 783 JAZZ QUARTET, 784 HARPSICHORD (sampled), 785 ANALOG, 786 OBOE TRIO; 787 SUPER 16-BIT, 788 TOMITA, 789 KRAUTROCK, 790 ABBEY ROAD, 791 BAROQUE BAND, 792 CHORINHO, 793 TOMITA, 794 ABBEY ROAD, 795 PIANO (sampled), 796 SID 64, 797 CHIP, 798 SUPER 16-BIT, 799 CHIP, 800 SALSA, 801 KRAUTROCK. Only 784 is on a historical instrument. The articulation plan therefore applies to the game's generic table; the sound-specific rules do not.

## Hold classes (hypotheses; as GOLDBERG.md)

| Class | Hold |
|---|---|
| Repeated note | 70% |
| Step | 90-95% |
| Leap | 85% |
| Strong long note | 95% |
| Last of a group, cadence | 50-60% |
| Subject | alike at every entry, in every voice (owner's rule) |

Untested; no sound change ships without the owner listening.

## Inventions (2 voices)

| id | key, metre, bars | notes (RH/LH) | Shape (from the data) | Plan |
|---|---|---|---|---|
| bwv772 | C, 4/4, 22 | 240/218 | 37 entries; the tutorial piece (D270) | Subject detached, 16th figure steps 90%; counterpoint gives the lower voice more length. |
| bwv773 | c, 4/4, 27 | 328/306 | 6 entries, long running lines | Steps 90-95%, subject alike. |
| bwv774 | D, 3/8, 60 | 248/248 | Two equal voices, light dance | Steps 90%, one stress per bar. |
| bwv775 | d, 3/8, 52 | 243/200 | 20 entries | Subject detached, run 90%. |
| bwv776 | Eb, 4/4, 32 | 351/382 | 16 entries | Steps 90-95%. |
| bwv777 | E, 3/8, 62 | 304/243 | 15 entries | One stress per bar. |
| bwv778 | e, 4/4, 23 | 242/231 | 35 entries (stretto-rich) | Subject alike each time. |
| bwv779 | F, 3/4, 34 | 297/301 | 7 entries | Beat 1 weighted, steps 90%. |
| bwv780 | f, 3/4, 34 | 255/303 | 10 entries, slow | Steps 95%, last of group 55%. |
| bwv781 | G, 9/8, 32 | 226/213 | Triplet flow | Groups of three, last 60%. |
| bwv782 | g, 4/4, 23 | 288/280 | 12 entries | Subject detached. |
| bwv783 | A, 12/8, 21 | 358/327 | 24 entries, triplets | Groups of three. |
| bwv784 | a, 4/4, 25 | 301/263 | 11 entries | Steps 90%. |
| bwv785 | Bb, 4/4, 20 | 295/297 | 14 entries | Steps 90%. |
| bwv786 | b, 4/4, 22 | 262/215 | 7 entries | Steps 90-95%. |

## Sinfonias (3 voices)

| id | key, metre, bars | notes (S/A/B) | Plan |
|---|---|---|---|
| bwv787 | C, 4/4, 21 | 162/162/239 | Subject alike in all three voices; the lines' steps 90%. |
| bwv788 | c, 12/8, 32 | 237/229/270 | Triplet groups, last 60%. |
| bwv789 | D, 4/4, 25 | 260/185/229 | Steps 90%. |
| bwv790 | d, 4/4, 23 | 179/176/196 | Subject detached, chromatic line 95%. |
| bwv791 | Eb, 3/4, 38 | 135/116/192 | Slow, steps 95%, last of group 55%. |
| bwv792 | E, 9/8, 41 | 162/170/176 | Groups of three. |
| bwv793 | e, 3/4, 44 | 266/207/254 | Beat 1 weighted, steps 90%. |
| bwv794 | F, 4/4, 23 | 178/141/244 | Steps 90%. |
| bwv795 | f, 4/4, 35 | 208/215/227 | Slow chromatic, steps 95%. |
| bwv796 | G, 3/4, 33 | 220/207/205 | Steps 90%. |
| bwv797 | g, 3/8, 72 | 216/142/168 | One stress per bar. |
| bwv798 | A, 4/4, 31 | 272/196/292 | Steps 90%. |
| bwv799 | a, 3/8, 64 | 220/196/218 | One stress per bar. |
| bwv800 | Bb, 4/4, 24 | 174/199/245 | Steps 90%. |
| bwv801 | b, 9/16, 39 | 290/126/256 | Groups of three, soprano busiest. |

## Period practice (all hypotheses; not read)

1. "Cantabile" (Bach's own word, via Wikipedia): the lines should sing; so the default is step 90-95%, not choppy.
2. Good and bad notes: strong beats lengthened, weak notes lighter (general Baroque practice, secondary source).
3. Leaps and repeated notes detached, steps joined; the subject keeps one articulation at every entry (owner's canon rule).
4. Last note of a phrase before a cadence shortened a little.
5. In three voices, the voice with the subject is slightly longer-held than accompanying voices, so the entry can be heard (owner's balance rule, not a period claim).

## Recommended order

1. Settle the data fixes. 2. One A/B on Invention 1 (already in the tutorial) with these classes on a harpsichord-type sound; 784 is the sampled-harpsichord one. 3. Then Sinfonia 9 (slow, chromatic) as the cantabile test.

## Data fixes to check

1. No ornament signs read for any of the 30 pieces, yet the printed Inventions 5, 14 and Sinfonias carry trills and other signs in standard editions (memory, unverified). Check whether Mutopia files had them and the reader dropped them.
2. 772, 775, 778 and 783 have 37, 20, 35 and 24 entries, while 773 has 6: the entry counts are the game's detection, not print marks; check before they drive an articulation rule.
3. Sinfonias' source edition is "not stated" for 14 of 15 (Vermersch); 791 names Bach-Gesellschaft. Check them against one print.
4. 801 is 9/16 and 792 and 781 are 9/8: check the metres against the print (801's 9/16 matches my memory of the print, unchecked).
5. 774, 777, 797 and 799 are 3/8 and Sinfonia 3 and 7: confirm bar counts against the print; no independent comparison was made.
6. Upbeat and da capo: none known; none claimed.
