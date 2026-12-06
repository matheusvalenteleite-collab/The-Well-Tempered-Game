# The game as the code stands (survey of /tmp/claude-0/s/297527436416/scratchpad/dev, WTC 3.87, 5 Dec 2026)

Read from the code, not the docs. docs/PROJECT-BRIEF.md is dated 24 Nov (WTC 3.34) and is out of date in places (flagged below).

## Two views: player and "developer view"
- There is no separate developer page. The "developer view" is play.html with `unlocked()` true on the device. (src/bench/unlock.ts)
- To unlock, tap the version label in SETTINGS (or on the MOBILE ONLY screen) seven times within three seconds. Then type a passphrase; only its hash is in the code. A second passphrase locks the device again. (src/bench/unlock.ts, src/bench/Secret.tsx)
- On a computer, a locked device sees only a MOBILE ONLY screen. Unlocked, it can play, via PLAY ON AUTO/MOBILE/COMPUTER. (src/bench/lite-main.tsx, src/bench/lite.ts litePlatform)
- Unlocked devices get a "UNLOCKED ON THIS DEVICE" block in SETTINGS with switches: PLAY ON, NEW MECHANICS, GUITAR HANDS, SYNTH & CHIP HANDS, ORNAMENT SLURS, TILT (PARKED), REPEAT (DEV), TEMPO MAP (DEV). It is in English only. (src/bench/BenchApp.tsx ~2255-2340)
- The WHAT'S NEW panel shows a fuller digest, headed "DEVELOPER", when unlocked. (src/bench/WhatsNew.tsx)

