# The harpsichord: what "slim or full" means, and what a French harpsichordist's playing would take

*For the owner. Written 4 December 2026 from the repository's own notes; nothing here was heard by ear, and no code was changed.*

## Cover note: what you need to decide

Two different things were put to you as one question. "Slim or full" is only about **the recordings** (how much of the recorded harpsichord a phone keeps). "The performance layer" is about **how the notes are played** (timing, chord spreading, ornaments, stops). They can be done separately.

1. **Slim or full recordings.** My recommendation: **full, on a one-page listening test first.** Slim costs a phone almost nothing in sound quality on paper, but you have called the harpsichord robotic, and slimming is one of the three suspected causes. The page already exists in part (it plays two pieces slimmed against full). Listen to that pair and say which you prefer. If you cannot tell them apart, keep slim and spend the effort on the second item.
2. **Go ahead with the performance layer?** Recommendation: **yes, in small steps**, starting with the parts that are already researched (chord spreading, held broken chords, uneven timing, two keyboards in more pieces). Each step is an A/B listening page for you. About a Sonnet session each.
3. **French ornamentation by gesture** (your 4 December priority). Recommendation: **approve a research step first, not a build.** The repository has almost nothing on French harpsichord ornament practice, and the gameplay mapping needs your ruling on one conflict (below). I would commission a research note (Opus 5.5 to judge it, Sonnet 5.5 to gather the sources), then a design to show you before anything is built.

## 1. What "slim" and "full" mean

- **Slim** is a phone-saving policy for the recorded harpsichord. On a phone the game keeps the recordings small: one channel instead of two, a lower sound quality, each note cut off after 3 seconds, and only every third key actually recorded, with the keys in between made by re-tuning a neighbour by up to a semitone, and a single loudness layer. Result: lighter and faster to load, but many notes are a neighbour stretched, which can sound artificial.
- **Full** is the recorded set as it was made: every key recorded, both channels, full quality, notes left to ring.
- The measured difference in brightness is small (the notes say "they differ little"), so the real question is whether you can hear it.
- Separate from both: **the performance layer.** Today every strike of a key plays the very same recording, the timing is shaped only by about a hundredth of a second, there is one stop setting (one "registration") in most pieces, and the stops are simulated. A "better layer" would vary each strike slightly, spread chords the way a player's hand does, and change stops. Your word "robotic" probably comes from this as much as from the recordings.
- Also open, and separate again: a better **recording set** (the present one is a single anonymous free recording; the notes call for a better one, with no source named yet).

## 2. What each would take

| Step | Rough effort | Model | Listening page for you? |
|---|---|---|---|
| Full recordings on phones (drop the slimming for this sound) | Small: a switch, plus a check that phones still load it quickly and stay within memory | Sonnet 5.5 | Yes (slim against full, same piece; the page partly exists) |
| A better recording set | Medium to large: find a free, licensed recording of a real harpsichord with credits, cut it, test it on a phone | Sonnet 5.5 to find and prepare; you judge by ear | Yes, a must |
| Performance layer, step by step (varied strikes, chord spreading, the stops in more pieces) | Medium: about a session per step | Sonnet 5.5, with Opus 5.5 only to judge the design | Yes, each step (no sound change ships without your ear) |
| One harpsichord in every piece (your 4 December item) | Medium | Sonnet 5.5; Opus 5.5 only for the sideways-sway idea | Yes, old against unified, plus an ornament demo |
| French ornament play (section 4) | Large, in stages: research, then design, then build | Opus 5.5 for the design and the research judgement; Sonnet 5.5 for the rest | Yes, throughout |

Any Opus 5.5 job needs your yes first, with the cost stated.

## 3. What exists today for the harpsichord

