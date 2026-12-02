// D1267, BEATLES' third guitar and fifth voice after the owner's verdict on the fuzz ("sounds horrible, not even musical, the fuzz dominated the whole thing";
// "maybe a 12-string guitar … something like the famous 12 string Rickenbacker"; "Billy Preston as the fifth instrument, his distinctive rhodes"): render-only PRE.
// usage: node beatles5-pre.cjs <T12|RHO>: T12 the third guitar strung as a twelve-string (SALSA's tres' courses: from B3 up the unison twin, below it the octave string);
// RHO the electric piano (BOSSA NOVA's FM Rhodes) in the five-voice pieces' rock voice's seat.
const w = process.argv[2];
if (!['T12', 'RHO'].includes(w)) throw new Error('T12 or RHO');
const lev = process.argv[3] || '0.18';
process.stdout.write(`
const { PATCHES } = await import('/src/touch/sound/patches.ts');
const FX = await import('/src/touch/band-fx.ts');
const { PRESETS } = await import('/src/touch/sound/presets.ts');
const b = PRESETS.find((p) => p.id === 'beatles');
if ('${w}' === 'T12') {
  PATCHES.a3Hofner.one = { courses: { split: 59, unison: { gain: 0.9, cents: 6, delay: 0.004, shelf: 2 }, octave: { gain: 1.0, shelf: 4 } } };
  PATCHES.a3Hofner.level = PATCHES.a3Hofner.level * ${lev};
}
if ('${w}' === 'RHO') {
  FX.BAND_CHAINS.beatles.lanes.keys = [{ kind: 'tape', drive: 1.3, rolloff: 7500 }, { kind: 'place', pan: 0.25 }];
  PATCHES.bRhodes = { ...PATCHES.b2Rhodes, lane: 'keys', send: PATCHES.a2Guitar.send, level: ${lev} };
  const sw = (sl) => sl.map((s) => [s[0] === 'a3Vox' ? 'bRhodes' : s[0], ...s.slice(1)]);
  b.by = { ...b.by, 5: sw(b.by[5]) };
  b.pieces = Object.fromEntries(Object.entries(b.pieces ?? {}).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([n, sl]) => [n, sw(sl)]))]));
}
`);
