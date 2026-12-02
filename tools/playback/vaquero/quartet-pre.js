// D1289: GUITAR QUARTET's sketch for render.cjs (PRE=...): round 5's clip 3 rebuilt on BOSSA NOVA's slot (render only; the game untouched).
// Usage: window.__gq = { vib, vibScale, spread: { ms, cents, db, tone } } before it, e.g.
//   PRE="window.__gq={vib:true,spread:{ms:8,cents:1.5,db:0.5,tone:0.4}}; $(cat tools/playback/vaquero/quartet-pre.js)" DRUMS=none LIST=<[["bossaNova","wtc2f07",1]]> node tools/touch/listening-session/render.cjs <out> wtc2f07
const { PATCHES } = await import('/src/touch/sound/patches.ts');
const { SAMPLED } = await import('/src/touch/sampled.ts');
const { presetById } = await import('/src/touch/sound.ts');
const L = await import('/src/touch/classical-vib.ts');
const V = window.__gq || {};
L.GQ_LAB.vib = !!V.vib; L.GQ_LAB.vibScale = V.vibScale ?? 1;
const hu = V.spread ? { humanize: V.spread } : {};
PATCHES.gq1 = { ...PATCHES.c27, sample: 'cvGuitar', shelf: { hz: 3000, db: 1.5 }, ...hu };
PATCHES.gq2 = { ...PATCHES.gq1 };
PATCHES.gq3 = { ...PATCHES.c27, sample: 'cvGuitarLow', shelf: { hz: 2500, db: -2 }, ...hu };
PATCHES.gq4 = { ...PATCHES.gq3 };
for (const k of ['cvGuitar', 'cvGuitarLow']) SAMPLED[k].pedal = { short: 0.2, shortTau: 0.04, tau: 0.28 };
const pr = presetById('bossaNova');
pr.slots = ['gq1', 'gq2', 'gq3', 'gq4'];
pr.by = { 1: [['gq1', 0]], 2: [['gq1', -0.2], ['gq3', 0.2]], 3: [['gq1', -0.2], ['gq2', 0], ['gq3', 0.2]], 4: [['gq1', -0.3], ['gq2', -0.1], ['gq3', 0.1], ['gq4', 0.3]] };
pr.pieces = undefined; pr.fx = 'salon'; pr.room = 0.35; pr.groove = undefined;
pr.slim = { rate: 32000, pluckedS: 6, stride: 1, oneLayer: true };
