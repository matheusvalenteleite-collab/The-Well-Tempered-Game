# POP CHOIR thumbs prototype (D1343; research, the game does not use it)

The page https://claude.ai/artifact/R6jbpjYDuwdbZY2ooH6Dhm: Fugue I/1 bars 1-10, all four lines prepared (Saiun `reiru_core`,
Mimosa `mimosa_core`, Luther `luther_core`, Tiger `tiger_royal`; UFR pack), and three ways the player's prepared line answers the
thumbs (A keeps its place, B follows the thumb, C waits and never skips). `index.html` is the page; `notes.json` the note times in
the recordings' own seconds (bar 1 at 0.6 s).

The audio is not committed (the singers' terms). To rebuild it:
1. `npx vite --port 5300`, then `node tools/research/singers/dump.cjs f1.json wtc1f01`; SLOW = every `secAt` divided by 0.75.
2. Per voice and tempo: `python3 -I tools/research/singers/ds_any.py f1.json "<UFR pack>/Millefeuille_Saiun" 0 1 10 s-def.wav spk=reiru_core syl=pop temper=equal a=440`
   (alto 1 Mimosa `mimosa_core`, tenor 2 Luther `luther_core`, bass 3 TGM_TIGER `tiger_royal`).
3. Level each to the same voiced RMS, trim to the end of bar 10 + 1.5 s, mono MP3 112 kb/s named `<s|a|t|b>-<def|slow>.mp3`.
