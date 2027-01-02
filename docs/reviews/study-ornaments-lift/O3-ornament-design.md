# O3. Ornaments: why they feel as they do, and the study's proposals (study lead, 6 Dec)

Builds on O1 (code trace) and O2 (practice and other instruments).

## Why the owner's experience follows from the code (O1)
1. **The mordent is the default** because the reader decides at the *first* turn-back of the thumb (D1396's early read, there so an ornament can sound at the note's start). A small natural wobble on landing is therefore a finished mordent before a trill or turn can be asked for.
2. **The turn ("spin") is rare** because no gesture asks for it: it comes only from a two-rock shake begun *late* on a long note (at least a beat, 600 ms, 40% in, no falling second after it), or from a trill begun with too little room left. The player cannot aim at it.
3. **Long trills are tiring** because the trill lives only while the thumb keeps up about four counted rocks a second, each steep, at least 3 px, none slower than 90-220 ms; one rock too slow erases the count, and a gap over a quarter-second ends the trill for good. The *sound* runs at a fixed ~10 notes a second whatever the thumb does, so the work buys nothing audible: the effort is pure upkeep.
4. **No way back midway:** on a *printed* trill, once it stops it cannot start again in that note (the printed path has no re-arm). On a free trill it can, but only with a fresh 2-3 rock gesture, which is often read as "late" and comes out a turn or a mordent instead.
5. **A finding for the owner:** on his own line on a phone, a printed ornament plays only if he shakes; tapped plainly, the note stays plain (D278, "on a phone the ornament is the player's"; the band and computer keys always play the print). This is by design, but it sits uneasily beside "written trills are always played": he should confirm which he wants.

**Standing rule since D1961 (owner, 6 Dec): every ornament, existing or new, is made while the note is held; a lift never makes one.** All proposals below act on a held note.

## Proposals (each keeps: no added notes beyond the ornament the player asks for or the print gives; no words drawn; works for both thumbs at 932x430 and 667x375 because none needs more travel than today's shake)
- **P1. A trill with momentum (the main cure for fatigue).** Once a trill is begun, each rock buys it time (about half a beat, at most 500 ms) instead of the trill dying 250 ms after the last rock. A slow, relaxed rock every half-beat keeps it going; stopping or lifting ends it with a clean landing on the main note. The player still decides how long it lasts; it simply costs a quarter of the motion.
- **P2. Back into the trill midway.** A settled trill, printed or free, restarts on the first two rocks within the same note (no fresh early-read, so it cannot be misread as a mordent or a turn). The owner accepted this on the explain page (6 Dec).
- **P3. A trill shaped like a player's** (from O2): it begins on the upper note held a little (about a trill unit and a half), then speeds up from about 6 to the instrument's rate over its first half-beat, and ends cleanly: on a printed trill with a written ending, the written ending; otherwise a stop on the main note. Notes are the same ones the trill already plays; only their timing changes.
- **P4. An aimable turn.** Two candidates, to be tried: (a) on plucked instruments (harpsichord, lute, harp), where a sideways sway does nothing today, a quick sideways flick on a held note gives the turn; on bowed and wind sounds the sway is already the bow and the tremulant, so (b) there, a rock that *overshoots* (down past the start and back up in one stroke) gives the turn. (a) is simpler; (b) works everywhere but is subtler to learn.
- **P5. The music chooses the shape, the thumb chooses the place** (already half done: an up-first rock is "named by the music"). Extend it: on a cadential long note an up-first rock gives a trill with upper-note start; on a short note in a run it gives a Schneller; repeats of the same figure vary slightly in speed. The player never has to pick among fine variants.

Not proposed: anything that plays an ornament the player did not ask for on a note without a print; that would be adding notes.

## The ornament listening page (next)
Scripted thumb through the real game offline (`tools/touch/ornament-ab.cjs`), harpsichord, one long printed trill and one free cadential trill:
1. a tired thumb (rocks every 350-400 ms): today (trill dies, note goes plain) vs P1 (trill continues);
2. shake, rest, shake again: today (stays plain) vs P2 (resumes);
3. today's flat ~10/s trill vs P3 (upper-note start, acceleration, clean ending);
4. P4: the turn by flick.
Machine checks: note counts per clip, each clip's ornament notes at the written pitches, A and B really different where claimed.
