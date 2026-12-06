# Backlog

What is open, in five sections. Everything finished, superseded or handed off, and every verdict block of the owner's with his exact words, is in docs/BACKLOG-ARCHIVE.md under "Archived 6 Dec 2026, backlog rebuild" (the whole old file, verbatim). Process and coordination notes: docs/coordinator/PROCESS-NOTES.md. The plan this follows: docs/reports/BACKLOG-REVIEW.md.

**Hygiene.** One line or a few per item: status · owner session · link. The session that merges an item to dev updates its line here in the same merge (CLAUDE.md checklist). A finished item leaves this file for the archive; it does not stay with "DONE". Live has at most 15 items, in the order below.

Last rebuilt 6 Dec 2026 (Agricola 2, from docs/reports/BACKLOG-REVIEW.md).

## 1. Live (most important first)

- **BEATLES guitars to be improved** (owner 6 Dec: the sound team will know what to do). Instrument project (docs/INSTRUMENT-PROJECT.md). Guitars now labelled LEAD / RHYTHM / 12-STRING (Dnew-beatles-hofner-1); the sounds are unchanged.
- **ABBEY ROAD drums: late-60s psychedelic direction** (owner 6 Dec). ABBEY ROAD = the Beatles from 1966 on (Revolver, Tomorrow Never Knows, through 1968-69) plus other psychedelic bands; BEATLES = the Beatles up to 1966. ABBEY ROAD's drums are unchanged (D523) until this redo: a Tomorrow Never Knows-style beat (the 1966 loop-like tom pattern); a listening page with A/B clips before shipping; the G minor fugue (WTC I/16) is the place to try the TNK beat. BEATLES drums are done (variant B, D2017); more Ringo imagination per piece on BEATLES stays within the pre-1966 beat-group style (owner: he loved B on the B-flat major fugue and C minor).
- **BOSSA NOVA: tenor sax as default lead** (owner, 6 Dec): done, D2021 (top seat in 2-5 voices, flute inside in 5; MORE BACH 2-5 voice maps too). Awaits his ear on the live site; level refit only if he hears the bass covered.
- **BEATLES and ABBEY ROAD drums: urgent improvement** (owner, 6 Dec). Their drums lag far behind PSYCH's rock kit, which the owner singles out as especially good. Study what makes PSYCH's drums work (pattern, kit sounds, level, place in the mix) and bring both up to that standard; a listening page with A/B clips before shipping. Related: the JAZZ QUARTET drummer (Ideas).
- **Duet 1 (BWV 802): a new default sound** (owner, 6 Dec): BERLIN SCHOOL disappoints, so choose a completely different sound that brings out what is special in the piece. Prepare a listening page with 3-4 candidates; the owner chooses. Low cost: a Sonnet helper can draft the candidates.

1. **The instrument research project** (D1165, top priority since owner 6 Dec; gestures are now medium).
   - Brief and every note: docs/INSTRUMENT-PROJECT.md.
   - listening tools tools/touch/listening-session/.
   - Open: **HARPSICHORD**, the centre (owner 4 Dec: ornaments in French practice, the same instrument in every piece; D246 conflict to rule on; the French round two awaits the ear).
   - **PIANO** (owner 6 Dec: Türk's trial "underwhelming… go deeper"; branch claude/instrument-piano unmerged; next a cheap audit of the piano's limits, docs/coordinator/notes/piano-limits.md, then a round whose clips differ audibly).
   - instrument order after that: organ, brass, voices.
   - strings (the strings gameplay report to bring back). Owner 6 Dec, BWV 527/2 on STRING CONSORT: the pairing works, the sound is "a bit off, stiff"; find why (bowing, vibrato, note shape) before refits.
   - harp damping (Praetorius, stopped past 150k).
   - band picks: FLUTE & HARP becomes DEBUSSY, TRAVERSO joins BAROQUE BAND and leaves the picker, WIND ENSEMBLE = WIND QUINTET flute-focused, ZELENKA TRIO woodwinds first (oboes and bassoon on the three main voices, harpsichord never on a line of its own; Couperin).
   - MINIMAL on dev in the sound picker (D2006, Fasch), EDM and FORRÓ retired, SYNTH POP round 2 parked: brief in docs/reviews/SYNTHPOP-ROUND2-BRIEF.md (round 1 on claude/synthpop-study); free breath (B): oboe close, traverso needs more, a new listening page first.
   - **CAVAQUINHO** (owner 6 Dec, after BWV 672 on CHORINHO: "currently a lackluster instrument"). Give it its distinctive features: pick mechanics (strokes, tremolo, down/up picking) and rhythmic playing, within the rule that the game never adds notes. Not started.
   - Standing: loudness check of every sound in the picker (a test, then refits), the /new-instrument skill (source: "How to make a new instrument", docs/design/lead/HANDOFF.md).

