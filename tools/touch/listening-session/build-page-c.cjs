// The listening assortment's three pages (docs/design/LISTENING-ASSORTMENT.md) from pieces-C.json, meta-c.json (names, from the game)
// and render.cjs's per-clip JSON (BY_SOUND=1, SUF=-t0..-t5). usage: node build-page-c.cjs <render dir> <out dir> [urls.json]
// Writes <out>/p1|p2|p3/index.html; the mp3s go beside each page as audio/<sound>--<id>-t<step>.mp3.
const fs = require('fs');
const [rdir, odir, urlsFile] = process.argv.slice(2);
const L = require('./pieces-C.json'), M = require('./meta-c.json');
const urls = urlsFile && fs.existsSync(urlsFile) ? JSON.parse(fs.readFileSync(urlsFile, 'utf8')) : {};
const SN = { harpsichordSampled: 'HARPSICHORD (SAMPLED)', pianoSampled: 'PIANO (SAMPLED)', chamberOrgan: 'PIPE ORGAN', stringConsort: 'STRING CONSORT', baroqueBand: 'BAROQUE BAND', oboeTrio: 'ZELENKA TRIO', bachBrass: 'BACH BRASS', jazzQuartet: 'JAZZ QUARTET', salsa: 'SALSA', chorinho: 'CHORINHO', abbeyRoad: 'ABBEY ROAD', krautrock: 'PSYCH', bossaNova: 'BOSSA NOVA', vaudeville: 'VAUDEVILLE', fluteHarp: 'FLUTE & HARP', orchestraOrgan: 'ORCHESTRA & ORGAN', chip: 'CLASSIC CHIP', gameboy: 'GAME BOY', super16: 'SUPER 16-BIT', sid64: 'SID 64', analog: 'SWITCHED-ON', berlinSchool: 'BERLIN SCHOOL', tomita: 'TOMITA', vocalSynth: 'VOCAL SYNTH', soloVoices: 'SOLO VOICES' };
const PAGES = [
  { label: 'I · Keyboards, organ, ensembles', groups: [['Keyboards and organ', ['harpsichordSampled', 'pianoSampled', 'chamberOrgan', 'orchestraOrgan']], ['Strings, winds and ensembles', ['stringConsort', 'baroqueBand', 'oboeTrio', 'bachBrass', 'fluteHarp']]] },
  { label: 'II · Bands', groups: [['Bands', ['jazzQuartet', 'salsa', 'chorinho', 'abbeyRoad', 'krautrock', 'bossaNova', 'vaudeville']]] },
  { label: 'III · Synths, chips, voices', groups: [['Game consoles and chips', ['chip', 'gameboy', 'super16', 'sid64']], ['Synthesizers', ['analog', 'berlinSchool', 'tomita']], ['Voices', ['vocalSynth', 'soloVoices']]] },
];
const COL = { aof: 'The Art of Fugue', mo: 'Musical Offering', inv: 'Inventions', sin: 'Sinfonias', duet: 'Clavier-Übung III, Duets', keyboard: 'Keyboard works', goldberg: 'Goldberg Variations', suite: 'French Suite 5', orgel: 'Orgelbüchlein', schuebler: 'Schübler Chorales', cu3: 'Clavier-Übung III', ofugue: 'Organ fugues', mass: 'Mass in B minor', motet: 'Motet', concerto: 'Concerto for Two Violins', cantata: 'Cantata' };
const label = (id) => {
  const m = M[id], bwv = m.pop.split(' · ')[0];
  const wtc = /^wtc([12])([fp])/.exec(id);
  if (wtc) {
    const book = `WTC ${wtc[1] === '1' ? 'I' : 'II'}`;
    return wtc[2] === 'f' ? { name: m.nick, nick: null, sub: `${book} · ${m.title} · ${bwv}`, short: `${m.nick} (${book} fugue)` }
      : { name: m.title, nick: `prelude to ${m.nick}`, sub: `${book} · ${bwv}`, short: `${m.title} (${book})` };
  }
  if (id === 'bwv582') return { name: 'Passacaglia and Fugue in C minor', sub: `Organ works · ${bwv}`, short: 'Passacaglia BWV 582' };
  const col = COL[m.col] || (id.startsWith('bwv1080') ? COL.aof : '');
  let name = m.title.replace(/, BWV \d+[a-z]?$/, '').replace(/^Mass in B minor, BWV 232: \d+\. /, '').replace(/^Goldberg Variations, /, '').replace(/^French Suite No\. 5 in G major, /, '').replace(/^Fürchte dich nicht, BWV 228: /, 'Fürchte dich nicht: ');
  return { name, sub: `${col}${col ? ' · ' : ''}${bwv}`, short: `${name} (${bwv})` };
};
const clip = (sound, id, role) => {
  const key = `${sound}--${id}`, bars = [], secs = [];
  for (let s = 0; s < 6; s++) {
    const j = JSON.parse(fs.readFileSync(`${rdir}/${key}-t${s}.json`, 'utf8'));
    bars.push(j.toBar); secs.push(Math.round(fs.statSync(`${rdir}/${key}-t${s}.f32`).size / 8 / 32000));
  }
  return { key, role, voices: M[id].voices, bars, secs, ...label(id) };
};
const choices = [];
for (const s of Object.keys(SN)) {
  const r = L.filter((x) => x[0] === s);
  if (!r.length) continue;
  choices.push([SN[s], label(r.find((x) => x[3] === 'usual')[1]).short, label(r.find((x) => x[3] === 'wtc')[1]).short, r.filter((x) => x[3] === 'unusual').map((x) => label(x[1]).short).join('; ')]);
}
// order the table as the pages are
const order = PAGES.flatMap((p) => p.groups.flatMap((g) => g[1])).map((s) => SN[s]);
choices.sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
PAGES.forEach((p, i) => {
  const data = {
    title: `Listening Assortment ${['I', 'II', 'III'][i]}`,
    pages: PAGES.map((q, j) => ({ label: q.label, here: i === j, url: urls[`p${j + 1}`] || null })),
    groups: p.groups.map(([g, ss]) => ({ label: g, items: ss.map((s) => ({ soundName: SN[s], clips: L.filter((x) => x[0] === s).map((x) => clip(s, x[1], x[3])) })) })),
    choices,
  };
  if (i === 0 && fs.existsSync(`${odir}/p1/audio/ab-stringConsort--wtc1f04-stereo.mp3`)) data.extra = {
    title: 'Encoding check: mono 64 kbps against stereo 96 kbps',
    note: 'To keep the three pages within their size limit, every clip above is mono at 64 kbps; the first listening page used stereo at 96 kbps. Measured, the two keep the same balance of low, middle and high frequencies (within 0.3 dB); what mono loses is the stereo spread, which a phone speaker barely shows. Here are two clips both ways, at the game\'s tempo. If you hear a difference that matters on your phone, say so and the pages can go back to stereo, split into more pages.',
    clips: [['stringConsort--wtc1f04', 'STRING CONSORT · The Cross'], ['pianoSampled--bwv795', 'PIANO · Sinfonia 9 in F minor']].flatMap(([k, n]) => [
      { key: `ab-${k}-stereo`, name: `${n}: stereo 96 kbps (as before)`, sub: '', secs: Math.round(fs.statSync(`${rdir}/${k}-t3.f32`).size / 8 / 32000) },
      { key: `ab-${k}-mono`, name: `${n}: mono 64 kbps (as on this page)`, sub: '', secs: Math.round(fs.statSync(`${rdir}/${k}-t3.f32`).size / 8 / 32000) }]),
  };
  fs.mkdirSync(`${odir}/p${i + 1}`, { recursive: true });
  const html = fs.readFileSync(__dirname + '/page-c-template.html', 'utf8').replace('/*TITLE*/', data.title).replace('/*DATA*/{}', JSON.stringify(data).replace(/</g, '\\u003c'));
  fs.writeFileSync(`${odir}/p${i + 1}/index.html`, html);
  console.log(`p${i + 1}`, data.groups.reduce((n, g) => n + g.items.reduce((m, it) => m + it.clips.length, 0), 0), 'clips');
});
