# Backlog

What is open: where work stopped, then five sections. Everything finished, superseded or handed off, and every verdict block of the owner's with his exact words, is in docs/BACKLOG-ARCHIVE.md under "Archived 6 Dec 2026, backlog rebuild" (the whole old file, verbatim). The plan this follows: docs/reports/BACKLOG-REVIEW.md.

**Hygiene.** One line or a few per item: status · branch or link. The session that merges an item to dev updates its line here in the same merge (CLAUDE.md checklist). A finished item leaves this file for the archive; it does not stay with "DONE". Live has at most 15 items, in the order below.

Last rebuilt 6 Dec 2026 (Agricola 2, from docs/reports/BACKLOG-REVIEW.md).

## The clean version (adopted by the owner, 28 Dec 2026): this comes first

The plan: **docs/CLEAN-VERSION-PLAN.md**, eight steps, one at a time. While it runs: one job open at a time, and no new features, sounds or pieces until step 5 is finished (his new ideas are written here and wait, unless he says otherwise). Section 0 below is taken up in step 4, not before.

- Step 1, make it safe: done 28 Dec. The mark is branch `claude/mark-clean-start-2026-12-28` (never push to it or delete it); the comparison is `tools/reference/`.
- Step 2, the full audit: done 28 Dec. docs/audits/CLEAN-AUDIT.md. He accepted its removals table, A to G (D2064); carried out in step 6, not before.
- Step 3, what "finished" means: done 28 Dec. docs/FINISHED.md, accepted by him (D2067); everything by Bach stays, with a front shelf he chooses (D2065).
- **Step 4, close what is nearly done: only his ear and his answers are left** (0.A and 0.B below; the page "Waiting for your ear"). In: the listening checker, BACH BRASS's stray low note (D2069), the four balance changes (D2070), the Four Duets' printed ornaments (D2071), six organ trills and the 7 Dec imports' tempi (D2072, D2073), the six organ trio sonatas' printed ornaments (D2109; not heard by him, his choice; their notes are still unread against the print), the Brandenburg 2 trumpet at its real octave (D2075), the two organ fixes (D2078, D2079), the printed dots and slurs in BWV 1052 I and 1056 I and III (D2080; 1056 II waits for his ear), ORCHESTRA & ORGAN no longer cutting sounding notes on a phone (D2081). PIANO on four recorded strengths with the key's release (D2083). The Fantasia and Fugue BWV 904 whole (D2084). The crab canon's animation, his choice A (D2087). The voice-count survey, the instrument review and more countersubject names (D2088). BWV 887 in BOSSA NOVA, BWV 862 in CHORINHO, doublings silent on a missed note, the BEATLES set-up of BWV 54/3, wider choices in the Atlas mixer (D2090-D2094). The legato pair as he heard it, joins no longer judged (D2086); the organ's hand-over waits for his ear, since the clip he heard as an organ was a harpsichord (page made 28 Dec: https://claude.ai/artifact/Br4qnotGfokTPURcCh9KfA; organ stays joined until he answers). His 6 Dec decisions on legato, scoring, the end page and the two gates are in the log (D1972-D1988, D2085). Not deployed yet.
- **Step 5, finish one small part completely: begun 28 Dec.** Item 0, the lost closing bars: done (D2095, with a check over all 121 suite movements). Item 1, one suite taken through everything: English Suite 3 (BWV 808). Done: its notes and signs read against the Bach-Gesellschaft print and put right (D2096: 129 rows in `data/sources/bach-808/signs/print/edits.tsv`, two marked unsure), Allemande and Courante in three voices. Its repeats, and every other piece's: done (D2097). Movements in another key than their work's: right in 29 places (D2098). First and second endings: done for Gavotte I (D2099). The two Gavottes one piece with the da capo: done (D2100). Its cadences (D2101), speeds from recordings (D2102), first part offered (D2103) and voices from the print (D2104): done. Loading by work, for the whole collection (D2106): done. Its place in the menu, with the whole grouping of MORE BACH: done (D2108). The harpsichord's touch: page made, awaits his ear (28 Dec): https://claude.ai/artifact/WCqfSwm46f459JExj53h8X (his two places, BWV 870 bars 1-4 and BWV 847 bars 1-6; A today, short notes held 0.5 and let go early; B 0.7; C 0.85, `ART_HOLD`, `SLUR_SHAPE.lastHold` in src/touch/phrasing.ts, `TABLES.harpsichord` in practice.ts, the early release in chip/sampled-note.ts. If B or C: apply it to the harpsichord only, ART_HOLD serves every sound. The suite's Gavotte I hardly changes between the three). Played through once by machine, all six movements, in a phone-sized window (28 Dec): each starts, runs without a stop or an error, and ends on its results. He still has to play it on his phone (it is not live yet) and say whether this is what finished should feel like; asked on 28 Dec whether to put it live, he answered "Next suite first". **English Suite 4 (BWV 809) taken through the same, 28 Dec (D2110-D2113):** notes and signs from the print (170 rows), voices, first endings, the Menuets one piece with the da capo, cadences, speeds from eight recordings, first part offered; played through once by machine, all six pieces, without a stop or an error. **English Suite 2 (BWV 807) taken through the same, 28 Dec (D2114-D2116):** 140 rows from the print, the Bourrées one piece; played through once by machine, all six pieces, without a stop or an error. **English Suite 1 (BWV 806) taken through the same, 28 Dec (D2117-D2119):** 295 rows from the print, the Bourrées one piece; six mordents of Suite 4's Gigue put right with it; played through once by machine, all nine pieces, without a stop or an error. **English Suite 5 (BWV 810) taken through the same, 29 Dec (D2120-D2122):** 108 rows from the print, the Passepieds one piece. Next: 811. Found on the way, to settle against the print when each suite is done:
  - Bar 1 differs between the two playings and the game opens on the second playing's: BWV 806-8 (settled, D2117: a known difference), 815-4, 825-2 (there also bars 2, 3, 6, 13, 14).
  - Pairs of dances still to be joined with their da capo, as 808's Gavottes (D2100; a small entry each in `DA_CAPO`, `tools/touch/more-bach.ts`), each when its suite's turn comes: the Menuets of 812, 814 and 825, the Gavottes of 811; 831 and the solo suites to be looked at.
  - Repeats only partly found: 825-3, 829-3, 830-4.
  - First endings (D2099) still to be put in, each when its suite's turn comes, checked against the print (the file's measures, first/second): 811-5 h1 (367/375) h2 (391/407), 811-6 h1 (416/424), 811-7 h1 (481/489) h2 (505/521), 812-4 h1 (156/164), 813-4 h1 (206/210), 814-5 h1 (237/253), 815-4 h1 (half a bar out), 815-5 h1 (217/225) h2 (233/241), 815-6 h1 (248/254), 825-5 h1 (321/337) h2 (359/381), 827-5 h1 (340/356). Until theirs are in, no REPEAT is offered in 527/II's first half, 530/II and 831's Ouverture (D2097). 828's Allemande: its second half is not a whole number of bars.
  - The file's two playings differ inside a section (one is a slip, or the engraver's choice; read the print): 812-1 bar 11; 825-2 bars 1, 2, 3, 5, 6, 10, 13, 14, 16; 825-4 bar 1; 825-7 bar 5; 827-4 bar 23; 827-5 bar 17; 828-7 bars 51, 52, 67, 68, 81; 830-5 bars 26-28; 830-7 bars 26, 29, 30, 39.
  - Bar numbers: 537's first full bar is numbered 0 again (D1621's renumbering was lost when the data were rebuilt; `tools/catalogue/renumber-pickups.cjs`).
  - Solo strings: the voice splitter treats a violin's or cello's single line as a bass, so where a chord is divided the player gets its lowest note (e.g. 1012's Gavotte II, second half).
  - An empty bar at the end, from the file: 825-3, 826-5.
  - BWV 815-4: the file's barlines look half a bar out.
  - Voices: the search that broke up 808's lines (D2104) has probably done the same in the other fugal gigues (811-8, 812-6, 826-6, 827-7, 828-7, 829-7, 830-7) and the prelude of 811. Read each against the print and add its rows to `VOICES_READ`.
  - Speeds: the other dances' defaults (D2028) were from memory, and 808's were well off (gavottes, courante and gigue too slow, allemande and sarabande too fast). Measure each suite as 808 (D2102).
  - Cadences: check each suite's by hand as 808's (D2101). 30 cadence labels in the whole collection probably name major for minor or the reverse: 1080-01:69, 1080-10:120, 790:13, 803:112, 988-15:16, 816-5:18, 812-1:24, 812-2:24, 817-3:16, 826-5:96, 830-7:51, 1017-3:60, 1017-4:54, 1000-1:47, 1042-1:58 and 60, 1014-4:22 and 45, 1015-1:17, 934:32, 938:20, 917:26, 526-3:134, 615:17, 664:20, 682:91 (piece:bar).
  - A first part named by hand but overridden by the easiest-line rule (D2103), to be decided piece by piece: 988-15, -21, -22, -23, -24, -30; 602-606, 609, 611-613, 616-619, 622, 625, 633-635, 637, 638; 645-648, 650; 651-656, 662-664; 582, 721, 727, 734, 735, 751.

**How to work (owner, 28 Dec):** "please don't ask me for permission at all short steps. don't deploy anything so far, keep track of what you're doing but continue working for a longer time before even considering deployment". So: item after item, stop only for his ear or a decision only he can make. In dev and not live: D2069-D2109.

## 0. Where work stopped, 7 Dec 2026 (start here when the owner resumes)

The owner, 7 Dec: "Pause all work on the game for now." Nothing is running. His answers of that day, word for word, and the full queue: docs/owner/ANSWERS-7DEC-2026.md. This block wins over older lines below. Remove each line once done.

**A. Built and heard by him, not yet in the game** (branches claude/...; merge one at a time with the full tier; no new listening needed unless noted):
- print-articulation-trial: in (D2080), except BWV 1056 II, whose six slurs were not on his page. Awaits his ear (28 Dec): https://claude.ai/artifact/4RVmiso9ZMfGNHQCgGsuN5 (bar 21, the two violins alone on STRING CONSORT; if B, set `enabled` in data/touch/print-trial.json). On SUPER 16-BIT, the piece's own sound, Violin I fails the checker with and without the slurs (17-25% of its energy on the written harmonics): a false alarm: measured alone, 75-98% of its energy lies within about 50 cents of the written harmonics; its vibrato moves the high notes off the exact pitch the checker reads.
- piano-layers-release: B2 in (D2083). orchestra-organ-steal: in (D2081), after the internal check he asked for.
- harpsichord-strike-variation: he heard it as "subtle improvements but very subtle, almost inaudible"; no explicit yes, so ask before merging.
- Not accepted as they stand: picker-bass-refit (DETROIT TECHNO, MINIMAL and ORCHESTRA ORGAN fine; BERLIN MINIMAL "too dirty/distorted"; an extension to more sounds stopped half-way), classic-chip-gentler (likes SOFT, wants an in-between, or harshness as something the play changes), guitar-bass-refit (unheard).

**B. Two questions still open with him:** (1) may a rhythm guitar re-strike notes the voices already hold (new strokes, no new pitches), or is that adding notes? (2) restart the harpsichord room page (it stopped half-way), now with the old-against-new harpsichord clip he asked for?

**C. What he asked for next, sound**
- **BWV 999 needs a plucked sound** (he heard its tempo clip 7 Dec: "it currently sounds like a bowed instrument instead of a plucked instrument. It sounds nthing like a lute in the samples."). Cause, found 28 Dec: the clip, labelled "lute", was played on SUPER 16-BIT, which is also the sound the piece opens on (src/touch/piece-sound.ts); the game has no lute (withdrawn, D510). To do: choose a plucked sound for it, he listens first. Also check its key: our edition is in D minor, the original is thought to be C minor (not checked).
- **BEATLES first**: the jangle set-up (ringing 12-string top, second bright guitar, punchy bass; "exactly what I was looking for, great, go on"). Then **ABBEY ROAD**: the rooftop set-up with vocals instead of Billy Preston's piano. Both learn from PSYCH.
- **Harpsichord**: less detached (WTC II C major prelude's right hand, WTC I C minor fugue's subject), nicer room sound that stays clear on a phone, and every harpsichord piece moved to the better harpsichord.
- **Middle voices** clearer in 3-4 voice fugues. **Which instruments a band uses for 2 and 3 parts** (then 4): BEATLES needs its Höfner bass, ABBEY ROAD was dull on the BWV 830 gigue.
- **Electronic sounds**: BERLIN MINIMAL becomes BERLIN CLUB (Berghain); trills in each style's own idiom; the three must stop sounding alike; every instrument has its own drums (on for non-classical, off for classical; CLASSIC CHIP's reworked; MINIMAL's by listening page). SYNTH POP and DARKWAVE go past a genre-expert review before he gets a page.
- **Organ**: other solo reeds and stops (cornet, krummhorn...) on the next page; organ fugues, a page to choose between historical, modern practice and one stop per voice; three-voice works piece by piece.
- **Bands**: GUITAR QUARTET becomes GUITAR ENSEMBLE (line-up B); JAZZ QUARTET renamed (JAZZ COMBO chosen) with BOSSA NOVA's sax as fifth voice; STRING CONSORT gets distinct second violin, viola and cello; HEYWOOD DUO (father and daughter: two voices, piano, upright bass), prototype first; BACH BRASS less muddy on a phone; the lute must sound plucked, not bowed.
- **Violin works on a real violin, flute works on a real flute** (yes to both).

**D. What he asked for next, pieces and pages**
- Import BWV 1013 (flute partita), then its Allemande in the style of MC Fioti. Ricercar a 6 for an instrumental ensemble.
- Echoes wherever Bach marks them (1003, 1005, 1006; 971 as a change of manual). A page explaining dotted against triplet rhythms, at least three pieces (medium).
- A DOUBTFUL category in the picker and Atlas; Atlas LISTEN's suites, partitas and sonatas folded into groups so MORE BACH is less cluttered.
- An ornament trial MAY add notes, if it says so openly and a real player could play it.

**E. Earlier ideas that were only in the coordinator's inbox (4-5 Dec)**
- Generated-voices listening pages (DDSP strings and pop choir behind one live instrument, no game change); period-style rules for more pieces, after the harpsichord; an instrument report (what is done, plus bold new research; needs his yes on cost).
- BOW METER for strings, "a bow meter, something similar to a kind of breath control meter" (medium, an advanced layer); TAP-AND-HOLD STRINGS, tapped notes die out sooner so bowing matters more (medium); BREATH METER for winds (low, after the bow).

**F. Tell him when live:** the revised keyboard partitas (827-6, 830-1), and the organ trio sonatas in the developer game (an acquaintance is waiting). Check first whether they already are.

**G. Old sessions that may hold unpushed work** (reopen before assuming it is lost): Clavier-Übung III St Anne (session_01G74UPBZMczCHX4pUvYXKaJ), WTG dev (session_01G74UPBRz7YnDGQxK3F86C6), CLAUDE.md/BACKLOG review (session_01G74UPDNdWYdabNCtfTt8BL), Instruments 2 piano, Instrument research setup.

## 1. Live (most important first; 15 items)

Concertos note, 7 Dec (docs only): docs/research/articulation/CONCERTOS-1052-1065-1043.md (743 trills counted per movement, 1043 has none in data though twin 1062 has 46; 7 proposed readings, 8 owner questions; builds on HARPSICHORD-CONCERTOS*.md). Awaiting the owner.

Research docs, 7 Dec (docs only, no code or data change): docs/research/articulation/LEIPZIG-DUETS-FANTASIAS.md (Great Eighteen, Four Duets, 19 fantasias and fugues: ranked proposals, 10 owner questions; first job Duet trill data 803/805), docs/research/articulation/ORGAN-PDMX-NEWCOMERS.md (6 printed short trills missing from the data: 540 x2, 572 x4), FLUTE-TRIO-1039.md, NEW-IMPORTS-DEC7.md (tempo proposals for 999/1042/1047/1014/1015; unit question) and WTC-PRELUDES-UNREAD.md (26 readings). Awaiting the owner.

Data label fixes (D2038..5; metres, bar pairing, 527/II repeat) are in dev; no sound change. Part B (619 pedal octave, 525 ornaments) heard, approved and in dev (D2078, D2079).

1. **The instrument research project** (D1165; top priority, owner 6 Dec). Brief and every note: docs/INSTRUMENT-PROJECT.md; listening tools tools/touch/listening-session/. Opus queue (owner 6 Dec): ABBEY ROAD drums+bass redo first (item 2), then SALSA percussion, then this project.
   - **NEXT instrument job: middle-voice clarity in 3-4 voice fugues** (owner 7 Dec): make the inner voices audible and distinct on every sound; start with a machine check of how well each inner voice is heard, then a listening page.
   - **HARPSICHORD**, the centre (owner 4 Dec: ornaments in French practice, one instrument in every piece; D246 conflict to rule on; French round two awaits the ear).
   - **PIANO** (owner 6 Dec: Türk's trial "underwhelming… go deeper"; branch claude/instrument-piano unmerged; next a cheap audit of limits, docs/archive/coordinator-era/coordinator/notes/piano-limits.md, then a round whose clips differ audibly). Order after: organ, brass, voices.
   - **Strings** (strings gameplay report to bring back). BWV 527/2 on STRING CONSORT: pairing works, sound "a bit off, stiff"; find why (bowing, vibrato, note shape) before refits.
   - **BEATLES guitars** (owner 6 Dec): improve them; "the people working on this will soon know what to do better".
   - **CAVAQUINHO** (owner 6 Dec: "currently a lackluster instrument"): pick mechanics (strokes, tremolo, down/up picking) and rhythmic playing, never adding notes. Not started.
   - **SYNTH POP: restart ASAP** (owner 6 Dec evening; Opus): three bands, NEW WAVE (towards the B-52s), SYNTH POP (darker, towards New Order), DARKWAVE. Brief: docs/reviews/SYNTHPOP-ROUND2-BRIEF.md (round 1 on claude/synthpop-study). MINIMAL is on dev in the picker (D2006); EDM and FORRÓ retired.
   - Harp damping (Praetorius, stopped past 150k); free breath (B): oboe close, traverso needs a new page first.
   - Band picks: FLUTE & HARP becomes DEBUSSY, TRAVERSO joins BAROQUE BAND and leaves the picker, WIND ENSEMBLE = WIND QUINTET flute-focused, ZELENKA TRIO woodwinds first (harpsichord never on a line of its own).
   - **Hidden instruments** (6 Dec): 14 instruments are reached only at 5 voices (list: docs/reviews/HIDDEN-INSTRUMENTS.md). Owner told; his choice pending (listening page / choose for me / leave). Add a standing machine check of how often each instrument of each sound is heard.
   - Standing: loudness check of every sound in the picker; the /new-instrument skill (source "How to make a new instrument", docs/design/lead/HANDOFF.md). Its plan goes through one or two rounds of review-and-improve before the skill is created (owner 6 Dec).

- **Musical Offering pitch check** (6 Dec, coordinator helper): Canon a 4's A-flat faults fixed from the Rodrigues print and Canon 3b at quarter = 84 (owner), on branch worktree-agent-a5343655bb84adcb7, awaiting merge. Still unverified bar by bar: canons 3b-3e, fuga canonica, 2, 6, 9, trio sonata (the print layouts did not align automatically; needs a by-eye read), and the non-shifted verits99 pieces (no print here). See data/sources/musical-offering/SOURCE.md.

2. **BEATLES, ABBEY ROAD and SALSA rhythm sections: urgent** (owner 6 Dec).
   - Drums lag far behind PSYCH's rock kit; study what makes PSYCH's work (pattern, kit, level, place in the mix); listening page with A/B first. Related: JAZZ QUARTET drummer (Ideas).
   - ABBEY ROAD: on dev, not yet deployed: drums COME TOGETHER steadied, the default (D2034/D2036; A/B page https://claude.ai/artifact/MH1eiX62QGgjKU3wyrNCix), bass PRESENCE (D2035). BEATLES drums B chosen (D2017, untouched).
   - BEATLES fourth voice/double-tracking: current options sound "a bit out-dated"; he likes double-tracked voices if more Beatles-y (ADT-style). Opus sound job, after the ABBEY ROAD redo.
   - **SALSA percussion**: "really needs a substantial improvement". Design job (Opus), A/B page, queued next to the ABBEY ROAD redo.

3. **Full tempo control: SHIP** (owner yes, 6 Dec evening). Built (D1480-D1481); seven stepped tempos (3 slow, default, fast, very fast, wild) replace the slider, with the follow-the-tempo drums (D1497). Explain to him what it entails; the page is in section 2.

4. **Gestures that let the player improvise on the sound** (MEDIUM since owner 6 Dec; was top). Quantz's next round awaits his ear (section 2). Standing principles D1240 (the shake gives the most noticeable effect; "hold grows an echo" where an instrument lacks it). Batch 3 (SWITCHED-ON, GAME BOY, TOMITA) in 3.61; lab only: CLASSIC CHIP, SID 64, VOCAL SYNTH; not built: SUPER 16-BIT, BERLIN SCHOOL. Open: PSYCH's guitar plain at the tap with effects by gesture; TOMITA's throw and SWITCHED-ON's ladder unmeasured on a phone; tilt PARKED (D1071); trills on every instrument (D1286); the manual with playable animations. Design: docs/design/GESTURES-MAP.md; detail in the archive.

5. **Articulation research** (HIGH, owner 1 and 4 Dec), by instrument beyond the WTC fugues and Art of Fugue; period rules docs/ARTICULATION-PERIOD-RULES.md; thin textures docs/research/thin-textures/. A medium-detailed report for the owner (4 Dec) is owed.
   - **Engine reads printed slurs and dots** (owner 7 Dec, approved to try): offer it on a listening page first (A/B against the current reading); nothing ships without his ear.
   - **BWV 971 (Italian Concerto) forte/piano = change of manual** on a two-manual harpsichord (owner 7 Dec, decided); an organ or piano reading is a separate question.
   - **Mass in B minor**: first target (docs/research/MASS-B-MINOR-ARTICULATION.md); Kyrie I's prototype (D1189) awaits the ear; next Et in terra pax. Voice colours fixed (D1222); CLEAR VOICE built, awaits the ear. Big pieces arranged for bands (Et in unum on PSYCH: "a lot of potential"): which lines each instrument takes, from Bach's own parts only.
   - **Ricercar a 3 (Musical Offering)** on harpsichord and piano (it defaults to piano; owner 6 Dec): study its articulation, reference Pierre Hantaï's recording, which he loves.
   - **Research dossiers (6 Dec, research only, owner: "research only for now")**: docs/research/articulation/ (GOLDBERG.md, KEYBOARD-SUITES.md, MUSICAL-OFFERING.md with Data fixes to check, then ORGELBUECHLEIN.md); nothing built, engine audit steps 1-2 first.
   - **More dossiers (7 Dec, research only)**: docs/research/articulation/ CANTATAS-MOTETS.md (BWV 54, 228: words rule) and FOUR-DUETS.md (only Duet 2 has Bach slurs; trill data to check).
   - **Three more dossiers (7 Dec, research only)**: docs/research/articulation/ WTC-PRELUDES-FIGURES.md, KEYBOARD-971-910-LITTLE-PRELUDES.md, ORGAN-PDMX-NEWCOMERS.md (updated; one key-label data fix, no sound change).
   - **Harpsichord performance layer (7 Dec, research only)**: docs/research/HARPSICHORD-PERFORMANCE-LAYER.md (D2057); nothing built.
   - **More dossiers (7 Dec, research only)**: LEIPZIG-CHORALES.md (27 organ chorales, three families), FANTASIAS-FUGUES.md (Italian Concerto f/p question for the owner; print unchecked) and LITTLE-PRELUDES.md (19 pieces); all sources unverified, flagged in each.
   - **LIVE GOAL (owner 6 Dec): good articulation for every important piece**, notes AND lengths AND articulation. Coverage (estimates): Mass 50%, WTC fugues 45%, Art of Fugue 40%, organ fugues 35%, Inventions/Sinfonias/Duets 30%, WTC preludes with figure rules 30%, other preludes 15%, the rest 10%. 460 of 545 MORE pieces have notes and lengths only (Orgelbüchlein 46, suites 139, other keyboard 132, Goldberg 31, Musical Offering 16...). The gap: per-instrument tables exist only for harpsichord, piano, organ. Cheapest first step: layer-2 "by the music" articulation on for all fugues. Order to propose: Goldberg, suites, Musical Offering, organ chorale books. Map: docs/PIECE-KNOWLEDGE-REPORT..md.

6. **Atlas / LISTEN mixer: its own project** (owner yes, 6 Dec evening; brief docs/archive/coordinator-era/coordinator/reports/LISTEN-MIXER-BUILD-BRIEF.md; track panel step 1 DONE and merged, D2029-D2032: per-voice instrument/level/pan/M/S, DRUMS row with kit picker, drums fader fix). Atlas LISTEN is built (D2002, D2013-D2016, D2019-D2020): every piece on the game's engine, per-voice glass-strip mixer, folders, export/share.
   - Track panel, step 2 (the game's own MusicBox in Atlas, fresh session) open; step 3 **EFFECTS** (fresh session) (owner: "an effects part to the mixer, where I can tweak the sound and experiment much more with configs"): per-track effects plus master, saved with the mix; game sound unchanged unless adopted.
   - **STARS** (owner 6 Dec): star pieces as promising, reusing the game's stars if possible; readable by sessions (artifact database, not browser storage); shown and filterable in the list.
   - **COMMENTARY** (owner 6 Dec): a free-text box per piece beside the star, saved in the artifact database; a session files notes into OWNER-IMPRESSIONS or BACKLOG. Plus a button copying the current set-up (see Ideas: feedback box).
   - **Narrow windows**: keep the melody outline readable when the window is under half the screen width.
   - Movements held vs total ("3 of 6") for multi-movement works; TABS layout chosen 6 Dec, desktop first, phone later. Next edition: SIMPLE and ADVANCED views (D2007; plan and mock-up before any build).

7. **Small jobs for a free builder slot** (all owner 6 Dec; no listening page needed where he heard it in Atlas).
   - Left open from the finished ones (D2091, D2093): how the BWV 862 prelude uses all of CHORINHO's instruments (a test case for the lift study, item 12); a BACKING VOCAL for BEATLES (with the double-tracked voices job).
   - **Check** (28 Dec: the BWV 998 tempo override is there, not lost): Musical Offering canons 3b-3e, fuga canonica, 2, 6, 9 and the trio sonata still unchecked against the print.
   - **Duet 1 (BWV 802): a new default sound**: BERLIN SCHOOL disappoints. Awaits his ear (28 Dec): https://claude.ai/artifact/BqQxgcX48M2TL6gJQZdmdJ (A today, B HARPSICHORD, C BAROQUE BAND, D JAZZ QUARTET; all pass the checker). SWITCHED-ON, CHORINHO, ABBEY ROAD and PIANO failed it and were left out.
   - **BOSSA NOVA tenor sax lead**: done, D2021; awaits his ear on the live site.

8. **Piece-selection folders** (the game's MORE BACH: DONE 28 Dec, D2108; Atlas LISTEN's folders still to do) (APPROVED, owner 6 Dec; "folder structure of piece selection is not optimized… unnecessary folder entrance for some pieces"). Build after the Atlas track panel merges, no mock-up. Atlas browse.ts buildTree auto-skips single-child folders (52 now) plus one SUITES folder per collection; game MORE BACH more-browse.ts SUITE_SHELF misfiling (violin/cello/lute/flute/Italian Concerto/French Overture land in FRENCH SUITES) fixed. Map: docs/reviews/ or the folder-tree note; tests atlas-listen-browse, d1672-more-browse, d1131-organ-area, more-bach.

9. **SYNTHS AND BANDS FOR BIG PIECES** (owner 6 Dec; Opus design, "eventually"). Voices 6+ all fall to the bass seat (clamp in byOf/slotOf, src/touch/sound.ts); 71 pieces affected, ORCHESTRA & ORGAN fails on 8 (docs/reviews/MANY-VOICES.md). Give each extra voice a distinct timbre, register and pan from the sound's palette; CLASSIC CHIP's per-voice sounds (Osanna, BWV 232: "creative job… it sounds good") are the model. Owner informed; the fix is not yet asked for.

10. **CAPELLA across the board** (owner 6 Dec, "voice first, then open"). Phase 1 running (Opus, branch claude/capella-voice): make the singers musical, listening page. Phase 2 after his yes: one CAPELLA sound on every piece, soloists/choir chosen on picking it, replacing the CAPELLA / CAPELLA CHOIR / 440 / RECORDED clutter (the Baroque orchestra with choir). It was Mass-only because line-ups are built per Mass movement, singers sing the Mass's words, and memory is limited. Also: **BAROQUE BAND on three-part pieces** (its bass sounds orchestral; should they default to it?), selection screen without the pop-up, a star on every piece plus filters (five difficulty tiers), MORE BACH layout A merged. **6 Dec: the owner chose voice D (restored upper voice + legato into the next consonant + late deeper vibrato), now the default for CAPELLA (D2025); phase 2 done except the audible joins in wide leaps and trills, which stay open.**

11. **Ornaments across the game** (LOW since 5 Dec). The player's ornaments at will (3.81, D1373), TOMITA's trills, the harpsichord's French practice (Couperin, Rameau; Opus judge after a limit reset; not started), his complaint 6 Dec (mordents at a note's start impossible, spins rare, a continued trill takes effort). Written trills are always played.

12. **Study leads' outputs and arrangement ideas** (acted on after the reviews, owner 6 Dec).
   - (a) Legato mechanics, slides mixed with hand-overs ("a priority thing to be analysed"); scoring system as its own project ("a big research and audit"); a quality standard every main-game piece must pass; the revamp of default sounds, tempos and voices with an outside examiner (stars feed it, docs/owner/STARS.md); shake/sway thresholds; tutorial revamp.
   - Lift: family option C built for harpsichord, strings, oboe, organ, piano (branch claude/lift-c-build, D2008); plucked, voices, brass later; chip none (D1969). (b) Ornaments and lift study merged (D1961-D1962). Verdicts verbatim: archive.
   - **Rules review**: he trusts the expert reviewer ("if they did a good job"): check docs/reviews/rules-review-5dec/ is complete and sound, then adopt its proposals.
   - **WTC preludes**: work through them for better arrangements per prelude (BWV 862 first); low/medium, after the instrument project's round.
   - **Hymn layer** (owner 6 Dec): with BEATLES on BWV 684 (hymn in the bass), layering the BEATLES vocals on the bass line "greatly improves the experience". Survey chorale preludes with a cantus firmus; per band sound, which layer suits the hymn; doubling only, never new notes.
   - Release the items waiting for his ear (section 2): a checklist, each needs his yes.

13. **Import and catalogue.** All of Bach: docs/reports/ALL-BACH-PLAN.md (D1502). Batches 3, 4, 4b merged; Dürr catalogue (docs/catalogue; status unverified); OMR trial on BWV 912 (D1890-D1894).
   - **Passions and cantatas** (owner 6 Dec): St John (BWV 245), St Matthew (BWV 244), the best cantatas; choose the movements first and how choruses/arias map to two thumbs (cf. the Mass).
   - **Fugal preludes**: 14 more with a strong signal need a score check (docs/reports/FUGAL-PRELUDES.md; E-flat I/7, BWV 852, first).
   - **Five dances' repeats, skippable** (D1641; 808-4 came off on 28 Dec: Bach wrote its repeats out, with their ornaments; 810-5 on 29 Dec: the print has no repeat signs): bwv807-4, 807-7, 825-3, 829-3, 830-4; the skip exists (MECH.repeat); the source files lack the half boundaries (needs a print, see Parked).
   - **Voice split round 2** (D2011-D2012, on dev): human check owed on 637, 939, 988-29, 944-1 (docs/reviews/VOICE-SPLIT-ROUND2.md). **Voice-count survey fixes**: 25 certain, 13 probable wrong counts (docs/reports/VOICE-COUNT-SURVEY.md, in dev, D2088).
   - **Imported 7 Dec, provisional, MORE tab only** (D2043..6; merger assigns numbers): BWV 999 (Mutopia 60), 1042 and 1047 (Mutopia 29, 1680), all Public Domain; 1014 and 1015 (PDMX 1078041, 1095476, CC0; written a semitone low, read up). To do: compare the ornaments with the print (no second source for any of them). The 1047 trumpet is raised to the clarino's F4-G6 (D2075). Flag: its violone is written at the cello's pitch though it sounds an octave lower (not changed).
   - Blocked: organ BWV 531, 532, 540, 541, 546, 553/557, 564, 569, 572 have no free source. MORE BACH stays behind the ricercar.

14. **Band room and band character picker; "Rate your experience"** (owner 5 Dec). Variant C, the band room, is the basis of the gameplay background (Mizler, claude/band-picker, D1770-D1799); band in the box: all designs rejected, fresh team from docs/briefs/BAND-AVATAR-BRIEF.md; default scenes (BEATLES/ABBEY ROAD rooftop, BERLIN discotheque; techno sounds D1810-D1819). Rating: one optional 1-5 star tap after a piece (Burney, D1740-D1749); the log's owner undecided.

15. **Musical Offering** (owner 6 Dec). (a) **Accidentals**: Canon a 4 has obvious wrong accidentals, likely recurring in BWV 1079 and other canons; investigation running. (b) **Visuals**: design distinctive visual things for each piece; e.g. Canon per tonos, something visible changes as each iteration rises a tone, perhaps the music also speeds up in that one case. Respect: no words or tags in play, no strobe, whole works, no added notes.

## 2. Waiting for the owner's ear

The waiting page (update it when one is decided): https://claude.ai/artifact/WwjUhsuaPW7T52LZ6my2Jz (CLAUDE.md "Waiting for the owner's ear"). Titles; nothing ships on a sound without a yes.
- Atlas LISTEN cuts drum strokes already scheduled before a jump (D2019, claude/atlas-seek-drift, on dev): built, awaiting the owner's ear in Atlas LISTEN.
- Quantz's gesture improvisation page (round after the principles, D1240).
- Full tempo control: today's vs the tempo-following drums/effects, https://claude.ai/artifact/2hnDsCeZQKTVrZzoHsyotN (D1480-D1481).
- The French harpsichord, round two (B2/C ornaments), https://claude.ai/artifact/7npkWpHqChgPpwgkkDy3p8 (D1450-D1452).
- The night's instrument repairs, 8 before/after pairs, https://claude.ai/artifact/FNZCKUfgPeYshyMUUw6W42 (D1405-D1406; revert lines in slide-sound.ts / glenn.ts on a no).
- Free breath B, the oboe and traverso: a new page owed before any change (the band-makes-room page, https://claude.ai/artifact/EbLEr82kV3NLkAUE7QxjSr, got "yes C" for room only).
- CLEAR VOICE (player-distinct page) and Kyrie I's prototype (D1189); engine faults STOP_LAB.smooth and BREATH_LAB.air (https://claude.ai/artifact/KkYgWWymNreQ3PXTcc8ZYs).
- The ten pages of 7 Dec (organ trills, harpsichord strike, classic chip, organ data, Brandenburg 2, orchestra organ, balance, bass refit, duet trills, piano layers): heard and answered 7 Dec, see section 0. Links: docs/owner/ANSWERS-7DEC-2026.md.
- Dances' default tempi (owner 6 Dec): DONE on claude/dance-tempi (D2028), 52 dances at recording pace; a deploy bumps the version.
- Organ works already approved by ear (CU III, Schübler): nothing waits here. Status of ornaments at will: shipped 3.81.

## 3. Parked / paused (the owner's word, with the date)

- **Print access (IMSLP bot check)** is one root blocker: IMSLP's 1739 Clavier-Übung III print and other scans sit behind a bot check; archive.org's BG 3 lacks p. 178.
  - It blocks the dances' repeats (D1641), the CU III open bars (prelude bars 95-110, 676's bar 17 mark and bars 65/102, 684/686/688/689 against the print), the second-witness checks, French Overture licence (831), and any print-reading session.
  - Fix once: a licensed route to the prints or a manual download the owner gives.
- **GUITAR QUARTET**: no longer parked (owner 7 Dec, now GUITAR ENSEMBLE, section 0). Earlier history:
  - The 2 Dec "jumps the queue" is superseded; line-up B with articulation sounded better; distinct guitars still needed (listening page MtajW2shoSnCMbpEKLAJLh is stale)
  - Plan: docs/design/GUITAR-QUARTET-PLAN.md.
- **ACCORDION** until real sampled recordings exist (owner 2 Dec, D1263, D1265); VAUDEVILLE waits on it.
- **Generated voices / "vocaloids"** (owner 4 Dec): paused for tokens; the group GENERATED VOICES (POP CHOIR, DDSP STRINGS +) approved; DDSP out of the picker, SID 64 to the developer view (done 3.81).
  - POP CHOIR live on 38 pieces (3.78, D1365); BEATLES double-tracked and fourth voice need an owner decision.
- **Piano trial** adopted nothing ("go deeper", 6 Dec).
  - **Tilt** parked for research (D1071)
  - **Keyboard suites print reading and the French/English suites** low priority since 1 Dec; organ work halted after CU III ("orgelbuchlein completion is now low priority", 1 Dec).
- **Save settings per piece / recordings**: retired and hidden for now ("put to the wardrobe", 6 Dec; D1977); `src/bench/takes/*` kept; "a band follows the player" mechanic (D1978) not in the game.
- **Multiplayer:** docs/analysis/MULTIPLAYER.md and MULTIPLAYER-LIVE.md; nothing queued until the owner says. **Film and documentary:** Glimpses (D1800), film archive (D1670), Contrapunctus 14 on YouTube (D1644): standing long runs.

## 4. Ideas / low

- **ROCK VOICES** (owner, 6 Dec; ideas/low): a rock-styled vocal sound to mix with bands (e.g. PSYCH + SATB singers; or one or two lead singers plus backing vocals). Sits with SOLO VOICES -> Swingle item.
- **Layering as lift, and layered defaults** (owner, 6 Dec, from Atlas LISTEN): adding a second instrument layer to a voice can serve as the lift on synth sounds, and on many band sounds too. Level-calibrate it so the voice doesn't jump in loudness. Also study layered defaults for thin 2- and 3-part pieces (e.g. Duet 2 on GAME BOY: lead+harmony / bass+wave). It's a sound change, so the owner listens first. Relates to the lift study (D1968/D1969).
  - **Idle instruments** (owner, 6 Dec, a general principle, not only for one sound): when an ensemble sound has more instruments than the piece has voices, the spare ones can be used cleverly. Example: a 2-part piece on JAZZ QUARTET (Duet in G major: vibraphone and bass) leaves the piano free. It could step in to support whichever voice carries the subject, like a backing singer. There are other uses too, beyond lifting subjects; study them. A spare instrument only doubles a voice already in the score: no added notes. The owner listens first. Related: subject-entry emphasis (Ideas), the lift study (D1968/D1969), and the Atlas advanced view (D2007).
- **Three voices, three colours** (owner, 6 Dec): in three-part pieces, give each voice its own registration, as if on separate manuals with the bass on pedals, even when the piece is normally played on one or two manuals. Consider it for the ORGAN default and the HARPSICHORD default (e.g. 8' and 4' choirs, buff stop); not for piano yet. The owner made the same point earlier about the chip synth. A listening page before any default changes.
- **JAZZ QUARTET drummer** (owner, 6 Dec): it still works sometimes, but often wants more variety and sophistication. Improve the drum patterns.
- **Atlas LISTEN feedback box** (owner, 6 Dec, Atlas design): a text box for commentary on pieces as he hears them, plus a button that copies the current set-up (piece, sound, tempo, per-voice mix) so he can paste it into his note. Notes are saved where sessions can read them (artifact shared data) and go into docs/OWNER-IMPRESSIONS.md. Could share its store with the owner's backlog inbox below.
- **Owner's backlog inbox** (owner, 6 Dec): a place where he can drop notes as they come, which pile up without interrupting work and are read in a batch later (when he sends them, or at a quiet moment). Probably a small artifact page with a shared list. Until then he says it in any session, which adds it here.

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
- **Historical accuracy (owner 6 Dec):** "choose what's most historically accurate whenever there is a referential, otherwise choose best." Applied first to organ: trio sonatas B (contrasting manuals, Subbass 16' + Principal 8'), big preludes and fugues B (plenum, Posaune 16', Chorton A=465).
- **Decision numbers** are assigned at merge (docs/decisions/BLOCKS.md; tools/decisions/assign.mjs); a branch writes `Dnew-<branch>-<n>`.
- **How work runs:** CLAUDE.md, first section (one session, one job, this one list).
- **Checked on 6 Dec against SESSIONS/RELEASES/git log:** done and archived: voice split (Spitta), thin textures round 2 and FIGURE RULES (3.86, 3.87), NEW digest (D1721), batch 3, MORE BACH restructure, /add-piece, cello under harp (D1600), Prelude 15 (D1601), POP CHOIR (3.78), AI SOUNDS (GENERATED VOICES), night repairs, ornaments at will (3.81), the organ handoff and organ fugues (3.61).
  - **Status unverified (not found in SESSIONS/RELEASES/git log; kept live or noted above):** the catalogue by Dürr; LISTEN phase 1; "drums on every piece"; the Mass articulation's later steps; Schübler's deploy; the gesture batches 4-5.


**Where the rest lives**

- Everything finished, superseded or handed off, plus the owner's verdict blocks in his words: docs/BACKLOG-ARCHIVE.md ("Archived 6 Dec 2026, backlog rebuild").
- The review that shaped this file: docs/reports/BACKLOG-REVIEW.md.
- The voice-count survey: docs/reports/VOICE-COUNT-SURVEY.md (in dev, D2088).
- The retired coordinator system, for history only: docs/archive/coordinator-era/. Release history: docs/RELEASES.md. Decisions: docs/DECISIONS.md.
- Import plan: docs/reports/ALL-BACH-PLAN.md. Instrument notes: docs/INSTRUMENT-PROJECT.md.
