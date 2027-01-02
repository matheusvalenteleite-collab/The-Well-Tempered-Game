# BACKLOG review (Agricola, Sonnet; 6 Dec 2026; read-only, BACKLOG.md untouched)

Scope: docs/BACKLOG.md (803 lines, 60+ `##` sections), docs/SESSIONS.md, decision index and git log by grep. I read the first 350 lines closely and the rest by heading and opening lines, so items marked *(check)* are inferred from headings, not verified in the body. Nothing was edited.

## Headline
1. BACKLOG is a log, not a backlog: about a third of its sections are done, superseded or parked, yet sit in date order beside live work. The real live list is under 15 items and is buried.
2. Contradictory pairs exist (guitar quartet HIGH vs PARKED; tempo "waiting for ear" vs "HIGH again"), so a reader cannot tell the owner's current word.
3. D-number clashes are structural: ranges are claimed by hand in BLOCKS.md (83 lines of prose) and collide whenever a branch lives longer than a day.

## a. Done (or shipped) but still listed
| line | item | evidence |
|---|---|---|
| 209 | Voice split, suite gigues (Spitta) "Building" | SESSIONS: DONE 5 Dec night, merged dev f8a208f6; D1730-D1733 (d9a3b9c7, ef076977, b6725f09, 685a729f, 505a7d98). Only the owner's ear remains. |
| ~219 | Thin textures round 2 "Done, released as WTC 3.86" | The title says done; it should be in ARCHIVE. D1650-D1651. |
| ~214 | FIGURE RULES per piece (Agricola 3) "Building" | SESSIONS + RELEASES: WTC 3.87 shipped per-piece default. *(check)* |
| ~216 | NEW button digest (Mattheson) "Building" | SESSIONS: DONE 5 Dec, D1721, ships in 3.87. |
| ~217 | Batch 3 trio sonatas (Walther) "Importing" | SESSIONS: DONE 5 Dec, merged. Batches 2, 4, 4b have followed. |
| ~223 | MORE BACH restructure "built, awaiting merge" | SESSIONS: Kirnberger DONE 5 Dec, layout A merged to dev. |
| ~225 | /add-piece skill "Approved, after batch 1" | `.claude/skills/add-piece` exists; Walther FINISHED 5 Dec (D1590-D1592). |
| ~226 | Cello under the harp I/2 "Done (D1600)" | Self-labelled done. |
| ~229 | Prelude 15 tempo "Done (D1601)" | Self-labelled done. |
| ~227 | Official catalogue (Dürr) "being built" | Catalogue now a standing product (docs/catalogue); *(check)* whether still active. |
| ~231 | Fugal preludes treated as fugues | Kittel 2 DONE 6 Dec: 889, 877, 879, 880 and 807-1, 809-1, 810-1 merged. Remaining: 14-strong-signal list, which should be one line. |
| 354 | POP CHOIR "DONE: WTC 3.78 live, 38 pieces" (D1365) | Self-labelled done, yet its 2 Dec handoff (366-400) and "live on Fugue I/1" (380) still stand: three sections for one finished job. |
| 346 | AI SOUNDS category | Resolved into GENERATED VOICES (owner 4 Dec); POP CHOIR moved there. Section is history. |
| 270-ish | DDSP STRINGS out of picker, SID 64, ORNAMENTS AT WILL | Shipped in WTC 3.81 (SESSIONS: Release 3.81 DONE 5 Dec, D1373). |
| 262-ish | Night repairs D1405-D1406, ornaments at will D1396 "waiting for ear" | Shipped in 3.81 per SESSIONS; the ear question may remain but the section is mis-titled as unbuilt/undeployed ("not deployed"). |
| 796 | Schübler chorales "CHOSEN, NOT YET DEPLOYED (30 Nov)" | Six days old; RELEASES shows many deploys since. *(check whether it shipped; if so, archive)* |
| 656-689 | Organ handoff, organ fugues, Clavier-Übung III | The organ fugues went live in 3.61 (D1200); CU III's open items are the only live part. Handoffs are not backlog. |
| 470, 453 | LISTEN mode phase 1 "built, waiting for the owner to try" | Needs a status check; if tried, archive. *(check)* |
| 725-787 | Instrument gestures by batches (24 Nov) | Much built (ORNAMENTS, BERLIN SCHOOL, PSYCH guitar in SESSIONS); 60 lines of batch plan, mostly executed. *(check)* |

