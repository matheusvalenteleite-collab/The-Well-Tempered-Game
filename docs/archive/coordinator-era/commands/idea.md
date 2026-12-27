---
description: Drop a thought for the coordinator (filed, one-line reply)
argument-hint: your thought, in any words
---
The owner dropped this thought: $ARGUMENTS

Do not read any file. Decide: area (Pieces, Sounds, Gestures, Display, Listening, Site, Process), priority (his words, else
your guess), and whether it is several thoughts (one line each). If it is really a question, answer it instead (send `reader`
if you need facts). If he says "now" / "do it", follow `now.md` instead. If it is too vague to act on later, ask ONE short
question and file it after his answer.

Otherwise save it in **exactly ONE Bash call** (each extra step re-reads your whole conversation; this is the cost of a
capture), with one `printf` line per thought:
```
cd "$(git rev-parse --show-toplevel)" && printf '%s\n' '- <YYYY-MM-DD> · <area> · <priority> · <his words>' >> docs/coordinator/INBOX.md && git add docs/coordinator/INBOX.md && git commit -qm "INBOX: <3-6 words>" -m "<the session's attribution lines>" && git fetch -q origin claude/wtc-touchscreen-game-pzwxs4 && git merge -q --no-edit FETCH_HEAD && git push -q origin HEAD:claude/wtc-touchscreen-game-pzwxs4
```
Then reply in ONE line: "Filed: <area>, <priority>. Nothing started."
