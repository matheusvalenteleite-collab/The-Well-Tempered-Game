## CAPELLA's orchestra: where things stand (Baroque orchestra session, 1 Dec 2026; D1275-D1277)

**What it is now (D1277, `src/touch/sound/capella.ts` CAPELLA_ORCHESTRA; trial, not offered):** ORCHESTRA & ORGAN's own strings
(VSO2 violins, TinySOL viola mf, the Freesound cello; STRING_BOW; its room, send 0.16) with two changes: Bach's own winds on the
wind lines (the flute VSO2's, the oboes and oboes d'amore on ZELENKA's brighter Iowa oboe, ZELENKA's bassoon), each at the loudness
of the string it replaces and lifted 8 dB over 2.5 kHz; and quick notes more detached (music-articulation.ts `short` 0.3, by the
metre; render with `ARTIC=subject,metre,words,short`). Trumpets (BACH BRASS's Iowa non-vibrato), horn and timpani for the trumpet
choruses and the Quoniam. A = 415 (CAPELLA's pitch). Slim: BAND_SLIM (as ORCHESTRA & ORGAN), the orchestra 25 MB of Cum Sancto.

**How it got there.** D1275 (a "period" orchestra: least-vibrato pp strings, swells, a dark straight flute and darkened oboes,
violone 16′, organ on the bass, a wetter church) lost to today's ORCHESTRA & ORGAN by the owner's ear ("the older version actually
had better polyphony … better articulation, its brighter sound helps polyphony"). The diagnosis by measurement (D1276): the dark
winds lost 10-20 dB of 2-5 kHz presence on their lines; the pp strings spoke slower with shallower gaps and carried rumble under
200 Hz; the room was 1.5 times wetter. The lesson: for a sampled orchestra on a phone, "period" clarity comes from articulation
(detached quick notes, real gaps, quick onsets), bright recordings, a dry room and a light bass, never from soft or dark recordings.
A one-change-at-a-time page from A (https://claude.ai/artifact/Fkbr6SgsNnkgSZ5QhAiQ6E) was built; the owner said "choose best",
so each change was kept or dropped by measurement (D1277).

**Measurements (Kyrie I bars 12-16, each line rendered alone; tools in this session's scratchpad, method in D1276/D1277):** against
ORCHESTRA & ORGAN, 2-5 kHz share -9.8 dB against -9.5, centroid 872 Hz against 811, the upper lines heard clear of the others 45% of
the time against 40%, deeper gaps and quicker onsets on every upper line, each line within 1 dB of today's loudness. Cum Sancto
bars 1-20 on a phone: 9 notes cut early with soloists, 69 with the choir (58 of them the choir's extra bass singers, 11 orchestral
doublings, a trumpet note and a timpani ring; never a principal singer, the continuo or a bass-line note).

**Unused, kept:** the VSCO non-vibrato violone and flute sets (capViolone, capFluteNV; D1275), `Patch.sub` (a line an octave below),
the wind-art rows baroqueFlute/Bassoon/Trumpet/Horn.

**2 Dec night (D1278):** the owner liked page 3 ("i like it! cool!"). The orchestra's line-up for every movement of the Mass is in
`src/touch/sound/capella-seats.ts` (`capellaPieces`, the one source presets.ts reads; CAPELLA 2 builds the singers on it): Bach's
instrument on every line and every colla parte doubling, trumpets and timpani, the Quoniam's horn and bassoons, the arias' obbligati,
the Domine Deus's continuo pizzicato (to check against the Dresden parts), soloists in the arias on both sounds. Measured on a phone,
every movement: no singer's or continuo's note ever cut. Memory: the continuo cello, violins, viola, flute and trumpets on CAPELLA's own
copies of their sets kept to their looped length (capCello, capVln, capVla, capFl, capTpt; the same sound, -102 dB); the biggest
chorus Et in terra pax 60.5/61.3 MB, the rest at or under ~60. Test: test/d1278-capella-seats.test.ts.

**2 Dec, after the owner's "artificial, robotic, digital" (D1316-D1317):** the A/B/C ceiling page,
https://claude.ai/artifact/ENbk3sHu388qmxUM4b7dQx (answers in its db: `answers/<kyrie|gloria|domine|crucifixus>` → best, why).
B's engine is on capella-wip and inert unless a patch sets it (`ensemble`, `humanize`, `phrase` in patch-types.ts; band-phrase.ts);
C's renderer is `tools/playback/capella/offline_render.py` (VSCO 2 CE full; the docstring says exactly what it does). Scratch renders
were in /tmp and are gone with the container; re-render with render.cjs (PRE must call `loadCapellaReadings()`, restart vite first).
A finding from C worth testing whatever wins: the game's articulation detaches nearly every note; a more legato reading of the
long-note lines may matter as much as the samples.

**2 Dec, the recorded Gloria (D1312, D1318-D1319; the owner chose C):** CAPELLA · RECORDED (`capellaRec`) on bwv232-04 only. How to
remake the band's files (after a change to the notes, the articulation or the mix):
1. The notes: `render.cjs` with `LIST` = [["capellaRec","bwv232-04",true]], `NOTES=1 STEP=<slow|default|fast> MUTE=9,10,11,12,13
   MAXS=400 MIX=computer TUNING=1 DRUMS=none`, PRE loading the CAPELLA readings (`loadCapellaReadings`), into a log dir; and at
   `STEP=default` each orchestral voice alone (MUTE every other) into a per-voice log dir (the levels). Render from a separate worktree:
   an edit in the tree reloads vite mid-render.
2. The singers: CAPELLA 2's stems (claude/capella2-gloria-stems, D1313: FLAC, 48 kHz, 0.5 s before tick 0, dry).
3. `python3 -I tools/playback/capella/recorded_band.py stems <VSCO-2-CE> <log> <logv> <stems>` then `... mix <St Nicolaes IR>
   <stems> <singers> <log> public/recorded/bwv232-04`, and copy each step's `len` from index.json into recorded-band.ts
   RECORDED_BANDS.seconds (the test checks them).
The sync check: `render.cjs REC=1 STEP=default SR=48000` renders the game playing the recording (compare its onsets with the live band's).
A recorded band on another piece: its files the same way, a RECORDED_BANDS row and capella-sounds.ts RECORDED_PIECES.

**Next:**
1. The owner's verdict on CAPELLA's morning page (CAPELLA 2's: Gloria, Et resurrexit, Qui sedes, Domine Deus, Credo, Quoniam).
2. The line-up by piece for Bach's other vocal and orchestral works: the cantatas, the Passions, the Magnificat, the orchestral
   suites, the Brandenburgs. CAPELLA's seats are per piece (presets.ts capellaPreset `pieces`, the singers session's file); the
   orchestra's patches cover strings, flutes, oboes, oboes d'amore, bassoon, trumpets, horn and timpani. Missing: recorders, oboe da
   caccia, violino piccolo, viola da gamba, lute, harpsichord continuo for the secular works (the game's own harpsichord can serve),
   and the Brandenburgs' solo instruments. The rule from D1277 applies: bright, quick-speaking recordings; measure each line against
   today's sound before the owner listens.
3. Memory: the singers' vowel sets (78 MB) are what keeps CAPELLA over D1274's ~60 MB.
