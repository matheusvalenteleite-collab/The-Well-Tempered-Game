# LISTEN mode: analysis and plan (1 Dec 2026; D1290; planning only, nothing built)

The owner (1 Dec 2026): "add in main game a little button for LISTEN, so that the player can listen to the piece played by the
game, with all sophistication that the game has. this goes against the rule that the fugue ought to be earned, but i found that
this might help novice players who don't know bach beforehand, get acquainted with the piece. the LISTEN environment has a
draggable thing like a media player, allowing one to skip and jump to other sections etc throughout whole piece. … a lot of
planning and structuring … before any builds. do it professionally."

**Status:** approved (D1291: design A; Q2 and Q3 yes). Phase 0 (the engine, D1291-D1293) done; its listening page of jumps
(D1294, https://claude.ai/artifact/Xtf8KcPHXEEmgnck6tUfa6) waits for the owner's ear. Phase 1 (the MVP, developer view) next.
Phase 0 moved one item to phase 1: the music box drawn behind a jump (a drawing matter of LISTEN's screen).
Mockups (three designs, drawn at phone size): https://claude.ai/artifact/1ZmRJSegLaoeCZVoescKew (source:
`docs/design/listen-mode-mockups.html`).

Line numbers are those of the dev branch on 1 Dec 2026 (after "Merge dev", 396d6d3).

---

## Summary (what matters for the decision)

1. **Most of the engine already exists.** The developer-only SOUND LAB (D497, `soundlab.html`) runs the real game by itself,
   every voice sounding, with play/pause, seek by bar, loop and a scrub strip drawn from the fugue's form
   (`src/workshop/soundlab/lab-engine.ts:1-13`, `:215-298`; `SoundLab.tsx:138-155`, `:301-340`). LISTEN is, at its core, the Sound
   Lab's engine given a player's screen. It is not a new player, and it is not a recording.
2. **Three real engine gaps** must be closed before LISTEN is good: (a) a seek drops every note already sounding at the seek
   point (`src/touch/voice-mode.ts:91-96` keeps only notes with `on >= from`), so a suspension tied over the bar line vanishes;
   (b) after a seek the music box draws nothing to the left of "now", because the game holds only the notes from the seek point
   on; (c) the player's line, played by Herr Bach's demonstration, goes through simulated taps that can be misjudged and then sound
   a wrong pitch (`tools/touch/render-check/standin.cjs:1-4`, D1142); the offline renderers avoid this by giving every real line to
   the band. LISTEN should do the same in the engine itself (a "nobody plays" option), not by a trick.
3. **No lock exists today.** "The fugue ought to be earned" is the game's ethos, but no code enforces it on play.html: every
   piece is open from the start (D264, D489, D863 "Let's not do any lock unlock progression for the time being"; `src/bench/lite.ts:57`,
   `:231`). MORE BACH is hidden behind the passphrase (`lite.ts:46`, `src/bench/unlock.ts`), so LISTEN there follows it. LISTEN
   therefore conflicts with an ideal, not with a mechanism. Recommendation: LISTEN on every piece a player can see, never scored,
   with PLAY always the larger button (section C).
4. **Recommended design:** design A, "the stage stays, the thumbs' pads become the transport": the game's own play screen (music
   box, the piece's world) with the two pad columns replaced by large controls and a scrubber drawn as a miniature map of the whole
   piece (its sections and entries) along the foot. "PLAY FROM HERE" hands off to a run at the same bar.
5. **Phased build**: Phase 0 engine work and measurements (developer view only, nothing for players); Phase 1 the MVP for the owner
   in the developer view; Phase 2 the rest (speed, loop, the result card's "hear it from bar n", MORE BACH's sections); Phase 3
   options (screen kept awake, lock-screen controls). Players get LISTEN only after the owner has tried Phase 1.

---

## A. What the game already does when it plays a piece by itself

### A1. Four existing ways the game plays without a player

| route | where | what it does | fit for LISTEN |
|---|---|---|---|
| **Herr Bach's demonstration** (`Options.demo`) | `src/bench/protos.ts:72-73`; `src/bench/game/demo.ts:11-78`; called every frame `step.ts:61` | simulated thumb events (down, move, up, slides, shakes) play the chosen voice through the player's own path (`touchNote`, the `mine` bus), so CLEAR VOICE (D1223) and the player's sound apply | used by the tutorial's "watch" (`BenchApp.tsx:783`), HEAR THE OTHERS (`practice.ts:114`, the player's level set to 0 at `:131`) and the SOUND LAB (`lab-engine.ts:224-226`). Needs the ladder rows (`demo.ts:12`); its taps are judged, and a misjudged tap sounds the wrong pitch (`standin.cjs:2-4`) |
| **The stand-in line** (offline renderers) | `tools/touch/render-check/standin.cjs:13-24`; `tools/touch/listening-session/render.cjs:64`, `:93`, `:99-100` | a silent one-note extra voice is "the player's", so every real line goes to the band; rendered on an OfflineAudioContext | the right musical result (every line by the band's articulation), done by a trick that only a renderer can use |
| **A take played back** | `src/bench/takes/take.ts:177-233` (`TakePlayer`); `proto-game.ts:808-826` (`listenStep`); `BenchApp.tsx:2302`, `:2331` | a recorded run replayed on the lookahead schedule, seekable by its `from` tick (`take.ts:184-191`) | only for a run someone has played; no "perfect take" generator exists |
| **On-device render to audio** | `src/bench/takes/render.ts` (`PART_S = 30` `:88`, `PRE_BARS = 2` `:90`, `rateFor` `:24`) | renders a take to MP3 in 30 s parts, each begun two bars early so held notes ring in; faster than real time | precedent for a pre-rendered LISTEN (Phase 3 option) and for the two-bar lead-in that solves notes in flight |

The band itself is scheduled by a lookahead scheduler run each animation frame (`BenchApp.tsx:898-899`; `step.ts:81`
`horizon = tickAt(ctx.currentTime + lookS())`; `lookS()` 0.5 s on a phone, `proto-game.ts:2612-2614`). Notes later than a beat
are dropped (`step.ts:144`). The band never includes the played voice (`proto-game.ts:479`, `accompaniment`), and since D494 the
played voice sounds only from a touch (`step.ts:310-313`).

### A2. "All the sophistication the game has": what a LISTEN performance includes

Everything below is the band's and needs no player; LISTEN gets it for free once every line is the band's:

- **Tempo**: the piece's tempo and its three steps (`src/bench/tempo-steps.ts`), the final ritardando and fermatas
  (`proto-game.ts:~340-345`), the **tempo map** where a piece has one (`src/touch/tempo-map.ts`, data `data/tempi/tempo-maps.json`,
  gate `src/bench/tempo-map-flag.ts`); the map follows any bpm through `tempoMap.defaultBpm` (`BenchApp.tsx:783`; `render.cjs:70-74`).
- **Reading and articulation**: the reading (`src/touch/readings.ts`), the band's phrasing (`src/touch/phrasing.ts`,
  `proto-game.ts:~498`) and the music's articulation (`src/touch/music-articulation.ts`, D1169, D1187-D1189).
  (`src/bench/articulation.ts` and `accent.ts` judge the player; they do not shape the band.)
- **Ornaments and written trills** as the band realises them (`step.ts:~164-260`, `realiseHeld`).
- **The sound**: the piece's own sound and line-up, samples, reverb, the bass kept audible, the Mass's chorus caps (D1096, D1100).
- **Drums**: home drums when switched on (`src/touch/drum-library.ts`, `src/touch/chip/drums.ts:334`, `LiteDrums.tsx`); players
  have them off by default.
- **The picture**: the music box (`src/touch/MusicBox.tsx`), the subject drawn on top (D1220, `MusicBox.tsx:8`, `:214-215`), the
  piece's world (`src/touch/stage-bg.ts`: "Drawing only: nothing here is judged"; `src/touch/stage/*`); the scripted journeys
  exist only for I/1's prelude and fugue (`src/bench/journey.ts:45`, `:89`).

Tied to a player, and therefore absent or reinterpreted in LISTEN:

| feature | where | in LISTEN |
|---|---|---|
| **The gestures** (bowing, guitar hands, flick/push/shake, slides, bends) | input `src/bench/game/touch-input.ts`; held-note ticks `step.ts:~44-52` | absent: they are the player's improvisation on the sound (the owner's top priority of 24 Nov). LISTEN plays the print as the game reads it. The demonstration could show slides and shakes (`demo.ts:24-74`) but not the expressive gestures, which need real touch data |
| **The player's voice and its sound** (the player's sound, the lift D508, the balance D326) | `src/touch/player-lift.ts`; `practice.ts:94-97` | no player's voice: the voice the player will play is "followed" (drawn as the player's) but sounded by the band like the others |
| **CLEAR VOICE** (D1223) | `src/touch/chip/player-clear.ts`; `chip.ts:252-275` | it processes the player's bus, which is empty in LISTEN. Recommendation: in LISTEN, the CLEAR VOICE switch applies the same subtle clarity to the followed voice (a fixed mixing courtesy, never tied to the score: D508's rule holds). Phase 2 |
| **The rest gauge** (D1171, D1221) | `src/touch/rest-gauge.ts` | moot (no player resting) |
| **The crowd, the grade, seals, bests, takes** | crowd `proto-game.ts:2007-2018`, run end `step.ts:~331` only with `o.fail`; bests `BenchApp.tsx:1024-1036` | off: LISTEN runs with `fail: false` (as practice and the renderers do) and records nothing |
| **REPEAT** | `src/bench/repeat.ts`, `proto-game.ts:556-562` | off (it is the player's button; already disabled in demo, `:559`) |

---

## B. Seeking, and where sections come from

### B1. Can the engine start at any bar?

Yes, by building the game afresh at a tick. `ProtoGame`'s third argument is the starting tick (`proto-game.ts:512`,
`start = from - countIn`); bar to tick is `barStart(f, n)` (`src/touch/fugue.ts:326`); the SOUND LAB seeks exactly so
(`lab-engine.ts:259-265` relaunch, `:291-298` seek and seekBar), with "about one beat's silent lead, at most 0.6 s"
(`lab-engine.ts:10-12`) and the latency measured (`seekMs`, `:236-239`). Pause and resume exist in the game too
(`proto-game.ts:2576-2599`; `src/bench/game/repeat.ts:17-37`, which re-anchors the clock and moves the band's cursor), but a seek
should rebuild, because the demonstration's queue is built once and drains by tick (`demo.ts:13-77`).

What a mid-piece start does today, item by item:

| item | today | cost to make it clean |
|---|---|---|
| **Notes already sounding at the seek point** (ties, suspensions, pedal points, a held subject note) | dropped: `accompaniment` keeps `on >= from` only (`voice-mode.ts:95`) | small: carry them in, sounded from the seek point for their remaining length. Seeks snap to bar starts, so the re-attack falls on a bar line, where a listener expects it. One function and its test |
| **Reverb and release tails** at the jump | `stopAll()` cuts everything (`repeat.ts:99-118`) | small: a short fade (about 80 ms) before the cut, a short fade-in after, so a jump never clicks (the click rule of D1194) |
| **Tempo and tempo map** | the clock is anchor-based (`tickAt`/`timeAt`, `proto-game.ts:646-665`); passages render correctly from any bar with the map (`render.cjs` `FROM_BAR`, D1189) | none expected; a test: the time of bar n from a seek equals its time in a whole run |
| **Ornaments in flight** (a trill begun before the seek point) | dropped with its note | carried in with the note (the trill resumes on its main note); a test on a held trill |
| **Drum patterns** | the pattern's phase starts at the run's start (agent reading; to confirm in Phase 0) | to check: a seek to bar n must give the same bar of the pattern as a whole run (phrase-length patterns, fills before entries) |
| **The music box** after a seek | the game holds only notes from the seek point, so the box is empty to the left of "now" | small: the box draws from the whole piece (drawing only) |
| **The world (stage)** | drawn from a clock `{now, t0, span, sec}` (`src/touch/stage/kit.ts:12-19`) | none expected; to check that a world's scripted moments place by position, not by elapsed time |
| **Samples not yet decoded** where the seek lands | the piece's whole range is prepared on choosing it (`BenchApp.tsx:731-737`, `chip.ts:933`); an undecoded note sounds synthesized meanwhile (`chip.ts:945-950`) | none; LISTEN waits for the opening as PLAY does |
| **Seek latency** | up to about 0.6 s (the rebuild plus the lookahead) | acceptable for a media player; measure on the owner's iPhone in Phase 0 |

While the thumb drags the scrubber, nothing sounds and nothing is rebuilt: the screen shows the bar and section under the thumb;
the seek happens on release (the SOUND LAB's model, `SoundLab.tsx:138-155`).

### B2. Where sections come from

| repertoire | data | sections for LISTEN |
|---|---|---|
| **WTC** (96 preludes and fugues, `data/touch/pieces.json`) | hand sections on every piece but one: `TouchFugue.sections` `{name, fromBar, toBar}` (`fugue.ts:94`); e.g. I/1 fugue: Exposition 1-7, To the G major entry 7-11, To the C major entry 11-16, To the A minor entry 16-21, The last entry 21-27. Ledbetter's sections for 53 pieces (`data/wtc/ledbetter-sections.json`) | the hand sections as they are |
| **Fugal works in MORE BACH, the Art of Fugue, Inventions, Sinfonias, Duets, Musical Offering, organ fugues** (`data/touch/more-bach.json`) | `sections` is one "Whole"; but entries and cadences exist (Art of Fugue 19 of 19 with entries, Inventions 15/15, Sinfonias 15/15, organ fugues 5/5, Mass 22 of 27) | derived by `formOf` (`src/touch/form-points.ts:38`): exposition, episodes, middle, final entries, coda, stretti, climax; the SOUND LAB draws exactly this |
| **Goldberg, suites, chorales, Orgelbüchlein, Schübler, the concertos** | cadences only (Goldberg 25 of 31, suites 7/7, Orgelbüchlein 18/19 …), no entries | by cadences (phrases), or by printed repeats (`TouchFugue.repeats`: French Suite 5 only); short pieces may simply have none |
| **The Mass, suites, Goldberg as whole works** | each movement or variation is its own piece (`bwv232-01` … `-27`); the collection is only a tag (`fugue.ts:196`, `:261`) | "next movement" is a separate feature: LISTEN plays one piece; chaining movements (the whole Mass) is Phase 2 |
| **The prelude/fugue pair** | two pieces; preludes are in the developer view only for now (D988, D997) | LISTEN on a prelude is LISTEN on that piece; "then the fugue" can chain them later |

Section names are words (WTC's are English and descriptive, untranslated). See question Q3.

---

## C. The earned-fugue rule and progression

**What is in force.** The pair lock (beat the prelude to open the fugue, D229, `src/bench/stages.ts:2-8`) lives only in the old
wheel picker (`FuguePicker.tsx:121-130`, mounted only off play.html, `BenchApp.tsx:2169`) and the developer view's pair mode
(`Selection.tsx:270-281`). On play.html everything is open (D264), Book II too (D489), sounds and tempi too (D863). The only gate
is the passphrase on MORE BACH and the chorales (`lite.ts:46`, `unlock.ts`). The PROGRESSION-PROPOSAL (docs/archive/before-clean-version/progression/) is
an unimplemented proposal.

**What the rule protects**, at its strongest: a fugue is a thing one comes to know from inside a voice; hearing it first as a
finished recording turns the game into a karaoke of something already known, and spends the discovery (the owner's "I'm
rediscovering the game, and it rocks"). The counter-argument, the owner's own: a novice who has never heard the piece cannot hear
what the other voices are doing while playing one of them; a first hearing gives the map that playing then fills in. Both are
right about different players. The design should let the novice listen without making listening the default way in.

| option | effect | verdict |
|---|---|---|
| **1. LISTEN always, on every piece the player can see** (MORE BACH follows the passphrase) | simplest; no new lock in a game that has none; a novice can listen before playing | **recommended**, with the three safeguards below |
| 2. Only for pieces already played (or finished) | would restore a lock the owner withdrew (D863), and helps the novice least, who needs it before the first attempt | no |
| 3. A preview (the exposition only) before the first attempt; the whole after one attempt | keeps some discovery; but an attempt that ends because the crowd left is the moment LISTEN helps most, and the rule would be a new lock | second best |
| 4. A limited number of listens | arbitrary; feels like a shop | no |

**Safeguards for option 1** (they keep the ethos without a lock): PLAY stays the larger button and the default; LISTEN never
scores, never counts toward a seal, a best or an achievement; and the strongest place for LISTEN is after a failed attempt
("hear it from bar n", Phase 2), where it serves learning rather than replacing playing.

---

## D. The novice's journey

**Where the button lives.**
1. **The selection screen, beside PLAY** (MVP). Today the right column holds the voice buttons, TEMPO, SOUND, DRUMS, CLEAR VOICE,
   HEAR THE SUBJECT and ▶ PLAY (`Selection.tsx:282`, `:482-547`; PLAY `min-height 40px`, `selection.css:159`; the side buttons
   are 24-26 px). LISTEN becomes the second, smaller half of PLAY's row (▶ PLAY wide, ♪ LISTEN narrow), so it is found where a
   novice looks and never displaces PLAY. "LISTEN" is already translated (`pt.ts:608` OUVIR, `es.ts:608` ESCUCHAR).
2. **The result card after the crowd left** (Phase 2): "♪ HEAR IT FROM BAR n" beside AGAIN (`BenchApp.tsx:1877-1882`;
   `failedBar` is on the result, `:272`), starting two bars before where the run ended.
3. **The pause box** (Phase 2): "♪ LISTEN FROM HERE" under RESUME (`BenchApp.tsx:1911-1932`).

**What LISTEN shows.** The game's own play screen: the music box with every voice and the piece's world, so that what the
novice sees while listening is exactly what they will see while playing. The **followed voice** (by default the voice chosen on
the selection screen) is drawn as the player's voice is drawn in play; the others as the band. The subject stays on top (D1220).
No words on the roll (CLAUDE.md), no strobe. The thumb pads, idle in LISTEN, become the transport (design A).

**"PLAY FROM HERE".** One tap: LISTEN stops, the run starts at the start of the current bar (or one bar earlier if within its
first beat), followed voice = the voice played, same sound and tempo, with the usual count-in. Choice made ("choose best"):
from bar 1 it is the ordinary scored PLAY; from any other bar it is an unscored run to the end (no crowd, no grade), as practice
runs are today (`practice.ts:126-128`), because a partial run would distort grades, seals and bests. The player can go back to
LISTEN from the pause box (Phase 2).

---

## E. The media-player control on a sideways phone

The owner's "draggable thing like a media player": a scrubber with a handle that the thumb drags through the whole piece, and
section marks to jump to. Controls, in order of need:

| control | MVP? | notes |
|---|---|---|
| play / pause | yes | the largest control, under the right thumb |
| scrubber (whole piece) with section marks | yes | drawn as a miniature of the piece: each voice a thin line with its entries brighter (the SOUND LAB's strip, `SoundLab.tsx:138-155`); snaps to bars; seek on release |
| previous / next section | yes | under the left thumb; a tap within the first two seconds of a section goes to the previous one (media-player convention) |
| PLAY FROM HERE | yes | under the right thumb, below play/pause |
| ✕ back to the cards | yes | the game's own `tg-x` corner |
| voice to follow | yes | the voice buttons in the piece's inks, left column |
| speed | Phase 2 | the game's three steps (SLOW · DEFAULT · FAST, `tempo-steps.ts`), so the hand-off to PLAY keeps the tempo; a slower STUDY step (0.5×) for novices; each change rebuilds at the same tick. (The listening assortment's 0.5-1.6× dial is a page made of renders, `LISTENING-ASSORTMENT.md:16-18`; in the game, steps the player can also play are better) |
| loop a section | Phase 2 | long-press a section mark; the SOUND LAB's loop (`lab-engine.ts:240`) |
| drums, sound, CLEAR VOICE | as on the selection screen | chosen there before LISTEN; not repeated in the transport |

**Thumb reach.** At 932×430 and 667×375 the side columns (about 20% of the width each) are under the thumbs; the transport's
buttons go there, at least 44 px tall (the 40-44 px of PLAY, the pause box and the menus: `bench.css:65`, `:132`, `:169`, `:930`).
The scrubber runs along the foot of the middle; its ends are within thumb reach and its handle can be dragged from anywhere along
it. LISTEN is not timed, so a reach to the middle (one hand holding, a finger of the other) is acceptable there, though never
required for play/pause. `tools/touch/thumb-reach.cjs` checks only the play roll today; Phase 1 adds a LISTEN check at both sizes
(every control hit at its centre, none under 44 px, none overlapping the box).

**The owner's rules.** No words on the roll: section names appear only in the transport (the panel), never on the music box,
and the panel hides itself after a few seconds without touch, leaving the roll and the world clean (Q3). No strobe: the scrubber's
handle moves continuously; nothing flashes. Loudness is never tied to the score: LISTEN has no score; the followed voice is not
louder (CLEAR VOICE, if on, is the same fixed courtesy as in play). Whole works only, never added notes: LISTEN plays the piece as
written; nothing is cut except by the listener's own seek.

**Does LISTEN count as "play"?** For the visual rules, yes: the roll is the same picture, so the same rules apply to it. The
transport is a control, like the pause box, and may carry words (the section names), as menus do.

---

## F. Performance on an iPhone, and accessibility

- **Same load as a run.** LISTEN uses the same engine, the same samples (prepared for the whole piece on choosing it,
  `BenchApp.tsx:731-737`), the same voice cap (`VOICE_CAP = { phone: 32, …, phoneSustained: 18, phoneChorus: 28 }`,
  `src/touch/chip/basics.ts:90`; steals counted at `chip.ts:145`) and the same memory budget (`sampled.ts:1085-1086`,
  `BUDGET.phone = 96e6`). One difference: every line is now the band's, and the player's line was never doubled, so the number of
  voices sounding is the same as in play. No new memory.
- **Seek cost**: a rebuild of the game per seek (the SOUND LAB logs `buildMs` and `seekMs`); measured on the owner's iPhone in
  Phase 0. A dragged scrubber rebuilds once, on release.
- **Screen off / app in the background**: scheduling runs on animation frames (`BenchApp.tsx:898`), so LISTEN stops when the
  screen locks, as play does. No `mediaSession` or wake lock exists (`grep` finds none). Recommendation: LISTEN keeps the screen
  awake while playing (the Screen Wake Lock API, in iOS Safari since 16.4), Phase 3. Listening with the screen off would need a
  pre-render to audio (`takes/render.ts`'s method), a different product; not recommended now.
- **Battery**: as a run of the same length.
- **Accessibility**: controls ≥ 44 px, each with a label in the three languages (`src/i18n`, `tr`); the followed voice marked by
  brightness and outline as well as hue (the Mass's colours were close, D1222); the scrubber operable by tapping a section mark as
  well as by dragging; reduced-motion devices keep the world still (as play should); no information by sound alone.

---

## G. Risks and open questions

Risks (with what is done about them):

| risk | answer |
|---|---|
| The demonstration's misjudged taps sound wrong notes (D1142) | LISTEN does not use the demonstration: a "nobody plays" option gives every line to the band (Phase 0), tested note for note against the stand-in render |
| Seeks sound broken (vanished ties, clicks) | carry-in of held notes, fades at the jump, seeks on bar lines; a listening page of seeks for the owner (Phase 0) |
| LISTEN becomes the default way in, spending the discovery | PLAY larger and default; LISTEN unscored; its best place the failed attempt (C) |
| Words on the play screen | names only in the transport panel, which hides itself |
| A long piece and a locked screen | wake lock (Phase 3); otherwise LISTEN pauses with the screen, as play does |
| Clashes with the sessions working on `proto-game.ts`, `step.ts`, `BenchApp.tsx` (gestures, many voices) | Phase 0's engine option is small and isolated (a new option and one function); fetch and merge before each push; tell the coordinator before touching the play screen |

Open questions for the owner (as few as possible; each with the recommendation):

- **Q1. Which design?** A (the stage stays, the pads become the transport), B (a floating, draggable mini-player over the stage),
  or C (a listening screen of its own: a large map of the whole piece, no stage). *Recommended: A.*
- **Q2. Who may LISTEN, and when?** Every piece a player can see, at any time, unscored. *Recommended: yes.* (No lock exists today;
  option 3, a preview before a first attempt, is the alternative.)
- **Q3. Section names in the transport panel** (e.g. "To the G major entry"), never on the roll, the panel hiding itself after a
  few seconds? *Recommended: yes.*

Choices made under "choose best" (stated, not asked): PLAY FROM HERE unscored except from bar 1; speed by the game's three steps
plus a 0.5× STUDY step; the followed voice drawn, not louder; gestures absent in LISTEN; LISTEN reaches players only after the
owner has tried it in the developer view.

---

## H. Phased build plan

Each phase: `npx tsc --noEmit -p .`, `npm run test:full`, `npx vite build`, `node tools/touch/thumb-reach.cjs` before any push.

**Phase 0: the engine (developer view only; nothing a player sees).**
- "Nobody plays": a `ProtoGame` option under which every voice is the band's (the stand-in's result without the trick).
  Test: on 6 pieces (a WTC fugue, a prelude, an Art of Fugue, a Sinfonia, a Mass chorus, an organ fugue) every note of every voice
  is asked of the sound once, at its time (the stand-in's `check`, `standin.cjs:25-`), whole run and passages.
- Carry-in of held notes and trills at a seek; fades at the jump. Tests: a tie over the seek bar is sounded with its remaining
  length; no voice starts twice; the time of every later note equals the whole run's.
- The music box drawn from the whole piece after a seek; drum pattern phase checked after a seek (test).
- Measure on the owner's iPhone: seek latency, build time (through a developer page).
- **The owner sees:** a short listening page: the same five seeks with today's behaviour and with carry-in (A/B), on piano,
  organ, strings, harpsichord and the Mass.

**Phase 1: the MVP (developer view first).**
- ♪ LISTEN beside ▶ PLAY on the selection screen; the LISTEN screen of the chosen design: play/pause, the map scrubber with
  section marks (WTC hand sections; `formOf` elsewhere), previous/next section, the voice to follow, PLAY FROM HERE, ✕.
- Tests: section lists for every piece (none empty for a fugue; marks in order, within the piece); scrub-to-tick and tick-to-bar
  round trips; PLAY FROM HERE starts at the right bar, voice and tempo, unscored unless bar 1; LISTEN records nothing (bests,
  seals, takes untouched); no words drawn on the box in LISTEN (the box's text calls checked); thumb reach of the transport at
  932×430 and 667×375; the three languages.
- **The owner sees:** LISTEN on every piece in the developer view, on the phone. After the owner's verdict, players get it.

**Phase 2: the rest.**
- Speed (SLOW · DEFAULT · FAST, STUDY 0.5×); loop a section; the result card's "hear it from bar n"; the pause box's "listen
  from here"; CLEAR VOICE on the followed voice; sections for cadence-only pieces; "next movement" for the Mass, suites,
  Goldberg. Tests for each; the owner hears the speed steps on a listening page if any new sound processing is involved (none
  expected: speed is the game's own tempo).

**Phase 3: options.** Screen kept awake while listening; lock-screen controls (Media Session) if useful; Herr Bach's thumbs shown
playing the followed voice (the demonstration's picture, the band's sound), as a teaching aid toward PLAY.

Estimated size: Phase 0 small-to-medium (the engine option and carry-in are contained; the box redraw is small); Phase 1 medium
(a new screen in the play layout, the scrubber, tests); Phase 2 medium; Phase 3 small.

---

## Phase 1 handoff (1 Dec 2026, evening; the planning session at ~300k tokens hands phase 1 to a fresh session)

**Where things stand.** Approved (D1291): design A, LISTEN on every piece a player can see, any time, never scored; section names
only in the LISTEN panel, fading. Phase 0 is on dev (D1291-D1293): `Options.allBand` (nobody plays; every voice the band's; the
played voice's track marked played; a short silent lead; no click; drums' bars kept across a jump), `Options.carry` (held notes
carried into a jump), `Chip.jumpOut()`/`jumpIn()` (the output's gate). Tests: `test/d1291-listen-engine.test.ts`. The jump page
(D1294, https://claude.ai/artifact/Xtf8KcPHXEEmgnck6tUfa6) waits for the owner's ear; build the jump as **B** unless the owner
picks A or C: `jumpOut(0.06)`; after 60 ms `game.stopAll()`; build the game at the bar with `{ allBand: true, carry: true, fail: false }`;
`jumpIn(g.timeAt(bar) - 0.04, 0.03)` (opened at once, the stopped notes' tails come back as a bump: measured). C = carry without
the gate calls. Decision numbers left: D1295-D1299 (then ask the coordinator).

**Phase 1: the MVP, in the developer view only (`full` in BenchApp.tsx:403); players get nothing until the owner has tried it.**
1. **The engine** (`src/bench/listen.ts`, new, modelled on `src/workshop/soundlab/lab-engine.ts:215-298`): play, pause (stopAll,
   keep the tick), seek(tick) = the jump above, the end (back to the selection, nothing recorded). Pure helpers, unit-tested:
   sections (`f.sections` where more than one, else `formOf(f).seams` from `src/touch/form-points.ts:38`, else cadences, else
   none), bar↔tick (`barStart`, `barAt` in `src/touch/fugue.ts:326`, `:402`), the scrubber's position↔bar (snap to bars), previous
   section (within 2 s of a section's start: the one before).
2. **The entry**: ♪ LISTEN beside ▶ PLAY (`Selection.tsx:282`; the mockup's selection screen), developer view only for now.
   "LISTEN" is translated already (`pt.ts:608`, `es.ts:608`).
3. **The screen** (design A, the mockup): BenchApp's own play screen and frame loop (`BenchApp.tsx:898-935`, `frame.current`)
   with a LISTEN phase; the pads' columns replaced by the transport: left, the voices to follow (the voice inks) and ⏮/⏭ SECTION;
   right, BAR n / N and the section name (fading after 3 s without a touch), ❚❚/▶ large, ▶ PLAY FROM HERE, ✕; the map scrubber
   along the foot of the box (each voice a thin line, entries brighter, sections as segments; drag shows the bar and section,
   the jump on release). Every control at least 44 px tall. No words drawn on the roll; nothing flashes.
4. **The box behind a jump**: the game holds only the notes from the jump on. Draw LISTEN's box from the whole piece: the followed
   voice's notes (state "hit" before now) and `accompaniment(f, 0, followed)` for the others, built once per piece and voice;
   the frame's `others` must not include the followed voice (allBand puts it in the band: it would be drawn twice).
5. **Changing the voice to follow** rebuilds at the current tick (the same jump, or without the fade if paused).
6. **PLAY FROM HERE**: from bar 1, the ordinary scored PLAY; from any other bar, an unscored run to the end from the start of the
   current bar (one bar back if within its first beat), the followed voice played, same sound and tempo, with the usual count-in
   (`practiceRun`/`practiceOptions`, `src/bench/practice.ts:118-128`, as the run's options; nothing recorded).
7. **Tests** (phase 1): sections for every piece (in order, within the piece, none empty for a fugue); scrubber↔bar round trips;
   PLAY FROM HERE's bar, voice, tempo, unscored unless bar 1; LISTEN records nothing (bests, seals, takes, `recordLite`
   `BenchApp.tsx:1024-1036` untouched); no text drawn on the box in LISTEN; i18n keys in pt and es; extend
   `tools/touch/thumb-reach.cjs` with a LISTEN check at 932×430 and 667×375 (each control hit at its centre, ≥ 44 px, none over the
   box). Before every push: tsc, `npm run test:full`, `npx vite build`, thumb-reach (CLAUDE.md).
8. **Report** to the coordinator when it is in the developer view for the owner to try (with what to tap: a piece, ♪ LISTEN, a
   jump, PLAY FROM HERE), and nothing to players.

### Phase 1 built (1 Dec 2026, D1295-D1298; developer view only)

Done: steps 1-7 of the handoff. Where the code is: `src/bench/listen.ts` (sections, bar↔tick↔scrubber, ⏮/⏭, PLAY FROM HERE's start, the map),
`src/bench/ListenTransport.tsx` (the columns and the scrubber), BenchApp.tsx (`lstn`, `startListen`, `lsJump`, `lsToggle`, `lsFollow`,
`lsPlayHere`; the play effect's `ls` branches), Selection.tsx (`listen`), bench.css (`.ls-*`), MusicBox.tsx (`Frame.listen`: no YOU).
Tests: `test/d1295-listen-helpers.test.ts`; `tools/touch/thumb-reach.cjs` (LISTEN at 932×430 and 667×375, I/1 and II/9).
Reach: unlock the device as for the developer view, pick a piece on the selection, tap ♪ LISTEN (below ▶ PLAY).
Left for later (phase 2): speed steps, loop a section, the result card's "hear it from bar n", MORE BACH's sections, a prelude/fugue
pair's LISTEN buttons (the pair layout has none yet), the jump's A/C if the owner picks them. Open question for the owner: the entries'
SUBJECT flags (D372) are still drawn on LISTEN's roll (the game's own picture); say if they should go in LISTEN.

### Phase 2 built (2 Dec 2026, D1300-D1301; developer view only)

Speed (STUDY 0.5× · SLOW · DEFAULT · FAST), loop a section, the result card's ♪ HEAR IT FROM BAR n, ♪ LISTEN in the MORE BACH pop-up and in
the pair layout; the SUBJECT flags stay (D1301). Code: listen.ts (`listenBpm`, `loopOf`, `hearFrom`), ListenTransport.tsx, BenchApp.tsx
(`lsSpeed`, `lsLoop`, `startListen({ id, tick, voice })`). Not done: the pause box's "listen from here" (the pause box is not used in LISTEN; its
own ❚❚ is the transport's); the pair layout appears only in the Glenn pilot, so its buttons are checked in the source, not live. Phase 3 (screen kept
awake, lock-screen controls) and players' LISTEN wait for the owner's trial.

### Tempo slider and CLEAR VOICE from five lines (2 Dec 2026, D1335-D1336)

LISTEN's SPEED button is a slider (centre the game's tempo, STUDY 0.5× to 1.6×, applied on release; three steps for a pre-recorded band, `RECORDED_SOUNDS`).
CLEAR VOICE is offered only from five lines, where it is on.
