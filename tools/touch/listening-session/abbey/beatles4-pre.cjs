// D1264, BEATLES' FOURTH VOICE (the owner, 2 Dec: "so many bands already have the piano"): the candidates' PRE (render.cjs; the game untouched).
// usage: node beatles4-pre.cjs <A|B|C|D>   A today's piano; B a third guitar, the fuzz of "Revolution" and "Taxman"; C two double-tracked rock voices on
// "ooh" (one on four voices, two on five; the guitars and the bass as they are); D the fuzz guitar on the alto seat and a double-tracked voice on the tenor.
const which = process.argv[2];
if (!'ABCD'.includes(which) || which.length !== 1) throw new Error('A, B, C or D');
process.stdout.write(`
const CAND = '${which}';
if (CAND !== 'A') {
const { PATCHES } = await import('/src/touch/sound/patches.ts');
const FX = await import('/src/touch/band-fx.ts');
const { PRESETS } = await import('/src/touch/sound/presets.ts');
const L = FX.BAND_CHAINS.beatles.lanes;
L.fuzz3 = [{ kind: 'gain', db: FX.KRAUT2_FUZZ_IN_DB }, { kind: 'fuzz', drive: FX.KRAUT2_FUZZ_DRIVE, tone: 2600, level: 0.06 }, { kind: 'gain', db: FX.KRAUT2_FUZZ_DB }, { kind: 'place', pan: -0.25 }];
L.vox = [{ kind: 'adt', delay: 0.024, depth: 0.003, rate: 0.7, spread: 0.5, level: 0.95 }, { kind: 'tape', drive: 1.5 }, { kind: 'place', pan: 0 }];
PATCHES.bFuzz = { ...PATCHES.k2Fuzz, lane: 'fuzz3', level: 0.7 };
PATCHES.bVoxT = { ...PATCHES.singT, sing: { ...PATCHES.singT.sing, vowel: 'o' }, lane: 'vox', level: PATCHES.singT.level * 0.8 };
PATCHES.bVoxB = { ...PATCHES.singB, sing: { ...PATCHES.singB.sing, vowel: 'o' }, lane: 'vox', level: PATCHES.singB.level * 0.75 };
const b = PRESETS.find((p) => p.id === 'beatles');
const G = ['a2Guitar', 0], J = ['a3John', 0], P = ['a3Bass', 0];
const by = { 1: b.by[1], 2: b.by[2], 3: b.by[3] };
if (CAND === 'B') { by[4] = [G, J, ['bFuzz', 0], P]; by[5] = [G, J, ['bFuzz', -0.1], ['bFuzz', 0.1], P]; }
if (CAND === 'C') { by[4] = [G, J, ['bVoxT', 0], P]; by[5] = [G, J, ['bVoxT', 0], ['bVoxB', 0], ['a3Bass', 0, 1.2]]; }
if (CAND === 'D') { by[4] = [G, J, ['bVoxT', 0], P]; by[5] = [G, J, ['bFuzz', 0], ['bVoxT', 0], ['a3Bass', 0, 1.2]]; }
b.by = by;
b.pieces = {};
}
`);
