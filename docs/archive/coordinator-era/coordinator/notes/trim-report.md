# Trim report (4 Dec 2026). Tokens = bytes/3.5

| File | before | after |
|---|---|---|
| CLAUDE.md | 12,573 B (~3,600 tok) | 6,978 B (~2,000 tok) |
| docs/BACKLOG.md | 91,232 B (852 lines, ~26k tok) | 53,192 B (443 lines, ~15k tok); 38 KB in BACKLOG-ARCHIVE.md |
| docs/INSTRUMENT-PROJECT.md | 68,562 B (~19.6k tok) | 38,038 B (~10.9k tok); handoffs in docs/instrument/ (7 files) |
| Full test run, piped | 18,584 lines | 7 lines (failures plus "tests: N run, N passed, N failed") |

Moved: Released-and-pending → docs/RELEASES.md; D-number blocks → docs/decisions/BLOCKS.md (linked from DECISIONS.md, because test/decisions-index requires every file there to be linked); MORNING.md and OVERNIGHT-2026-10-09.md → docs/archive/ (nothing in src/tools/test cited them; docs/HANDOFF.md pointer updated). .rgignore added (ripgrep only; tests unaffected, full tier 2,235/2,235).

Left in place:
- BACKLOG is ~58% of its old size, not half. I archived the sections the audit named that are plainly done (organ/Orgelbüchlein through REPEAT, strings glide, PSYCH released, Code audit phase 2, everything from "Paused 23 Nov" to the end). The live "Keyboard suites rulings" and "Instrument gestures by batches" sections stay, because they are not marked done; shortening them needs someone who knows what shipped.
- docs/SESSIONS.md cites no moved text, so no change.
- Test log is in a pipe only; in a terminal or with `--test-reporter` given, the old output is unchanged. Exit codes unchanged.
- `npm ci` was needed first (a fresh container has no node_modules); a run without it gives 55 false failures.
