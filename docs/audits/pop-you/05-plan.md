# 05: Plan, effort, risk (Phase 5)

Sizes: **S** = under half a session; **M** = about one session; **L** = several. Every stage lands on the dev branch with the full checks (CLAUDE.md), behind no settings switch.

| Stage | What | Size | Model | Ships to players? |
|---|---|---|---|---|
| **0. The gate fix** | `BenchApp.tsx:861`'s prepared line only for sounds that play the line prepared (`playsPreparedLine`), with its test. This makes DDSP STRINGS + YOU live as D1376 promised. | S | Sonnet | On the dev branch at once, but **not deployed until the owner has heard it**. Its sound changes, and the CLAUDE.md rule binds. Two clips on stage 1's page (Fugue I/2: DDSP STRINGS + YOU as it plays today, and as it was meant to). |
| **1. Listening page** | 04-listening.md step 1: A / B / C clips on Fugue I/1, I/11 and Invention 1 (or I/16), the level tool (03-design.md §2), the neutral syllable as a render-time patch (render.cjs PRE), the machine checks. | M | strongest model for the level judgement; Sonnet for the renders | No (a page). **The owner decides: singer or strings.** |
| **2. The sound** | `popYou` on every POP CHOIR piece (03-design.md §8), the neutral syllable in the engine, the range test and its exceptions table, credits, blurbs, the audition clip, tests (§9). | M | Sonnet, with the strongest model reviewing the gesture families | Yes, with a version bump and a deploy, once the owner has heard step 1. |
| **3. Optional gestures** | shake → vibrato, flick → sung accent (03-design.md §6), each on a small listening page first. | S-M each | Sonnet | Only if the owner asks, after playing stage 2. |
| **4. AI SOUNDS group** | BACKLOG's 3 Dec wish; independent, can come before or after. | S | Sonnet | Yes |

**Total to a playable test: about 2½ sessions** (S + M + M).

## Risks
| Risk | How likely, and why | What is done about it |
|---|---|---|
| **The live voice sounds like a weak link** beside the AI singers | **The main risk.** The owner rejected one live sampled voice (D1342) and found CAPELLA's singers "artificial" next to the AI ones (D1320, D1323). | Stage 1 puts it before his ear before the build; the strings are ready as the default. |
| **Levels**: the line drowns or stands apart | Measured: at equal loudness the live line is +4 to +5 dB more prominent at its harmonics than the singer it replaces (02-instrument.md), so it tends to **stand apart**, not drown. POP CHOIR's band is about 5 dB over the live engine as made. | The level tool (03-design.md §2) sets one gain per voice type by measurement, with a "stands out" limit; printed on the page. |
| **Tuning mismatch** | CAPELLA defaults to A = 415; the choir is at 440. | Forced 440 in `instrument-tuning.ts`; tested; checked on the page (a 415 slip shows as about +100 cents). |
| **The bass line** | Every vocal candidate is least clear on the bass (10 dB), and Tiger Royal's line is the hardest to match. | Tested on purpose (04-listening.md); the bass may take the strings in a later chooser. |
| **Range** on some of the 48 fugues | Not checked across all pieces here. | The range test and a per-line exceptions table (03-design.md §3). |
| **Load time** | Small: only the player's singer, three vowels, 3-4 MB of files; the band's files are POP CHOIR's, likely already cached if he played POP CHOIR. | Measured in stage 2 (`budget.ts`). |
| **Memory on the phone** | INFERRED about 10-20 MB for the singer plus the band (as POP CHOIR, one track fewer); the fallback choir (four CAPELLA singers on "ah") is more. | `budget.ts` on the page; the fallback loads "a" only; D1274's ceiling applies. |
| **The 1 GB Pages ceiling** | **None: no new audio.** The band's files are POP CHOIR's (`also`), and the singer's samples are already in `public/samples` (38 MB, shipped). One audition clip (~100 KB). Site 564 MB today (MEASURED). | — |
| **Words for the Mass** | If POP CHOIR is later offered on the Mass, CAPELLA's singer would sing the words (its own engine): a plus, but a separate check. | Not in this first test. |

## Decisions the owner must make
1. **After stage 1's page: the singer (B) or the strings (C) as the default "YOU".** This is the one that matters.
2. On stage 1's page: whether DDSP STRINGS + YOU, fixed, is what you meant on Fugue I/2 (it becomes what was promised, and its sound changes).
3. Later, after playing: any of the optional gestures; and whether the player's own line may swell (D1271 forbids it today).

## What would make this idea not worth developing (the thing to listen for)
**If, after a few minutes of playing, the owner still prefers POP CHOIR's recorded line to his own live one**, because the live voice sounds thin, plain or out of place among the AI singers, then the freedom does not pay for the loss of beauty. The test is question 5 of 04-listening.md: "would you choose it again?"

A narrower sign: if he only ever enjoys it with the **strings**, the idea is "an instrument with the AI choir", not "you in the choir". That is still worth building, but as the chooser's first instrument, not as a voice.

The idea is **also** not worth pursuing in this form if the push's vowel colour feels like nothing. In that case the vocal instrument gives too little to do, and the freedom he misses is not there.