- **Recordings.** One recorded harpsichord (a free set called "Harpsichord, Unk", every key A1 to F6, with the sound of the key coming back up). Used in HARPSICHORD (SAMPLED) and as the keyboard in ZELENKA TRIO and the other bands. SUPER 16-BIT has a synthesized one, which you hear as a piano.
- **Articulation table.** It is one of only three (harpsichord, piano, organ). Quick steps joined, walking steps held 94 percent, leaps of a fourth or more 72 percent, octaves 55, repeated notes 55 to 65. Plucked sounds (harp, guitar, lute) borrow it. Dissonances are joined to their resolutions. Researched period rules (C.P.E. Bach and Türk) are applied on harpsichord, organ and period bands for WTC II prelude 1. Source: docs/ARTICULATION-REPORT.md.
- **Touch.** Broken chords held into the next (the "finger pedal"), chords spread from the bass up by a few thousandths of a second, the bar's first beat a little late (docs/playback/SOUND-PRINCIPLES.md; `src/touch/phrasing.ts`).
- **Two keyboards.** For WTC II fugue 2 only, the voices are placed on two manuals and the stops change at set points (`src/touch/harpsi-manuals.ts`). Stops exist in the code (8-foot, 4-foot, lute stop, buff), but no other piece uses a script.
- **Ornaments.** Written ornaments in the prints are played (WTC fugues, the harpsichord concertos' written-out trills). On a phone you play an ornament by a vertical shake of the thumb on the note; the game works out the trill, mordent and so on from the print. Never adds notes.
- **Gestures.** The planned map (docs/design/GESTURES-MAP.md) gives the harpsichord: steer for lute stop or bright pluck, key to key for joining notes, and shakes for the Schleifer (slide), quick trill and coulé. The harpsichord's gesture batch (with brass, organ, piano) is **not built yet**.
- **Open conflict.** Your 4 December wish (the same harpsichord in every piece) conflicts with an earlier ruling that each piece gets its own default sound. Your ruling is needed (docs/BACKLOG.md, 4 December).

## 4. Playing like a French harpsichordist through the game

What the idea needs, and what the repository already has.

| Practice | Already in the repository | Needs research |
|---|---|---|
| **Trills and mordents** (cadences, with the trill starting on the upper note) | Yes, for Bach's table of ornaments (his own "Explication") and the written-out trills; the thumb shake plays them | The French way (trill from above, a pause on the upper note, a closing turn) differs from Bach's table: needs sources |
| **Port de voix, coulé, Schleifer** (leaning notes) | Named in the gesture map as intended slides; coulé and Schleifer are planned, none built for harpsichord | How each is timed and where it belongs in a phrase |
| **Notes inégales** (pairs of even written notes played long-short) | No (only a small late first beat of the bar) | Yes: which pieces, which note values, how much; and whether it is right for Bach (it belongs to French music, and Bach's French Suites and Overture are the nearest cases) |
| **Style brisé and arpeggiated chords** | Chord spreading by a few thousandths of a second is built | The wider, deliberate arpeggio of lute-style writing; where it belongs |
| **Overlapping touch ("legato" by finger pedal)** | Yes, in part: broken chords held into the next | More of the French overlaps; a single sustain rule for a whole piece |
| **Dense melody ornamentation (agréments)** | No. The game does not add notes (your standing rule), and the prints of Bach carry few of them | The hardest question: ornaments Bach did not print would be added notes. Only prints of Couperin or Rameau, where the signs are written, fit your rule. Bach's French Suites carry a few |
| **Choosing the stops, changing manuals** | Partly: the machinery and one script (WTC II fugue 2) | A script for the pieces you care about |

**How the gameplay could carry it** (an idea, not a decision). A vertical shake on a note means the ornament the print asks; the kind (trill, mordent, port de voix) follows the sign and the thumb's speed. A sideways sway is yours to rule on: it could mean the arpeggio, the lute stop, or the late-to-early timing of a note. "Never adds notes" holds as long as the ornament is only played when the print has the sign. If you want ornaments the print lacks, that is an exception to your rule and needs your word.

**What is researched, in short:** Bach's own ornament table, the instrument tables, the touch rules for the harpsichord, and the two-keyboard idea. **What is not:** French practice (notes inégales, port de voix, the French trill and its timing, style brisé, the wider arpeggio), and any French repertoire in the game. The one French music in the repository is Bach's French Suites (French Suite 5 is in the developer view) and the French Overture, parked.

## Sources

docs/INSTRUMENTS-REPORT.md (line 120), docs/ARTICULATION-REPORT.md, docs/INSTRUMENT-PROJECT.md (lines 40, 57 to 63), docs/BACKLOG.md (4 December), docs/coordinator/INBOX.md and INSTRUMENT-PLAN.md, docs/design/GESTURES-MAP.md, docs/playback/SOUND-PRINCIPLES.md, `src/touch/sampled.ts`, `src/touch/harpsi-manuals.ts`, `src/touch/ornament-play.ts`, `src/touch/practice.ts`.
