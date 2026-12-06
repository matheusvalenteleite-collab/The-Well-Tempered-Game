# Suite movements split into real voices (D1730)

Branch `claude/suite-voice-split`. Done: the eight fugal gigues (D1730), then the Capriccio 826-6 and the Ouverture 828-1 (D1731). Surveyed and listed, not yet split: the rest.

## What shipped
BWV 808-7, 810-7, 811-8, 812-6, 827-7, 828-7, 829-7, 830-7 now have three voices (Soprano, Middle voice, Bass), all playable, in place of one line per staff. The notes of each bar are given a line by a voice map (D1129 mechanism, as for the WTC and St Anne): `data/sources/bach-<bwv>/pdmx/<id>-voices.json`. `tools/touch/suite-voices.ts` regenerates the maps and `tools/touch/suite-voices.json` (read by `more-bach.ts`); `node tools/touch/suite-voices.ts` prints the checks below.

## Method
A beam search over the movement's notes in time order. Each note goes to one of N lines; the cost is the leap from that line's last pitch, distance from the line's home register (quantiles of the movement's pitches), crossing, long silences in an outer line, unisons, and a mild prior from the file's own staff:layer chains (layers are unreliable as voices: they also carry ornaments, chord tones and cross-staff passages). A chord tone beyond N lines becomes band-only (D1129's 10+line). Beam 300. It is the St Anne prelude tool generalised to N lines.

## Checks (machine)
| movement | notes in file | per line | band-only | multiset of file vs built |
|---|---|---|---|---|
| 812-6 | 592 | 203/170/215 | 1 | identical |
| 811-8 | 1501 | 478/430/581 | 11 | identical |
| 810-7 | 868 | 321/213/319 | 14 | identical |
| 827-7 | 1024 | 286/380/355 | 3 | identical |
| 828-7 | 1192 | 351/322/485 | 33 | identical |
| 829-7 | 1289 | 439/379/464 | 4 | identical |
| 830-7 | 1391 | 483/436/456 | 13 | identical |
| 808-7 | 872 | 340/233/295 | 2 | identical |
| 826-6 (3 voices) | 2384 | 872/706/792 | 14 | identical |
| 808-1 (4 voices, starred) | 2379 | 824/508/437/582 | 25 | identical (3 exact doubled noteheads left out) |
| 830-1 (4 voices) | 2711 | 942/617/621/482 | 44 | identical |
| 806-1 (4 voices) | 862 | 321/169/205/148 | 18 | identical |
| 828-1 (4 voices: Soprano, Alto, Tenor, Bass) | 2936 | 1067/612/583/597 | 73 | identical (4 exact doubled noteheads left out) |

"Identical" = the file's (onset, length, pitch) multiset, minus exact doubled noteheads, equals voices + band-only notes in the built JSON (notes running past a range end are clipped by the build, and the tool clips alike). Exact doubled noteheads (same onset, length, pitch, same hand; D1129's -1) are left out: 812-6 loses one, 811-8 one and 808-7 one that the two-hand build had kept; no other movement changes in count. Only these eight pieces differ in `more-bach.json` (I patched them into HEAD's file: regenerating the whole file also shifts bar numbering by one in 812-1, 813-1, 814-1, 815-1, 817-1, 537 and 232-23, which was already so at HEAD's generator, not touched here).

Part-writing, read bar by bar against the file's layers: 812-6 (subject in the middle voice, answer in the soprano at bar 2, bass in bar 3) and 830-7 are right. Weakest: **810-7** (a thin, mostly two-voice gigue whose bass enters late: the middle voice is sparse early and 14 notes are band-only) and **828-7** (33 band-only notes: chordal stretches). Both are correct as notes, but worth an ear/eye check by a human before the voices are advertised. I did not look at the printed stems: no score images are in the repo; the layers were the only check on the printed voicing.

