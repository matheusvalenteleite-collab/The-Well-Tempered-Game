// D1309 (trial): CAPELLA's readings for the game. Every movement's "print and words" reading (docs/wtc/readings/mass/<id>-words.json,
// wtc-reading/2: mass-print.py for Kyrie I and Cum Sancto, mass-print-all.py for the rest) converted to the game's Reading as
// render.cjs's READING= injects it (the same fields), into one file the game loads only when a CAPELLA sound is chosen
// (src/touch/capella-readings.ts). usage (repository root): node tools/touch/listening-session/capella-readings.cjs
const fs = require('fs');
const dir = 'docs/wtc/readings/mass';
const pick = (o, ks) => Object.fromEntries(ks.filter((k) => o[k] !== undefined && o[k] !== null).map((k) => [k, o[k]]));
const out = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('-words.json')).sort()) {
  const B = JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'));
  out[B.piece] = { id: 'capella', author: 'THE PRINT AND THE WORDS', work: B.title, year: 1856, pages: null, tempo: null, tempoText: B.tempo?.text ?? null, character: B.character ?? null,
    basis: 'explicit', quote: null, notes: [], legato: false, slurs: [], level: null, shape: null, plan: [], restQuote: null, restSummary: null,
    whole: { heading: B.tempo?.text ?? null,
      tempo: [...(B.tempo?.changes ?? []), ...(B.tempo?.notes ?? [])].map((x) => pick(x, ['on', 'text', 'kind'])).sort((a, b) => a.on - b.on),
      marks: (B.marks ?? []).map((m) => pick(m, ['v', 'on', 'art'])), slurs: (B.slurs ?? []).map((x) => pick(x, ['v', 'from', 'to', 'kind', 'lastShort'])),
      dyn: (B.dyn ?? []).map((x) => pick(x, ['on', 'voices', 'mark'])), hairpins: (B.hairpins ?? []).map((x) => pick(x, ['voices', 'from', 'to', 'dir'])),
      text: (B.text ?? []).map((x) => pick(x, ['on', 'voices', 'text', 'span'])), breaths: (B.breaths ?? []).map((x) => pick(x, ['v', 'on', 'kind'])),
      rules: (B.rules ?? []).map((x) => pick(x, ['scope', 'art'])), sections: [], ornaments: (B.ornaments ?? []).map((x) => pick(x, ['v', 'on', 'sign', 'optional', 'realisation'])) } };
}
fs.writeFileSync('data/touch/capella-readings.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'movements', (fs.statSync('data/touch/capella-readings.json').size / 1024).toFixed(0), 'KB');
