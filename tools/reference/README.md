# The safety net (docs/CLEAN-VERSION-PLAN.md, step 1)

It answers one question: did this change alter any sound or screen? It records a fixed set from two checkouts on the same machine and compares them.

- **The mark:** branch `claude/mark-clean-start-2026-12-28`, commit `de16a988`, version WTC 3.90. Never push to it or delete it. (A git tag was tried first; sessions may not push tags.)
- **Sounds:** every sound of the picker and ten pieces on their own opening sound, ten seconds each, player and band together (`jobs.cjs`).
- **Screens:** the collections, a piece card, the MORE BACH families, CHORALES, settings, how to play and what's new, at 932x430 and 667x375 (`screens.cjs`).
- **Backdrops:** every piece's stage at four moments and in QUIET (`tools/refactor/stage-hash.cjs`).

```
git fetch origin claude/mark-clean-start-2026-12-28
git worktree add /tmp/mark origin/claude/mark-clean-start-2026-12-28 && ln -s "$PWD/node_modules" /tmp/mark/node_modules
tools/reference/record.sh /tmp/mark /tmp/ref 5321
tools/reference/record.sh .         /tmp/now 5322
python3 tools/reference/compare.py /tmp/ref /tmp/now
```

About a minute and a half per recording. The last line says SAME or DIFFERENT, and each difference is named. The recordings are not kept in the project: another browser version could shift them slightly, so both sides are always recorded together. After an intended, approved change, compare with the commit just before it.

**What it does not cover:** anything after the first ten seconds of a piece, the moving play screen (use `tools/touch/thumb-reach.cjs`), drums, a real phone, and pieces outside the list. `npm run test:full` covers the notes of every piece.
