# /digest: Tureck handles Kellner's digest (Opus coordinator) — one turn

1. One Bash call: `git fetch -q origin claude/assistant-inbox && git worktree add -qf ../.bus FETCH_HEAD 2>/dev/null; cd ../.bus && git reset -q --hard FETCH_HEAD && sed -n 1,16p docs/assistant/STATE.md && awk '/^## /{s=$0} END{}1' docs/assistant/DIGEST-tureck.md | tail -40 && cat docs/assistant/ACK-tureck.md | tail -20`
   (items in the digest not yet in ACK-tureck.md are yours; if you were just made coordinator, write `tureck: <your session id>` in IDS.md).
2. Handle every new item in this turn, by its tag: NOW and BUG first (a live-site break: fix it via a worker now, tell him
   after); VERDICT: record it against its page/session (PAGES.md), act per your brief; DECISION: carry it out or brief it;
   Q: answer it yourself if a small read answers it; OPUS: never start one: put it on his tap card with model and cost,
   in his reset order; IDEA/FILED TO BACKLOG: overrule the sorter where it misjudged.
3. One message to him (COORDINATOR §6: lead with what needs him; tap card for every open choice).
4. One Bash call: append `- <id> taken|done · <4 words>` per item to docs/assistant/ACK-tureck.md, commit "Ack: <n>", push
   to claude/assistant-inbox (pull --rebase on rejection). Never re-capture a digest item into INBOX.
