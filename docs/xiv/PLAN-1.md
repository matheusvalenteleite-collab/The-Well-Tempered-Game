# Completion 1, "Bach's own words": the plan (draft for the owner's ear)

29 November 2026. FAMILY.md row 1 (X20): a triple fugue ending, **no fourth subject**, about 40 bars (what the
autograph's last page could hold, Butler), using **only devices Bach uses in the fragment** (INVENTORY rows A1-A11),
no subject altered. Skeleton: `tools/xiv/plan1.ts` → `data/xiv/plan1/`, a private page with the subject entries only:
https://claude.ai/artifact/1RkBsTgB8RDsXpkpjtf8tv.

## The constraints, made precise

- **The triple only in Bach's order** (S2 above S3 above S1). The fragment never puts S3 above S2 or S1 above S3, so
  any other order would be a device he did not use here. What may change is the **key and the spacing**.
- **Keys the fragment visits:** D minor, A minor, G minor (also F and B flat in passing).
- **Each subject in a form Bach writes:** S1 on A in its real form (A-E-…) when it meets S2, as Bach has it at 157;
  S1's tonal answer (A-D-…) in the stretto of the close, as Bach has it at 37. S3 on E flat (for G minor) is S3 moved
  to a new key, the one form not read from a statement.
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
