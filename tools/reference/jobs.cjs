// The fixed set of sounds: every sound of the picker on a piece it is the opening sound of (or, where there is none, on I/2),
// and a spread of pieces by family and voice count on their own opening sound. Ten seconds each, player and band together.
// Do not change this list during the clean-up: it is what "nothing changed" means (docs/CLEAN-VERSION-PLAN.md, step 1).
const sounds = {
  chip: 'wtc2f11', gameboy: 'wtc1f03', super16: 'wtc2f19', sid64: 'wtc1f21', harpsichordSampled: 'wtc2f02', pianoSampled: 'wtc1f08', chamberOrgan: 'bwv1079-ric6',
  analog: 'wtc1f07', berlinSchool: 'wtc1f02', berlinMinimal: 'wtc1f02', detroitTechno: 'wtc1f02', minimal: 'wtc1f02', tomita: 'wtc1f11',
  stringConsort: 'wtc1f04', baroqueBand: 'wtc1f09', oboeTrio: 'wtc1f13', bachBrass: 'wtc1f05', jazzQuartet: 'wtc1f06', salsa: 'wtc2f10', chorinho: 'wtc2f01', abbeyRoad: 'wtc1f16',
  beatles: 'wtc1f02', krautrock: 'wtc1f20', bossaNova: 'wtc2f07', fluteHarp: 'wtc1f17', orchestraOrgan: 'bwv232-07', vocalSynth: 'wtc1f12', soloVoices: 'wtc1f10',
  capella: 'bwv232-03', capellaChoir: 'bwv232-07', capellaRec: 'bwv232-07', popChoir: 'wtc1f01', ddspStrings: 'wtc1f02', ddspYou: 'wtc1f02',
};
const own = ['wtc1p01', 'wtc2f09', 'bwv1080-01', 'bwv772', 'bwv787', 'bwv802', 'bwv988-01', 'bwv232-01', 'bwv228-1', 'chor001'];
module.exports = [
  ...Object.entries(sounds).map(([sound, piece]) => ({ name: `sound-${sound}`, piece, sound, player: 0, solo: 'mix', secs: 10 })),
  ...own.map((piece) => ({ name: `piece-${piece}`, piece, player: 0, solo: 'mix', secs: 10 })),
];
