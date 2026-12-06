# Couperin handoff: ZELENKA TRIO seat assignment (paused 6 Dec, WIP, not for merge)

## The owner's seat rule (verbatim)
"my issue was that i chose zelenka trio for a piece and the three main voices of the piece were not basoon + oboe + oboe of distinct chacter. and this is the essence of zelenka trio, a trio of bassoon and two oboes, but one has distinct character of course. harpsichord and anything else can go to basso continuo roles, or take up the bass in four voice pieces, whatever. this is all i meant by protagonism for bassoon."

Not about loudness. The shelved +2.5/+5 bassoon page (artifact EuUXHkANrKTxrgQMhwDpG4) is wrong.

## Cause
Per-piece seats (`pieces`, generated into `src/touch/octave-seats.ts` and `src/touch/seats/*.ts`) and the 3-voice `alts` swap an oboe for a bassoon whenever the oboe's reach is missed by more than TOL (3). Result: 1 oboe + bassoons in 31 of the 48 fugues, and in many MORE BACH, chorale and concerto pieces.

## Done on branch claude/flute-harp-bass (uncommitted until this handoff's commit; tests NOT yet fixed)
- `TRIO_COMPASS.oboe2` {53,89} (patch-tuning.ts); `trioOboe2` uses it (oboe II as a darker taille, F3).
- `tools/touch/octaves/seats.ts`: `SUBS.oboeTrio` now oboes trade only with each other (bassoon only as `far`), bassoon has no substitutes; `seatsForPieces` picks by family (oboe line to the other oboe, bassoon to bassoon), the other family only if the own family leaves notes stretched.
- Seats regenerated (`node tools/touch/octaves/seats.ts`).

## Still wrong / next
- Oboe II's real reach is only F3 (lowest recording 58, extend 5, STRETCH_MAX 5). About 20 fugues (wtc1f02, f04, f06-f09, f11, f12, f16, f20, f21; wtc2f01, f03, f05, f10, f14, f18, f20, f21, f24) have alto notes under F3, so the generator still gives the alto to the bassoon via `far`. Decide: remove `far` and let those few notes be stretched or folded, or deepen oboe II's `extend.down` (sampled.ts:1008; oboe I has 8, reach 50), which needs the owner's ear; or keep bassoon only in those pieces and tell him.
- Then fix tests: test/d504-oboe-trio, D640 counts, d635, D1014 snapshot, bass-phone-* rows, D1925/D1926 expectations; run `npm run test:full`, tsc, vite build.
- Then the listening page: before/after clips on wtc1f15, wtc1f03, wtc2f04, wtc1f05, wtc2f09, wtc1f20; machine-check; send CPE Bach the link. Scratch scripts: scratchpad zl/ (run.sh, check.py, enc.sh, page.py), template tools/touch/listening-session/flute-harp-bass/page.py.
- Later, if still valid: BAROQUE BAND + TRAVERSO, DEBUSSY (rename of FLUTE & HARP). Decision rows D1927+ free.
