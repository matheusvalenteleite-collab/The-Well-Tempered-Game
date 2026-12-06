# Fugal preludes: survey and BWV 852 analysis (Kittel, 5 Dec 2026)

Read-only analyst report for the BACKLOG item "fugal preludes treated as fugues". No game code changed.

## 1. How the game marks subjects and entries today

- Entries are hand-kept tables, not computed: `data/wtc/expert-entries.txt` (the 48 WTC fugues) and `data/touch/{552,582,903,906-998,951,aof,duet,inv,mo}-entries.txt`. `tools/touch/expert.ts` (`placeExpert`) places them in the notes; `tools/touch/extract.ts` and `tools/touch/more-bach.ts` build `pieces.json` and `more-bach.json`.
- **All 48 WTC preludes have `entries: []`.** No prelude, suite opener or organ prelude has an entries table; `docs/wtc/ledbetter-game-check.md` records "no entries in preludes".
- Line grammar: `== id | sources [multi]` opens a piece; entry lines are `BAR[+Q] VOICE [flags] [; sources] [# note]` (`+Q` = quarter-notes after the barline; flags `ans inv aug dim part mod t2/t3 len=N n=N at`; sources P I B L G).

## 2. Survey method and its limits (read before trusting the table)

Prelude voices in the data are *inferred strands* (a keyboard stream split), so lines cross and one line can spread over several strands. The survey therefore combines (a) a machine screen: a figure of at least 7 notes recurring in a *different* strand at the same interval pattern ("linked" count), and (b) hand reading of note dumps for the owner's two named cases only. **Only 852 and 889 are verified by hand. Every other grade is a screen result and needs a score check.** The screen has both failure modes: false positives (sequences, where a figure recurs because the harmony moves, not because a subject enters) and false negatives (BWV 852 itself scores only "3": its entries are slow, or altered in mode, and the screen misses them). So "no signal" does not mean "not fugal".

Excluded: fugues and cantata/concerto movements that a loose search sweeps in (bwv542, 543, 544, 537, 552-2, 1043-1, 228-1, 54-1, 903-2, 998-2). BWV 903-1 (Chromatic Fantasia) and the French Suites (no preludes) are not in the data.

## 3. Table

Grades: **F** fugal (verified); **S** strong screen signal (6+ links, repeated at several places), probably fugal or partly fugal; **W** weak signal (3-5 links); **N** no signal. Confidence is "verified" or "screen".

| Piece | Grade | Confidence | Note |
|---|---|---|---|
| WTC I 7 E♭ (BWV 852) | F (double-fugue section, b.25-70) | verified by hand | section 3; see section 4 |
| WTC II 20 A minor (BWV 889) | F (two-voice, invention-like) | verified by hand | RH b.1 figure (C D E F C B D♯ E...) returns in LH b.2 at the octave below; LH b.1 line (A A G♯ G F♯...) returns in RH b.2 (E A G♯ G...); b.4-5 same exchange again. Imitation in double counterpoint, two voices only |
| WTC I 2 C minor | S | screen | links at 16-17, 29-31 only: probably the closing passages, not the whole piece |
| WTC I 10 E minor | S | screen | links at 27-29, 37-38 |
| WTC I 11 F | S | screen | 16 links from b.1 on, two strands; strongest of the unverified |
| WTC I 14 F♯ minor | S | screen | 11 links, b.1-20 |
| WTC II 8 D♯ minor | S | screen | b.1-2, 11-12, 28-29 |
| WTC II 10 E minor | S | screen | b.1-13 |
| WTC II 11 F | S (late section only) | screen | b.48-54 |
| WTC II 24 B minor | S | screen | b.3-5, 27-29, 41-43 |
| English Suite 1 (BWV 806) | N | screen | |
| English Suite 2 (BWV 807) | S | screen | b.3-8, 112-116 |
| English Suite 4 (BWV 809) | S | screen | 18 links, b.1-27 |
| English Suite 5 (BWV 810) | S | screen | |
| English Suite 6 (BWV 811) | S | screen | 16 links, b.64-140 |
| Partita 3 (BWV 827) | S | screen | opener (Fantasia); b.10-12, 40-42, 109-111 |
| BWV 906-1 (Fantasia in C minor) | S | screen | b.21-23: possibly sequence |
| WTC I 15 G, 17 A♭, 18 G♯ minor, 23 B | W | screen | |
| WTC II 2 C minor, 3 C♯ (b.25-31), 5 D, 6 D minor, 14 F♯ minor, 21 B♭ (b.76-81) | W | screen | |
| English Suite 3 (BWV 808), Partita 6 (BWV 830), organ BWV 552-1 | W | screen | 552-1: the links are ritornello returns (b.77, 143), not a subject |
| Remaining 28 WTC preludes (I 1, 3, 4, 5, 6, 8, 9, 12, 13, 16, 19, 20, 21, 22, 24; II 1, 4, 7, 9, 12, 13, 15, 16, 17, 18, 19, 22, 23) | N | screen | mostly figuration preludes |
| Other openers (BWV 812-817, 825, 826, 828, 829, 930, 998-1) | N | screen | |

