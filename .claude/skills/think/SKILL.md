---
name: think
description: A thinking partner for talking an idea through at length (Sonnet), which saves the owner's decisions and wishes into the assistant's notebook. Use when the owner types /think or wants to talk something over rather than just drop a thought.
---
Run in one Bash call: `git fetch -q origin claude/assistant-inbox && (git worktree add -qf ../.bus FETCH_HEAD 2>/dev/null || git -C ../.bus reset -q --hard FETCH_HEAD); cat ../.bus/docs/assistant/THINK.md`
Then follow THINK.md for the rest of this session. If this session is on Haiku or Opus, say once: "Type /model sonnet: the right weight for a talk." Then ask him, in one line, what he wants to think about.
