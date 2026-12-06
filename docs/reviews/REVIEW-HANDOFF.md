# Review sub-coordinator: handoff (6 Dec 2026)

Branch: `claude/rules-controls-review`. The plan is in `docs/reviews/REVIEW-PLAN.md`. The coordinator (session_01G74UPEztcbcKAUZ7S5E1eP) merges; report to it in at most 5 lines.

## State
- **WP0 (rules and controls):** done. `RULES-CONTROLS-REVIEW.md`; its §9 revises six verdicts after the foundations. Tap page https://claude.ai/artifact/VzQtqQuTojd9q36HkQNSDa (db collection `verdicts`): **no taps yet** at handoff.
- **WP1-WP4 (foundations):** done. `FOUNDATIONS.md` (F1-F10, one owner question each); the audits are in `implicit/`, the benchmarks in `BENCHMARK-*.md`. Second tap page https://claude.ai/artifact/A2BijsJPbdoW4jfHsgmpaA (collection `verdicts`, 18 lines, six walls; source in the scratchpad, `foundations-page/foundations.html`). Plan page https://claude.ai/artifact/9CmL3AVu7sVPJxtWGKEiGM.
- **Decision rows:** D1938-D1942 written (WP0). D1933-D1937 are reserved for WP5 and unused. A block of ten for WP1/WP4 has been asked of the coordinator (D1951 onward); none written yet. Write rows only for lines the owner accepts.
- **WP5 (instruments):** a Sonnet helper is writing `docs/catalogue/INSTRUMENT-REVIEW.md` on `claude/instrument-review` from that branch's handoff, plus a section on what F3, F4 and F6 change. Next: an instrument tap page (gate D): the plan items, the G2 line-ups and the harpsichord direction. The Atlas columns wait for WP7.
- **WP6 (build):** nothing before the taps. The order is in RULES-CONTROLS-REVIEW §8 and FOUNDATIONS; the three tests (T-WORDS, T-NAMES, T-LISTEN) may be built as soon as they are accepted.
- **WP7 (Atlas spec):** not started. It comes after WP4's taps; a one-screen prototype goes to the owner first. Atlas phase 4 (claude/game-atlas e9749ca0) is held out of dev.

## Facts found that the coordinator should know
- **Players already hear two unapproved sounds:** `mechanics.ts:370-372` defaults bandRoom and freeBreath (D1750-D1751) to on, and nothing turns them off for players. Page 2's line `room` asks the owner about it.
- **Sounds:** they are not gated by tier (lite.ts:244).
- **A breach of the loudness wall:** in the dynamics lesson the band follows touch only on right notes (game/play.ts:406-429).

## Reading the taps
Use ArtifactData, action `list`, collection `verdicts`, on each page's URL. Each doc is `{choice: accept|reject|"", comment, at}`; the doc ids are the line ids in the page source.