2. **Gestures that let the player improvise on the sound** (MEDIUM priority since owner 6 Dec; was top, "a strong priority", 3.35).
   - Status: Quantz's next round finished 5 Dec, its listening page awaits the owner's ear (see section 2)
   - Standing principles (D1240): the shake gives the most noticeable effect on every instrument; "hold grows an echo" to propose where an instrument lacks it.
   - Batch 3 (SWITCHED-ON, GAME BOY, TOMITA) released in 3.61.
   - lab only: CLASSIC CHIP, SID 64 (owner 4 Dec: not retired, developer mode), VOCAL SYNTH.
   - not built: SUPER 16-BIT, BERLIN SCHOOL (owner 4 Dec: split from DUB, keep both; DUB "a great new idea to start working on").
   - Open: PSYCH's guitar plain at the tap with effects by gesture (approved 28 Nov)
   - TOMITA's throw and SWITCHED-ON's ladder unmeasured on a real phone; the beat lock; tilt PARKED for research (D1071, src/touch/tilt.ts); trills on every instrument after TOMITA's (D1286); the user's manual with playable animations (not started)
   - Design: docs/design/GESTURES-MAP.md.
   - Detail: archive, "Instrument gestures, by batches".

3. **Full tempo control.** Built (D1480-D1481); the owner 6 Dec asked for seven stepped tempos (3 slow, default, 3 fast: fast, very fast, wild) replacing the slider.
   - Decision waiting: ship with the follow-the-tempo drum change (listening page in section 2)
   - Owner session: Biber fixed the drums (D1497).

4. **Articulation research** (HIGH, owner 1 Dec and 4 Dec: "improving articulation and performance").
   - Researched articulation beyond the WTC fugues and the Art of Fugue, by instrument; the Mass in B minor is its first target (item 14)
   - A medium-detailed report for the owner (4 Dec) is owed; period rules: docs/ARTICULATION-PERIOD-RULES.md; Mattheson's thin-texture research: docs/research/thin-textures/.