## D1731: 826-6, 828-1, and the re-examination of 810-7 and 828-7
**826-6 and 828-1 are split** by the same tool and checks. The Capriccio takes three lines (N=3: 14 band-only; its octave leaps are the subject's). The Ouverture needs four (N=3 left 143 band-only, N=4 leaves 73): its slow opening is written in four and five-note chords, so the band-only notes there are real fifth chord tones; some inner lines are sparse in the dotted chords, as in the print. `playable` is every line for both (as the gigues).

**810-7 and 828-7 re-examined; no change made.** I could not compare with a printed edition: no Bach-Gesellschaft/NBA images or text are reachable from here, and IMSLP scans are page images, not notes; the PDMX file is the only source I can read, and its layers are not a printed voice-leading. What I could do by machine: for every band-only note, count the notes sounding with it. In 810-7, 10 of 14 band-only notes sound as a fourth pitch (cadence chords, bars 44-46 and 93-94: real chord tones beyond three voices); 1 (bar 21) doubles the middle voice's own pitch, and 3 (bars 29, 30, 38) are a second note of the middle voice (a double stop). In 828-7, 15 of 33 are fourth pitches (bars 46, 94 and the cadences); the other 18 are unison doublings of a line's own pitch (bars 32, 34-36, 41-44, 46, 48, 89-94: parallel-third passages and cadence chords written with a doubled note), which cannot go to another line without a clash. Moving any of them into a line would put two notes on one voice at once, so reducing them further needs a human reading of the print; I leave them band-only, as chord tones, and no note is lost. An editor's eye on those bars (810-7: 21, 29, 30, 38; 828-7: 35, 36, 46, 94) remains the check not done.

## Survey of the rest (share of onsets with 3+ sounding notes of at least 240 ticks)
- **Fugal/imitative:** all split (808-1, 806-1, 830-1 in D1732).
- **Chordal 3-4 part (sarabandes, allemandes, courantes, doubles; 60-100%):** e.g. 811-4, 809-4, 812-3, 806-7, 808-4, 806-2, 828-2, 830-5. Honestly polyphonic in texture but chordal, so by the FS5 precedent (BWV 816: Soprano, Middle voice, Bass, `playable` = outer voices) they would be three or four lines with only the outer ones playable. Splitting them is a design choice for the owner (how many playable lines on a thumb game), not a data fix.
- **Honestly melody + bass, leave alone:** gigues 806-10, 807-7, 813-6, 814-7, 817-8, 825-7; the bourrées, menuets, gavottes I, passepieds I; 817-1/5/7; 827-1; 830-3/6; 825-3; 829-3; 813-4/5; 814-5; 815-5.
Full table: from `/tmp` scripts, not kept; rerun the concurrency count (onsets with 3+ notes sounding) to reproduce.

## Proposal for ALL-BACH stage 2 (Repair): split by texture, automatically
1. **Choose N from the concurrency profile, not from the staves.** For each movement compute, per onset, how many notes of at least a sixteenth sound. N = the 90th percentile (capped at 4 for keyboard, more for ensembles); if 3+ concurrent notes occur at under about 15% of onsets, N = 2 (melody + bass).
2. **Run the beam search of tools/touch/suite-voices.ts** with the file's layers as a prior (weight small), home registers from quantiles, and write a voice map (JSON per piece) plus an entry in a config. Everything is deterministic and re-runnable.
3. **Assert the multiset** (onset, length, pitch) of the file against voices + band-only notes, per movement, as a build failure. That makes "never add or drop a note" a test, not a promise.
4. **Classify and set `playable` by texture:** if the search leaves few band-only notes (under ~3%) and every line is mostly continuous, all lines playable (fugal); if the lines are chordal (adjacent lines sound together at under about 70% of their notes with parallel motion), only the outer lines are playable and the inner ones are ensemble (FS5 precedent).
5. **Flag for a human/ear check** the movements where band-only exceeds ~3% or a line is silent over four bars (here 810-7, 828-7): those are the ones where N or the texture is mis-read.
6. A split changes no sound (same notes, same instruments), so it needs no listening page, but the part-writing check against the printed score is only as good as the source's layers; where a PDMX score has real voice layers, prefer them (D1129's xmlVoices) and use the search only to fill in what they leave.

## D1733: the chordal dances, decided per piece

The owner withdrew the outer-voices-only rule. Criterion per dance: outer lines always playable; an inner line is playable when under 85% of its onsets coincide with another line's (it moves on its own beats), band-only when it is lockstep chord fill. "Off the others' beats" = share of its onsets not shared with another line. Crude: no printed edition was checked and nobody has heard these; an ear and eye check is still needed.

One line per dance:

