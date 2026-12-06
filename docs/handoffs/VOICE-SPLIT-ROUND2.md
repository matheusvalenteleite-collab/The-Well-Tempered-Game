# Handoff: voice split round 2 (6 Dec 2026)

Done and on dev (f6b6a03c, 56e15907): triage (docs/reviews/VOICE-SPLIT-ROUND2.md); BWV 998 needs no split (D2012); suite 827-6 split by the suite route; 637, 939, 902-2, 988-29 re-split by line with the new tool (D2011: tools/touch/voice-resplit.ts, config voice-resplit.json, baked codes in voice-resplit/<id>.json); BWV 998 Fugue default tempo 105 (D2033, renumbered by the merger).

Left: 931 and 895-1 (not split, low priority); human ears on 637, 939, 988-29 and 944-1 (band-only notes above ~3%, or hand-overs); 721 stays as first built (the re-split misplaced its chorale).

To split another piece: add it to voice-resplit.json, `node tools/touch/voice-resplit.ts <id>` (checks the note multiset is identical), rebuild more-bach (`node tools/touch/more-bach.ts`), rebake `node tools/touch/voice-ease.ts` and `node tools/touch/octaves/seats.ts`, then update the totals in test/d640-all-pieces and the lists in d363 and d952.