5. **Ornaments across the game** (one item, LOW priority since 5 Dec: "let's work on something else next").
   - Covers the player's ornaments at will (shipped 3.81, D1373), TOMITA's trills, the harpsichord's French practice (Couperin, Rameau; capacity-blocked, Opus judge after a limit reset; not started), and the owner's complaint 6 Dec (mordents at a note's start impossible, spins rare, a continued trill takes effort).
   - Written trills are always played.

6. **Study leads' outputs** (owner 6 Dec: acted on after the reviews).
   - (a) Legato mechanics, slides mixed with hand-overs ("a priority thing to be analysed").
   - scoring system as its own project ("a big research and audit", f2).
   - a quality standard every main-game piece must pass.
   - the revamp of default sounds, tempos and voices with an outside examiner (x2; the stars system feeds it, docs/owner/STARS.md).
   - lift: family lift option C built for harpsichord, strings, oboe, organ, piano (branch claude/lift-c-build, D2008); plucked, voices, brass later (second page); chip none (D1969).
   - shake/sway thresholds; the tutorial's revamp after the game improves.
   - (b) Ornaments and lift study (branch claude/study-ornaments-lift, D1961-D1962 merged)
   - Verdict lines, verbatim: archive, "verdicts on the rules page" and "on the foundations page".

7. **Release the items waiting for the owner's ear** (section 2): a checklist, not new work; each needs the owner's yes before it ships.

8. **BWV numbers back on the 48's cards** (owner 6 Dec: "bwv back"; WTC pieces keep their invented name, BWV shown too). Telemann built it (D1975-D1978); confirm it is in the next deploy (status unverified in SESSIONS.md).

9. **Import and catalogue.** All of Bach: docs/reports/ALL-BACH-PLAN.md (D1502; two stages D1501).
   - Batch 3 trio sonatas done; batches 4 (Forkel 2, organ groups) and 4b (Forkel 3: solo violin and cello works, 1030, 1017, 994, 997) merged into dev 6 Dec.
   - the official catalogue by Dürr (docs/catalogue; status unverified).
   - the OMR trial on BWV 912 (Naumann, D1890-D1894).
   - Blocked set: organ BWV 531, 532, 540, 541, 546, 553/557, 564, 569, 572 have no free source (see Parked: print access)
   - Standing: owner stars; MORE BACH stays behind the ricercar and goes to the main game eventually, with a stricter standard (item 6).

10. **Fugal preludes** (owner 5 Dec: the E-flat prelude I/7, BWV 852, first, "a piece i like"). Kittel 2 verified 852 and 889; **14 more with a strong signal** need a score check: docs/reports/FUGAL-PRELUDES.md (Böhm builds it).

11. **The seven dances' repeats, skippable** (D1641): bwv807-4, 807-7, 808-4, 810-5, 825-3, 829-3, 830-4.
    - The skip exists (optional REPEAT key, MECH.repeat); the source files lack the half boundaries, so it needs the print (see Parked: print access); then data only.

12. **Band room as the gameplay background + band character picker** (owner 5 Dec: variant C, the band room; "this is the basis for the visual background of gameplay"; "band makes room … yes C", 6 Dec).
    - Mizler, claude/band-picker, D1770-D1799; mock-ups of the playing band with the player among them, the playable layer legible, no words, no strobe.
    - Band in the box: all designs rejected; a fresh team starts from docs/briefs/BAND-AVATAR-BRIEF.md.
    - Default scenes: BEATLES/ABBEY ROAD a rooftop concert, BERLIN (reworked minimal techno) a discotheque; techno sounds by Telemann, claude/techno-sounds, D1810-D1819 (BERLIN MINIMAL and DETROIT TECHNO rejected).

13. **"Rate your experience"** on the score screen (owner 5 Dec): after a piece played to the end, one optional tap, 1-5 stars, logged with piece, voice, sound, tempo, version and date.
    - Burney, claude/rate-experience, D1740-D1749; the log's owner is undecided (coordinator).

14. **Mass in B minor: articulation and voice colours** (HIGH, owner 1 Dec).
    - Research done (docs/research/MASS-B-MINOR-ARTICULATION.md); Kyrie I's prototype (D1189) awaited the ear (status unverified); next Et in terra pax.
    - Voice colours too alike: D1222 fixed it (done)
    - Many-voice drawing: subjects on top, CLEAR VOICE, the returning-voice gauge are built (D1220-D1224); the CLEAR VOICE page awaits the ear.

15. **BAROQUE BAND on three-part pieces + selection screen and favourites.** The owner 5 Dec: BAROQUE BAND's bass sounds orchestral on three-part pieces; why, and should they default to it? The CAPELLA Baroque ensemble with real singers (top priority 1 Dec, plan approved D1251; owner's 4 Dec feedback in the archive).
    - Designs owed: selection screen without the pop-up; a star on every piece plus filters (difficulty in five tiers: Beginner, Easy, Normal, Hard, Expert, owner 6 Dec)
    - MORE BACH restructure layout A built (Kirnberger, merged)
    - Also **voice-count survey fixes** (below).

