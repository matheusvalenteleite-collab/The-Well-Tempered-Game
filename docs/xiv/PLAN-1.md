# Completion 1, "Bach's own words": the plan (draft for the owner's ear)

> **Version 2 (29 Nov 2026, X21): built only from Bach's own passages.** The owner judged the composed episode (§1
> below) not good enough: episodes are now drawn from Bach's own. Completion 1 is rebuilt as a sequence of Bach's
> passages of this fugue, each copied note for note (all four voices, his free voices included) and moved to another
> key where needed; **no note is composed**. `tools/xiv/cento1.ts`; page (private):
> https://claude.ai/artifact/EcUNJk3D6xKiWviyLZR2ET.
>
> | bars | Bach's passage | moved | what it does |
> |---|---|---|---|
> | 240-243 | 230-233, his episode before the triple | down a fourth | from the D minor cadence of 239 to the dominant of A minor (as at 230-233 it leads to the triple) |
> | 243-249 | 233-239, the triple with his free soprano | down a fourth | the three subjects in A minor, joined to the episode exactly as Bach joins them |
> | 250-255 | 188-193, his episode on S2's tail | as written | begins over A in the bass (where the A minor triple ends), cadences in G minor |
> | 255-261 | 233-239, the triple with his free soprano | down a fifth | the three subjects in G minor (from the D minor text, so no B naturals) |
> | 262-271 | 105-114, his close of section I | as written | S1 in the bass in D minor, the dominant held in the bass (112-113), a perfect cadence; the alto's G resolving to F (114:2) as the final chord's third |
>
> About 32 added bars. The joins: every voice moves by step or a small leap into the next passage, or re-enters after
> rests (one exception, the tenor's sixth down at 240, after Bach's run). C1's judge finds faults only inside Bach's own
> bars (105-114 and 188-193, where it is known to be stricter than Bach in free voices). The order of the plan below
> (A minor before G minor) was changed so that the joins work. Open for the ear: the final chord (Bach's minor, or a
> major third).

## Version 1 (superseded)

29 November 2026. FAMILY.md row 1 (X20): a triple fugue ending, **no fourth subject**, about 40 bars (what the
autograph's last page could hold, Butler), using **only devices Bach uses in the fragment** (INVENTORY rows A1-A11),
no subject altered. Skeleton: `tools/xiv/plan1.ts` → `data/xiv/plan1/`, a private page with the subject entries only:
https://claude.ai/artifact/1RkBsTgB8RDsXpkpjtf8tv.

## The constraints, made precise

- **The triple only in Bach's order** (S2 above S3 above S1). The fragment never puts S3 above S2 or S1 above S3, so
  any other order would be a device he did not use here. What may change is the **key and the spacing**.
- **Keys the fragment visits:** D minor, A minor, G minor (also F and B flat in passing).
- **Each subject in a form Bach writes:** S1 on A in its real form (A-E-…) when it meets S2, as Bach has it at 157;
  S1's tonal answer (A-D-…) in the stretto of the close, as Bach has it at 37. For G minor all three subjects are Bach's D minor
  statements moved up a fourth (S2 from 114, S1 from bar 1, S3 from 193). **Not** his own statements on those notes
  (S2 on B flat at 180, S1 on G at 182): there he is heading for C minor and writes B naturals, which in G minor are
  wrong notes (the owner heard them in the first skeleton; fixed 29 Nov).
- **Episodes on S2's tail** (the material of almost every episode since 141), S3's head inverted, suspension chains.
- **The close as in Bach's triple fugues** (MODELS.md): overlapping statements, the dominant held in the bass, a short
  tonic close within a few bars.

## The plan (bars approximate, 4/4)

| § | bars | what | key | device (INVENTORY) |
|---|---|---|---|---|
| 1 | 239-243 | episode: S2's tail in sequence, picking up the tenor's run of 239, leaving D minor | d → a | Bach's episodes since 141 |
| 2 | 243-249 | **the triple in A minor**, Bach's order: S2 soprano (on C), S3 alto (on F), S1 bass (on A, real); free tenor | a | A11 moved to the dominant |
| 3 | 249-253 | episode: S3's head inverted in close imitation; S2's tail | a → g | A8 |
| 4 | 253-259 | **the triple in G minor**, Bach's order: S2 soprano (on B♭), S3 tenor (on E♭), S1 bass (on G); free alto | g | A11 moved to the subdominant |
| 5 | 260-264 | **S3 with itself, half a bar apart**, at Bach's own levels of 217-218 (soprano on B♭, bass on F), back towards D | g → d | A9 |
| 6 | 265-271 | **the last triple, D minor**, Bach's order and level, spaced wider than at 233 (S2 on top); free alto | d | A11 |
| 7 | 271-278 | **the close:** S1 with itself one bar apart at the fifth (soprano, then alto), as at 37-38, over the dominant then the tonic in the bass; final chord | d | A1; MODELS' closes |

About 39 added bars (to 278). Judged by C1's judge, every section's subjects together: **no error, no licence, no
fourth over the bass** (`data/xiv/plan1/skeleton.json`).

## What the owner decides now

1. **The shape** (from the skeleton): three triples (A minor, G minor, D minor), S3's stretto between, S1's stretto
   for the close; about 39 bars.
2. Then the writing begins, section by section, each heard before the next: §1 first (it has to continue Bach's 239).

## Written so far

- **§1, the episode (239-243):** `tools/xiv/c1.ts`; page (private): https://claude.ai/artifact/8fqKc91U8CqfJUJhP66j5J.
  Bach's tenor run of 239 (S2's tail) carried on as a sequence falling a step a bar in the soprano, the alto joining in
  thirds; the bass C-A | F-B♭ | A-E | A: in A minor, III - VI - (G minor over B♭) - i - V7 - i, the B♭-A step echoing
  the fragment's Phrygian cadence at 233; the soprano's A over E a 4-3 into the dominant. C1's judge over Bach's last
  bars and the new notes: no error; one licence (the alto's seventh over the dominant approached by leap, as Bach often
  writes in inner voices). The page plays it from 237, then the second subject arriving in A minor.

## Are the subjects invertible? (the owner's question, 29 Nov)

Measured at Bach's own spacing of 233 (S2, then S1 five quarters later, S3 nine), pair by pair, with C1's judge:

| pair | Bach's order at 233 | swapped at the octave | swapped at the twelfth |
|---|---|---|---|
| S2 / S1 | S2 above: clean | S1 above: one licence (a dissonant eleventh); Bach himself puts S1 above S2 only at other spacings (167, 180) | clean |
| S3 / S1 | S3 above: clean | S1 above: clean | clean |
| S2 / S3 | S2 above: clean | S3 above: clean | clean |

So **in pairs, yes**: each pair works both ways, at the octave or the twelfth. **As a set of three, not fully at the
octave:** with all three sounding (C1), only Bach's order and S3 / S2 / S1 come out clean; any order with S1 above S3
needs S1 at the twelfth, because at the octave the fourths between S1 and S3 fall over the bass as 6/4 chords. That
is invertible counterpoint (voices exchanged). **Melodic inversion** (the subjects upside down) has not been tested
systematically: Bach inverts S1 and S3's opening; Tovey inverts the whole triple and all four subjects (at the
twelfth); Nottebohm had to alter S3 in one of his inversions. Not needed for completion 1.