- bwv809-4: outer lines playable; line 1 band-only (off the others' beats 10%, stepwise 46%); line 2 band-only (off the others' beats 3%, stepwise 44%)
- bwv811-4: outer lines playable; line 1 band-only (off the others' beats 5%, stepwise 67%); line 2 band-only (off the others' beats 10%, stepwise 65%)
- bwv809-2: outer lines playable; line 1 playable (off the others' beats 25%, stepwise 70%)
- bwv807-4: outer lines playable; line 1 playable (off the others' beats 24%, stepwise 52%); line 2 playable (off the others' beats 16%, stepwise 56%)
- bwv828-3: outer lines playable; line 1 playable (off the others' beats 40%, stepwise 44%)
- bwv811-2: outer lines playable; line 1 playable (off the others' beats 28%, stepwise 68%)
- bwv812-1: outer lines playable; line 1 playable (off the others' beats 47%, stepwise 50%)
- bwv815-3: outer lines playable; line 1 playable (off the others' beats 44%, stepwise 49%)
- bwv827-2: outer lines playable; line 1 playable (off the others' beats 62%, stepwise 59%)
- bwv813-1: outer lines playable; line 1 playable (off the others' beats 63%, stepwise 55%)
- bwv828-6: outer lines playable; line 1 playable (off the others' beats 27%, stepwise 50%)
- bwv825-1: outer lines playable; line 1 playable (off the others' beats 25%, stepwise 58%)
- bwv827-4: outer lines playable; line 1 playable (off the others' beats 34%, stepwise 72%)
- bwv815-1: outer lines playable; line 1 playable (off the others' beats 57%, stepwise 40%)
- bwv812-2: outer lines playable; line 1 playable (off the others' beats 36%, stepwise 59%)
- bwv806-4: outer lines playable; line 1 band-only (off the others' beats 13%, stepwise 52%)
- bwv828-2: outer lines playable; line 1 playable (off the others' beats 44%, stepwise 40%)
- bwv829-4: outer lines playable; line 1 playable (off the others' beats 16%, stepwise 69%)
- bwv806-3: outer lines playable; line 1 playable (off the others' beats 30%, stepwise 70%)
- bwv826-3: outer lines playable; line 1 playable (off the others' beats 49%, stepwise 56%)
- bwv830-5: outer lines playable; line 1 playable (off the others' beats 46%, stepwise 60%); line 2 playable (off the others' beats 41%, stepwise 67%)
- bwv811-5: outer lines playable; line 1 playable (off the others' beats 55%, stepwise 57%); line 2 playable (off the others' beats 38%, stepwise 49%)
- bwv806-2: outer lines playable; line 1 playable (off the others' beats 52%, stepwise 61%); line 2 playable (off the others' beats 31%, stepwise 61%)
- bwv806-7: outer lines playable; line 1 playable (off the others' beats 35%, stepwise 76%); line 2 playable (off the others' beats 21%, stepwise 56%)
- bwv813-3: outer lines playable; line 1 band-only (off the others' beats 5%, stepwise 78%)
- bwv817-4: outer lines playable; line 1 band-only (off the others' beats 8%, stepwise 48%)
- bwv817-3: outer lines playable; line 1 playable (off the others' beats 24%, stepwise 60%); line 2 playable (off the others' beats 22%, stepwise 59%)
- bwv812-5: outer lines playable; line 1 band-only (off the others' beats 14%, stepwise 68%)
- bwv810-4: outer lines playable; line 1 band-only (off the others' beats 12%, stepwise 72%)
- bwv814-6: outer lines playable; line 1 band-only (off the others' beats 11%, stepwise 67%)
- bwv814-3: outer lines playable; line 1 playable (off the others' beats 30%, stepwise 58%)
- bwv808-4: outer lines playable; line 1 band-only (off the others' beats 10%, stepwise 39%); line 2 playable (off the others' beats 25%, stepwise 55%)
- bwv808-6: outer lines playable; line 1 playable (off the others' beats 26%, stepwise 71%)
- bwv812-4: outer lines playable; line 1 playable (off the others' beats 25%, stepwise 73%)
- bwv825-6: outer lines playable; line 1 band-only (off the others' beats 0%, stepwise 62%); line 2 playable (off the others' beats 21%, stepwise 57%)
- bwv811-6: outer lines playable; line 1 playable (off the others' beats 18%, stepwise 68%)
- bwv807-6: outer lines playable; line 1 band-only (off the others' beats 11%, stepwise 63%)
- bwv810-6: outer lines playable; line 1 playable (off the others' beats 19%, stepwise 76%)
- bwv812-3: outer lines playable; line 1 band-only (off the others' beats 0%, stepwise 43%); line 2 band-only (off the others' beats 0%, stepwise 44%)

French Suite 5 revisited: the 816-1 Allemande and 816-3 Sarabande middle voices move on their own beats but run at 0.8 and 0.9 notes a second (dull lines, not offered), so both stay as before; 816-2, 816-5 two-hand; 816-4 Gavotte and 816-6 Loure stay top-line-only per the earlier two-thumb fit research (owner flag: say if the Gavotte/Loure inner lines should be offered).

## D1835: the English Suite preludes 2, 4, 5 (BWV 807-1, 809-1, 810-1): checked, not split (Kittel 2)
Concurrency rule of the proposal (3+ notes of at least a sixteenth sounding at under about 15% of onsets means N = 2): 807-1 has 3+ at 0% of onsets (1 note 22%, 2 notes 78%); 809-1 at 1% (1 note 10%, 2 notes 89%); 810-1 at 5% (the 3+ are chord tones in the left hand). All three are two-part writing in the manner of an invention, so the two hands are the two voices and the existing strands stand: the subject and its answer are found whole in one hand and then in the other (807-1 b.1 right hand, b.2 left; 809-1 b.1/b.2; 810-1 b.1 right, b.7 left). No voice map written; the multiset check is trivially the file's own. Their fugal entries are wired as two-voice tables (`data/touch/suites-entries.txt`, D1836-D1838): 807-1 20 entries, 809-1 24, 810-1 11.