**Voice split round 2** (D2011, D2012; branch claude/voice-split-round2, on dev 6 Dec): BWV 998 needs no split; 827-6, 637, 939, 902-2, 988-29 re-split by line; 721 left as it was. **Human check owed:** 637 and 939 (band-only above 3%), 988-29 (leaps and hand-overs against the print), 944-1 (block chords). Triage: docs/reviews/VOICE-SPLIT-ROUND2.md. Counts toward the voice-count survey below.

**Voice-count survey fixes** (queued for a builder; round 2 above did the suites, 998 and the first re-splits): branch claude/voice-count-survey 67212019, docs/reports/VOICE-COUNT-SURVEY.md: **25 certain, 13 probable** pieces whose voice count is wrong. Part of item 9's quality.

**Atlas movements** (owner 6 Dec): for multi-movement works the Atlas shows movements held vs total (for example "3 of 6"). Atlas builder; no session yet. Atlas itself: TABS layout chosen 6 Dec, desktop first, phone later (brief verbatim in the archive).

16. **SYNTHS FOR BIG PIECES** (owner, 6 Dec; live design item, Opus, "eventually"): synth sounds, and bands generally, must handle pieces of 6+ voices by design: give each extra voice a distinct timbre, register and pan from the sound's palette, instead of the bass-seat clamp. CLASSIC CHIP's per-voice distinct sounds (Osanna, BWV 232) are the model. MANY VOICES finding (6 Dec): voices 6+ all fall to the bass seat via the clamp in byOf/slotOf in src/touch/sound.ts; 71 pieces affected, ORCHESTRA & ORGAN fails on 8. Report: docs/reviews/MANY-VOICES.md. Owner informed; the fix is not yet asked for.

## 2. Waiting for the owner's ear

The page the coordinator keeps current: https://claude.ai/artifact/WwjUhsuaPW7T52LZ6my2Jz (CLAUDE.md "Waiting for the owner's ear"). Titles; nothing ships on a sound without a yes.
- Atlas LISTEN cuts drum strokes already scheduled before a jump (D2019, claude/atlas-seek-drift, on dev): built, awaiting the owner's ear in Atlas LISTEN.
- Quantz's gesture improvisation page (round after the principles, D1240).
- Full tempo control: today's vs the tempo-following drums/effects, https://claude.ai/artifact/2hnDsCeZQKTVrZzoHsyotN (D1480-D1481).
- The French harpsichord, round two (B2/C ornaments), https://claude.ai/artifact/7npkWpHqChgPpwgkkDy3p8 (D1450-D1452).
- The night's instrument repairs, 8 before/after pairs, https://claude.ai/artifact/FNZCKUfgPeYshyMUUw6W42 (D1405-D1406; revert lines in slide-sound.ts / glenn.ts on a no).
- Free breath B, the oboe and traverso: a new page owed before any change (the band-makes-room page, https://claude.ai/artifact/EbLEr82kV3NLkAUE7QxjSr, got "yes C" for room only).
- CLEAR VOICE (player-distinct page) and Kyrie I's prototype (D1189); engine faults STOP_LAB.smooth and BREATH_LAB.air (https://claude.ai/artifact/KkYgWWymNreQ3PXTcc8ZYs).
- Organ works already approved by ear (CU III, Schübler): nothing waits here. Status of ornaments at will: shipped 3.81.

## 3. Parked / paused (the owner's word, with the date)

- **Print access (IMSLP bot check)** is one root blocker: IMSLP's 1739 Clavier-Übung III print and other scans sit behind a bot check; archive.org's BG 3 lacks p. 178.
  - It blocks the dances' repeats (D1641), the CU III open bars (prelude bars 95-110, 676's bar 17 mark and bars 65/102, 684/686/688/689 against the print), the second-witness checks, French Overture licence (831), and any print-reading session.
  - Fix once: a licensed route to the prints or a manual download the owner gives.
