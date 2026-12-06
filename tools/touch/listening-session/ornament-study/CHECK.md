# Ornament study: machine checks (study branch, prototype)

Page: `ornament-study.html` (clips in `clips/`). Rebuild: `node render` via `build.cjs <dir>`, `check.cjs <dir>`, `encode-mono.cjs`, `build-page.cjs`.
Full output of the checks: `check-output.txt` (ALL PASS). Piece: WTC II Prelude 9, harpsichord, the bass line alone; thumb scripted, same in A and B except clip 4.

## What each proposal does (flags in `src/touch/orn-study.ts`, all off by default)
- P1 momentum: a begun trill lives min(half a beat, 500 ms) after each counted rock. **Deviation:** that alone changed nothing (a slow rock was dropped by the reader's leg cap before it could count), so under the flag a begun trill's legs may also be twice as slow (`free-ornament.ts`).
- P2 reenter: a settled trill restarts on its second counted rock within the same note (printed or free); the early read is switched off then.
- P3 shaped: the trill's notes retimed, upper note about 1.5 units, rate rising from about 6/s to the usual over the first half beat; same pitches, same ending.
- P4 flickTurn (plucked sounds only): 14 px sideways within 180 ms on a held free note gives the turn once per note.

## Checks, all passing
- Pitches: every sounded note is the written note or a neighbour within two semitones; none foreign (all 29 renders).
- P1: B keeps trilling after A went plain (free: 35 notes after, printed: 9), with no pause over 0.2 s.
- P2: B has a second run of 10 notes after the rest on both the printed and the free note; on the printed trill A has only the first run.
- P3: B's onset gaps go from about 126 ms to 88 ms; A stays at 88 ms; B has no more notes than A, same pitches, ends on the main note.
- P4: the flick gives upper, main, lower, main; the same flick with the flag off gives nothing.
- Audio (every clip, A and B): a clear fundamental at each sounded pitch, no silence, hiss under 5%, no clipping. One solo line, so masking is not applicable.
- Defaults unchanged: `npx tsc --noEmit -p .` clean; ``npm test` (quick tier): 2240 run, 2240 passed, 0 failed.

## Things to know when listening
- Free note, clip 2: today already restarts after a rest (a short flourish first, then the trill); B restarts cleanly. The big difference is on the printed trill.
- Clip 4: the turn sounds the same in A and B by design (a late vertical wag already gives it today); the proposal is the gesture, which needs no up or down movement. Clip C (flick on today's game) does nothing.
- Each clip is normalised to -20 LUFS on its own, so small level differences between A and B can come from that.
- Not machine-checkable: whether B's trill feels more natural. That is for the ear.
