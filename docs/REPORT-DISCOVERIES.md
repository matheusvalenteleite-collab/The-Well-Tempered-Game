# Report discoveries: what to act on (4 Dec 2026)

Distilled from five reports. Line numbers are in the report named. Nothing here was built or heard.

## Top 5, ranked overall

1. **Turn on "articulation by the music" for every piece and sound that has no reading.** You liked it on the organ fugues; today it covers only five organ fugues and the Mass. Recommendation: make it the default and test it on the next listening page. (docs/ARTICULATION-REPORT.md:102, :94; docs/PIECE-KNOWLEDGE-REPORT.md:92, :75)
2. **GUITAR QUARTET sounded like a piano because the clips used none of the game's articulation and gave three players the same recording.** Recommendation: rebuild the page with articulation plus distinct recordings per player, and run the new machine check first. (docs/GUITAR-QUARTET-FINDINGS.md:11, :36-37; tools/touch/listening-session/guitar-check.py)
3. **STRING CONSORT feels underwhelming because the band is timed like an organ, every note a fresh bow.** Recommendation: give strings a bowing plan for the band and fewer, clearer thumb gestures; no new sound needed. (docs/ARTICULATION-REPORT.md:78-87, :91)
4. **Most of the game has no researched articulation.** Only the WTC fugues, Art of Fugue and one CHORINHO prelude do; preludes, Inventions, Goldberg and suites use general rules. Recommendation: Goldberg's 1741 print first, then preludes. (docs/INSTRUMENTS-REPORT.md:16, :110; docs/ARTICULATION-REPORT.md:98)
5. **Four sounds wait on your verdict.** Harpsichord (slim or full), SID 64 (rebuild or retire), BERLIN SCHOOL (keep or split off DUB), and an "AI" group in the picker. Recommendation: decide these four; each blocks a session. (docs/INSTRUMENTS-REPORT.md:118-125)

## STRINGS-GAMEPLAY-REPORT.md
- No violin, viola or cello to pick; STRING CONSORT is the string sound. Recommendation: say so in the picker or tutorial text if players ask. (docs/STRINGS-GAMEPLAY-REPORT.md:3)
- Players cannot choose pizzicato by gesture, though five stop buttons exist; the report's wording is misleading. Recommendation: correct that line. (docs/STRINGS-GAMEPLAY-REPORT.md:6; docs/PIECE-KNOWLEDGE-REPORT.md:69)
- Guitar and lute have no gestures; modern string articulation not started. Recommendation: fold into GUITAR QUARTET. (docs/STRINGS-GAMEPLAY-REPORT.md:7)

## ARTICULATION-REPORT.md
- Layer 2 (by the music) is built but on for six groups only. Recommendation: widen it (top finding 1). (docs/ARTICULATION-REPORT.md:41-45)
- Strings and the player's bowing: much effort, little audible reward. Recommendation: bowing plan for the band (finding 3). (docs/ARTICULATION-REPORT.md:81-82)
- Modern piano articulation: design exists (D1350), no listening page. Recommendation: build one A/B page, which can also answer the consort. (docs/ARTICULATION-REPORT.md:51-53, :96)

## INSTRUMENTS-REPORT.md
- Harpsichord, SID 64, BERLIN SCHOOL need your decision. Recommendation: decide (finding 5). (docs/INSTRUMENTS-REPORT.md:118-122)
- VOCAL SYNTH and SOLO VOICES are weakest; POP CHOIR is the intended answer. Recommendation: retire or hide them once POP CHOIR + YOU exists. (docs/INSTRUMENTS-REPORT.md:102-103)
- Three listening pages wait for your ear: GUITAR QUARTET round 5, CAPELLA page 4, CHORINHO tamborim. Recommendation: listen, so these close. (docs/INSTRUMENTS-REPORT.md:123-124)

## PIECE-KNOWLEDGE-REPORT.md
- Guitar clips never called the game's articulation code. Recommendation: make the listening-page scripts use it. (docs/PIECE-KNOWLEDGE-REPORT.md:73)
- Nothing in the game shows what reading or table a piece has. Recommendation: add that to the ?dev=1 view so you can see coverage. (docs/PIECE-KNOWLEDGE-REPORT.md:88)
- Research notes in docs/research/ are not wired in. Recommendation: have a session connect them piece by piece. (docs/PIECE-KNOWLEDGE-REPORT.md:77)

## GUITAR-QUARTET-FINDINGS.md
- Line-up A put three voices on one recording, so the same note could sound twice; line-up B used two sources and sounded better. Recommendation: one distinct recording per player. (docs/GUITAR-QUARTET-FINDINGS.md:12, :27)
- The bass blurs like a pad (re-attack 1 dB against 18-45 for a real pluck), likely from the ring being tripled. Recommendation: restore ring 0.09 for fast lines. (docs/GUITAR-QUARTET-FINDINGS.md:14, :33)
- The old check passed a piano-like sound. Recommendation: use the new guitar-check.py, and add a voices-differ test. (docs/GUITAR-QUARTET-FINDINGS.md:16-17)
