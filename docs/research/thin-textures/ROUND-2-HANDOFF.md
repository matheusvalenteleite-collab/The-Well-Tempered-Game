# Thin textures, round 2: handoff (Agricola, 5 Dec 2026)

Plan: ROUND-2-PLAN.md (D1580). Decisions D1580-D1589 in docs/decisions/D1500-D1599.md.

## What exists
- **Engine** `tools/touch/thin/figure-engine.py` (D1581): 56 pieces x 3 value sets (period, modern, plucked) -> `docs/wtc/readings/figures/<id>-figures{,Modern,Plucked}.json`. Report per piece: `round2/engine-report.md`.
- **In the game** (D1584-D1585): `tools/touch/readings.ts` builds `data/touch/figure-readings.json`; `src/touch/figure-readings.ts` loads it on demand and picks the value set by sound; `wholeReadingOf` (src/touch/readings.ts) returns it when chosen. `lengthsOnly` switches off markDb/slurShapeDb (whole-reading.ts) and the slur overhold and lean (phrasing.ts). The chip is in the piece card (src/bench/PlayPop.tsx, `#pop-figures`), developer view only. Test: test/d1584-figure-readings.test.ts.
- **Render** `round2/render/render-r2.sh` (D1586); **checker** `tools/touch/listening-session/thin-check.cjs` (D1587).
- **Page** (D1588): https://claude.ai/artifact/4hCJ8Bf3hH6vF4d7DXj5GM (machine-checked, all five clips pass; c3/c4 on traverso, D1589).

## Open
1. **Density flags (12)**: a voice left with one touch for more than four bars, mostly walking eighths under modern values: wtc2p07, wtc2p09, wtc2p10, wtc2p18, bwv774, bwv775, bwv777, bwv781, bwv794, bwv802, bwv805 (modern) and bwv774 (period). Details at the end of each line in engine-report.md. Fix: vary the walking touch by the figure's turn points (round 3), not by alternation for its own sake.
2. **Round 3** (need a new field): hold-over, lean, cadential slowing, over-dotting.
3. **Done (D1650-D1651, WTC 3.86):** the owner approved (D1642); FIGURE RULES is the players' default on the served pieces, and the READING chip in the piece's card lets any player choose THE GAME'S.
4. The 34 WTC preludes not served (they need round 3's fields or are not thin).
