// D1347, the twelve-string tenor and Paul's Hofner bass (the owner, 2 Dec): the candidates' PRE (render.cjs; the game untouched).
// usage: node paul-pre.cjs <A|B|C|D>   A today's BEATLES before D1347 (the clean Hofner Club third guitar, the picked babyblue bass held);
// B the twelve-string tenor, the old bass; C the new bass (the fingered neck-pickup Washburn, short), the old tenor; D both new (the game as it is now: no PRE needed).
const which = process.argv[2];
if (!'ABCD'.includes(which) || which.length !== 1) throw new Error('A, B, C or D');
process.stdout.write(`
const CAND = '${which}';
if (CAND !== 'D') {
const { PATCHES } = await import('/src/touch/sound/patches.ts');
const FX = await import('/src/touch/band-fx.ts');
const L = FX.BAND_CHAINS.beatles.lanes;
if (CAND === 'A' || CAND === 'C') {
  delete L.twelve;
  L.hofner = [{ kind: 'eq', bands: [{ type: 'peaking', hz: 2200, db: 1.5, q: 0.9 }, { type: 'lowpass', hz: 6500, q: 0.7 }] }, { kind: 'tape', drive: 1.3 }, { kind: 'place', pan: -0.15 }];
  PATCHES.a3Hofner = { ...PATCHES.a3Hofner, sample: 'rockGuitar3', one: {}, level: 0.7, lane: 'hofner' };
}
if (CAND === 'A' || CAND === 'B') {
  L.bass = [{ kind: 'eq', bands: [{ type: 'peaking', hz: 150, db: 2.5, q: 0.9 }, { type: 'lowpass', hz: 1600, q: 0.7 }] }, { kind: 'gain', db: 0, phoneDb: 3.2 }];
  PATCHES.a3Bass = { ...PATCHES.a3Bass, sample: 'rockBassHeld' };
}
}
`);
