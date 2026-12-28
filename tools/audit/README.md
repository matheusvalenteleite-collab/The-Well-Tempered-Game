# The audit's measuring tools (28 Dec 2026)

They only read and measure. Step 8 of docs/CLEAN-VERSION-PLAN.md runs them again and compares with docs/audits/CLEAN-AUDIT.md. Run from the repository root; write results to a scratch folder, never into the repository.

| Tool | What it answers | How |
|---|---|---|
| `pieces.ts` | Every piece: title, source, licence, voices, opening sound, odd bars, duplicate or overlapping notes | `node tools/audit/pieces.ts out.json` |
| `play.ts` | Does every piece start, end and strike its notes (on a silent stand-in instrument) | `node tools/audit/play.ts out0.json 0 4` (part 0 of 4) |
| `ends.ts`, `last.ts` | Last chord off the tonic; suite bars in the game against the source (needs a list of the sources; read the script first) | `node tools/audit/ends.ts` |
| `reach.cjs` | Which program files each page uses | `node tools/audit/reach.cjs` |
| `voices-alone.cjs` + `.py` | Every sound, each voice alone: silent, wrong pitch, clipping, level | needs the dev server; arguments: port, output folder, part, parts |
| `mix.cjs` + `mix.py` | Is any voice covered by the others | needs the dev server and a folder `mix/` in the current folder |

`mix.py` measures how much of a voice's own strong frequency bands stands clear of all the other voices together. Its check on itself: the same voices turned down by 12 and 20 dB must score clearly lower (88% as they are, 51%, 34%). It measures audibility in the mix, not whether an ear tells two similar instruments apart.