## b. Duplicates and contradictions to merge
- **Full tempo control, four entries:** "waiting for ear" (259, D1480-D1481), "HIGH again" (342, D1374), the design done (D1460, SESSIONS), the drums×tempo fix (Biber D1497). One entry: built, awaiting the ear, decision pending.
- **GUITAR QUARTET, two entries that disagree:** 414 "HIGH PRIORITY, NEXT" (2 Dec) versus 315 "PARKED, do NOT add to picker" (4 Dec). The later word governs; delete 414, keep 315 with its listening link.
- **Ornaments, four entries:** ornaments at will (waiting), "ornaments across whole game" (LOW, 5 Dec), harpsichord (centre), TOMITA's trills (441), plus the study lead on ornaments and lift now running. One "Ornaments" section, pointing to the study.
- **HARPSICHORD:** "centre of the instrument work" (4 Dec), "the same instrument in every piece" (4 Dec), the French harpsichord round two (5 Dec), d'Anglebert's eight gestures. One section.
- **Generated voices:** AI SOUNDS (346), AI SINGERS (401), DDSP/vocaloids PAUSED (334), POP CHOIR (354-400, three sections), BEATLES (362, 432, 522: three sections for one instrument's open questions).
- **Articulation:** "medium-detailed articulation report" (4 Dec), "modern articulation for PIANO and STRING CONSORT" (556), Türk's piano study, Mattheson's research job. One "Articulation" section.
- **Strings:** the strings gameplay report (4 Dec), free bow, audible bow (Pisendel 1-4 in SESSIONS), bow-test2 (788). One section.
- **Process items, same body:** 5-hour limit timing, Opus cap review, Opus consultant, board teams, board "professionals" PARKED: all are coordinator notes, belonging in docs/coordinator, not BACKLOG.
- **Pieces import:** batch 3 (217), all of Bach plan (D1502), two stages (D1501), batch 4/4b, official catalogue: one "Import and catalogue" line pointing to ALL-BACH-PLAN.md.

## c. Stale (older than a week, i.e. before about 29 Nov, or last touched then)
Few sections predate 29 Nov, but the file's bottom third is the oldest and its status is least known:
- 788 Two-thumb test bench `bow-test2` "not started" (24 Nov): 12 days, nothing since. Park or drop.
- 725-787 Instrument gestures by batches (24 Nov): superseded by the owner's 1 Dec "standing principles" (719) and GESTURES-NEXT.md.
- 690 Keyboard suites in the developer game (28 Nov): suites are imported (D1540; batches 2, 4); the "no build yet" text is false.
- 796 Schübler (30 Nov): see (a).
- 565 and 574: French/English suites print reading and CU III hymns "low priority" (1 Dec): the owner already paused them; keep one line.
- 598 Drums on every piece (1 Dec): "next batch", no later trace; *(check)*.
- 582 JAZZ QUARTET's piano gestures (1 Dec, "not started"): five days; keep as an idea line.
- 631 Mass: two voices in the same colour (1 Dec): small bug, no owner activity since; either build or drop.
- 556 PIANO/STRING modern articulation (1 Dec, "not started"): in fact Türk's solo piano study (6 Dec) covers it.

## d. Blocked, and on what
- Dance repeats (D1641): needs the bar where each half ends, from a print (Hasse 2). Blocked on print access (IMSLP bot check).
- Clavier-Übung III open bars (St Anne prelude 95-110, 676 bar 17): blocked on a second print; BG p. 178 missing, IMSLP behind bot check.
- 831 French Overture: licence conflict flagged (Marpurg).
- Second-witness checks (Altnikol): no print reachable. Same blocker as above: **one root cause (print access) blocks four items**; worth one decision.
- Waiting on the owner's ear, not on a worker: tempo slider (2hnDsCe...), French harpsichord round 2, night repairs, ornaments at will, Telemann's techno sounds, Mizler's band-in-box, Spitta's voice split, harp damping (Praetorius), piano (Türk: owner said go deeper). The waiting page exists; BACKLOG should list only titles and point to it.
- Owner-decision: guitar quartet A/B, board professionals, second coordinator (all PARKED; fine, but belong in a PARKED section).
- Capacity-blocked: ornaments and harpsichord French research were to start "after the 5-hour limit resets" (4 Dec); status unknown *(check)*.

## e. Proposed structure for BACKLOG.md
Principle: one file, five sections, newest decision on top within a section; everything finished goes to BACKLOG-ARCHIVE.md the same day; handoffs and process notes leave the file.

```
# BACKLOG (live items only; rules in CLAUDE.md)
## 1. LIVE, in priority order (max 15; each: one line, owner, status, link)
## 2. WAITING FOR THE OWNER'S EAR (titles only, link to the waiting page)
## 3. PARKED / PAUSED (one line each, with the owner's words and date)
## 4. IDEAS / LOW (one line each)
## 5. STANDING (long runs: Glimpses, film archive, stars, Contrapunctus 14 video)
```
Proposed section 1, in the order CLAUDE.md fixes (owner's priorities first); items I could not verify as live are flagged:
1. **Gestures that let the player improvise on the sound** (owner's top priority): Quantz's page awaits the ear; gestures standing principles (719), PSYCH guitar, BERLIN SCHOOL, DUB, shake everywhere.
2. **Instrument project** (docs/INSTRUMENT-PROJECT.md): harpsichord (centre of the work, one instrument everywhere), piano (Türk, go deeper), strings (free bow / audible bow), harp damping, band picks.
3. **Full tempo control**: built; owner's decision on shipping with follow-the-tempo.
4. **Articulation** research for the WTC preludes (Mattheson) and the medium report.
5. **Ornaments**: one item; study lead running; low priority as the owner set it.
6. **Study leads' outputs**: legato/scoring/defaults; ornaments and lift (both running).
7. **Release the waiting-for-ear items**: a single release checklist (tempo, techno sounds, voice split, FIGURE RULES, NEW digest, BWV numbers, MORE BACH layout A).
8. **BWV numbers back on the 48's cards** (Telemann, running) and retirements.
9. **Import and catalogue**: ALL-BACH-PLAN stages; batches 4 and 4b; official catalogue; OMR trial (Naumann).
10. **Fugal preludes**: the 14 strong-signal ones (Kittel 2 handoff).
11. **Dances' repeats**: needs bar data from a print.
12. **Band room / gameplay background** and the band character picker (Mizler).
13. **Rate your experience** (Burney's prototype; feedback log).
14. **Mass in B minor** articulation and voice colours (HIGH since 1 Dec, no recent trace *(check)*).
15. **BAROQUE BAND on three-part pieces** (owner thought-item) plus selection-screen and favourites designs.
Sections 3-5 take everything else (guitar quartet, accordion, MUZAK, vocaloids, board professionals, second coordinator, hire professionals, documentary, Glimpses, stars, Beatles questions, Listen mode mixers).
Expected size: about 150-200 lines instead of 803; the rest to BACKLOG-ARCHIVE.md (already 415 lines; split by month if needed).

## f. Process changes that cut coordination cost
1. **D-numbers by machine, not by claim.** Evidence: today's renumbering commits (1e3848e9 "renumber to D1975-D1978"; 5ac311db "FLUTE & HARP bassoon decision renumbered D1899"), the D1500-D1509 collision (BLOCKS.md line 19), and BLOCKS.md growing by prose. Replace blocks with a branch-local prefix: a branch writes decisions as `Dnew-<branch>-1`, and the coordinator's merge script (or the merging session) assigns real numbers at merge by a one-line tool (`tools/decisions/assign.mjs`) that reads the highest D in dev. No session ever needs to guess a range; code citations are rewritten at merge. Cheaper fallback: a `docs/decisions/NEXT` counter file claimed with a one-line commit pushed first, fetch-and-retry on conflict.
2. **One STATE file with an owner, and handoffs as files, not sessions' memories.** docs/coordinator holds 20+ files (about 1000 lines) with overlapping role: STATE, HANDOFF, COORDINATOR-HANDOFF, BRIDGE, NIGHT-5DEC, voice files. Keep three: COORDINATOR.md (brief, rarely edited), STATE.md (rewritten wholesale at each handover, max 60 lines, dated), INBOX.md. Merge or archive the rest. Each worker's handoff goes to `docs/handoffs/<NAME>.md` (only one exists, Walther's) and is the only place the SESSIONS row points to.
3. **SESSIONS.md as a generated or trimmed table.** It lists ~70 rows, many DONE or archived, in no consistent order, with the stale cells running 300+ characters. Rule: a row is deleted (not moved) when its branch merges and its D-range is recorded in BLOCKS; keep columns session, id, status (one of STARTED/DONE/STOPPED/WAITING), branch, range, one line. The coordinator reads only rows not DONE.
4. **BACKLOG hygiene is part of a worker's finish step.** A worker who ships or hands off edits the one line in BACKLOG and moves the section to the archive in the same commit that merges (a merge checklist line, like the test tier). The `filer` agent then only files new owner thoughts. This is what has failed: section 209 (voice split) and others stayed "Building" long after DONE.
