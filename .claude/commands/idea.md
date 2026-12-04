---
description: Drop a thought for the coordinator (filed, one-line reply)
argument-hint: your thought, in any words
---
The owner dropped this thought: $ARGUMENTS

Do not read any file. Decide: area (Pieces, Sounds, Gestures, Display, Listening, Site, Process), priority (his words, else
your guess), and whether it is several thoughts (one line each). Append one line per thought to the end of
`docs/coordinator/INBOX.md`: `- <today YYYY-MM-DD> · <area> · <priority> · <his words>` (use Bash `>>`, not a read). If it is
really a question, answer it (send `reader` if you need facts) and mark the line ` · answered`. If he says "now" / "do it", follow
`/now` instead. Then `git add docs/coordinator/INBOX.md`, commit (one line + the session's attribution lines),
`git fetch origin claude/wtc-touchscreen-game-pzwxs4 && git merge --no-edit FETCH_HEAD && git push`.

Reply in ONE line: "Filed: <area>, <priority>. Nothing started." If the thought is too vague to act on later, ask ONE short
question instead and file it after his answer.
