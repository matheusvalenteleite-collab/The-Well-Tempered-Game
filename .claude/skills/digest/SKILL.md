---
name: digest
description: The coordinator handles the batch of the owner's thoughts that the assistant's sorter released to it ("Digest from Kellner"). Use when a message says "Digest from Kellner" or "/digest".
---
Run in one Bash call: `git fetch -q origin claude/assistant-inbox && (git worktree add -qf ../.bus FETCH_HEAD 2>/dev/null || git -C ../.bus reset -q --hard FETCH_HEAD); cat ../.bus/docs/assistant/DIGEST.md` and follow it, all in this turn.
