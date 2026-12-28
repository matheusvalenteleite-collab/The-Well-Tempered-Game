# Brief for implicit-rules auditors (WP2 of docs/reviews/REVIEW-PLAN.md)

Read-only. Change no code; write only your own file docs/reviews/implicit/<area>.md. Do not commit.
Goal: find every behaviour in the code that shapes play: what the player must do, what they hear or see, what counts as right or wrong, what is allowed or blocked.
For each one, say whether a decision row chose it (grep `D[0-9]+` comments; `grep -n "^| D123 " docs/decisions/*.md | cut -c1-300`) or whether nobody decided it.
Implicit rules matter most: thresholds, defaults, magic numbers, fallbacks, silent gating.

File format:
1. One-paragraph summary of how this subsystem works for the player.
2. A table with columns: # | behaviour (plain English) | file:line | decision row or "none" | effect on play | suspect?
   - Suspect = it contradicts a stated rule in CLAUDE.md or a decision row, it looks accidental, or it would surprise a keyboard player.
3. "Contradictions": each place where the code differs from a stated rule, with file:line and the rule quoted.
4. "Open questions": what you could not settle from the code.

Be factual and cite file:line for every row; no design advice. Aim at 15-40 rows. The game code is in src/ (play.html entry; src/bench/game/, src/touch/).
Return to the caller at most 5 lines: the file path, the row count, and the three most suspect findings.