- **GUITAR QUARTET** (owner 4 Dec: "Park as an instrument issue; do NOT add it to the game or picker yet; not a priority").
  - The 2 Dec "jumps the queue" is superseded; line-up B with articulation sounded better; distinct guitars still needed (listening page MtajW2shoSnCMbpEKLAJLh is stale)
  - Plan: docs/design/GUITAR-QUARTET-PLAN.md.
- **ACCORDION** until real sampled recordings exist (owner 2 Dec, D1263, D1265); VAUDEVILLE waits on it.
- **Generated voices / "vocaloids"** (owner 4 Dec): paused for tokens; the group GENERATED VOICES (POP CHOIR, DDSP STRINGS +) approved; DDSP out of the picker, SID 64 to the developer view (done 3.81).
  - POP CHOIR live on 38 pieces (3.78, D1365); BEATLES double-tracked and fourth voice need an owner decision.
- **Board professionals / board teams / second coordinator / consultant:** process, in docs/coordinator/PROCESS-NOTES.md ("PARKED: hire professionals for the board… start nothing"; "a smarter second coordinator… low priority").
- **Piano trial** adopted nothing ("go deeper", 6 Dec).
  - **Tilt** parked for research (D1071)
  - **Keyboard suites print reading and the French/English suites** low priority since 1 Dec; organ work halted after CU III ("orgelbuchlein completion is now low priority", 1 Dec).
- **Save settings per piece / recordings**: retired and hidden for now ("put to the wardrobe", 6 Dec; D1977); `src/bench/takes/*` kept; "a band follows the player" mechanic (D1978) not in the game.
- **Multiplayer:** docs/analysis/MULTIPLAYER.md and MULTIPLAYER-LIVE.md; nothing queued until the owner says. **Film and documentary:** Glimpses (D1800), film archive (D1670), Contrapunctus 14 on YouTube (D1644): standing long runs.

## 4. Ideas / low

- **ROCK VOICES** (owner, 6 Dec; ideas/low): a rock-styled vocal sound to mix with bands (e.g. PSYCH + SATB singers; or one or two lead singers plus backing vocals). Sits with SOLO VOICES -> Swingle item.
- **ROCK VOICES** (owner, 6 Dec; ideas/low): a rock-styled vocal sound to mix with bands (e.g. PSYCH + SATB singers; or one or two lead singers plus backing vocals). Sits with SOLO VOICES -> Swingle item.
- **Layering as lift, and layered defaults** (owner, 6 Dec, from Atlas LISTEN): adding a second instrument layer to a voice can serve as the lift on synth sounds, and on many band sounds too. Level-calibrate it so the voice doesn't jump in loudness. Also study layered defaults for thin 2- and 3-part pieces (e.g. Duet 2 on GAME BOY: lead+harmony / bass+wave). It's a sound change, so the owner listens first. Relates to the lift study (D1968/D1969).
  - **Idle instruments** (owner, 6 Dec, a general principle, not only for one sound): when an ensemble sound has more instruments than the piece has voices, the spare ones can be used cleverly. Example: a 2-part piece on JAZZ QUARTET (Duet in G major: vibraphone and bass) leaves the piano free. It could step in to support whichever voice carries the subject, like a backing singer. There are other uses too, beyond lifting subjects; study them. A spare instrument only doubles a voice already in the score: no added notes. The owner listens first. Related: subject-entry emphasis (Ideas), the lift study (D1968/D1969), and the Atlas advanced view (D2007).
- **Three voices, three colours** (owner, 6 Dec): in three-part pieces, give each voice its own registration, as if on separate manuals with the bass on pedals, even when the piece is normally played on one or two manuals. Consider it for the ORGAN default and the HARPSICHORD default (e.g. 8' and 4' choirs, buff stop); not for piano yet. The owner made the same point earlier about the chip synth. A listening page before any default changes.
- **JAZZ QUARTET drummer** (owner, 6 Dec): it still works sometimes, but often wants more variety and sophistication. Improve the drum patterns.
- **Atlas LISTEN feedback box** (owner, 6 Dec, Atlas design): a text box for commentary on pieces as he hears them, plus a button that copies the current set-up (piece, sound, tempo, per-voice mix) so he can paste it into his note. Notes are saved where sessions can read them (artifact shared data) and go into docs/OWNER-IMPRESSIONS.md. Could share its store with the owner's backlog inbox below.
- **Owner's backlog inbox** (owner, 6 Dec): a place where he can drop notes as they come, which pile up without interrupting the coordinator and are read in a batch later (when he sends them, or at a quiet moment). Probably a small artifact page with a shared list. Until then, the `/idea` skill files a note with a one-line reply.

