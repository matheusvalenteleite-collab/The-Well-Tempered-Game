# The 72 branches not merged into dev

Dev is 351e79b6 (28 Dec 2026). All 333 remote branches match the local copy, and 72 of them are unmerged. The marker `mark-clean-start-2026-12-28` is already inside dev, so it is not among the 72.

**How it was checked.** I compared content line by line and file by file against dev, then read dev's decisions, BACKLOG and archive. "Own" means commits not in dev, not counting merge commits. The `claude/` prefix is dropped. "Accepted" means dev's `docs/BACKLOG.md` section 0 or 1 records it as heard and approved. I ran no tests and played no sounds.

**Totals:** 15 BRING IN, 23 KEEP AS IDEA, 25 SUPERSEDED, 9 NOT WORK. SUPERSEDED means safe to remove, except for the documents named in point 7 at the end.

## The table

| Branch | Last commit | Own | What it is | In dev? Evidence | Verdict |
|---|---|---|---|---|---|
| listening-checker | 7 Dec | 3 | Automatic check of listening pages before he hears them | No. BACKLOG and plan step 4 say merge it first | **BRING IN (first)** |
| duet-print-trills | 7 Dec | 2 | **Note data:** the printed ornaments of the Four Duets, BWV 802-805 (58 signs) | No. "Definitely better" | **BRING IN** |
| organ-data-fixes | 7 Dec | 3 | **Note data:** BWV 619's pedal line sounds an octave too low; BWV 525's printed ornaments were never read | No. Dev has only the label fixes (parts 1-5). Accepted | **BRING IN** |
| organ-trills-import-tempi | 7 Dec | 3 | **Note data:** missing printed trills in BWV 540 and 572; speeds of new imports | No. Accepted | **BRING IN** |
| brandenburg2-trumpet | 7 Dec | 2 | **Note data:** Brandenburg 2's trumpet is an octave too low; also evens out the player's level in BWV 1042 and 1047 | No. Accepted | **BRING IN** |
| balance-candidates | 7 Dec | 1 | Four loudness improvements (solo voices, brass, psychedelic band, guitar quartet) | No. "all ought to be accepted". First find the stray low note he heard in BACH BRASS, Fugue I/6, 0:03-0:04 | **BRING IN** |
| print-articulation-trial | 7 Dec | 1 | Plays the slurs and dots of Bach's print in BWV 1052 (first movement) and 1056; switched off | No. "all B versions were improvements" | **BRING IN** |
| piano-layers-release | 7 Dec | 1 | Richer piano: four recorded strengths of touch, plus the sound of keys coming up | No. Version B2 chosen | **BRING IN (B2)** |
| orchestra-organ-steal | 7 Dec | 1 | Stops sounding notes being cut off on phones in ORCHESTRA & ORGAN | No. He wants a quick internal check first. The page reproduced the fault only in fugue 24 | **BRING IN after the check** |
| voice-count-survey | 6 Dec | 1 | A **report only**: 66 movements whose number of voices looks wrong | No. Dev's BACKLOG cites it twice, but the file is missing from dev. See point 2 below | **BRING IN (report)** |
| rules-controls-review | 6 Dec | 30 | Studies of joining notes, scoring and a quality standard, **with his answers** | No. Its decisions D1979-D1988 are absent; dev's D1980 is a different decision | **BRING IN (documents)** |
| instrument-review | 6 Dec | 2 | Every instrument measured, with draft grades: 11 A, 64 B, 34 C, 1 D | No. Report, measurements and tools all absent | **BRING IN (reference)** |
| prelude-notes | 22 Nov | 3 | 42 short texts on the preludes, in three languages, for him to read | No. The card they belong to is in dev; only six notes were found there | **BRING IN once he has read them** |
| crab-proto | 23 Nov | 1 | Crab canon: the melody visibly turns back to front | No. "I like the crab canon suggestion, build A". No trace in dev's program | **BRING IN (needs finishing)** |
| design-studio-subjects | 17 Nov | 1 | One line: the card should say "countersubject" for BWV 803, 805, 951 and 903 | No. Dev's line omits all four, though its own D740, D770 and D779 call them countersubjects | **BRING IN (tiny)** |
| legato-page | 6 Dec | 27 | The same joining-notes study plus a 43-clip listening page | No. His verdict (pair approved, D1988) is on rules-controls-review. Whether it was built is not established; I found no sign in dev | KEEP AS IDEA (merge with rules-controls-review) |
| harpsichord-strike-variation | 7 Dec | 2 | Harpsichord whose strokes never repeat exactly | No. "very subtle, almost inaudible"; no clear yes | KEEP AS IDEA (ask him) |
| classic-chip-gentler | 7 Dec | 1 | Two softer versions of CLASSIC CHIP | No. He likes SOFT but wants something in between | KEEP AS IDEA |
| guitar-bass-refit | 7 Dec | 1 | Louder guitar-quartet bass on phones | No. Unheard; 44 of the 48 fugues not measured | KEEP AS IDEA |
| picker-bass-refit | 7 Dec | 1 | Bass easier to hear in some electronic sounds and ORCHESTRA & ORGAN | No. Partly accepted; BERLIN MINIMAL "too dirty/distorted" | KEEP AS IDEA |
| synthpop-bands | 6 Dec | 2 | Three synthesizer bands, third round | No. BACKLOG wants a genre expert's review before he hears it | KEEP AS IDEA |
| flute-harp-bass | 6 Dec | 3 | ZELENKA TRIO keeps its two oboes and bassoon | No. Marked unfinished, tests not fixed; his wish is still open. Without it, 31 of the 48 fugues get one oboe plus bassoons | KEEP AS IDEA (strong) |
| free-breath-2 | 6 Dec | 1 | Finer oboe and flute breathing, switched off | No. Parked: oboe close, flute not | KEEP AS IDEA |
| instrument-piano | 6 Dec | 1 | Piano touch trial | No. "a bit underwhelming… we need to go deeper". Dev cites its report | KEEP AS IDEA |
| instruments-ii1-pedal | 23 Nov | 1 | A bassoon holds the long opening bass note of Prelude II/1 on CHORINHO | No. "Maybe yes. Try it out"; never tested | KEEP AS IDEA |
| catalogue-distinctive | 6 Dec | 1 | What each sound does that no other does, first stage | No, file absent | KEEP AS IDEA |
| film-archive | 6 Dec | 17 | Chronicle and clips for a documentary, with his exact words | No. D1670 says it lives only here | KEEP AS IDEA (**do not remove**) |
| capella2-gloria-stems | 2 Dec | 1 | About 100 MB of sung recordings for the Gloria trial | Only here; dev's D1313 points to it. Shares no history with dev | KEEP AS IDEA (**storage; do not remove**) |
| wtc-fugue-composition-1hbjfb | 5 Dec | 48 | Fugue studies, other scholars' analyses as data, a composing screen, a video outline | No. He cancelled one part (D1643), which says the work stays here | KEEP AS IDEA |
| xiv-completion | 29 Nov | 33 | Study and trial completions of the unfinished last fugue of the Art of Fugue | No; 503 of its 518 files are not on the branch above. D1643 cancelled the related project but does not name this one | KEEP AS IDEA (archive) |
| chorale-fugue-generation-fbclx4 | 29 Nov | 36 | Program that writes chorales in Bach's style, with his blind ratings | No. Dev calls it a separate project | KEEP AS IDEA |
| inventions-study | 12 Oct | 35 | Close readings of the 15 Inventions; Bach's fugue habits | No (26 of 12,605 lines). The readings exist only here | KEEP AS IDEA |
| interactive-canon-builder-p4n57s | 12 Oct | 4 | Study of Bach's canons, 53-item bibliography, small page | No | KEEP AS IDEA |
| playback-interface | 21 Oct | 23 | Listening bench, a practice page for the last fugue, chorale commentary | No (22 of 5,761 lines) | KEEP AS IDEA |
| vibrant-gates-fe6o3h | 10 Oct | 10 | Digest of Ledbetter's book on the 48, checked against the score | Partly. The list of claims is in (D136); the digests are not. Look at copyright before copying | KEEP AS IDEA |
| nice-sagan-oixu87 | 11 Oct | 31 | Old study app: score that follows playback, corrected exercises. **Also edits the fugue data file** | No. Matters only if the old app is kept (plan step 6). The data edit was not compared with dev | KEEP AS IDEA |
| design-brainstorm | 1 Nov | 2 | Ideas for fugue stages, one prototype | Result absent; dev built its stages another way (D474-D476) | KEEP AS IDEA (small) |
| second-account-batch | 7 Dec | 9 | Assistant set-up, plus an unused one-command program for putting versions live | Program not in dev; the assistant system was retired | KEEP AS IDEA (that program only) |
| study-ornaments-lift | 6 Dec | 24 | Studies of ornaments and of lifting the thumb | Results are in (D1961-D1962, D1968-D1969, D2008). The study texts are not, though dev cites one | SUPERSEDED (copy the texts) |
| lead-designer | 6 Dec | 12 | Four new sounds, band drawings, a how-to for making an instrument | Sounds kept, retired or restarted (D2006); drawings rejected. The how-to is missing, and BACKLOG needs it | SUPERSEDED (copy the how-to) |
| backlog-review | 6 Dec | 1 | Review of the to-do list | Acted on; the report dev cites is missing | SUPERSEDED (copy the report) |
| zen-newton-g6qk06 | 28 Nov | 3 | Research on the organ trio sonatas | 11 of 17 files identical; sonatas imported. Main report missing, though three dev documents cite the branch | SUPERSEDED (copy the report) |
| synthpop-study | 6 Dec | 1 | First synth-pop trial | All its files continue on synthpop-bands | SUPERSEDED |
| beautiful-mccarthy-7li5nv | 10 Oct | 14 | Study of the fugues; freely licensed copy of the 48 | 52 of 73 files identical; dev already uses an open edition (D366) | SUPERSEDED |
| batch2-keyboard-marpurg | 6 Dec | 2 | Small keyboard pieces | D1820 closes the batch. Two raw score files (BWV 928, 924a) only here | SUPERSEDED |
| organ-fugues-research | 1 Dec | 5 | Research on organ fugues | All 42 files identical | SUPERSEDED |
| atlas-tabs | 6 Dec | 1 | Tabs for the Atlas page | D1971; recorded as dropped | SUPERSEDED |
| instruments-retire-fh-zel | 23 Nov | 2 | Removing FLUTE & HARP and ZELENKA TRIO | Decided against (D1067, CLAUDE.md) | SUPERSEDED |
| instruments-synthstrings | 23 Nov | 1 | Synthesized strings | "I hate the synthesized strings" | SUPERSEDED |
| instruments-gesture3-proto | 23 Nov | 1 | Slurred ornaments per instrument | Built as D1074 | SUPERSEDED |
| instruments-strings2-scratch | 23 Nov | 1 | Violin experiment marked "not for merge" | Not in dev; **no recorded decision found**, so thin evidence | SUPERSEDED (probably) |
| sweet-fermat-xgr6uz | 24 Nov | 2 | Bow test, added then removed | Nothing left in it | SUPERSEDED |
| preludes | 1 Nov | 2 | Three ways to bring the preludes back | Preludes since built (D980-D987) | SUPERSEDED |
| goldberg | 17 Nov | 1 | Leftover tidy-up | Its one line of program is in dev | SUPERSEDED |
| design-studio-workshop | 16 Nov | 0 | Lute-maker's workshop picture, BWV 998 | D675 and the picture (`src/touch/stage/workshop.ts`) are in dev | SUPERSEDED |
| design-studio-form | 7 Nov | 1 | Scenes that follow a fugue's form | Built for all 48 (D474-D475) | SUPERSEDED |
| design-studio-stages | 1 Nov | 0 | Wider side bars, faster FAST | D461 and D481 in dev | SUPERSEDED |
| design-studio-bars-22 | 1 Nov | 1 | Wider side bars | D461 in dev | SUPERSEDED |
| design-studio | 1 Nov | 4 | Early selection screen and stage sketches | Replaced; marked "not for merge" | SUPERSEDED |
| progression-signs | 1 Nov | 1 | Removes thumb dots outside the tutorial | D444 in dev | SUPERSEDED |
| drums-menu | 8 Nov | 1 | Choice of drums | Same change already in dev (D453) | SUPERSEDED |
| peaceful-brown-jx8b0r | 28 Oct | 1 | Organ sound in the old manual | That manual page no longer exists | SUPERSEDED |
| beautiful-gates-lo6zgr | 28 Oct | 1 | Ornaments of the Inventions and Sinfonias | Same fault fixed another way (D353). Not compared sign by sign | SUPERSEDED |
| assistant-skills | 7 Dec | 1 | Pointers to assistant commands | Identical on second-account-batch | NOT WORK |
| assistant-inbox | 21 Dec | 24 | Daily log of the idea inbox | One entry, "TEST… please ignore". No idea lost. Shares no history with dev | NOT WORK |
| assistant-inbox-test | 7 Dec | 18 | Trial of the same inbox | Looks like invented test entries (harp, drums in LISTEN); not certain that none is his | NOT WORK |
| ear-queue | 6 Dec | 16 | Coordinator's log and four clips | Coordinator system archived in dev | NOT WORK |
| batch3-trio-sonatas | 5 Dec | 1 | One-line status note | The work is merged | NOT WORK |
| more-bach-redesign | 5 Dec | 1 | One-line status note | The work is merged | NOT WORK |
| techno-sounds | 5 Dec | 1 | One-line status note | Sounds decided on since | NOT WORK |
| game-atlas | 6 Dec | 1 | Eight-line handover note | The Atlas is in dev | NOT WORK |
| fux-gradus-two-voice-dataset-ouu87h | 27 Dec | 0 | Deploy branch | No differences | NOT WORK (**never remove**) |

