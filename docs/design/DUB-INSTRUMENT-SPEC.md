> **SUPERSEDED (5 Dec 2026):** the owner rejected this whole design (the held push and every other mechanic); DUB will be redesigned from scratch. Nothing from it is built into the game. **Reusable tooling** (batch branch only): `tools/touch/dub/render-dub.cjs` renders any piece through the real engine offline (job file: piece, player voice, stems, scripted gesture track); `tools/touch/dub/checks.py` runs the machine checks (parts present, pyin per line, echo adds no notes, variants differ, masking, phone-speaker bass, gesture effect, loudness). Check 9 (frame cost) was never built. `src/touch/dub-batch.ts` (patches, desk) is a throwaway sketch; its levels were not finished and several checks still failed.

# DUB: the mixing desk as an instrument (design spec, 5 Dec 2026)

**COVER NOTE (for the owner)**
- DUB is a new sound of its own: a reggae studio band (melodica or horns on top, organ and guitar chop inside, a deep, forward bass) and, around it, the engineer's desk, which **you** play while you play your line.
- Your thumb works the desk: a flick throws a note into the tape echo, a held push turns the big filter knob on the band (all the way = the band drops out, only bass, your line and the echoes remain), a shake kicks the spring reverb and spins the echo into a howl.
- Bach's notes are all there; the echoes only repeat written notes. The bass never drops out and stays forward.
- Three studios to hear side by side: **KINGSTON '75** (King Tubby's room: clean, deep, melodica), **BLACK ARK** (Lee Perry's: murky, phased, horns), **DUB TECHNO** (Berlin '94: wide, hazy, everything in the echo).
- I recommend KINGSTON '75 as DUB's default, the other two as candidates the page may promote; a Sonnet builder makes the page through the real game engine (not a simulation, as last time).
- **Question: a band line you drop out with the knob keeps sounding only through its echo and spring for as long as you hold (never the bass, never your own line). I'll allow that unless you say otherwise. Agreed?**

---

## 1. What DUB is, and how it differs

| | TOMITA | BERLIN SCHOOL | **DUB** |
|---|---|---|---|
| Model | 1974 Moog orchestra | 1975 sequencer rack | 1975 Kingston studio: band + desk |
| The echo | per note, on the push | small sends, colour | **the protagonist**: a tempo-synced tape echo the player feeds and spins |
| The player's gestures act on | the note's tone | (none yet) | **the desk**: the note's send, the band's filter, the spring, the echo's speed |
| Bass | balanced | dry, round | **forward**, +3 dB over the other sounds' balance, never filtered, never dropped |
| Space | hall | `space` | **spring** (`REVERBS.spring`) + the tape echo |

DUB is the first sound where the player's hands reach beyond the note under the thumb to the whole mix. Its picker place: after BERLIN SCHOOL in the synthesizer group, named **DUB**; the three characters appear as three entries for the listening page only (DUB · KINGSTON '75, DUB · BLACK ARK, DUB · DUB TECHNO), and the winner becomes plain **DUB** (nothing behind a switch).

## 2. The sound palette (each slot a new patch in `src/touch/sound/patches.ts`, all synthesized, D1108 lets them try anything)

Slots follow presets.ts's `by` table (1 to 5 voices: top, inner(s), bass).

| Slot | KINGSTON '75 | BLACK ARK | DUB TECHNO |
|---|---|---|---|
| Top | **melodica** (`dkMelodica`: SHAPES.freeReed, a breathy scoop of -20 cents in 25 ms, a little air; Augustus Pablo) | **horns** (`baHorns`: trombone and tenor sax in unison, a reed-and-brass mix, a 30 ms bloom) | **chord-stab voice** (`dtStab`: saw pair through a 4-pole lowpass at 2.5× the pitch, a 120 ms decay: every written note a short filtered stab) |
| Inner 1 | **organ, short** (`dkOrgan`: drawbars 8'+4', no Leslie, every note clipped to 55% of its length as a skank player would, release 40 ms) | **phased organ** (`baOrgan`: the same, through a Mu-Tron-style 4-stage phaser at 0.3 Hz) | **pad in the echo** (`dtPad`: triangles, 200 ms attack, sent 80% to the echo) |
| Inner 2 | **guitar chop** (`dkChop`: a muted pluck, 2 ms attack, bright, 90 ms decay) | **guitar chop**, darker (`baChop`, lowpass 2.2 kHz) | `dtStab` again, panned opposite |
| Bass | **dread bass** (`dkBass`: sine + triangle, lowpass 900 Hz, a waveshaper adding the 2nd and 3rd harmonics so a phone's speaker hears its pitch; long notes held full) | **woolly bass** (`baBass`: the same, tape-saturated, lowpass 600 Hz) | **sub** (`dtSub`: sine + the same harmonic exciter, nothing above 400 Hz but the exciter's band) |
| Drums (home kit, drum-library.ts) | a **one-drop** (rim on 2 and 4, kick and rim together on 3; drops with the band) | the same, rim through the echo | a muffled four-on-the-floor kick + echoed rim |

