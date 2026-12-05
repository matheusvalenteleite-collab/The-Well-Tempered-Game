# Thin textures: articulation and performance knowledge (research brief)

Owner's request (5 Dec 2026, to the session "Mattheson"): improve the game's articulation and performance knowledge of
the WTC preludes and the other two-part pieces (Inventions, Sinfonias, Duets, other two-voice movements), piece by piece,
and learn from them general rules for pieces with few voices. Why: thin pieces sound "the same all through" and
"mechanical", and the pieces the bands play robotically upset the owner most. Research only; nothing in the game changes.
A builder later turns the recipes into readings (as `tools/touch/listening-session/wtc2p01-period.py` did) and the owner
hears them on a listening page before anything ships.

## What the game already has (read before writing)
- The 48 fugues: Busoni's whole-piece readings, the books' subject readings (Keller, Bodky, Riemann: `docs/wtc/readings/README.md`),
  a character per fugue (`src/touch/character.ts`). The Art of Fugue: the print's marks.
- Preludes, Inventions, Sinfonias, Duets and the rest: only the generic tables per instrument, plus the band's articulation
  "by the music" where switched on (`src/touch/music-articulation.ts`: E = repeated note/leap/step released by 25/15/5%;
  S = the subject articulated alike at every entry; M = strong beats held longer, off-beats shorter; lengths only).
- One prelude has a researched reading: WTC II/1, PERIOD RULES (`docs/wtc/readings/period/wtc2p01-period.json`, the script
  above), approved by the owner by ear: stepwise sixteenths slurred in pairs from the beat, eighths portato by step and
  staccato by leap, leggiero. The format is `wtc-reading/2`; its marks are `staccato, wedge, tenuto, portato, accent,
  marcato, fermata`, plus slurs, breaths, sections. A hold-over (a note sustained past its written length, as in broken
  chords) does not exist in the format yet: if a piece needs it, say so; that is a finding.
- Notes: `data/touch/pieces.json` (WTC; tpq 1920, so a sixteenth is 480 ticks; `voices[v]` = [onset, duration, midi, ...],
  highest voice first; `bars`, `meter`, `sections`) and `data/touch/more-bach.json` (the rest, same format).

## The owner's walls (never break)
- Whole works only; never add notes. Ornaments only from the print. No continuo realisation (no added chords).
- Loudness is never tied to the score. Articulation works by LENGTH and TIMING (how long a note is held, small lingerings),
  never by automatic loudness. Dynamics/registration ideas go in a separate "for the player's gestures" line, never automatic.
- Classical instruments play only as their players can (bow strokes, tonguing, a harpsichord's touch).
- PERIOD RULES are not played on PIANO or STRING CONSORT (the owner: modern instruments, today's style). Where a piece's
  modern-style reading differs (e.g. Busoni), note it separately.

## Sources, in order of authority (never fabricate; flag memory)
1. Bach's own sources: WTC I autograph (P 415, 1722); WTC II London autograph (BL Add. MS 35021) and Altnickol's copies;
   the Clavierbüchlein for W. F. Bach (1720: early versions of eleven WTC I preludes, and of the Inventions and Sinfonias as
   Praeambula and Fantasiae); the 1723 fair copy of the Inventions and Sinfonias (P 610, with Bach's title page on
   "cantabile" playing); the Clavier-Übung prints (Duets, Goldberg) with their engraved marks. Say what slurs/marks the
   source has only if you are confident; otherwise "not verified".
2. Treatises: C.P.E. Bach, *Versuch* I (1753), ch. 3; Quantz, *Versuch* (1752), chs. XI, XII, XVII; Marpurg,
   *Anleitung zum Clavierspielen* (1755) on the ordinary touch; Türk, *Klavierschule* (1789), ch. 6; Couperin,
   *L'art de toucher le clavecin* (1716) for French-style pieces; Mattheson, *Der vollkommene Capellmeister* (1739) on
   affect and dance types; Forkel (1802) on Bach's touch.
3. Scholarship: John Butt, *Bach Interpretation: Articulation Marks in Primary Sources of J. S. Bach* (1990); David
   Ledbetter, *Bach's Well-tempered Clavier: The 48 Preludes and Fugues* (2002), on the preludes' genres; Paul Badura-Skoda,
   *Interpreting Bach at the Keyboard* (1993); Bodky (1960); Keller (1965); Meredith Little and Natalie Jenne, *Dance and
   the Music of J. S. Bach* (1991/2001), for dance types.
4. Editions (the modern line): Busoni, Czerny, Bischoff; and the common practice of period-instrument players, described in
   general terms, never as invented quotations.
Use web search where available to verify; page numbers only when verified. "Not verified" beats invention.

## Output per piece: `docs/research/thin-textures/<group>/<id>.md`
1. **Identity**: id, title, metre, voices, bars, genre (Ledbetter-style: figuration prelude, invention, sinfonia/trio,
   toccata, dance type, arioso, fugal, etc.), the affect in one line.
2. **What the sources give**: Bach's own marks (with confidence), early versions, what the treatises' general rules imply
   for this kind of writing, where editions disagree.
3. **The figures**: the piece's recurring figures, described so a script can find them in the notes (note value, step or
   leap, position in the beat, which voice, which bars). Check them against the note data (a short Python count).
4. **The recipe**: a fenced ```json block: `{ "id", "character", "tempoClass" ("grave".."presto"), "metre": weight
   pattern, "rules": [ { "voice": "all"|index, "bars": [from,to]|null, "find": the figure in plain terms and fields
   (value in ticks, motion, anchor), "do": "slur2"|"slur3"|"slur4"|"slurGroup"|"portato"|"staccato"|"half"|"tenuto"|"join"|
   "holdOver"|"breath"|"lean", "why", "basis": "source"|"treatise"|"judgement", "touches": number of notes it affects } ],
   "subject": articulation of the head motif if imitative, "breaths": [bar list with reason], "notes": [...] }`.
   Rules must resolve against the notes; state the count each touches.
5. **Per instrument family**: harpsichord/organ (touch, hold-overs), bowed strings (bow strokes), winds (tonguing pairs),
   plucked (lute/harp: no slides), and what the modern instruments (piano, string consort) would do instead.
6. **For the player's gestures** (never automatic): terraced contrasts, registration changes, sections where the doubled
   bass could come in or leave.
7. **Confidence and open questions.**

Keep each file tight (about one page). Workers return at most five lines.
