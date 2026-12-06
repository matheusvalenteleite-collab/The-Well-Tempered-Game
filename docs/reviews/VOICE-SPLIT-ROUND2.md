# Voice split, round 2: triage (branch claude/voice-split-round2)

Machine triage of all 545 pieces in `data/touch/more-bach.json`: `node tools/touch/voice-triage.ts` (notes of a sixteenth or longer; "voices detected" = the 90th percentile of notes sounding at an onset; "max chord share" = the share of one part's notes that overlap another note of the same part). A piece counts as already handled if it is in `tools/touch/suite-voices.json` or carries band-only notes (D1129/D1144). Ensemble pieces (Mass, motets, cantatas, concertos, trio sonatas, flute trios, violin sonatas) are skipped: their parts are real instruments, and crossings between them are the writing.

## Result in one paragraph

The suites are finished: 22 of the 23 suite movements not yet split are genuine two-part dances (texture 2, chord share at most 6%). The one exception is the Partita No. 3 Scherzo. BWV 998 is **not** a case of three voices imported as two: the Prelude and the Allegro are two lines (a figuration line over a bass), and the Fugue is already three voices. Seven pieces have a real defect; they are the work list.

## Ranked list

| # | piece | parts now | voices detected | evidence | conf. | action |
|---|---|---|---|---|---|---|
| 1 | bwv998-1 Prelude (Eb) | 2 (RH/LH) + 19 band-only | 2 | one broken-chord line (548 notes, never two sounding) over a bass; the inner voice of bars 36-40 is already band-only | none | no split (see below) |
| 2 | bwv998-2 Fugue (Eb) | 3 (S/A/B) + 50 band-only | 3 | no chords in any part, crossings 0%, leaps 2% | none | keep; check bars 33-45 (stile brisé) by ear |
| 3 | bwv998-3 Allegro (Eb) | 2 (RH/LH) | 2 | texture 2, 3+ sounding at 1% of onsets, chord share 3% | none | no split |
| 4 | bwv827-6 Partita 3, Scherzo | 2 (RH/LH) | 3 | LH has chords in 33% of its notes; 3+ sounding at 12% | high | split to 3 |
| 5 | bwv637 Durch Adams Fall (Orgelbüchlein) | 3 (S/LH/B) | 4 | the Soprano part carries the hymn tune and an ornamental line together (chord share 99%) | high | split to 4 |
| 6 | bwv721 Erbarm dich mein | 4 (SATB) | 5 | Tenor holds two notes at every beat (chord share 39%), Soprano empty in bar 1 | high | re-split |
| 7 | bwv939 Prelude in C | 2 (RH/LH) | 4 | RH chords 28%, 3+ sounding at 42% | high | split to 3-4 |
| 8 | bwv902-2 Fughetta in G | 3 (S/M/B) | 4 | the middle part carries chords (46%) | high | split to 4 |
| 9 | bwv988-29 Goldberg Var. 29 | 4 (SATB) | 3 | all four parts have chords (100%) and cross each other (100%): the parts follow the notation's staves, not the lines | medium | re-split |
| 10 | bwv944-1 Fantasia in A minor | 4 (V1-V4) | 9 | 8 notes in every chord, two to a part (chord share 100%): block chords, not lines | high | human check: the print may double at the octave |
| 11 | bwv931, bwv895-1 | 4 (V1-V4) | 4 | chord share 12-13% (some passing chords) | low | check after the above |

## BWV 998, why no split

An E-flat Prelude whose right hand plays one note at a time (548 notes, none overlapping) cannot be split into "voices" without inventing which notes belong to which implied line: the notation gives a figuration line and a bass, with a three-voice chord texture only at bars 36-40 (already handled as band-only). D1733's rule is real voices, each a playable line, and the line here is the figuration itself. The Allegro is the same. If the owner hears the Fugue wrongly, the places to look are the bars where the fugue's layers follow the staves (`xmlVoices` for bwv998-2: alto where it enters, bars 3-10, 33, 43, 45, 78-84).

## Not on the list

Violin and cello sonatas, suites and partitas (texture 3-4 at 11-59% of onsets) are one instrument playing implied polyphony; they are not split (D1733).
Goldberg variations 5, 11, 14, 17, 20, 26 (hand-crossing, crossings 30-60%) are two-hand pieces by design.

## Results (6 Dec, Dnew-claude-voice-split-round2-1 and -2)

- **BWV 998:** no split (998-1, 998-3 two-line writing; 998-2 already three voices, 50 band-only notes; D1835).
- **Split, machine check IDENTICAL:** 827-6 (suite route: 3 lines), 637 (4 lines, band-only 4.2%: human check), 939 (3 lines, band-only 5.6%: human check), 902-2 (4 lines, band-only 0.5%), 988-29 (4 lines; 22 octave leaps, 10 hand-overs: broken chords, read against the print).
- **Not split:** 721 (four lines already follow the voices; five sound at once, the tenor's doubled line is chord tones; forcing four lines took the chorale's notes from the soprano), 931 and 895-1 (lines already follow), 944-1 (block chords, human check).