Note-length rule: the organ's clipping shortens written notes but adds none (as D1169's articulation does). No octave doubling of the bass (that would be an added note; not proposed).

## 3. The player's gestures (the synth grammar of D1152: flick = bite, push = tone knob, shake = motion; sideways = sway)

| Gesture on a held note | DUB meaning | Numbers to start from (measure on the phone model, then tune) |
|---|---|---|
| **Landing place** | where the throw's echo starts in the stereo field (left of the bar = first repeat left) | ±0.3 pan |
| **Flick** (sideways, at landing) | **THROW**: this note's send jumps open for the note's length; its repeats ride the tape echo | echo at a dotted eighth (0.75 beat) ping-pong with 1 beat; feedback 0.55 + 0.25 × flick strength; each pass lowpassed (2.6 kHz) and highpassed (350 Hz), a little saturation |
| **Hold** (a note held ≥ 1 beat; D1240's "hold grows an echo") | the send fader rises with the hold: taps stay dry, long notes bloom into the echo | send 0 → 0.6 over 1.5 beats |
| **Push** (sideways one way, kept) | **THE BIG KNOB**: a stepped filter on the band bus (every band line but the bass). Toward the strong side a **high-pass** in Altec's 11 steps (70 Hz → 7.5 kHz: thin, transistor radio); toward the soft side a **low-pass** (8 kHz → 300 Hz: underwater). At the last step (≥ 95% push) the band **drops out**: dry faders down, sends held, so those lines continue only through echo and spring. On release the band slams back on the next written onset | steps 30 ms apart (the knob's clicks are heard, not smoothed); bass bypasses the knob and rises +2 dB while the band is out |
| **Shake** (to and fro; D1240: the most noticeable) | **SPRING KICK + ECHO SPIN**: each swing kicks the spring tank with the note's own transient (a crash in the spring's resonances), and the echo's time wobbles with the shake so the repeats swoop in pitch (the Space Echo "siren"); feedback rises toward 0.92 with shake width | delay time ±12% at the shake's rate; spring send 0.2 → 1 |
| **Vertical** (drag/slide, vertical shakes) | unchanged: slides between notes and ornaments stay the game's own | — |

**What is written, what is improvised.** Written: every note, its pitch and time, played by the band and the player. Improvised, entirely by the player: every send, the knob, the drop-outs, the spring, the echo's spin. The desk does nothing by itself except the automatic balance (bass audible, D1383's free loudness for the player's gestures).

**A line that drops out:** its written notes keep entering the echo send and the spring, so they are heard wet, a beat later and darker; when the push is released it returns dry on its next written onset. The bass and the player's own line never drop out. A drop-out lasts only while the thumb holds the push.