**Counts.** Verified fugal: 2 (852, 889). Strong-signal candidates needing a score check: 14. Weak: 14 (one of them, 852, was already verified fugal, which shows the weak band hides real cases). Honest range for "fugal or partly fugal": **2 certain, about 16 probable (2 + 14), up to about 30 if the weak band is included.** The owner's "many" is plausible; the screen cannot give a better number.

## 4. BWV 852 (WTC I E♭ major prelude): subjects and entries

Sections (BACKLOG, Ledbetter): 1 = b.1-9, 2 = b.10-24 (stile antico), 3 = b.25-70 (double-fugue section). Ledbetter's confirmed claims (`docs/wtc/ledbetter-claims.txt`, `claims-score-check.md`): the two subjects are heard together at b.25; the slow subject returns in the bass at b.61:3 at the b.25 pitches.

**Reading of "the double fugue which follows".** I read it as the prelude's own section 3 (b.25-70), not the separate fugue wtc1f07, which is a single-subject three-voice fugue. Confirm with the owner.

Two subjects, by what the notes show:

- **SQ (the semiquaver subject), 22 notes.** Head: seven semiquavers up-up-down-down (e.g. A: B♭ C D C B♭ A G at 25:1.25). Full 22-note match only at 25:1.25 and 27:1.25; elsewhere the head recurs in a minor-mode form (B♭ C D♭ C B♭ A♭ G) with the rest changed.
- **SL (the slow subject), minims and crotchets**: at 25:1 in the bass B♭2, E♭3 (b.25 beat 2, two beats), D3 (beat 4), then G3 at b.26:1...; recurs from E♭ at 27, 47 and 68.

**Sections 1 and 2 (hand check).** Section 1 presents the SQ *head shape* in imitation: alto 1:1.25 (G A♭ B♭ A♭ G F E♭), tenor 1:3.25 (the same figure an octave lower), soprano 2:1.25 (C D♭ E♭ F...), tenor 2:3.25 (A♭ B♭ C B♭ A♭ G F). Section 2 presents the SL opening: tenor 10:1 B♭3, E♭4 (b.10 beat 2), D4 (beat 4), the first three notes of SL, then it departs (C4 in b.11 where SL has G). So the owner's description fits: two initial sections, each presenting the seed of one subject. Whether Bach's sections 1 and 2 "state" the subjects or only anticipate them is an interpretive call; I record them as `part` (partial) entries.

