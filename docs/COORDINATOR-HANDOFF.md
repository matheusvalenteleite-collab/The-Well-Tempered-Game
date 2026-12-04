# Coordinator handoff (2 Dec 2026, evening): from the first coordinator to the next

> **4 Dec:** on the second account the owner now talks to a light coordinator on Sonnet (docs/coordinator/COORDINATOR.md, D1380). This file stays the main account's handoff.

Read CLAUDE.md, docs/SESSIONS.md, docs/BACKLOG.md (top items), and the waiting page https://claude.ai/artifact/WwjUhsuaPW7T52LZ6my2Jz
(owned by the owner's account; republish it with the Artifact tool's `url` after reading it). The owner talks ONLY to the coordinator.

## State now
- **Live: WTC 3.76** (PR #557): VAUDEVILLE retired (D1265); ACCORDION parked (not offered); LISTEN redesigned, developer view only
  (D1302-D1304, D1335-D1337); the selection footer + `selection-overlap.cjs`; CLEAR VOICE from five lines; CAPELLA and CAPELLA CHOIR
  for every player on the Mass (D1310-D1311); the recorded Gloria pilot CAPELLA · RECORDED (D1312, D1316-D1319); BEATLES = George,
  John, a 12-string tenor (refined, D1348-D1349) + Paul's held bass + Ringo; five voices a rock voice as a stopgap; POP CHOIR rows
  from the other account (D1360-D1361).
- **ALL WORK IN THIS ACCOUNT IS PAUSED** (the owner, 2 Dec: tokens short; "no more work needed here now than publishing"). The
  owner's weekly usage limit is near. Resume only when the owner says.
- **Waiting on the other account:** the new singing voices (singing routes research, POP CHOIR). When the owner or it reports, the
  next steps are: CAPELLA's singers with the new voices; BEATLES's fifth voice and backing vocals; then judge the Mass as a whole.

## Paused sessions (ids in SESSIONS.md), each with a handoff
- CAPELLA 2 (singers) and Baroque orchestra: the recorded route (C) chosen; the pilot is live; next = the owner's verdict on the
  Gloria pilot, then roll-out (a separate file host: Pages caps ~1 GB, the site is ~0.5 GB), articulation less detached.
- Instruments 2 (PIANO, JAZZ QUARTET's piano): stage 1 of the handoff "the PIANO build" in INSTRUMENT-PROJECT.md; nothing pushed.
- LISTEN: phase 2 done; players get LISTEN after the owner says so (he likes it; UI redesigned per his notes).
- Print reading, organ, gestures, many-voice: paused or halted earlier (BACKLOG says why).

## Owner's open items
- The harpsichord, slim or full (undecided). A real 12-string: Kartenberg's zip (https://ccmixter.org/content/JeffSpeed68/JeffSpeed68_-_12_String_guitar_samples_2.zip) if he downloads it.
- Backlog designs not started: selection without the pop-up + favourites; the music box telling choir from orchestra; LEGATO 2 trial.

## How the first coordinator worked (lessons)
- Deploys by a cheaper-model subagent with a SAFETY CHECK (list every player-audible change against approved D-rows; stop on any
  other), then tsc, full tier, build, thumb-reach, selection-overlap; commit only version.ts; PR + merge by the API; wait for Pages.
  The auto-mode classifier once refused a subagent's PR+merge: ask the owner, don't work around it.
- A PR merges the REMOTE dev head: test that head, not a local one (3.76 shipped two untested docs-renumbering commits).
- Check a newly offered sound survives `playerSound`/`soundFor` (D1311: CAPELLA fell back to CLASSIC CHIP).
- Listening pages: machine-checked (CLAUDE.md). Sessions can't hear; three pages failed on 2 Dec.
- At most two strongest-model sessions at once; fresh sessions past ~400k tokens of context; the coordinator likewise.
