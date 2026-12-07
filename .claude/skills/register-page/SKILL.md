---
name: register-page
description: Register a listening page or test page you just published for the owner, so his verdicts on it (dropped to Kellner) reach you. Use right after publishing any page the owner will listen to, play or judge.
---
In one Bash call, append one line to the assistant's page list and push it:
`git fetch -q origin claude/assistant-inbox && (git worktree add -qf ../.bus FETCH_HEAD 2>/dev/null || git -C ../.bus reset -q --hard FETCH_HEAD); cd ../.bus && printf -- '- %s · %s · %s · %s · %s\n' "<short name>" "<link>" "<your session id, from get_session>" "$(date +%F)" "<what it asks him>" >> docs/assistant/PAGES.md && git add docs/assistant/PAGES.md && git commit -qm "Page: <short name>" && git push -q origin HEAD:claude/assistant-inbox || (git pull -q --rebase origin claude/assistant-inbox && git push -q origin HEAD:claude/assistant-inbox)`
Then tell him in your report: "Listening? Tell Kellner 'listening to <short name>' first."
