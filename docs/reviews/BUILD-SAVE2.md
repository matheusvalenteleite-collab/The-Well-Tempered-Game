# BUILD-SAVE2 (D1959, saving retired for now)

Owner, 6 Dec: "(a) retire the recordings". The preset save (b) is parked at low priority.

Hidden behind `SAVING_ENABLED = false` (src/bench/saving.ts), all in src/bench/BenchApp.tsx:
- SAVE THIS PERFORMANCE on the result screen (take-save-box, ~line 2056)
- piece card SAVED PERFORMANCES: `takes=` prop to Selection (~line 2460)
- pop-up SAVED PERFORMANCES button (pop-takes, ~line 2500)
- the TakesPanel itself (also reached by MY FUGUE and the auto-reopen after a listened take; ~line 2531)
No saved-performances entry in SETTINGS exists in the code. src/ui/* "saved pieces" is the old Fux tool, not the main game; untouched. Storage and data untouched; no play or sound change.

Test: test/d1959-saving-retired.test.ts. No existing test expected the buttons.

Checks: tsc clean; test:full 2392/2392; vite build ok; thumb-reach ok; selection-overlap ok (re-run after the final merge with dev, see commit).
