# DUB: echo throws and drop-outs by gesture

**COVER NOTE (for the owner)**
- Two ways to play the echo like a dub engineer are ready to hear, on WTC I fugue 2 and Invention 1, next to today's BERLIN SCHOOL.
- DUB 1 is gentle: a sway throws the line you are playing into TOMITA's tape echo, a vertical drag drops the line out of the dry mix while its echo keeps ringing.
- DUB 2 is bolder: longer drop-outs, a quiet throw of the bass, and a final held "howl" where the echo feeds itself and washes out.
- The echo only repeats notes Bach wrote, a beat or so later. Nothing is added. The bass is never faded.
- I recommend DUB 1 as the base, and DUB 2's long drop-out as the "more" the player can reach for.
- Machine checks passed on all four clips (table below). I cannot hear them; your ear decides.
- One caution: while a line is dropped out, its written notes are not heard dry, only through the echo, so "whole works only" is bent for those seconds.
- **Question: is a drop-out (a line vanishing, kept alive only by its echo, 3 to 4 seconds) acceptable as a player gesture, or must every written note always sound dry?**

Listening page (private): https://claude.ai/artifact/9AGLXrufKf9nayViD2jzqg . Files: `tools/research/dub/build.py`. Rebuild: see the end.

## The design

Borrowed from a dub mixing desk: every line has a dry fader and, before it, an echo send. A **drop-out** pulls the dry fader down but leaves the send up, so the echo carries the written notes. A **throw** opens the send wide for a moment.

The echo is TOMITA's throw (D1178, `LAB.throw` in `src/touch/synth-lab.ts`, `echo throw` in `src/touch/chip/hands-bold.ts`): ping-pong tape echo, delays of 0.75 and 1.0 beat, feedback 0.3 to 0.72, slow wow, band-limited to 350 Hz to 2600 Hz on every pass, panned left and right.

| Gesture | Proposed meaning | Sound |
|---|---|---|
| Sway (sideways) | Throw | The line being played goes into the echo for about one beat |
| Vertical drag | Drop-out | Dry fader of that line falls; its echo keeps ringing |
| Hold | Howl (DUB 2 only) | Echo feedback rises to 0.93; it feeds itself and washes the mix |
| Shake | Not used in these clips | Left open |

"Hold" has no throw mapping in the game today, so this map is a proposal. Nothing enters the game or the picker.

## The clips

A = today's BERLIN SCHOOL (the game's own render). B = DUB 1. C = DUB 2. One loudness gain per piece, so gestures keep their loudness (D1383).

**WTC I fugue 2** (alto is the played line)
- B: throws of the alto at 5.6, 13.7, 20.6, 27.4, 34.3 s; alto drop-outs 24.0 to 27.4 and 30.9 to 34.3 s.
- C: the same, plus a soprano drop-out 17.1 to 20.6 s, a quiet bass throw at 30.9 s, a howl 35.2 to 37.7 s.

**Invention 1** (right hand is the played line)
- B: right-hand drop-outs 14.5 to 18.2 and 29.1 to 32.7 s; throws at 22.7, 24.5, 35.5, 38.2 s.
- C: the same, plus quiet left-hand throws at 18.2 and 32.7 s and a howl 39.6 to 42.0 s (the music ends at 40.0, so the howl rings over silence).

## Machine checks (all passed, all four clips)

| Check | Result |
|---|---|
| Each line alone sounds as notes at the written pitches | 93 to 100 percent of judged notes within 100 cents; median error 1.3 cents; hiss above 8 kHz far below the notes |
| Each clip contains the parts | stem note counts match the written counts, per line |
| Echo never silent during a gesture | yes |
| Echo carries written pitches | at most 6 percent of windows have a top pitch class that was not written (1 to 2 windows per clip: wtc 6.0 s; invention 23.0 and 36.5 s) |
| B and C differ from A only inside the gesture windows | yes; 23 to 42 of 80 windows (wtc), 35 of 85 (invention) |
| No line masks another | line minus echo at least -3 dB for the bass, -6 dB for the others; echo never more than 3 dB over the dry sum (worst -2.0 dB) |
| Bass fader never touched | yes (a dry bass fader of 1.0 throughout) |
| Loudness and clipping | -19.7 to -20.2 LUFS, peaks 0.37 to 0.57 |

Honest limits: the dub processing is simulated offline (stems rendered through the game, mixed in Python), so the live engine's exact path is not tested. A is the game's own mix and differs from the sum of stems by under 0.2 dB. Dropped-out dry notes (not heard dry): wtc B 15 of 96 alto notes, wtc C also 9 soprano notes, invention 29 right-hand notes.

## How "never add notes" was handled

The echo is a delay of the line's own audio. Every repeat is a copy of a written note, a beat or so later, with only highs and lows trimmed. No pitch is made, shifted or invented. The pitch-class check above confirms it. The unsettled point is the opposite one: a drop-out takes written notes away from the dry sound (see the question).

## JOKER answers

1. **What a top professional would do that was not asked.** A dub engineer would automate the sends to the music's phrasing, not drop them anywhere: throws land on phrase ends, drop-outs on sequences where the line repeats. I did that by hand-placing every event on a phrase end or an entry. They would also keep the bass dry and untouched so the harmony never loses its floor.
2. **The rawest material.** The game's own stems: each line rendered alone through BERLIN SCHOOL (`render.cjs` with MUTE), plus the written note lists. Everything else is built from those, so no recorded dub sample is involved.
3. **Their methods and tools.** A desk model: per-line dry fader and pre-fader echo send; a tape echo with feedback, wow and band-limiting; block-wise ping-pong delay (numpy/scipy); one loudness gain per piece (pyloudnorm); pitch tracking (librosa pyin) and chroma to check the echo carries only written pitches.
4. **What other than me or the parent would show it is right.** Your ear on the A/B/C clips, and the unchanged checks that can be rerun by anyone with `build.py`. Beyond that, a player on a phone trying the gestures, since timing under the thumb is what these clips cannot show.

## Rebuild

`python3 tools/research/dub/build.py <work dir>`. The work dir needs the rendered stems `r/berlinSchool--<piece>-<tag>.f32/.json` (see `tools/touch/listening-session/README`) and `<piece>.notes.json`. It writes `clips/`, `report.json` and `events.json`.