## Most worth the owner's attention

1. **Four corrections to Bach's notes are approved but missing from the game:** duet-print-trills, organ-data-fixes, organ-trills-import-tempi and brandenburg2-trumpet. All four edit the same large music file (`data/touch/more-bach.json`). Merge them one at a time and rebuild that file each time, or one may overwrite another.
2. **voice-count-survey is a list of suspects, not corrections.** It covers 66 movements: 25 marked certain (its heading says 26), 13 probable, and 28 with too many voices at once. No printed score was checked. Dev has since fixed at least five (D2011-D2012), so most remain open.
3. **worktree-agent-a5343655bb84adcb7 no longer exists, and nothing was lost.** Its corrections to the Canon a 4 and Canon 3b are in dev (D2023-D2024, commits f25a21df, e45063f1, ebb10a76). BACKLOG section 1, item 1 still says "awaiting merge" and is out of date.
4. **His own decisions exist only on rules-controls-review.** They cover one percentage as the score, what the end page shows, two quality gates, and the approved way of joining notes. They bear directly on plan step 3, what "finished" means.
5. **More approved work is waiting:** the four balance changes, piano B2, the printed slurs and dots, and the organ cut-off after its check. The listening-checker should go in first.
6. **Two things wait on him or were forgotten:** 42 prelude texts for him to read, and the crab canon he approved in November, apparently never built.
7. **Dev refers to documents it does not contain.** Copy these before removing any branch:
   - the voice survey (voice-count-survey)
   - the to-do review (backlog-review)
   - the how-to for instruments (lead-designer)
   - the lift plan (study-ornaments-lift)
   - the piano report (instrument-piano)
   - the trio sonata report (zen-newton)
   - the Ledbetter score check (vibrant-gates)
8. **Large bodies of work would be lost if their branches went:**
   - film-archive
   - capella2-gloria-stems
   - inventions-study
   - interactive-canon-builder
   - chorale-fugue-generation
   - xiv-completion
   - wtc-fugue-composition
   - playback-interface
   - vibrant-gates
   - instrument-review
9. **Decision numbers clash.** At least rules-controls-review reuses dev's numbers. Renumber its rows on the way in; the 7 December branches use temporary "Dnew" labels that also need numbers.

## Not established

- Whether the approved note-joining change was ever built.
- (Settled later the same day: nice-sagan's edits are corrections, but only the old study program reads that file. See CLEAN-AUDIT.md.)
- Whether xiv-completion's and batch2-keyboard-marpurg's edits to the music data hold anything dev lacks. The verdicts rest on D1643 and D1820, not on a note-by-note comparison.
- Whether any branch still merges cleanly or passes its tests.

