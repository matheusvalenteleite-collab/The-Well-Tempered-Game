// D1348, the twelve-string's second build: PRE (render.cjs; the game untouched). usage: node twelve-pre.cjs <A|B>   A the first twelve-string (D1347's courses and lane); B the game as it is now (no PRE needed).
const which = process.argv[2];
if (!'AB'.includes(which) || which.length !== 1) throw new Error('A or B');
process.stdout.write(`
if ('${which}' === 'A') {
const { PATCHES } = await import('/src/touch/sound/patches.ts');
const FX = await import('/src/touch/band-fx.ts');
FX.BAND_CHAINS.beatles.lanes.twelve = [{ kind: 'eq', bands: [{ type: 'peaking', hz: 3200, db: 3, q: 0.9 }, { type: 'lowpass', hz: 8000, q: 0.7 }] }, { kind: 'comp', model: 'fairchild' }, { kind: 'tape', drive: 1.2 }, { kind: 'place', pan: -0.15 }];
PATCHES.a3Hofner = { ...PATCHES.a3Hofner, one: { courses: { split: 59, unison: { gain: 0.9, cents: 6, delay: 0.004, shelf: 2 }, octave: { gain: 1.0, shelf: 4 } } } };
}
`);
