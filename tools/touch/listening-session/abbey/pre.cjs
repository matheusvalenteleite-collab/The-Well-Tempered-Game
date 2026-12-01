// D1260, ABBEY ROAD AS "THE BEATLES PLAYING BACH": the candidates' PRE (render.cjs runs it in the page before the render; the game untouched).
// usage: node pre.cjs <B|C|D>   prints the PRE body. B: rock piano on the tenor; C: Mellotron; D: electric piano.
// George = today's Gretsch lane (left, Leslie, ADT); John = Karoryfer's electric guitar (right, a little crunch, hollow-body mids);
// Paul = the picked bass with its long notes held (as the double bass's D1095 hold); fourth instrument per candidate.
const which = process.argv[2];
const fourth = { B: 'abPiano', C: 'k2Tron', D: 'b2Rhodes' }[which];
if (!fourth) throw new Error('B, C or D');
const pre = `
const { PATCHES } = await import('/src/touch/sound/patches.ts');
const { BAND_CHAINS } = await import('/src/touch/band-fx.ts');
const { PRESETS } = await import('/src/touch/sound/presets.ts');
const SM = await import('/src/touch/sampled.ts');
const L = BAND_CHAINS.abbeyRoad.lanes;
L.john = [{ kind: 'eq', bands: [{ type: 'peaking', hz: 1200, db: 2.5, q: 0.9 }, { type: 'lowpass', hz: 5200, q: 0.7 }] }, { kind: 'tape', drive: 1.9 }, { kind: 'place', pan: 0.7 }];
L.keys = [{ kind: 'tape', drive: 1.3, rolloff: 7500 }, { kind: 'place', pan: 0.25 }];
PATCHES.bJohn = { ...PATCHES.a2Guitar, sample: 'rockGuitar2', level: 0.85, lane: 'john', shelf: undefined };
PATCHES.bKeys = { ...PATCHES.${fourth}, lane: 'keys', send: PATCHES.a2Guitar.send };
SM.SAMPLED.rockBass.sustain = SM.JAZZ_BASS_SUSTAIN;
const ab = PRESETS.find((p) => p.id === 'abbeyRoad');
ab.by = {
  1: [['a2Guitar', 0]],
  2: [['a2Guitar', 0], ['a2Bass', 0]],
  3: [['a2Guitar', 0], ['bJohn', 0], ['a2Bass', 0]],
  4: [['a2Guitar', 0], ['bJohn', 0], ['bKeys', 0${which === 'B' ? ', 1.2' : ''}], ['a2Bass', 0]],
  5: [['a2Guitar', 0], ['bJohn', 0], ['a2Trumpet', 0], ['bKeys', 0], ['a2Bass', 0]],
};
ab.pieces = undefined;
`;
process.stdout.write(pre);
