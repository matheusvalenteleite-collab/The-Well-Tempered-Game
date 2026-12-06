# Study: ornaments and lift (status)

Study lead: Opus session on branch `claude/study-ornaments-lift`. Decision block D1961-D1970. Study only: nothing is built in the game from here. Helper findings go in `docs/reviews/study-ornaments-lift/`.
Last updated: 6 Dec.

## Study 1: ornaments and trills (WP9)

**Question.** Why do the player's own ornaments come out boring and effortful (a plain mordent by default, the turn ("spin") rarely reached, long trills tiring, no way back into a trill once it stops), and what controls would let a player ornament like a good harpsichordist, inside the rules (the game never adds notes; ornaments come from the print; written trills are always played; the player's own ornaments are performance)?

**What we already know (from the code, 6 Dec).** Two quick rocks of the thumb give a mordent (down first) or a short trill (up first); a third rock makes a trill; a late shake gives a turn. A trill runs while you keep shaking; a quarter-second pause settles it on the main note, and once settled it cannot restart in that note. The turn is only reached by timing (a shake begun late), which is why it is rare.

**Plan.**
1. *Why it feels the way it does* (helper, code): trace every path from thumb movement to ornament sound; list which gesture gives which ornament, how fast and how big the shake must be, what a long trill costs in shakes per second, and where the reader silently gives up.
2. *What good players actually do* (helper, sources): how Bach's table, C. P. E. Bach, Couperin and recorded harpsichordists (Leonhardt, Landowska, Ross, Staier) vary ornaments by context: which ornament where, trill speed and shape (slow start, acceleration, held upper note), how often. Plus how other instruments and games make ornaments cheap to perform (cuts and rolls on the Irish whistle, hammer-ons, expressive controllers, "hold" mechanics in rhythm games).
3. *Design options* (me): candidate mechanics, each checked against the rules and the two thumb sizes. Starting points: (a) a trill you can re-enter by shaking again; (b) a trill that, once started, keeps going on a held thumb with little or no shaking (shake to start and to shape, hold to sustain); (c) a distinct, easy gesture for the turn; (d) the music proposing the likely ornament for a note so a small gesture gets a good one, the player still choosing whether and when.
4. *Prototypes on a listening page* (A/B clips of the same passage), machine-checked before the owner hears it; then the owner chooses.

**State.** Plan written; helpers 1 and 2 starting.
**Needs the owner.** Nothing yet.

## Study 2: lift (WP10; settles r4)

**Question.** Lift's original aim (D213, D293, D508): the subject heard as protagonist when it enters, "by ear, not by loudness", the player forward in its own entries and merged otherwise, inner voices never buried. Today this is done crudely: +2 dB on the player's subject notes, +1 dB on the band's, plus a balance table. Are there subtler, more musical ways, as a performer would do it (f6: "if performers do it, why shouldn't we?")?

**Plan.**
1. *What the game does now* (helper, code): every mechanism that shapes how a subject stands out (entry lifts, the subject's sound layers, phrasing weights, balance table, band making room), and the rendering tools a listening page can use.
2. *How it can be done more subtly* (helper, sources): how harpsichordists and organists bring out an entry without loudness (timing: a melody voice sounding a few milliseconds early, a slight agogic stretch at the entry; articulation contrast; registration), what hearing research says about following one voice among several (onset timing, timbre, space), and what mixing engineers do (unmasking by frequency rather than level).
3. *Choose 3 to 5 fugues* with the best articulation and performance studies in the repository.
4. *Listening page*: each fugue in at least four versions: no lift; lift as now; lift on the player's voice only; one or two subtler kinds from step 2. Machine-checked (note counts, each line audible alone, no masking, variants really differ) before the owner hears it. His ear decides r4.

**State.** Plan written; helpers 1 and 2 starting.
**Needs the owner.** Nothing yet.
