## CAPELLA's singers: where things stand (Baroque singers session, 1-2 Dec 2026; D1270-D1274)

**What exists** (all on dev; a listening-page PROTOTYPE, not offered: `presets.ts` PROTOTYPES, which the every-sound test sweeps leave out):
CAPELLA (soloists), CAPELLA CHOIR (three to a part), CAPELLA 440 (comparison) for Kyrie I (`bwv232-01`) and Cum Sancto (`bwv232-12`)
(`capellaPreset`, the seats; the orchestra's patches are the Baroque orchestra session's, `capella.ts` CAPELLA_ORCHESTRA).
- The words: `src/touch/vox.ts` (German Latin read into vowel, onset, coda), `src/touch/sung.ts` (Play.sung per note: syllable,
  first/last, breath; the phrase's shape PHRASE; `pieceVowels`), `src/touch/chip/vox-cons.ts` (consonants and breath around the
  vowel; the unvoiced from the singer's recorded cuts, `chip/vox-cons-load.ts`, `vox-cons-data.ts`), the vowel set chosen in
  `chip/voice-note.ts` (SampledInstrument.vowels), the choir's twins there too (Patch.vox.section), runs as one tone in
  `bench/game/step.ts` (`voxRun`, VOX_RUN; Play.steps/dips), the run's vibrato and fall in `chip/sampled-note.ts`.
- Recordings: `public/samples/voxSop_a` … `voxBas_u` (VocalSet f7, f8, m3, m8 on five vowels; 16 extremes from other singers,
  `tools/playback/vocalset/build_vowels.py`, `build_fill.py`); `voxCons_S/A/T/B` (`build_cons.py`, `cons-table.json`).
- Renders: `tools/touch/listening-session/render.cjs` with TUNING=1 DRUMS=none MIX=phone|computer MUTE=instruments UNSET SETS;
  articulation C = READING=docs/wtc/readings/mass/<piece>-words.json ARTIC=subject,metre,words (Cum Sancto's by `mass-print.py`).
  **Restart vite before every render batch** (a stale module renders a fallback sound silently).
- Pages: 1 https://claude.ai/artifact/V4siGzCXW5qSZL2nDoXWjK (the owner: "definitely in the right direction … far way to go"),
  2 https://claude.ai/artifact/XUtjbAfeMEhraFJzy5uHUM (singers round 2; judge the singers only: the orchestra under them is being
  redone by the orchestra session, D1276).
- Rulings: D1271 phrasing for the band's singers only; D1272 soloists and choir both, A = 415 default and today's pitch by TUNING;
  D1274 memory ceiling about 60 MB for CAPELLA, three conditions (loads only when chosen; the figure on each page; not shipped until
  a whole big chorus has run on the owner's iPhone); D1253 (coordinator) the non-commercial choir datasets usable, credited.
- Measured memory (budget.ts, phone): about 89 MB Kyrie I, 112 MB Cum Sancto slimmed; the singers' vowels 60-75 MB of it.

**Done since (2 Dec):** real consonants, measured vibrato, CAPELLA CHOIR on real sections (Choral Singing Dataset; `voxChoir*`, SampledInstrument.fallback to the soloist), memory to the ceiling (16 kHz, 2.3 s), page 3 https://claude.ai/artifact/RLRyDeXYL9dDChK5BnBq1H (with the orchestra session's D1277; ARTIC adds `short`).

**The iPhone trial (D1274), on dev from 2 Dec:** the developer view's SETTINGS › CAPELLA (TRIAL), OFF by default, unlocked devices
only (`src/bench/capella-trial.ts`, replaced by capella-sounds.ts in D1310; SoundFold's `extra`): ON, MORE BACH › MASS IN B MINOR › KYRIE I and CUM SANCTO offer
CAPELLA (TRIAL) and CAPELLA CHOIR (TRIAL) in ⚙ SOUND. CAPELLA ships to players only after a whole big chorus has run on the owner's
iPhone without a crash or reload. **This session paused here (2 Dec, its context long).**

**Night of 2-3 Dec (CAPELLA 2 session, D1305-D1308):** the owner on page 3 and the trial: "i like it! cool! but make the voices a little bit more front in the mix … just a touch" → D1305 (singers +1.2 dB, a presence lift on the vowel, drier send; live in 3.70's trial). The whole Mass: the orchestra session's line-up by movement (capella-seats.ts, D1278) with the trial switch on all 27 pieces and CAPELLA CHOIR's fallback by vowel (D1306; worst Et in terra pax 60.5 / 61.3 MB); the arias' soloists lifted to the choruses' margin, the continuo with them for D645 (D1307); the player's own line sings the words and the push bends its vowel (D1308, vox-bend.ts; render.cjs PLAYER=, BEND=1). Page 4: https://claude.ai/artifact/TLZBUhmgq55xYXwviBa2pM (voices forward before/after; Gloria, Et resurrexit, Credo on both sounds, Qui sedes, Domine Deus, Quoniam; the player's sung alto plain and bent). Not yet: the printed marks (mass-print.py readings) for movements other than 01 and 12; a default soloists/choir by movement for players.

**D1309 (same night, the coordinator's job):** the printed marks for every remaining movement: `mass-print-all.py` (the same kuwitt-and-CCARH agreement as mass-print.py, generalised; reproduces 01 and 12 exactly; CCARH fetched for the run from bitbucket.org/musedata/bach `bg/vocal/0232/stage2`, sparse clone, not kept) wrote docs/wtc/readings/mass/<id>-print/-words.json for all 25 others; `capella-readings.cjs` packs them into data/touch/capella-readings.json, which the game fetches only for CAPELLA's sounds and plays only on them, with the band's articulation by the music (subject, metre, words, short 0.3) for the 27 movements on those sounds. Weak spots: the Gloria (kuwitt has 4 of the print's 424 slurs: the words rule alone there) and the Pleni (11 of 75); Et in terra pax 357 of ~460 (some lines matched to a doubling part's CCARH file, so fewer agreements, never a wrong mark).

**Handoff (paused 3 Dec, waiting for the owner's verdict on page 4).** Live in the trial (3.71): D1305-D1308; D1309 on dev, not yet deployed. The page's questions: the amount of "forward"; each new movement; soloists or choir in the choruses; the player's sung line and the bend. Then: a default soloists/choir per movement for players; D1274's last condition (a whole big chorus on the owner's iPhone without a crash or reload); the cantatas and Passions (the orchestra session's list). Tools: render.cjs PLAYER=<voice> BEND=1 (the player's line), MUTE with explicit indices for pieces without `families` (MUTE=instruments mutes everything there); measure balances only where the singers sing (the scratchpad's pair.py method: K-weighted blocks gated by the singers' own). D1310-D1314 free.

**D1310 (3 Dec, the owner: "Add Capella as an instrument already"):** no more switch: MORE BACH › MASS IN B MINOR › any movement › SOUND › CAPELLA or CAPELLA CHOIR, for every player (src/bench/capella-sounds.ts). The Mass's default sound unchanged. **D1311 (the coordinator):** D1310 shipped a bug: sound.ts `playerSound` keeps only PRESETS ids and turned CAPELLA into CLASSIC CHIP; `offered` now admits the two (test d1311). Lesson: when a sound leaves PROTOTYPES for players, check it survives playerSound/soundFor, not only the picker. This session's next number: D1312.

**D1320-D1322 (2 Dec, research): singers rendered in advance.** A free neural voice (DiffSinger, "Chiaki", Ecclesiastical Latin) sang Kyrie I's Soprano I from the game's own score on this container's CPU; routes ranked in docs/research/SINGERS-ROUTES.md; page https://claude.ai/artifact/1txLWTQ4M5qrP2mCaBbei9 (today's CAPELLA soprano against it). The owner: "a thousand times more" like a person, but pop; page 2 (D1323) https://claude.ai/artifact/UV6B6bXWzhjqtv6kb7RLrU casts a free AI choir (UFR pack); voice conversion blocked twice (D1322, D1324). Round 3 (in D1323): POP CHOIR, SWINGLE and a Baroque setting of the AI choir, and every free singer found: https://claude.ai/artifact/Qm31exBAAaegCKxQTxQ5HX (docs/research/SINGERS-ROUTES.md); POP CHOIR in the game waits for the owner's go-ahead.

**Next, in order:** the owner's verdict on page 3 and on the iPhone trial; the player's own line singing the words (play.ts: Play.sung for the player's notes) with the vowel bent by a gesture
(push/sway: toward o-u darker, e-i brighter, crossfading to the neighbour vowel's recording; consonants and words untouched); a
default by piece (choir in the big choruses, soloists in arias); then the other movements and cantatas.
