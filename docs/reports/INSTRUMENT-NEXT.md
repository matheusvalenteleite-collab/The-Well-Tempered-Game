# The harp's damping: a trial for the owner's ear (Praetorius, 6 Dec 2026)

## For the owner, first

**Listen here:** https://claude.ai/artifact/WC1LsUPaYN9zWoXC1dmdE8

**What I looked into.** How a real harpist plays a Bach line. Today the game's harp stops every note exactly where the score
ends it, like a piano with no pedal. A harp does not work like that: a plucked string rings until a hand stops it. Harp
teachers say a harpist lets the strings ring and stops only the ones that would smudge the harmony: a string next to the new
note (a step away), or a string about to be plucked again. In broken chords and leaps, the strings ring together.

**What each clip changes.** Same notes in all three; only how long each harp note keeps sounding.
- **A, today:** every note stopped where written.
- **B, rings, clashes stopped:** a note rings on (up to a beat) until a note a step away, or the same string, is played; a note
  before a rest still stops, so the rests of a fugue stay rests.
- **C, resonant:** as B, rings longer (up to two beats) and on through rests.

**What to listen for.** In broken chords and leaps (the Fantasia, the Goldberg variation), B and C should sound like a harp, a
soft halo around the line. In stepwise runs all three should sound equally clean. The flute and the cello should stay as clear
as in A. The difference between B and C is subtle; listen for the rests in the Chromatic Fugue.

**My recommendation: B**, as the harp's normal sound, if you like it. It is what the harp teachers describe, and C blurs the
rests of a fugue. **Your decision:** B, C, or keep A. Until you decide it is off for players; nothing changes in the game.

---

## Research (verified sources only)

- Laura Sherman, "Bach to the Basics", *Harp Column*, March-April 2024: muffling in Bach on the harp; single-finger muffles
  in stepwise lines, whole-hand muffles at a change of harmony.
- Carlos Salzedo, *Modern Study of the Harp* (New York: Schirmer, 1921): sounds that would clash with the next harmony are
  muffled at once; "laissez vibrer" lets notes ring through rests. Page numbers not recovered; cited by content only.
- Carolyn Mills, "Writing for the Harp in the Orchestra" (New Zealand Symphony Orchestra, PDF, undated): re-plucking a sounding
  string stops its ring; quick passages cannot all be damped.
- Schwarzkopf, "Writing for the Harp" (lecture slides, 2020): the same points on resonance and muffling.
- Andrew Lawrence-King, blog post of 19 September 2013, citing Cousineau (1784) on damping in the period.

Not read, so not cited as authority: Meyer (1763), Mersenne, Inglefield & Neill, Salzedo & Lawrence (1929), Grandjany,
Eilander, Rimmer, and recordings. A follow-up could check these.

## The rules (D1880, MECH.harpRing)

- `off`: today's harp (pedal-style damping at the written end).
- `clash`: each harp band note rings past its written end, at most one beat, until any note (any voice, any octave) a semitone
  or a tone away, or the same pitch, is struck; then a fast damp (0.05 s). A note followed by a rest in its own line stops as
  written. Ornaments, apart notes and `as` notes are untouched.
- `resonant`: as `clash`, cap two beats, and rings through rests.
- Never a note added; never a loudness change. Code: src/touch/harp-ring.ts, src/bench/game/step.ts, chip/sampled-note.ts
  (`dampTau`). Unit test: test/harp-ring.test.ts.

## Machine check (tools/touch/listening-session/harp-check.py, PASS)

Clips normalised to the same loudness. FLUTE & HARP: BWV 903/2 bars 40-52 (flute, harp, cello), BWV 988/5 (two harps),
BWV 906/1 (flute, harp) plus its harp alone.

| Clip | Ring across leaps, B/C vs A | Steps, B/C vs A | C vs B | Other lines heard at pitch |
|---|---|---|---|---|
| 903/2 (55 harp notes) | +4.5 dB (19 leaps) | 0.0 (25) | -17.7 dB | flute 100%, cello 93% (A 90%) |
| 988/5 (237 harp notes) | +8.1 dB (56) | 0.0 (68) | -23.1 dB | harp 1 99% (A 100%), harp 2 93% (A 94%) |
| 906/1 (79 harp notes) | +6.7 dB (30) | 0.0 (30) | -16.0 dB | flute 100% |

The harp alone is at pitch in 95-100% of notes, not noise, not silent. Honest caveat: the onset count of the harp alone runs
over the written count (rings and re-plucks count twice), so that sub-check passes trivially; the pitch check carries the weight.

## Handoff

- Branch claude/instrument-next (not merged). Waiting for the owner's ear. If B is chosen: set `harpRing: "clash"` in
  MECH_DEFAULTS (src/bench/mechanics.ts) and update the test's default assertion; that makes it the harp's normal sound.
- The trial also sits in the lab settings ("Harp's damping") for comparison only; the owner should not need it.
- Next instruments in docs/INSTRUMENT-PROJECT.md: the sampled harpsichord (articulation and overlap, similar method).
- Render scripts: tools/touch/listening-session/render.cjs with PRE setting MECH.harpRing; check: harp-check.py.

## Next queue item, for a fresh session (Praetorius stopped here: past the 150,000-token line after one compaction)

Queue check (6 Dec, docs/INSTRUMENT-PROJECT.md): 1 ABBEY ROAD as the Beatles is covered by the BEATLES sound (D1262, D1266);
2 ACCORDION is parked until real samples exist (D1265, BACKLOG); 3's gestures half belongs to the gesture sessions (design D1350).
**Next for this project: the solo PIANO's modern articulation** (BACKLOG "A modern articulation for PIANO and STRING CONSORT":
today's style, not the period rules, withheld by readings.ts NOT_PERIOD, D1188; a listening page before any build). Method as
here: research how modern pianists articulate Bach lines (verified sources only: e.g. editions with pianists' marks, recorded
practice measured from performances; the repo already holds tables from 84 piano performances of 29 fugues, D309, practice.ts),
turn it into length/onset rules per note context (D1164's E/S/M layer is the starting frame), A/B/C clips on 2-3 pieces with
PIANO, a machine check like harp-check.py (count, pitch, differ, mask), report with an owner's cover note. Decision numbers
D1881-D1889 remain in Praetorius's block.
