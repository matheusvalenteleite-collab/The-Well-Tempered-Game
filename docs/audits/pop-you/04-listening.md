# 04: The test the owner will run (Phase 4)

There are two steps. A listening page first (the CLAUDE.md rule: no sound change ships without the owner's ear), then the playable build.

## Step 1: a listening page (before anything is built into the game)
For each of the three pieces below, the player's line is rendered by demo thumbs through the game's own engine, inside POP CHOIR's band (no line played twice):
- **A:** POP CHOIR as it is (the line prepared).
- **B:** the line live on CAPELLA's singer, "ah".
- **C:** the line live on STRING CONSORT.
- **B alone and C alone:** the line by itself, for the machine check below.

The clips include one with the vowel pushed (B with BEND=1, as D1308's page did), so the owner hears the gesture. The level is set by 03-design.md §2. The question on the page: **"Does B sound like a member of the choir, or like a weak link? Is C better?"**

## Step 2: the playable build (after step 1's answer)
**Where:** each POP CHOIR piece › SOUND › VOICES › POP CHOIR + YOU (no settings switch).

**What to play:**
| Piece | Why | Lines to try |
|---|---|---|
| **Fugue I/1, C major** (four voices) | the first POP CHOIR piece, the owner knows it best | the alto (Mimosa replaced), then the bass (Tiger Royal replaced; the hardest line for a live voice: 02-instrument.md) |
| **Fugue I/16, G minor** (four voices) or **Invention 1** (two lines) | a second texture; Invention 1 is the barest test of the live voice against one AI singer | the soprano |
| **Fugue I/11, F major** (three voices, fast 3/8) | quick notes: does the live singer speak fast enough, and does legato across thumbs hold up | the top line, at NORMAL, then FAST |

**How:** on the phone's speaker, then on headphones (the plate and the seats are clearer there). At NORMAL first; then once at a practice speed, to meet the fallback choir (03-design.md §5).

**Each piece, twice:** once played straight, and once with deliberate freedom: hold notes longer and shorter, push on long notes, slide between neighbouring notes, play a few notes early or late.

## The five questions to answer afterwards
1. Does it feel **freer** than POP CHOIR alone? (Did you shape your line, or only play it?)
2. Does **your voice belong in the choir**, or does it stand apart, too loud, too plain or too artificial, beside Saiun, Mimosa, Luther and Tiger?
3. Is **the push's vowel colour** worth having? What gesture did you reach for that did nothing (shake for vibrato? flick for an accent?)
4. On **the bass and the fast fugue**: did the live line hold up, or was it the weak spot?
5. Would you **choose POP CHOIR + YOU over POP CHOIR** to play this piece again? If only sometimes, when?

## The machine checks before the owner hears either step (the CLAUDE.md rule)
For each clip and each tested line:
1. **The clip contains the part it tests:** the note count of the tested line in the render's log equals the score's notes in the passage.
2. **The tested part alone sounds as notes:**
   - at least 95 % of notes within 50 cents of the written pitch (pyin median over each note's middle);
   - voiced on held notes;
   - harmonic-to-noise at least 8 dB (VocalSet's bass measured 10 dB here; a lower figure means hiss, breath or the wrong instrument);
   - no silence where a note is written.
3. **Variants differ where they claim to:**
   - B and C each differ from A on the tested line only (the band's correlation with A's band about 1.0; the line's about 0.5 or less);
   - the pushed clip's spectral centroid moves on pushed notes and nowhere else (as D1308 measured: 300-670 Hz).
4. **No line masks the others, and the live line is not buried or standing apart:**
   - per note, the live line at least -6 dB against the choir at its first three harmonics, on 95 % of notes;
   - each of the choir's lines likewise against the live line (both ways);
   - the "stands out" figure within +3 dB of the replaced singer's.
5. **Tuning:** the live line's median error under 15 cents against A = 440 (a 415 slip would show as about +100 cents).
6. **The page's figures printed on it** (memory on the phone from `budget.ts`, the level table).

Tool: `docs/audits/pop-you/measure/check_you.py` (written for this report) does checks 2 and 4. Checks 1, 3 and 5 extend it, as D1376's `check_piece.py` and POP CHOIR's `check.py` do.