## Screens and menus a player sees
- Home (title with Herr Bach, big CONTINUE or START, CHOOSE PIECE, TUTORIAL, ACHIEVEMENTS, SETTINGS, progress line). It is the older HOME design and may no longer be the first screen on play.html. (src/bench/Home.tsx)
- The play.html selection screen on a sideways phone is three columns of 20%, 60%, 20%. (src/bench/Selection.tsx)
  - Left: wordmark and version, the BASICS tutorial button, a NEW (what's new) button, and the collection tabs.
  - Centre: the grid of piece tiles. A tile shows a picture, number, key, level, grade or a tick, and a NEXT ribbon on the suggested piece.
  - Right: SETTINGS and language, the chosen piece (picture, name, level, voices, best), voice choice, HEAR THE SUBJECT, ABOUT THIS FUGUE, TEMPO, SOUND, DRUMS, CLEAR VOICE, SAVED PERFORMANCES (takes), HOW TO PLAY, and a big PLAY.
- Collection tabs for everyone: WTC BOOK I, WTC BOOK II, THE ART OF FUGUE, INVENTIONS AND SINFONIAS, GOLDBERG VARIATIONS. (src/bench/lite.ts liteTabs; AOF_FOR_ALL, INV_FOR_ALL, GOLD_FOR_ALL are all true)
- Tabs for unlocked devices only: MORE BACH and CHORALES. (src/bench/lite.ts liteTabs)
- Under SETTINGS, for everyone: language (EN, PT, ES), VOLUME, STAGE, CANONS & FUGUES, WORLD SOUNDS, PISTONS (organ-type sounds only), headphone LAG calibration, BLUETOOTH MODE, INSTALL, HOW TO PLAY. A HARD TAP calibration shows only if MECH.hardTap is on (it is off by default). (src/bench/BenchApp.tsx ~2205-2260; mechanics.ts hardTap false)
- Also for everyone: HOW TO PLAY (a written guide with TRY IT pads), BASICS (Glenn's tutorial), ACHIEVEMENTS, SAVED PERFORMANCES (takes), and the HEAR THE SUBJECT popup. (src/bench/howto-text.ts, Selection.tsx, Achievements.tsx)
- Developer view only on the selection screen: PRELUDE | FUGUE toggle and the P on tiles (the 48 preludes, D988), BASICS "INTERMEDIATE/ADVANCED (under construction)", the ♪ LISTEN button (the game plays itself, with a transport), the TOOLS button and panel, Glenn's LEARN films, and the ⚙ REPEAT key. (src/bench/BenchApp.tsx ~2426-2436, Selection.tsx lines 66-96, glenn-host.ts)
- The Book I tiers (EASY, INTERMEDIATE, HARD, BOSS, opened by finishing fugues, D232) still exist in code, but Book II is open from the start and sounds are unlocked for all, so nothing shows as locked. (src/bench/tiers.ts, src/bench/lite.ts bookTwoOpen = true)

## How a piece is played
- You take one voice. The others sound without you. Notes in a coloured roll drift toward a gold "now" line; thumb pads sit left and right. (docs/PROJECT-BRIEF.md; src/touch/MusicBox.tsx, src/bench/game/)
- Two thumbs. A tap's landing time is the note, judged against a window that is relative to note spacing (MECH.timing "relative", PERFECT window about 70 ms). (src/bench/mechanics.ts)
- Vertical position, "the ladder": the thumb must go the way the rows go. Same row means stay. One or two rows away means anything not clearly wrong. Three rows or more needs a clear move. (src/bench/ladder-rule.ts, D414)
- Slide, vertical: a held thumb moved at least halfway to the next note plays it. This is the legato and slur gesture, and it is forgiving. (src/bench/slide-rule.ts, D486)
- Passing a note from one thumb to the other makes a join. MECH.thumbCross is on; the code also has "same thumb 40 ms double" rules. (src/bench/mechanics.ts)
- Hold: a thumb held sustains; holdOver extends a note. (mechanics.ts)
- Ornaments: a quick small thumb shake is read as an ornament (written or free). A sideways wobble is not a shake. (src/touch/free-ornament.ts, MECH.ornGestures and freeOrnaments on)
- Across the bar, "sway": where the thumb lands across its bar shapes attack (soft side to strong side), and moving sideways while held shapes the sustain. It is expression only. It earns no points and right or wrong never changes sound. (src/touch/touch-expr.ts, D311)
- Tilt: the phone's tilt steering PSYCH's guitar was retired (D1071). MECH.tilt is off for everyone. Only an unlocked device can turn on "TILT (PARKED)". (src/bench/new-mech.ts, mechanics.ts)
- Computer play: the keyboard "HIGHWAY" (home row keys, SPACE) on unlocked computers. (src/bench/settings-logic.ts)
- Preludes are played on a "highway" by hands and are developer view only. (Selection.tsx)

## Gestures added by newer mechanics
- For everyone: bow for STRING CONSORT, THE THUMB'S KEYS step 1 (trill and mordent on harpsichord), drum feel, guitar hands and PSYCH's pedalboard, synth hands, ornament slurs. An unlocked device can switch each off. (src/bench/new-mech.ts D1060, D1066, D1530)
- Developer view only, off by default: the free bow (D1474, bow speed becomes loudness of about 18 dB), keysMore (THE THUMB'S KEYS later layers: turn, port de voix, coulé, etc.), REPEAT (skippable repeats), TEMPO MAP (a made-up slowdown on WTC I/2), tilt. (mechanics.ts, new-mech.ts, repeat.ts, tempo-map-flag.ts)
- The Lab (lab.html, vite.lab.config.ts, src/bench/lab/) is a separate page that changes every judging parameter live. (mechanics.ts)

## Scoring, grades, crowd
- PERFORMANCE out of 100: notes 60, timing 15, touch 15, subject entries 10. Parts with nothing to judge are left out. (src/bench/scoring.ts, D445)
- Grade comes from the performance alone: S 95, A 90, B 80, C 70, D below. (scoring.ts gradeFor)
- SCORE for bragging: PERFECT 2 and GOOD 1, plus held notes, entries and cadences. A STREAK BONUS adds 10% per 16 right notes, up to +50%. Final = points x performance. (scoring.ts)
- CROWD: a running average over about 10 seconds. It leaves below 0.5, or below 0.42 in a prelude, and the round ends. Wrong notes count less than notes let go by. (scoring.ts D860)
- Tempo played counts: a WTC fugue played under 85% of its normal tempo is "kept apart from the best". (src/bench/tempo-range.ts APART_BELOW)
- Sound locks by grade are retired: `soundUnlocked()` always returns true. The old B-or-better rule is only kept as dead code. (src/bench/lite.ts line 239)

## Tempo control
- The piece card has a TEMPO slider. The centre is today's tempo; the range runs from 40% (never under crotchet 20) up to 150-200% of it, depending on how fast the busiest line is, in 5% steps. The cap is 10 notes a second. (src/bench/tempo-range.ts, D1480; TempoBar.tsx)
- Pre-made recorded sounds cannot be stretched and keep three steps: SLOW, DEFAULT, FAST. (tempo-range.ts, tempo-steps.ts)
- I/15 has its ceiling set by hand (D1601). Preludes show TEMPO only if they have a range. (tempo-range.ts, BenchApp.tsx ~2451)
- Tempo is kept per piece on the device. (tempo-steps.ts)

## Sound picker and instruments
- Sound is chosen per piece in a SOUND grid on the card, and the piece's own sound is marked. (src/bench/PlayPop.tsx POP_SOUNDS, capella-sounds.ts)
- The list: CLASSIC CHIP, GAME BOY, HARPSICHORD, PIANO, SWITCHED-ON, SUPER 16-BIT, SID 64 (hidden), PIPE ORGAN, VOCAL SYNTH, SOLO VOICES, TOMITA, STRING CONSORT, BAROQUE BAND, ZELENKA TRIO, BACH BRASS, JAZZ QUARTET, SALSA, CHORINHO, ABBEY ROAD, BEATLES, PSYCH (the id is "krautrock"), BOSSA NOVA, BERLIN SCHOOL, FLUTE & HARP, ORCHESTRA & ORGAN. TRAVERSO and other trials exist in presets.ts. (src/bench/PlayPop.tsx, src/touch/sound/presets.ts)
- Per piece only: CAPELLA, CAPELLA CHOIR (all Mass in B minor movements), CAPELLA · RECORDED (Gloria), POP CHOIR on listed pieces, DDSP STRINGS and DDSP STRINGS + YOU on WTC I/2. DDSP STRINGS and "+ YOU", and SID 64, are DEVELOPER_ONLY_SOUNDS and are hidden from locked devices. A locked device whose chosen sound is developer-only falls back to the piece's own. (src/touch/sound.ts line 48, visible-sounds.ts, piece-sound.ts 447-455)
- Drums can be switched on over band sounds (DRUMS control with presets). (BenchApp.tsx, Selection.tsx)
- The READING chip (FIGURE RULES vs the game's own) decides note lengths in thin textures. FIGURE RULES is the default except where the per-piece table says the game's own is better. (src/touch/figure-defaults.ts, D1780-1789; in the BACKLOG as 3.87's release)
- A band-room character picker, PSYCH first, is in progress. It is not in the code surveyed yet, only in BACKLOG. (docs/BACKLOG.md top)

## Repertoire
- WTC Book I and Book II (48 fugues) and their 48 preludes (preludes developer view only). The WTC pieces have invented names. (src/touch/fugue-names.ts, cards.ts)
- Also for everyone: THE ART OF FUGUE (20 pieces, Contrapunctus 14 included), Inventions and Sinfonias (1-15 each), Goldberg Variations (Aria and 30 variations). (lite.ts)
- MORE BACH (unlocked only) holds: Musical Offering, Four Duets, Fantasias and Fugues, Little Preludes, ORGAN (Clavier-Übung III, Schübler Chorales, Orgelbüchlein, preludes and fugues, organ fugues), Italian Concerto, English Suites 1-6, French Suites 1-4, 5, 6, Partitas 1-6, Concertos and Harpsichord Concertos, a motet, a cantata, Mass in B minor. (src/bench/lite.ts SECTION_OF)
- CHORALES: Bach's 370 four-part chorales (unlocked only). (lite.ts CHORALE_IDS)
- All of these other works are Bach. No other composers are in the code, apart from pop-style band presets that play Bach.
- BACKLOG says a drill-down redesign of MORE BACH (layout A) is in progress, and batch 3 imports (trio sonatas) are queued. (docs/BACKLOG.md)

## Loudness and balance
- The player's voice is matched to the band's sounding of the same voice (up to +6 dB, no standing lift). A band voice more than 2 dB under the loudest voice is raised, by at most 6 dB, and nothing is lowered, so the bass stays audible on a phone. (src/touch/player-lift.ts, D508)
- Subject entries are lifted: the player's by 2 dB and the band's by 1 dB, by place in the score, whether the notes are right or wrong. (player-lift.ts)
- Loudness does not depend on right or wrong. The player's expression (where the thumb lands across the bar) shapes volume only softly. (touch-expr.ts, D311/D293)
- The free bow (developer view, STRING CONSORT) lets bow speed set loudness over about 18 dB. D1383 removed the old "subtle" cap here. (src/touch/bow.ts line 326, mechanics.ts freeBow)
- ROOM button (DRY, CHURCH, CATHEDRAL) for organs. (src/touch/room.ts)
- No words or tags are drawn for morphs or canons: the CANONS & FUGUES setting controls a rolling ribbon (leader morphing into follower). (BenchApp.tsx; src/touch/canon-ribbon.ts) There is a "THE FUGUE'S FLAGS" HOW-TO card, so entries have flags in play. (howto-text.ts)

## Possible conflicts with CLAUDE.md standing rules
- "Nothing for the owner to try hides behind a settings switch": the unlocked block still has switches for NEW MECHANICS, GUITAR HANDS, SYNTH & CHIP HANDS, ORNAMENT SLURS, TILT (PARKED), REPEAT (DEV) and TEMPO MAP (DEV), default off for some. These are about dev-only mechanics (freeBow, keysMore, repeat, tempoMap, tilt), not new sounds. They need the unlock phrase and a settings trip. (BenchApp.tsx 2255-2340, new-mech.ts, repeat.ts, tempo-map-flag.ts)
- MORE BACH, CHORALES, the 48 preludes, LISTEN, TOOLS and several sounds (SID 64, DDSP) are reachable only on an unlocked device. This is the long-standing "secret", but CLAUDE.md says MORE BACH stays behind the ricercar. The code uses a seven-tap-and-passphrase secret, not a ricercar. Is the ricercar still the gate? (lite.ts liteTabs, unlock.ts)
- docs/PROJECT-BRIEF.md still says "any effect on the player's own voice is subtle". The code and D1383 say the free bow gives about 18 dB of the player's own loudness, so the brief is stale. (docs/PROJECT-BRIEF.md line 29 vs src/touch/bow.ts line 326)
- The brief says Book II, AOF, Inventions and Goldberg are live, and that preludes, chorales, "more Bach" and developer tools are behind the secret. The code agrees, but the brief says tempos are "three" and says Recordings set tempi. The code now has a continuous TEMPO slider, 40-200%. (tempo-range.ts)
- docs/PROJECT-BRIEF.md says the crowd leaves after "about six seconds". The code remembers 10 seconds and leaves below 0.5. The six seconds is not in the code. (scoring.ts CROWD_MEMORY_S = 10)
- CLAUDE.md says "Legato = passing a note from thumb to thumb". The code has a vertical slide as a join and slur gesture (slide-rule.ts) and mechanics for the harpsichord's turn and port de voix, and the HOW-TO has cards named "JOINED AND DETACHED" and "SLIDE". It does not teach hold-and-lift, as the howto-text header says. No contradiction, but "slide" is the vertical gesture and "sway" is sideways expression. (howto-text.ts, slide-rule.ts)
- The Lab (lab.html, a separate page) lets every judging parameter change, including loudness-related ones. It is outside the player's view. (mechanics.ts)
- Tilt is "parked" in code and unlocked-only, though gestures are the owner's top priority. Is it still wanted? (new-mech.ts D1071)
- Sound-lock-by-grade code (SOUND_UNLOCK_GRADES, tiers) remains but does nothing, so a rules review should not trust old text about "earning" sounds, tempo or Book II. (lite.ts 236-243, 57)
