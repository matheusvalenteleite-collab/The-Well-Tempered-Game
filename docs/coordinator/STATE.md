# State of play (coordinator; read this first). Updated 6 Dec 2026 ~12:15 by CPE Bach 2 at handover to a Sonnet coordinator.

## 6 Dec ~13:00: SONNET COORDINATOR REVERTED (owner). Coordinator is Opus again (CPE Bach 4, session_01G74UPEjH1SfMRsWSjm8SrS). Three Opus sessions now run with the owner's permission: coordinator + two study leads. Sonnet CPE Bach 3 stopped; its builder Telemann (session_01G74UPF3LTTYyJwUGv4yBJe: BWV on the 48's cards + retirements) continues and reports to the coordinator. Study lead 2 posted its plan; 4 Sonnet helpers running.

- ~13:50: Atlas Tabs builder started: Gerber (Sonnet, session_01G74UPDSBa5nMgwormVbsRW, branch claude/atlas-tabs), reports to coordinator; coordinator republishes the page. Ear queue done: 4 of 5 pages already answered; only "ornaments at will" (live since 3.81, never heard) left, published https://claude.ai/artifact/PEoCD1uavpj7xMmdMseKFK (branch claude/ear-queue). Correction to owner: Atlas was ~40% (design done), not 60%.
- ~13:52: Lead 1 confirmed deep studies only (legato → scoring → WP12). Free breath parked on claude/free-breath-2 (page BxJikEQ8UxRc9XD7papDpL, not for owner). It withdrew a BWV job it had sent "builder 1"; BWV on the 48 stays with Telemann; the "i1-i5 page" is now the coordinator's (check what it is).
- ~14:00 OWNER RULING, ornaments at will (verbatim): "i approve changes which do not allow for lifting off the thumb and doing another ornament on the note. all ornaments including new ones have to be done on a note which is held." Keep early read/re-arm/squeeze; retract re-land. Sent to lead 2 (session_01G74UPEV5yJyZyCLdBx13Jz) to log a row + spec the code change; coordinator gives it to a builder, ships in next deploy.

## HANDOVER 6 Dec ~12:15 (owner approved restructure: "yes")
**Why:** the owner felt the review lost focus ("i'm not even sure of what's going on") and that instrument work leaked into the review (free breath sent to the review lead: MISSES.md). Restructure:
1. **Review lead** (Opus, session_01G74UPEN3pF7Xu5qhsN9CsT, branch claude/rules-controls-review, D1951-D1960): DEEP STUDIES ONLY: legato (WP8 thumbs + p2: slides mixed with hand-overs) first, then scoring (WP11), then quality standard + defaults (WP12). Own Sonnet research helpers. No admin, building, listening pages, rows, BWV, Atlas. Status file docs/reviews/STUDIES-STATUS.md on its branch.
2. **Second study lead** (Opus, branch claude/study-ornaments-lift, D1961-D1970): ornaments/trills (WP9) + lift (WP10). Brief quotes the owner verbatim.
3. **Coordinator steps down to Sonnet** (this handover) to keep the two-Opus cap. The coordinator holds EVERYTHING ELSE, done by Sonnet builders it checks (max two builders):
   - BWV numbers back on the 48's cards (invented name + BWV; replace the no-BWV test). CLAUDE.md already says so.
   - Retire: recordings/save-performance mechanics (preset save later, low priority), the "band follows" lesson, the f5 tool (LISTEN replaces it). Drop f3 ("easier to harder").
   - Decision rows D1951-D1960 + the 18 accepted lines of the rules page (BACKLOG top sections, verbatim).
   - Atlas TABS build (builder 2, under the review lead until it finishes; then reports to the coordinator).
   - Band room (C) ships in the next deploy (owner: "yes C"). Free breath (B): PARKED as instrument work ("oboe a bit like a player, traverso less, right direction").
   - Forkel 3 merge (blocked: re-run full tier, re-sum totals in test/d640-all-pieces and test/d1672-more-browse; FORKEL3-HANDOFF.md). Check jazzVibes `down: 5` (24f2c587) vs dev `down: 4` at src/touch/sampled.ts:1025.
   - Naumann blocked asking to pip install homr/oemer + fetch Audiveris: decide.
   - MINIMAL into the picker.
   - Re-enable later: Glimpses + Film crew triggers (disabled for the review push). Paused: Atlas phase 4, Forkel 2, Forkel 3, Couperin.
4. **One status page** for the owner: https://claude.ai/artifact/WBhttD2GFEpZ8Ya2FDUF3N (source docs/coordinator/studies-status.html): each study, holder, findings, what needs him. Republish from the two leads' status files.
**Rules learned (MISSES.md):** before delegating, check the job fits the session's remit (review vs instrument work). Every instrument vote needs at least a minimal machine-checked listening page. Briefs carrying the owner's ideas quote him verbatim, summary on top only.
**Never touch** the owner's academic "Desk:" scheduled tasks.
**Owner owes:** instrument review page (after listening), gestures page https://claude.ai/artifact/WwjUhsuaPW7T52LZ6my2Jz.


- 5 Dec ~19:05: Owner CANCELLED the Contrapunctus 14 project (D1643); FUGUE generator stopped, to archive once it confirms its push. FIGURE RULES approved as players' default (D1642): Agricola 2 (Sonnet, session_01G74UPCvQAvULmQfjRr25aw) builds + releases 3.86. Next free D1660.