- **Subject-entry emphasis, piece by piece:** whether subject entrances deserve a boost, and of what character (loudness, touch, colour, style); may vary greatly between pieces. Owner-approved EXCEPTION TO STUDY to the rule that loudness is never tied to the score; nothing ships without the owner's ear. Low priority. (owner, 6 Dec)
- **Atlas LISTEN tab** (owner goal, 6 Dec; D2002): BUILT and merged to dev (branch claude/atlas-listen): every piece on the game's LISTEN engine and sound picker, tempo, thumb-sized seek bar, voice buttons naming the instrument playing, a per-voice mixer (glass strips: add or remove the sound's own instruments that can play the voice, doubling allowed). Full sample packs (`npm run atlas:listen`, 155 MB). Published (Atlas version 5). **Next edition, owner's brief (6 Dec, D2007), plan and mock-up for his approval before any build:** LISTEN gets two views. SIMPLE (the default): minimal and friendly, with no layering; he finds LISTEN already more complex than it needs to be. ADVANCED, opened by an "Advanced" button inside LISTEN: full Ableton-like control over the voices and their sounds, including sub-instruments from other sources (any sound's instruments on any voice); the per-voice mixer and layering move here. Drums get their own control, independent of the instruments: SIMPLE a basic one (on/off, perhaps a style), ADVANCED fuller. Brief in docs/reviews/BUILD-ATLAS.md. **Fixed on dev (D2009): drums stay in sync when the sound changes mid-piece.** **Layout (owner, 6 Dec): the player controls (play/pause, seek bar, tempo) sit on top, above the instrument choice and other less relevant settings.**
- **Voice labels in the game name the instrument playing** (owner via coordinator, 6 Dec): the game's voice buttons show the hand's name (SOPRANO…) where the Atlas LISTEN tab now shows the instrument (humanName); fix in the game later, not yet. Update 6 Dec: folders, export/share and mixer work built and merged (D2013-D2016); the PSYCH drum drift the owner reported could not be reproduced by machine.
- **Later: heavier instruments in Atlas LISTEN via a direct link to the live game**, rather than packing samples (owner, 6 Dec).
- **LISTEN mode redesign** (owner 6 Dec: "very underwhelming"); per-voice mixers and effects as in the Ableton mode (5 Dec); design A (D1291).
- Atlas desktop and review tabs are built; phone layout later. Whole-piece renders by Glimpses; a musician to play the player's voice in the film videos.
- Clavier-Übung III hymns less boring (owner 1 Dec; 4 Dec: tempos of many CU III pieces wrongly assumed, "Allein Gott in der Höh" best in slow; medium).
- MUZAK (low); TOMITA's trills after the quartet; JAZZ QUARTET's piano blues-y hands (a piano cannot bend; needs a ruling on added notes); drums on every piece including organ (check on a phone first); modern articulation for PIANO and STRING CONSORT (covered by Türk's study); "your voice returns" polish.
- Music box: choir vs orchestra told apart (analysis first); BEATLES double-tracked/fourth voice (options first); FORRÓ (retired, low).
- Schübler "cantata version" beside 645 (CC0 file of cantata 140/4); French Suite 5 first slice; remaining Orgelbüchlein seasons, BWV 582 Adagio.
- Grade in 1% steps (owner 6 Dec); remove the crowd completely; tutorial revamp; search with filters; an old-study-app mine for counterpoint tools; LEGATO 2 open sheet-music reader trial (nothing adopted).
- Tests owed (Sonnet): three unguarded rules (no words in play, invented names only for WTC, listen-first); thumb-reach.cjs intro dismissal robust; automatic balance under extreme play.
- **Passacaglia BWV 582 in the famous piano four-hands transcription** (owner, 6 Dec: "at some point"). Which transcription, its arranger and a licensed source to confirm first. The game's rule is whole works with no added notes, and an arranger's piano text is not Bach's organ text. So it enters as that arranger's published version, labelled as such, with every note taken from the print. Four hands also means four parts to share between player and band.
- **The solo-voices synth into a Swingle Singers sound** (owner, 6 Dec). Scat voices with personality that rock, jazz and swing, over a jazz background (a rhythm section). Builds on the paused generated-voices work (section 3). As in all bands, the background plays Bach's own lines and adds no notes.
- **SALSA horns** (owner, 6 Dec): the trumpets should play like salsa trumpeters (punchy attack, bright lead, shakes and falls on long notes, within no-added-notes); try trombones: the classic salsa brass duet is two trombones (Willie Colón, Palmieri's La Perfecta) or trumpet + trombone. A trombone could also give the bass seat the more interesting instrument the owner wanted.
- **BWV 527/1: the opening much slower than the main part** (owner, 6 Dec). First check the print (Neue Bach-Ausgabe or Bach-Gesellschaft) for a tempo word or section break at the intro; then build a slower tempo for those bars (a tempo map, no notes changed) and put it on a listening page.
- **Big pieces (Mass, cantatas) arranged for the bands** (owner, 6 Dec, after Et in unum on PSYCH: "a lot of potential"). How a band covers many voices: which lines each instrument takes, doublings, who drops out where, all from Bach's own parts (no added notes). Joins the Mass articulation and colours item; a design job before any build.

## 5. Standing

- **Owner's rules:** CLAUDE.md (never add notes; loudness never tied to the score; no words or tags in play; no strobe; no sound change ships without the owner's ear). Stars: docs/owner/STARS.md.
- **Instruments and the print:** the Mass voice colours and CLEAR VOICE are built. Loudness control for every instrument is a standing item of the instrument project.
- **Decision numbers** are assigned at merge (docs/decisions/BLOCKS.md; tools/decisions/assign.mjs); a branch writes `Dnew-<branch>-<n>`.
- **Coordination and process:** docs/SESSIONS.md, docs/coordinator/COORDINATOR.md, docs/coordinator/PROCESS-NOTES.md.
- **Checked on 6 Dec against SESSIONS/RELEASES/git log:** done and archived: voice split (Spitta), thin textures round 2 and FIGURE RULES (3.86, 3.87), NEW digest (D1721), batch 3, MORE BACH restructure, /add-piece, cello under harp (D1600), Prelude 15 (D1601), POP CHOIR (3.78), AI SOUNDS (GENERATED VOICES), night repairs, ornaments at will (3.81), the organ handoff and organ fugues (3.61).
  - **Status unverified (not found in SESSIONS/RELEASES/git log; kept live or noted above):** the catalogue by Dürr; LISTEN phase 1; "drums on every piece"; the Mass articulation's later steps; Schübler's deploy; the gesture batches 4-5.


**Where the rest lives**

- Everything finished, superseded or handed off, plus the owner's verdict blocks in his words: docs/BACKLOG-ARCHIVE.md ("Archived 6 Dec 2026, backlog rebuild").
- The review that shaped this file: docs/reports/BACKLOG-REVIEW.md.
- The voice-count survey: docs/reports/VOICE-COUNT-SURVEY.md (branch claude/voice-count-survey).
- Process and parked coordination notes: docs/coordinator/PROCESS-NOTES.md.
- Who does what: docs/SESSIONS.md. Release history: docs/RELEASES.md. Decisions: docs/DECISIONS.md.
- Import plan: docs/reports/ALL-BACH-PLAN.md. Instrument notes: docs/INSTRUMENT-PROJECT.md.
