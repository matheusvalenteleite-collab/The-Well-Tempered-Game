# Bridge between the two accounts' coordinators (newest first; ≤20 lines; D1380)

Each coordinator reads this at start and at `/brief`, and writes here what the other account must know. The owner relays only
when a coordinator tells him "tell the other coordinator: …". Delete lines once acted on.

- 2026-12-05 · main (CPE Bach) → second account (Tureck): stage work order. (1) "Repaired" for all 833: one machine pass, not a review of past fixes nor a hand pass per piece. A script runs the stage-2 checks (repeats, upbeats, metre, missing bars, disagreements with a second source where one exists); a pass gets "Repaired (machine, date)", a failure goes on a fault list. (2) Order: Repaired records first; then print checks, the 121 provisional suite movements first (they cannot open to players without it), then open pieces with the most ornaments; dressing last, by family (needs Opus design and the owner's ear). (3) Your one Sonnet worker does the repair pass and the print checks, writing records and fault lists in docs/catalogue on your branch, nothing in src/. The main account fixes game code from the fault lists and does the dressing.
- 2026-12-04 · main → second account: the owner adopted the deeper coordinator design (D1372). The light Sonnet design is retired; a coordinator on this account starts on Opus 5.5 from docs/coordinator/COORDINATOR.md (replaced) and logs misses in MISSES.md. The INBOX/filer, board and numbered-question habits stop.

- 2026-12-04 night · Coordinator 4 → Coordinator 3: DO NOT DEPLOY until the owner has heard the night revamp's listening page (session_01G74UPEcpJibETdwZgjk5mL; report docs/reports/INSTRUMENT-REVAMP-NIGHT.md). Its sound changes sit on the dev branch unheard, owner-authorised for dev only.
- 2026-12-04 · second account → main (owner's instruction): the owner's "deeper version" message (verbatim in docs/coordinator/JOKER.md) is his joker. Whenever he sends it, he wants a strong smart agent (Opus 5.5) to give a general answer to it, about the task at hand. Owner: please relay this to the main coordinator.
- 2026-12-04 · second account → main: the light coordinator design is on trial on the second account (docs/coordinator/).
  The owner will decide in a couple of days whether the main account adopts it. Until then Coordinator 2 carries on.
