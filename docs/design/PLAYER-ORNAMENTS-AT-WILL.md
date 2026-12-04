# Player ornaments at will (D1396, 4 Dec 2026)

Follows docs/design/PLAYER-ORNAMENTS-FINDINGS.md (Option 1).

## What changed, in plain terms
1. **Earlier recognition.** The reader (`ShakeReader`, `src/touch/free-ornament.ts`) used to wait for the second leg plus a 50 ms rest. With `earlyRead` it names the form at the first turn-back of a quick, steep first leg begun within S of the landing. Mordent = first leg down, Pralltriller/short trill = up (context as before). A third leg still turns it into a trill (the trill then begins with that brief early mordent; accepted).
2. **Again, after a rest.** `ProtoGame.freeRearm` (called each frame in `shakeFrames`): once an ornament has been read and the thumb has rested REARM_MS (60 ms; 120 ms and settled for a trill), the held touch gets a fresh reader at its current place. A second ornament on the same note follows; slides are unblocked.
3. **Short notes.** `freeReadable` and `freeOrnamentParts` need only two quick mordent notes (2 x 40 ms) of room for a mordent or Pralltriller (old rule: 100 ms plus two ornament units). Trill and turn keep a 32nd.
4. **Re-land.** `src/bench/game/reland.ts`: a touch landing on the same note as a recent lift (same thumb side, same cell, within 2.5 s, inside the written span, no other thumb on it) is a silent `reland` touch that may only ornament. Shaken, it sounds the ornament including a fresh main-note start. No DOUBLE or STRAY, no change to verdicts or to `lastOff`; it blocks slides.

## Limits
- The ornament begins at the thumb's first turn-back, about 60-250 ms earlier than before, not at the landing. A landing-time decision (Option 3) is a bigger change.
- Never adds notes beyond the ornament asked for; loudness unchanged.

## Tests
`test/d353-ornaments.test.ts` (early read, plain tap/slow slide stay plain, re-arm, re-land); test 30's "too short" threshold follows the new rule.

## Listening page (D1396)
https://claude.ai/artifact/1sQ3YVHLCLYGqWxX5X5b3N: six Before/After pairs (the first eight notes of the C major fugue, piano, one scripted thumb). Rendered by `tools/touch/listening-session/ornament-ab.cjs` (real game on an offline context; Before on a checkout of the old commit), checked by `ornament-ab-check.cjs`: ornament note counts, a clear fundamental at each written pitch and no silence, no hiss or clipping (above 6 kHz under 5%), After differs from Before where claimed (earlier by ~70 ms; the second ornament only in After), plain clip gets no extra notes, ornament level within 9 dB of the main notes. Masking between lines: N/A (one solo line). All passed. A scripted thumb makes the old build recognise mordents; real hands missed them, so the page shows timing and the re-land only.
