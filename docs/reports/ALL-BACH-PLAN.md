# All of Bach in the game: the plan (coordinator, 5 Dec 2026)

Built on: the ALL BACH map and inventory (Dürr/Schmieder, branch `claude/second-account-batch`, docs/catalogue/), the coverage report (docs/reports/BWV-COVERAGE-AND-INCLUSION-PLAN.md), Kirnberger's batch 1 (docs/reports/BWV-IMPORT-BATCH1.md, docs/catalogue/ADD-A-PIECE.md). Figures marked E are estimates.

## 1. Where we are

- 1,128 BWV numbers. Whole in the game: 345 before today, **362 (32%)** with batch 1 (17 suites, 121 movements, provisional). Some part in the game: about 42%.
- Strong: WTC, Inventions/Sinfonias, chorales, harpsichord concertos, Goldberg, Art of Fugue, Musical Offering, Clavier-Übung III.
- Empty or nearly: cantatas (200 numbers, only chorales in), chamber music, orchestral, most organ, free keyboard works.
- Free files exist for about 59% of numbers (existence only); about 85-90% reachable with print reading (E, low confidence).

## 2. What batch 1 taught us

Importing is cheap: one Sonnet session brought in 121 movements in about an hour. Everything AFTER importing is the real cost: ornaments not lined up, repeats and upbeats missing, metres mixed, tempi guessed, nothing heard. The owner's complaints about the WTC preludes (articulation, voice splits) are the same kind of cost, on pieces that have been in the game for months. So the bottleneck is not getting notes in; it is making them sound like music, and the owner's ear, which cannot hear a thousand pieces.

Conclusion: the plan is a **pipeline with stages**, not a list of batches. Each piece moves through the stages; the catalogue shows where it is. Quality comes from **rules by family** (Mattheson's articulation rules, tempo by dance, sound by genre), heard by the owner on a few samples per family, not piece by piece.

## 3. The pipeline (each stage is a catalogue column)

| Stage | What | Who | Gate |
|---|---|---|---|
| 0. Source | free file found, licence noted, second source if any | Sonnet | file + SOURCE.md |
| 1. Import | notes in, developer MORE tab only, "provisional" | Sonnet, /add-piece skill | tests pass |
| 2. Repair | repeats, upbeats, metre, disagreeing bars listed | Sonnet + machine | machine checks |
| 3. Print check | ornaments and doubtful bars against the Bach-Gesellschaft scan | Sonnet reads, Opus spot-checks | named and dated |
| 4. Dressing | voices split, tempo, sound, articulation by family rules | Sonnet applies rules; Opus designs new families | machine-checked page |
| 5. Heard | owner hears samples of the family | owner | his yes |
| 6. Playable | out of developer view for players | coordinator | release |

Stages 1-2 are cheap and fast; 3 is the volume job; 4-5 are where the owner's taste enters, once per family.

## 4. Order (by family; each row is one or more batches)

| # | Family | Numbers | Why here |
|---|---|---|---|
| done | Keyboard suites 806-830 | 17 | batch 1 |
| 2 | Rest of keyboard: toccatas 910-916, French Overture 831, Italian Concerto 971, other suites 818-824, free works 894-962 | about 40 | same sound, same rules as what we have; high musical value |
| 3 | Organ trio sonatas 525-530 + chamber trio sonatas 1036-1040 | 11 | true three-voice counterpoint: the ideal fit for two thumbs and a band |
| 4 | Organ: Orgelbüchlein rest, Great Eighteen, free preludes and fugues 531-582 | about 100 | Mutopia files confirmed; few ornaments |
| 5 | Orchestral and concertos: Brandenburgs, orchestral suites, violin concertos | 17 | band engine already runs 6-8 voices |
| 6 | Sonatas with keyboard: violin, gamba, flute 1014-1035; and the solos 1001-1013 (violin, cello, flute) | 35 | needs the strings and flute work to be ready; solos: the player plays every note, no band (owner); only which thumb takes which note is designed |
| 7 | Cantatas: pilot of 10, then the rest (choruses, contrapuntal arias; no secco recitatives) | 200 | biggest gap; files exist for all; needs licence yes |
| 8 | Other vocal: motets, Magnificat, Passions, secular cantatas | about 40 | needs a new file reader |
| 9 | Print only: canons, Neumeister, additions | about 55 | no free files |

MORE BACH must be restructured **before batch 2 reaches players** (already in BACKLOG, paired with the catalogue).

## 5. What runs in parallel, and the cost

- One importer (Sonnet) moving family by family, using the /add-piece skill (built first, from ADD-A-PIECE.md).
- One print checker (Sonnet) working behind it.
- Opus only for designing a new family's rules (articulation, tempo, sound) and for the listening pages.
- E: stages 1-2 for the whole of section 4 is about 15-25 Sonnet sessions; stage 3 is the long tail (hundreds of pages); stage 4-5 is about one Opus design job and one listening page per family (about 9).

## 6. Decisions for the owner

1. The pipeline and family order above (or a different order).
2. Cantatas from bach-cantatas.com's non-commercial files (as the chorales already are)?
3. Single-line solos (violin, cello, flute 1001-1013): stay out, or the Chaconne as an exception?
4. Let sessions reach bach-digital.de (one website added in the environment settings) so the catalogue can be checked against the authority, not Wikipedia.

## 7. Approved (D1502, 5 Dec)

The owner said yes to all four; on the solos: "solo works get in" (family 6). bach-digital.de needs no change: the network is already unrestricted.
