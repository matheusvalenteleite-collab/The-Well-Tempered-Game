# Sinfonias BWV 787-801: what three voices change

Counts come from scripts at /tmp/claude-0/s/452813911466/scratchpad/sin/ (count.py, more.py, gen.py; not kept in the repo, which takes markdown only here). Sources: Dadelsen's preface and notes to Bärenreiter BA 5150 (NBA V/3).

## General rules that held
- Stepwise 16th pairs slur; tiratas take one slur into the goal; quick leaps of a 4th or more detach; bass eighths portato by step, staccato by leap; suspensions held full and released early; breaths at cadences (skip deceptive ones, e.g. bwv800 bar 3).
- Broken chords take a hold-over: needed far more than in the preludes (bass groups in bwv791, 797, 798, 800; 32nd arpeggios in bwv801, 274 of 275 not stepwise). `holdOver` is still missing from the format.

## Rules that failed or need changing
- "The two voices contrast in touch" does not carry over as is. With three voices the 16ths move from voice to voice (per half-bar carrier counts: bwv787 bass 21, bwv789 soprano 22, bwv796 soprano 23 / alto 24, bwv797 soprano 62). The working rule: **one runner, two partners in the opposite touch** (held or detached), recomputed per half-bar. The inner voice has no fixed touch; it takes whatever the runner is not doing.
- Exception: bwv791 (an upper duet over a lute-like broken bass, Dadelsen). There the two upper voices share one legato touch and the contrast is with the bass. `src/touch/character.ts` calls this bass "walking"; the source says broken, lute-like.
- Pieces in eighths only (bwv788, 38 half-bars with no 16ths; bwv792, 80 of 82) need a beat-slur rule for compound metre (slur3 on stepwise groups of three eighths: 33 and 60 groups). This is new.

## New with three voices
- Rule S matters more: many entries (bwv792 31 entries, 269 notes; bwv795 24; bwv794 21). In bwv795 (a triple fugue) each of the three subjects needs its own fixed touch, and the inner voice plays whichever is missing.
- Dotted figures and leans (bwv790 38, bwv791 55, bwv797 33, bwv800 35) need timing tools (`lean`, slight over-dotting) that the format lacks.
- Bach's own marks are scarce. The preface names fair-copy slurs only for Inventions 3, 9 and 15. A Klavierbüchlein slur in bwv795 bass bar 19 (notes 5-7; exact notes not verified) and a Klavierbüchlein trill in bwv793 bar 43 are the only early-source marks found. Full ornamented readings exist for Sinfonias 4, 5, 7, 9, 11 and 13 (P 219/Gerber). For Sinfonia 5 (bwv791) Bach wrote the diminutions himself, in P 610. Pupils' ornaments are options, not the print.

## Not verified
The title-page wording (gist only, via Dadelsen); P 610 slurs in any Sinfonia; whether the data's bwv791 follows the plain or the diminished state (21 sextuplet notes suggest diminished); all affect labels and subject groupings (judgement); sigh and suspension counts (rough script definitions).
