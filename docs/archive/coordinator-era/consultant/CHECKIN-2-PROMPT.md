# Check-in 2: the owner's joker answered, and the rewritten prompt (consultant, 4 Dec)

This replaces the coordinator's draft (CHECKIN-2-BRIEF.md). It keeps the draft's good parts and fixes three things: the draft's main raw source is a file that does not exist outside the coordinator's own container; it has no standard decided before looking; and it never asks whether the coordinator is worth what it costs.

## The joker's four questions, answered

**1. What a top professional would do that you didn't ask for**
- **Decide what "good" means before reading anything.** For example: "a relay is faithful if every requirement in your words reaches the session, and nothing the coordinator added is presented as yours." Otherwise the review is only an impression.
- **Check both directions.** Your words go down to the sessions and their reports come back up to you. The upward direction matters more, because you cannot check it yourself.
- **Find the cause of each failure and a fix that makes it impossible to recur**, such as a check or a template, never "be more careful".
- **Ask the real question:** is the coordinator worth what it costs, compared with you talking to one working session directly?

**2. The rawest material, instead of what has been digested for you**
- **Your own typed words, with times, from the coordinator's transcript** (`list_events` on session_01BWv9XCKnvNuHd7zZ18dTcY). This replaces RELAY-LOG.md: the coordinator wrote that log itself, it has 5 rows, and it marks itself "omitted nothing of substance".
- **Each child session's first message, word for word, and its last reply.**
- **The system's own meter for each session** (`get_session`): tokens, cost, the model asked for and the model that actually ran.
- **Your readings of the usage meter, with times** (USAGE-LOG.md), laid against when each session ran.
- **Your next message after each report.** A correction or a repeat ("I don't remember reading…", "that is not the job") is the plainest evidence of a misunderstanding.

**3. Methods and tools**
- **A requirements table.** Cut each of your instructions into single requirements. Mark each one KEPT, DROPPED, CHANGED or ADDED, with both sides quoted.
- **A correction count:** how many of your messages had to correct or repeat something. One number, followed over time.
- **One timeline** of your messages, sessions and usage readings, to find what caused each jump in usage.
- **Cost per useful result:** dollars per report or change that you actually accepted.
- **Root cause for each failure, then a mechanical fix.**
- **A trap test:** three made-up messages sent to a throwaway copy of the coordinator.

**4. What, other than you or me, shows the result is right**
- **The system's own numbers and transcripts**, quoted with session ids, so anyone can re-check them.
- **A blind second reader:** a cheap model gets the same pairs (your words, the brief sent) with no labels. Its marks are compared with mine, and any disagreement is shown.
- **A forecast checked later.** The report predicts something measurable, for example "with fix X, the correction count and the cost per job fall by the next check-in". The next check-in tests it.
- **Your two-minute spot check:** five relays side by side, your words on the left and what was sent on the right.

## The rewritten prompt

> **Consultant check-in 2 (Opus 5.5, read-only except docs/consultant/).** Judge how Claude is used in this project, never the game's musical decisions. Read docs/consultant/ROLE.md and docs/coordinator/JOKER.md.
>
> **Scope: deep, not wide.** Every instruction the owner gave the coordinator on 4 Dec that went to another session, and every report that came back to him. Nothing earlier.
>
> **Before reading, write down the standards** (keep them to 5 lines) for: a faithful relay down, a faithful report up, a right-sized model choice, and a file kept current.
>
> **Raw material only.** Use:
> - his words from `list_events` on the coordinator session (kinds `user`; skip tool results);
> - each child's first message and last reply;
> - `get_session` usage for every child;
> - USAGE-LOG times;
> - `git log`.
>
> The coordinator's own notes (RELAY-LOG, HANDOFF, cover notes) are what is being checked, not evidence.
>
> **Produce:**
> 1. A requirements table, with both sides quoted, for every relay down and every report up.
> 2. A correction count: his messages that corrected or repeated something, each quoted.
> 3. A timeline of sessions against usage readings, naming what caused each jump.
> 4. For each session: the model asked for and the model served, cost, the outcome, and whether a cheaper model would have done.
> 5. For each failure, its root cause and a mechanical fix.
> 6. A plain verdict: is the coordinator worth its cost, compared with him talking to one working session?
>
> **Check yourself:** have a Haiku 5.5 helper mark the same relay pairs blind. Report the agreement and every disagreement. State one forecast that the next check-in can test.
>
> **Output:** docs/consultant/CHECKIN-2.md.
> - Cover note: at most 8 plain lines, leading with what he must decide.
> - Five relays side by side for his spot check.
> - Then the evidence.
>
> Commit to the dev branch: fetch and merge first, never force. Say the token cost. At most three extra points (joker rule 5).