**Walls kept:** no added notes (echoes are delayed copies; the spin bends repeats, never makes a new written-sounding pitch that stays); no words or tags drawn; no strobe (no visual tied to the knob beyond the game's existing lane); the player's loudness free.

## 4. What the builder constructs (Sonnet 5.5, on a branch, nothing deployed)

1. **Patches** (`src/touch/sound/patches.ts`): the twelve patches above, in a `// DUB` block beside BERLIN SCHOOL's (line ~691), with a `DUB_SEND` table in `patch-tuning.ts` next to `BERLIN_SEND`.
2. **Presets** (`src/touch/sound/presets.ts`): `dub` (KINGSTON '75), `dubArk`, `dubTechno`, seated like `berlinSchool` (lines ~782-805), `fx: "spring"`, the bass seat +3 dB; add all three ids to `TONE_SOUNDS` (`sound/expression.ts:24`); drums in `drum-library.ts` (a new `oneDrop` pattern, simplest from `rock-drums.ts`'s structure).
3. **The desk** (`src/touch/chip/hands-bold.ts`, new branch `kind === "dub"` beside TOMITA's at lines ~373-430; numbers in a new `LAB.dub` in `src/touch/synth-lab.ts` and `SYNTH_LAB.dub = { flick: "throw", push: "knob", shake: "spin" }`): reuse TOMITA's throw for the echo (one shared echo per preset, not per note: D1159's frame-cost warning), add the stepped band filter on the band bus (bass excluded), the drop-out (dry gain → 0 with the send left), the spring kick, and the echo-time spin. Each a function in its own file under `src/touch/chip/` if over ~80 lines (CLAUDE.md's split).
4. **Renders**: `tools/touch/gesture/render-hands.cjs` (real engine, real gestures; **not** build.py's Python mixer) on two pieces: WTC I fugue 2 (alto played) and Invention 1 (right hand played), 40 s each, plus fugue 11 if time allows. Clips per piece: **A** = BERLIN SCHOOL today; **B, C, D** = the three characters with one scripted gesture track (same times on all three: four flicks on phrase ends, one push to 60% for a bar, one full push (drop-out) for two bars, one hold, one shake of 1.5 s near the end); **E** = KINGSTON '75 with no gestures (the sound alone).
5. **Page**: `tools/touch/listening-session/page-template.html` + `build-page.cjs`, encoded at -20 LUFS (`encode.cjs`), as a private artifact; the gesture times listed under each clip in plain words.

## 5. Machine checks before the owner hears the page (each must pass; numbers in a report file)

1. **Parts present:** each line rendered alone (MUTE) has note counts matching the written counts.
2. **Each line alone sounds as notes:** pyin at the written pitches (≥ 90% of judged notes within 100 cents), little noise (energy above 8 kHz ≥ 25 dB under the notes), no silence where notes are written, the right instrument (spectral centroid inside the patch's band).
3. **Echo adds no notes:** chroma of the wet signal: ≤ 6% of windows with a top pitch class not written in the last 2 beats, the spin's windows excepted and listed.
4. **Variants differ where they claim to:** B-D differ from each other outside gesture windows (spectral distance), and from E inside them.
5. **No masking:** each dry line within -6 dB (bass -3 dB) of the loudest other line, the echo return never more than 3 dB over the dry sum, except during a drop-out where the dropped lines' echo is reported, not failed; and a **distortion check** (crest factor and THD of each stem against E) so saturation cannot bury the counterpoint.
6. **Bass audible on a phone:** the bass stem through the phone model (above 600 Hz) at most 10 LU under the loudest line, in every clip, drop-outs included.
7. **The gestures do something:** each gesture window measurably changes its target (flick: echo energy +6 dB for 1 s; knob: band brightness moves ≥ 10 dB by step; shake: the largest timbre swing of the three, per D1240).
8. **Loudness and peaks:** -20 ± 1 LUFS, peaks under -1 dBFS.
9. **Frame cost:** one 4-voice fugue on KINGSTON '75 with gestures at 4× CPU throttle (D542's way) without dropouts.

## 6. JOKER

1. **What a top dub engineer would do that was not asked.** Make the knob's steps audible and the drop-outs land on the music's joints: King Tubby's high-pass was a stepped Altec unit, and its clicks are part of the sound. And they'd keep one "riddim" always untouched: here the bass and the player's own line. They would also want the echo's tempo locked to the game's beat (D1197's grid), so a throw falls in time even when the player's timing wavers.
2. **The rawest material.** The written lines as separate stems (the band's MUTE renders), the bare oscillators of the new patches without any effect, and the impulse of a struck spring (synthesized here, a chirp train in the spring's dispersion, not a recording).
3. **Their methods and tools.** A 4-track desk with pre-fader echo sends; Roland RE-201 Space Echo (tape, three heads, spring); the Altec 9069B stepped filter; the Fisher or Grampian spring; a Mu-Tron Bi-Phase at the Black Ark; mutes on every channel; mixing live as a performance, recorded in one pass. Here: Web Audio delay with saturation and band-limiting per pass, a stepped BiquadFilter, a dispersive allpass chain for the spring, gain nodes for mutes.
4. **What else would show the result is right.** A dub listener's test: muting all but the bass and the echo should still sound like music (check 6 above makes it measurable); two players given the same piece should make audibly different mixes (log their gestures and compare); and the owner playing it on a phone with the speaker, not headphones, because dub is judged in the bass and on the system it is played on.
