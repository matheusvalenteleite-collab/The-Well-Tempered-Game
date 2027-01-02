# SPEC D1961: retract "re-land" (every ornament is made on a held note)

**Ruling (owner, 6 Dec, via the coordinator, verbatim):** "i approve changes which do not allow for lifting off the thumb and doing another ornament on the note. all ornaments including new ones have to be done on a note which is held."

**Decision row (add to docs/decisions/D1900-D1999.md on dev):**
| D1961 | 6 Dec 2026 (owner; ornaments + lift study). **Every ornament is made on a held note; a lift never makes one.** D1396's early read, re-arm after a rest (on the same held note) and squeeze on short notes stay; its "re-land" (let go, land again on the still-sounding note, shake: a fresh ornament) is retracted. A thumb landing again on a note it just let go sounds nothing and is not counted a stray (as under D1396, minus the ornament). Standing rule for all new ornament mechanics (study WP9: O3 proposals P1-P5 all act on a held note). Code: src/bench/game/reland.ts `relandStart`; test/d353-ornaments.test.ts. |

**Code change (one function, plus a test and a tool):**
1. `src/bench/game/reland.ts`, `relandStart`: keep taking the touch (so a re-landed thumb is still silent and not a STRAY), but give it no reader: drop the `h.free = { r: self.freeReader(...) ...}` line and the `freeReadable` check, and leave `h.reland = true` with `h.free` undefined, so `freeShake` never reads it. Update the doc comment to D1961. (Rest of the code needs no change: `ornaments.ts:63` and `:113` only act when a reader exists; `touch-input.ts:241` already returns early for `h.reland`, which now just keeps the touch silent.)
   - Alternative if the builder prefers less: delete the call at `src/bench/game/touch-input.ts:138`; then a re-land becomes a STRAY as before D1396. Not recommended (a player re-touching a sounding note would be marked wrong for something harmless).
2. `test/d353-ornaments.test.ts` (~line 495-517, the D1396 re-land test): invert it: after the re-land and shake, `after === before` (no ornament), `strays === 0`, and the note not newly `performed`.
3. `tools/touch/listening-session/ornament-ab.cjs` / `ornament-ab-check.cjs`: the `reland` clip ("Mordent, let go, mordent again") is now a retracted behaviour; drop it from KEYS and claims (or flip its check to "after has no second ornament").
4. Checks: `npx tsc --noEmit -p .`, `npm run test:full`, `npx vite build`.

Also carry to dev:
| D1962 | 6 Dec 2026 (owner, via the coordinator's tap card; ornaments + lift study). **On the player's own line a printed ornament plays only if he shakes (kept as now, D278).** Clarifies "written trills are always played": it holds for the band and for computer keys; on the player's line on a phone the print offers the ornament and the shake plays it; tapped plainly, the note stays plain. The study's trill proposals (O3, P1-P5) are designed on this basis. |
