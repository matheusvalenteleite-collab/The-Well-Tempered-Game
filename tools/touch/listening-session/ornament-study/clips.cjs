// The ornament study's clips: harpsichord, WTC II Prelude 9 (E major), the bass (voice 3 of the file): a short note, then a long FREE cadential note
// (4.2 s, rel 1) and a long PRINTED trill (2.1 s, rel 2). Same scripted thumb for A (today: all flags off) and B (the proposal), except clip 4.
const { leg, rest } = require('./render.cjs');
const seq = (n, px, ms, gap = 0) => Array.from({ length: n }, (_, i) => [leg(i % 2 ? -px : px, ms), ...(gap ? [rest(gap)] : [])]).flat();
const start = seq(8, 6, 45);                                  // a normal start: eight quick rocks
const W = { from: 129, n: 4, after: 1.0, dur: 24 };
const FREE = 1, PRINT = 2;
const one = (steps, at = 0) => [{ at, steps }];
const CLIPS = {
  tired_free:  { ...W, endNote: FREE,  title: 'A tired thumb, free note', flag: 'momentum', per: { [FREE]: one([...start, ...seq(10, 6, 70, 305)]) } },
  tired_print: { ...W, endNote: PRINT, title: 'A tired thumb, printed trill', flag: 'momentum', per: { [PRINT]: one([...start, ...seq(8, 6, 70, 305)]) } },
  again_free:  { ...W, endNote: FREE,  title: 'Shake, rest, shake again, free note', flag: 'reenter', per: { [FREE]: one([...start, rest(600), ...seq(8, 6, 45)]) } },
  again_print: { ...W, endNote: PRINT, title: 'Shake, rest, shake again, printed trill', flag: 'reenter', per: { [PRINT]: one([...start, rest(600), ...seq(8, 6, 45)]) } },
  shaped_free: { ...W, endNote: FREE,  title: 'The trill shaped, free note', flag: 'shaped', per: { [FREE]: one(seq(36, 6, 45)) } },
  shaped_print:{ ...W, endNote: PRINT, title: 'The trill shaped, printed trill', flag: 'shaped', per: { [PRINT]: one(seq(36, 6, 45)) } },
  flick:       { ...W, endNote: FREE,  title: 'A flick for the turn', flag: 'flickTurn',
    perA: { [FREE]: one([leg(7, 40), leg(-7, 40)], 2100) },        // today's nearest: a quick vertical wag late in the note (the turn after the note)
    perB: { [FREE]: one([leg(0, 90, 22)], 2100) } },               // the proposal: a quick sideways flick
};
module.exports = { CLIPS };
