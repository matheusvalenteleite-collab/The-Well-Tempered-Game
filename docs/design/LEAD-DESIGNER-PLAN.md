# Lead designer: plan for BAND IN THE BOX and the new electronic sounds (6 Dec 2026)

One Opus session (the lead designer) for both projects, as the owner allowed. Nothing is built until CPE Bach gives the go-ahead. No decision numbers are taken yet; they come from docs/decisions/BLOCKS.md after `git fetch`, when work starts (one block of 20 for both projects).

## What already exists (so nothing is redone)
- **Band room / stage:** Mizler's mock-ups put the band in the wings (D1790-D1799), then inside the notes box as a dim background layer (D1803-D1806, docs/design/BAND-ROOM-STAGE.md), with the legibility rule (orange note at least 6:1 against the brightest 1 % of the box, a gamma tone-cap, D1804) and brighter guide lines (D1805). Sprite kit: tools/touch/band-room, src/touch/stage/sprites.ts. Club scenes: Berlin concrete, Detroit warehouse, rooftop (D1806).
- **Techno trial:** BERLIN MINIMAL and DETROIT TECHNO (D1810-D1816, Telemann, Sonnet) were the BERLIN SCHOOL scaffold with new filters plus two 909 drum styles (`minimal`, `detroit`). Rejected by the owner. My reading of why, to confirm with CPE Bach before any sound work: they were the same patch family re-filtered, so neither had the defining instrument of its genre (the 303's squelch and slide for Plastikman; the strings and stabs for Detroit). **Open question 1 for CPE Bach: the owner's exact words on the rejection.**

## Order of work
Projects run interleaved so that the owner always has something to judge while the next thing is made. Visual prototypes first (cheap, quick, no listening risk), then the sounds.

| Step | What | Who (model) | The owner sees |
|---|---|---|---|
| 1 | This plan | me | (via CPE Bach) |
| 2 | **Band in the box, prototype round 1:** three static treatments at 932x430 and 667x375, on one fugue (WTC I/2, three voices) and one four-voice piece | me (design); one Sonnet worker for the render script | Artifact page with 6 stills |
| 3 | **Sound research sheet:** for each of the four genres, the defining instruments, how a real player plays them (ranges, monophony, slides, what a 303 or a bass guitar can and cannot do), and which Bach voice each takes | me (judgement), one Haiku/Sonnet reader for what the engine already has (patches, latin-drums, drum-grids) | nothing (internal; in docs/design/) |
| 4 | **Band in the box, round 2:** the chosen treatment as a short video (10-15 s, 932x430), avatars moving only when their line has notes, resting in rests; sound on | Sonnet worker renders from my spec; I check frames once | Artifact page with the video and a 667x375 still |
| 5 | **Sounds, round 1:** four prototype sounds plus their drum styles, on one branch; the listening page machine-checked | me (patches and voicing: this is what the owner hears, so Opus); Sonnet worker for the page and the checks | Listening page: 4 genres x 3 pieces, A = today's default |
| 6 | Revisions after the owner's verdicts, then a merge request to CPE Bach for whatever he approves | me + Sonnet | the revised page / video |

Expected timing: round 1 of the box within the first working block; the sounds page after it. I report to CPE Bach only when a page is ready or a decision is needed.

## Project 1: BAND IN THE BOX
**The idea as I read it:** each voice of the band is a small figure on the hit line, stacked vertically at the height of its own voice (the soprano's player at the top, the bass's at the bottom), inside the notes box behind the notes. A figure plays while its line has notes and rests (lowers its instrument, breathes) while its line rests; the player's own voice is one of the figures.

**Three treatments for round 1** (all obey D1804's tone-cap, no words, no strobe):
- **A. Silhouettes on the line:** backlit one-colour figures, each standing on its voice's lane at the hit line; resting figures dim to half.
- **B. Small pixel players** (the band room's sprite kit, full colour but tone-capped): more character, more risk to legibility.
- **C. Portrait medallions:** a head-and-instrument badge per voice, sliding up and down with the voice's current pitch (so the figure follows the line), instead of standing at a fixed lane height.

**Motion rules (to be shown in round 2):** motion follows the line's notes (a bow stroke, a pluck, a strike, a breath per note, at most one movement per onset), never the beat; rests are a calm pose; nothing flashes faster than D1798's 0.12 Hz breathing. The player's own figure follows the player's thumbs, not the score, so a missed note shows as a missed stroke.

**Checks on every prototype:** legibility (D1792/D1804 measure, 6:1), no figure over a thumb zone, both phone sizes; live hit-tests (thumb-reach.cjs, selection-overlap.cjs) only once it is built.

**What I need decided before building:** which treatment; fixed lane height or following the pitch; whether a resting figure stays visible.

## Project 2: four new electronic sounds
Each is a new sound in the picker's SYNTHESIZERS group (or a new group for forró), with its own drum style; nothing hidden behind a switch. Bach's lines only: every pitched instrument plays only its voice's written notes; drums are unpitched and sit under the band (D601 strict).

- **MINIMAL (after Plastikman / Richie Hawtin).** The defining sound is a 303-type bass synth: one note at a time (fine: each Bach voice is one line), filter squelch and accent, the slide only between notes that are written legato (a synth may glide; this is what a 303 player programs). Sparse 909/808 kit: kick, rimshot, closed hat, long dub delay on the rim. Very dry, very few voices sounding at once; the upper voices on a thin sine/pulse with a slowly moving filter.
- **DETROIT, reconceived toward EDM.** Detroit's string pads and chord-stab timbre (single notes only: we stack nothing) plus an EDM lead (detuned "supersaw") on the subject-bearing voice, a big 909/clap kit. Risk: EDM's sidechain "pumping" ducks the band on every kick. It is tied to the drums, not the score, so it does not break the loudness wall, but it can bury the inner voices; I will try it light and let the machine check decide whether it appears at all.
- **SYNTH POP (after New Order).** Drum machine (Oberheim/DMX-type, straight eighths, the open-hat and handclap sound), a sequenced bass line on the bass voice, a high melodic bass guitar on one inner voice played within a real bass's range and with plectrum attack (it is a real instrument: only what a bass player can do), a string-machine pad, a bright poly-synth lead. Of the four, the closest in spirit to KRAUTROCK, which the owner likes.
- **FORRÓ.** Accordion on the upper voices (a real instrument: the bellows' attack and the reed's sound, the range of a piano accordion, no slides), a second accordion register or a bass accordion on the bass; zabumba (bass drum struck on top, a bacalhau stick on the underside) and triangle (open/closed) in a baião or xote pattern, chosen by the piece's metre. Not a synth: it goes beside CHORINHO and BOSSA NOVA, not under SYNTHESIZERS.

**Pieces for the listening page:** the same three for all four sounds so they compare (proposal: Invention 1 BWV 772, WTC I/2 fugue, one four-voice fugue), bars 1-9, A = the piece's current default, drums on.

**Machine checks before the owner hears anything (CLAUDE.md):** each clip contains its part (note counts); each voice rendered alone sounds as notes at the written pitches (a clear fundamental, no hiss, no silence, no wrong instrument); variants differ from A; no line masks the others (voice-probe closest-pair and a masking measure, not loudness alone: the 303's distortion is exactly the kind that passed a loudness check before and buried the polyphony). Bluetooth rule D299 (pad attacks under 0.1 s).

## Sub-agents and models
- **Me (Opus 5.5):** design decisions, the motion spec, the patches and voicing (what the owner hears), the final look at each page before it goes out.
- **Sonnet 5.5 workers, one at a time at most** (I am the builder; workers run on my branch and do not push elsewhere): the render script for the stills and the video (Playwright on the built game or a canvas mock), the listening-page builder and its machine checks (from tools/touch/listening-session/), routine code (drum grids, picker entries, blurbs in en/pt/es, tests).
- **Haiku 5.5:** reads (what drum styles, patches and sprites already exist; where the hit line and voice lanes are computed), and the full test run's summary.
- Workers return at most 5 lines and write findings to files under docs/design/lead/.

## Risks
1. **Legibility:** figures in the box compete with the notes; the 6:1 rule may force them so dim that they read as nothing. Treatment A is the safe one.
2. **Synchronised animation is the expensive part** (Mizler flagged it as a long study, D1795). Round 2 is a video rendered offline, not a build; the build waits for the owner's yes.
3. **Distortion and pumping can mask the polyphony** (the 303, EDM ducking). The masking check rules, not my taste.
4. **Real-instrument wall:** the New Order bass guitar and the forró accordion must stay within what a player can do; the synths are free.
5. **Tokens:** one Opus session for two projects. I hand off before 150k tokens; the handoff goes in docs/design/lead/HANDOFF.md.
6. **Overlap:** Mizler's band-room work and the gesture session touch the same screen. I build on my own branch only, and ask CPE Bach before touching stage-bg.ts or the picker.

## Questions for CPE Bach (before step 2)
1. The owner's words on why BERLIN MINIMAL and DETROIT TECHNO were rejected.
2. Does BAND IN THE BOX replace Mizler's in-box treatments (D1803), or should the new prototypes build on his scenes (Berlin, Detroit, rooftop) as backgrounds?