**Proposed entry lines** in `expert-entries.txt` grammar (SQ as subject 1, SL as `t2`; `len` in quarter-notes is unverified for SL and given only for SQ: 22 notes of a semiquaver line = about 5.5 quarters including the held end, so I leave `len` blank rather than invent it; voices are the data's strand names and must be checked on the score):

```
== wtc1p07 | L G multi
# section 1 (heads of SQ in imitation)
1+0.25 A part ; G
1+2.25 T part ; G
2+0.25 S part ; G
2+2.25 T part ; G
# section 2 (head of SL)
10 T part t2 ; G
# section 3 (double fugue)
25 B t2 ; L G
25+0.25 A ; L G
27 T t2 ; G
27+0.25 S ; G
37+0.25 S mod ; G # head only in minor mode, B-flat/D-flat
42 T t2 part ; G
42+0.25 S mod ; G
47 T t2 ; G
47+0.25 A mod ; G
58+2.25 A mod ; G
61+2 B t2 ; L G # bass, b.25 pitches (Ledbetter b.61:3)
61+2.25 S mod ; G
68 T t2 ; G
68+0.25 A mod ; G
```

Uncertainties on this table (all for a score check, not for guessing): (1) the strand labels are inferred; (2) whether 37, 42, 47, 58, 61, 68 should be `mod` (altered) or full statements; (3) the SL partials near 46-47 and 54:3 (not listed); (4) whether the SQ at 37:1.25 is in the soprano or an exchange between strands; (5) the `a`/`ans` (answer) flag: SQ at 25:1.25 on B♭ and 27:1.25 on E♭ would be subject/answer by pitch (tonic E♭, dominant B♭) but the half is mechanically reversed in a double fugue; I have not assigned `ans`; (6) fractional `+Q` values (0.25, 2.25): confirm that the parser takes decimals, else convert to ticks.

**Ready to build?** The table is a good first draft but not enter-ready: a builder needs the printed score open for the six uncertainties above (an Opus-grade judgement, about one hour of the owner's or a session's time).

## 5. Build estimate

- **Wiring (one-off).** New file `data/touch/prelude-entries.txt`; `placeExpert` calls for prelude ids in `extract.ts` (all `entries: []` today); the grammar already has `t2`, `len`, `part`, `mod`. Check that the game's fugue features (entry hints, voice highlighting) switch on for a prelude with entries, and whether any UI assumes fugue ids. About one Sonnet session, plus the test tier. Listening is not needed (no sound change).
- **852 itself.** About half a session once the score check is done.
- **The 14 strong candidates.** Each needs a score check before its table can be written (the screen gives positions, not subjects): roughly half a session each, 7 sessions, much cheaper in Sonnet than Opus if the score is provided. Weak band: leave, unless the owner names pieces.
- **Order.** Wiring + 852 first (the owner's example), then 889 (verified, two voices, small), then WTC I 11, 14, WTC II 24, 10, 8 and the English Suite openers.
- **Do not** add notes or words in play; entries only mark existing notes.

## 5. Verdicts on the 14 strong candidates and BWV 889 (Kittel 2, 5 Dec 2026, D1830-D1834)

Method and limit: no printed score is available to a session, so each verdict rests on the notes in `data/wtc/preludes.json` and `data/touch/more-bach.json`: the opening figure, searched in every strand for exact and inverted returns (at most one interval wrong), with the entry's bar and beat. **Please check the starred ones against your score.**

**Entered in the game (tables in `data/touch/prelude-entries.txt`, "HEAR THE SUBJECT" and entry marks switch on as for 852):**

| Piece | Verdict | Subject and entries (bar+beat, 1 = first beat) |
|---|---|---|
| WTC II 20 A minor, BWV 889 | confirmed (D1830) | Subject right hand b.1 (beat 1.5), 3.9 quarters. Left hand b.2 (two octaves down), RH b.4 (a fifth up), LH b.5, LH b.8, RH b.9 (modified), LH b.11, RH b.13, then inverted LH b.17, RH b.18, RH b.25, LH b.26, RH b.31. 13 entries. |
| WTC II 8 D♯ minor, BWV 877 | confirmed (D1831) | One-bar subject RH b.1 (4 quarters); LH b.2 (octave down), RH b.11 (a fifth up), LH b.12, LH b.28, RH b.29; head only (8 notes) RH b.19 beat 3 and b.34 beat 3.5. 8 entries. |
| WTC II 10 E minor, BWV 879* | likely (D1832) | Two-bar subject RH b.1 (after a quaver rest), LH b.3, RH b.5, RH b.9 (a fifth up), LH b.11, RH b.13, LH b.19. 7 entries. |
| WTC II 11 F, BWV 880* | partly (D1833) | An opening line that recurs: S b.1, S b.11, T b.12 (rhythm altered), S b.17 (a fifth down), T b.27, T b.29 (altered), B b.47, S b.57, S b.67. Not a fugal exposition (the other voices of b.1-3 do not answer it at once): a prelude with a returning subject. 9 entries. |

**Rejected:** WTC I 2 C minor, WTC I 10 E minor (figuration; the "links" are cadential passages only); BWV 827 Partita 3 Fantasia (the opening figure returns nowhere in another strand, so the screen's links were sequences); English Suite 6 BWV 811 prelude (the opening line returns only once, b.19).

**Doubtful, left without a table:** WTC I 11 F, WTC I 14 F♯ minor, WTC II 24 B minor (a periodic or sequential motif: the matches could be one figure repeated by sequence, not subject entries; needs your score).

**Confirmed in the notes, not yet wired (the suites are built by a different pipeline, `tools/touch/more-bach.ts`, and the BACKLOG item restructuring MORE BACH and splitting the two-staff suites into real voices is open; entries for them should be written after that split):**
- English Suite 2, BWV 807 prelude: head (RH, 8 notes) returns RH b.1, 19, 47, 110, 156 (ritornello, same pitch) and imitated in LH b.2, 4, 20, 51, 60, 82, 91, 113, 129, 160 (octave and double octave below, a fifth in places): ritornello with imitation.
- English Suite 4, BWV 809 prelude: scale-subject RH b.1 (beat 1.25); LH b.2, RH b.5 (a fifth up), LH b.6, RH b.10 (octave up), b.12, 14, 27; and again b.89-102: an invention-like fugal prelude.
- English Suite 5, BWV 810 prelude: head RH b.1; RH b.3 (a fourth up), b.20 (octave up), b.92; LH b.7, 36, 94, 123, 152: fugal returns, likelier ritornello-like.
- BWV 906-1 (Fantasia): already has a table (`data/touch/906-998-entries.txt`, D780: its falling-chord motive, 15 entries); nothing to add.

**Update (D1835-D1838): English Suites 2, 4, 5 now wired.** The three preludes are two-part writing (see SUITE-VOICE-SPLIT.md D1835), so no split was needed; their entries are in `data/touch/suites-entries.txt`, registered in `tools/touch/more-bach.ts`: BWV 807-1, 20 entries (subject RH b.1 beat 1.5, 2.75 quarters; LH b.2, b.4 and on; the right hand's same-pitch returns at b.19, 47, 110, 156 are its ritornello); BWV 809-1, 24 entries (13-note scale subject RH b.1, LH b.2, then at b.5-14, 27-28, 70-79, 89-106; the b.x beat 3.25 entries are the subject entering mid-bar); BWV 810-1, 11 entries (8-note head RH b.1, LH b.7, then b.20-152). Entries marked `mod` have one interval different. Machine reading only: please check against your score.
