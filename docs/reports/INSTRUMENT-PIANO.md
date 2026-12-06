# The piano's touch: a trial for the owner's ear (Türk, 6 Dec 2026)

## For the owner, first

**Listen here:** https://claude.ai/artifact/9EGZ9jTJfPR1srq7EsbL2c

**What I looked into.** How modern pianists articulate Bach: how long each key stays down, what is joined and what is
detached, and whether to pedal. Today the solo PIANO takes its lengths from D309's corpus table (the harpsichord-era average
lengths of 84 recorded fugues) plus the readings' own marks (Busoni's dots and slurs). Modern pianists work by note value: the
running notes joined, the longer notes let go, little or no pedal (Schiff: "senza pedale ma con tanti colori").

**What each clip changes.** Same notes, same loudness in all three; only how long each key stays down.
- **A, today.**
- **B, modern touch:** the running value (the shortest notes moving in any line at that moment) joined, each key held a hair
  into the next (12-40 ms); a longer note let go before the next (about two thirds held; a leap or a walking bass a little less,
  a repeated note a little over half); a longer note on the bar's first beat held longer, so the metre is in the lengths; notes
  of two beats or more held almost full; a reading's staccato dot kept; before a written rest, today's length kept.
- **C, B with a light pedal:** only the longer notes whose next note is 0.3 s or more away sound on to the next onset, their
  dampers slower (a syncopated pedal); never the running notes, never across a rest.

**Clips.** WTC I Fugue in C major (bars 1-8), WTC II Fugue in F sharp minor (bars 1-9), Sinfonia 9 in F minor (bars 1-7; no
C, since C there measures the same as A).

**My pick: B.** It is the touch the sources describe most clearly. C if B sounds too dry on a phone.

**To try it in the game (comparison only):** lab.html → DRAG → "Piano: modern touch" (Off / Modern touch / Modern touch with
a light pedal), then any piece with the PIANO sound. Off for every player; if you choose B or C it becomes the PIANO's touch
for everyone, with no switch.

## Research (cited sources only; the numbers in PIANO_MODERN are ours, informed by them)

- András Schiff, "On playing Bach and the Well-Tempered Clavier" (Vancouver Recital Society, 19 July 2012): "Senza pedale ma
  con tanti colori"; "The pedal is to the piano as the vibrato is to string players"; a discreet use of the pedal "is not
  forbidden as long as these rules are observed" (he finds the sostenuto pedal advisable in Book I's A minor fugue).
- Schiff quoted by P. Jovell, "András Schiff Almost Won Grammy Without Pedal", Piano Street Magazine, 12 Feb 2013: "A perfect
  legato on the piano is an impossibility, and one can only create an illusion of achieving it"; "To attempt this with the hands
  alone is much more difficult but it's well worth trying."
- B. Bambarger, "Back to Bach", Listen (Steinway & Sons), interview with Schiff: four sixteenths "all legato or all staccato or
  two one way and two the other" (all-legato as a rule is "nonsense"); "The pedal can do damage in Bach, destroying the voice
  leading, clarity of the counterpoint."
- R. Bresin & G. U. Battel, "Articulation strategies in expressive piano performance", Journal of New Music Research 29(3),
  2000, 211-224 (abstract read): legato overlap depends on the inter-onset interval; staccato about 40% of it; repeated notes
  about 60%.
- B. H. Repp, JASA 97(6), 1995
  (doi 10.1121/1.413065); Jacobs & Bullock, Music Perception, 1998: key overlap in legato.
- Not cited, not verified: Badura-Skoda's specific rules, Hewitt's remarks, Gan's thesis.

## The rules (D1881, MECH.pianoArtic; src/touch/piano-modern.ts)

`modernHolds()` gives each band note a held share and an overlap; proto-game.ts applies it on the PIANO style only, after the
phrasing, skipping shapes the reading made "detach" or "short". Lengths and dampers only: no note added or removed, no level.

## Machine check (tools/touch/piano-modern/render.sh + piano-check.py): PASS

| Piece | Notes per line (written = struck) | B residual vs A | B: longer values' tail vs A | C residual vs A | C: tail vs B | C: runs vs B |
|---|---|---|---|---|---|---|
| wtc1f01 | 63/48/40/33 | -15.4 dB | -16.8 dB (62) | -22.0 dB | +18.4 dB | 0.0 dB (111) |
| wtc2f14 | 28/40/7 | -8.9 dB | -21.5 dB (11) | -21.5 dB | +32.7 dB | +1.1 dB (54) |
| bwv795 | 33/45/36 | -24.5 dB | -17.7 dB (25) | -27.4 dB: as A, not offered | +19.1 dB | 0.0 dB (71) |

Every line alone: 100% at its written pitches, flatness ≤ 0.005, onsets ≥ the written count. Every line in the mix: as in A
(97-100%); the bass audible. Tail = the note's own fundamental in the 60 ms before the next onset, the line alone.

## Handoff

- Code: src/touch/piano-modern.ts, MECH.pianoArtic in src/bench/mechanics.ts (DRAG group), the override in
  src/bench/proto-game.ts, test/piano-modern.test.ts. Tools: tools/touch/piano-modern/ (render.sh <outdir> needs the dev server
  on port 5300; about 4 minutes; render.cjs skips existing json, so use a fresh outdir).
- If the owner picks B or C: make it the PIANO's default (MECH default, or drop the switch), rerun the check, deploy.
- If A: leave the switch off, or remove the code. D1882-D1889 unused.
