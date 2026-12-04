# 01: What exists (Phase 1)

Two readers (Sonnet) wrote the detail; this page is the index and the lead's own checks.

- **01a-popchoir-and-ddspyou.md**: POP CHOIR's whole pipeline (registration, stems, the live mix, the prepared player line, every fallback: practice speeds, muted voices, LISTEN, takes, loading, failed files), the DDSP STRINGS + YOU precedent, every file that names `ddspYou` (the **cost of a new sound**: about 15 source files, 2 tests edited, 1 new test, an audition clip), and the D1311 trap.
- **01b-vocal-candidates.md**: every live vocal candidate (CAPELLA's singer, SOLO VOICES, VOCAL SYNTH, TOMITA, the sampled "aah" choirs, the AI route), their code, assets, ranges, gestures, licences, and the owner's words, quoted and dated.

## The lead's own checks

### A bug in the live game: DDSP STRINGS + YOU does not play the player's line live (READ, confirmed)
- `src/bench/BenchApp.tsx:861`: `if (!ls && isStems(buf) && buf.skip !== null) g.prepLine = new PreparedLine(ch, buf, buf.skip);` creates the prepared (recorded) player line for **any** set of stems with a player, whatever the sound.
- `recordedUrl` (`src/bench/game/recorded-band.ts:111-121`) returns the same `.stems` url, with `v<k>`, for `ddspYou` as for `ddspStrings` (the piece's `also`), so `buf.skip` is the player's line.
- `src/bench/game/play.ts:199-218`: with `self.prepLine` set, a right note plays the recording's slice and nothing else; the live STRING CONSORT path never runs.
- The function that tells the two apart, `preparedUrl` (`recorded-band.ts:133-138`, `r.sound !== sound` → null), is used only by `test/d1376-ddsp-strings.test.ts:60`, so the test passes while the game does the other thing.
- **Result:** once Fugue I/2's files have loaded at SLOW, NORMAL or FAST, DDSP STRINGS + YOU sounds the same as DDSP STRINGS. The live string is heard only while files load or at a practice speed. Since WTC 3.77 (D1376) the owner has never heard the precedent as it was meant to be. It was not run in a browser here (an analysis); the fix is one condition (`bandFor(id, sound)?.sound === sound`, the logic `preparedUrl` already has) plus a test that drives the gate. **The POP CHOIR + YOU build's first step must fix it**, or the new sound would have the same fault.

### D1377 has no row of its own (READ)
`grep -rn D1377 docs/ src/` finds it only inside D1376's text ("**Level (D1377):** …"). The level lesson is: POP CHOIR's files are made at -16.5 LUFS; SOLO VOICES' live singers on the same fugue play at -21.5; DDSP's band was rebuilt at STRING CONSORT's own level (-25.7) so the live line sat in it. No measurement of the live line against the band is stored (01a §2.2).

### Sizes (MEASURED)
`du -sh public public/recorded public/recorded/popchoir public/samples` → 564 M, 278 M, 145 M, 185 M. POP CHOIR's Fugue I/1 is 3.5 M (12 Opus files).