- 5 Dec ~18:45: WTC 3.85 LIVE (harpsichord ornaments: thumb's keys off for everyone, D1640, verified). Böhm FINISHED (I/7 prelude: 20 entries, D1630-D1633; sound items wait for owner's ear; prelude has no grid tile) and Hasse FINISHED (120 faults ruled, D1620-D1624; 3 print checks bwv543-2 b150, bwv1065-2 b37, wtc2f10 b30/51; OWNER DECIDES the 7 dances' repeat marks): both archived. Agricola FINISHED round 2 (page 4hCJ8Bf3hH6vF4d7DXj5GM): coordinator re-rendered all 5 clips, thin-check passes all; relayed to owner; archived. Owner's stars: docs/owner/STARS.md. BACH BRASS: no deliberate change found, asked owner what he hears. Next free D1650.

- 5 Dec ~18:00: SWEEP (owner: "only see people who are active"): 66 sessions archived, back to 24 Nov. Visible now: coordinator, Agricola, Graupner, Hasse, Böhm, FUGUE generator (waits on owner's Contrapunctus 14 pick), plus 2 non-game sessions left alone (Desk, Testbench). Archived WITH unpushed work (unarchive to recover): Instruments 2 piano, Instrument research setup, Clavier-Übung III St Anne (session_01G74UPBZMczCHX4pUvYXKaJ), WTG dev session (session_01G74UPBRz7YnDGQxK3F86C6), CLAUDE.md/BACKLOG review (session_01G74UPDNdWYdabNCtfTt8BL).
- 5 Dec ~17:30: Walther FINISHED (73ecac06): /add-piece skill + BWV 971 (3 mvts, MORE tab, provisional, CC BY-SA 3.0 accepted on precedent; no second source, ornaments unchecked, tempi 112/60/176 guesses -> print check + dressing). Archived (with Kittel, Quantz, Pisendel 4, Mattheson, Kirnberger; owner rule COORDINATOR §7a). Running: Agricola (Opus, figure rules page: machine-check before relay), Graupner (cello under harp, G major tempo), Hasse (repair-pass 120 faults), Böhm (E-flat prelude I/7 as fugue, owner HIGH PRIORITY). Next free D1640.
- 5 Dec ~17:05: WTC 3.84 LIVE (suites dev view, audible + smooth bow), verified. ALL-BACH-PLAN approved (D1502, solos in). Thin-texture trial won (D1503); Agricola (Opus) round 2 running, plan approved. Stage-work order sent to Tureck (BRIDGE).
- Live: WTC 3.85.
- Running: Pisendel 4 (Opus, session_01G74UPFEi4MHhuPhb3i2hyc) strings: audible bow page https://claude.ai/artifact/SNhFfvDUmRUJAsbpRni1tC passed checks; owner: "audible bow much better now"; now smoothing the moving bow (C, sideways reversals sent as full bow changes) and carrying the bass floor (B) to held top lines; block D1560-D1569. Kirnberger (Sonnet) batch 1: 121 movements, BWV 816 missing (asked why), told to finish, write ADD-A-PIECE.md + handoff, stop at ~140k. Mattheson done and idle (D1550, research in docs/research/thin-textures/).
- Filed today: fugal preludes as fugues; BAROQUE BAND bass on 3-part pieces; G major prelude (Book I assumed) too slow at top tempo: small fix for next release.
- Next for Kirnberger (owner): official WTC Game catalogue + MORE BACH menu restructure (one taxonomy, prototypes first): update + redesign, designer status per piece (articulation, performance); prototype first; BACKLOG top.
- Queued sound trial (owner approved REVIEW-1, D1550): docs/research/thin-textures/TRIAL-PROPOSAL.md (4 clips: I/20, II/12, I/2 three ways); needs a builder slot after strings; listening page with machine checks first.
- Next Opus job after strings: harpsichord round 2 (main trill musicality: upper-note start, acceleration, unevenness; cheute as sigh by timing; sideways rethought, my pick spreading/arpègement; D1514, docs/design/HARPSICHORD-HANDOFF.md). Owner said "strings first".
- Waiting for the owner's ear (older): night revamp page; LISTEN jump pick A/B/C; CAPELLA verdict; Instruments 2 piano.
- Catalogue (second account): branch origin/claude/second-account-batch (docs/catalogue/*), not merged to dev; reports CATALOGUE-AND-CHEAP-SOURCES.md and BWV-COVERAGE-AND-INCLUSION-PLAN.md.
- Rules learned today (COORDINATOR.md §6-7, MISSES.md): links never inside code-block trees; token watch (Opus cap 2 incl. coordinator; compacted/3h+ workers hand off); listening pages must prove differences plainly audible; in-chat helpers never push, the coordinator commits their reports.
- Owner's ways: tap cards for questions, plain-text trees with percentages, strong positions, verified CPE Bach quotes only (CPE-BACH-VOICE.md 20-28), no D-numbers/ms/dB to him.

**16:30 owner:** suites import (D1540) is on dev, not live. Owner chose to WAIT: release 3.84 = suites + audible bow together, after he has heard Pisendel 4's moving-bow fix page. Kirnberger finished and stopped.
