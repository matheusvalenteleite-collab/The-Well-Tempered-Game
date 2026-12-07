---
name: assistant-check
description: Check that the owner's assistant (Kellner, the sorter, the watchdog, the books) is running, and restart the sorter if it stopped. Use on /assistant-check, "is the assistant working", or "restart the sorter".
---
Run in one Bash call: `git fetch -q origin claude/assistant-inbox && (git worktree add -qf ../.bus FETCH_HEAD 2>/dev/null || git -C ../.bus reset -q --hard FETCH_HEAD); cat ../.bus/docs/assistant/CHECK.md` and follow it. For "restart the sorter", follow ../.bus/docs/assistant/ROTATE.md steps 1, 2 and 4.
