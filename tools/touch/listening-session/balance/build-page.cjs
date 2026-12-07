// usage: node build-page.cjs <report.json> <mp3 dir> <out.html>: the balance listening page (audio embedded as base64).
const fs = require('fs');
const [rep, mp3, out] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync(rep));
const cards = [
  ['c1', 'SOLO VOICES, Fugue I/1 (bars 3-11)', 'The tenor sits slightly down against the bass. B puts the tenor 2 dB lower.'],
  ['c2', 'BACH BRASS, Fugue I/6 (bars 5-14)', 'The alto horn is thin against the bass. B puts the horn 2 dB lower so the bass line carries.'],
  ['c3', 'PSYCH, Fugue I/20 (bars 9-17)', 'The fuzz tenor is loud. B puts it 3 dB lower and lifts the Mellotron soprano and the synth alto 1 dB each.'],
  ['c4', 'GUITAR QUARTET, Fugue I/20 (bars 9-17)', "The alto guitar's A4 has a sharp, short attack. B drops that recording, so A4 is made from the neighbouring recordings, which start more roundly. Listen to the alto on A4."],
];
const a = (f) => 'data:audio/mpeg;base64,' + fs.readFileSync(`${mp3}/${f}.mp3`).toString('base64');
let h = '';
for (const [c, t, d] of cards) {
  const cl = r.clips.find((x) => x.clip === c);
  const g = `Bass gap on a phone: ${cl.check4.A.bassGapLU} LU in A, ${cl.check4.B.bassGapLU} LU in B` + (c === 'c4' ? ' (the guitar bass is quiet on this model in A already; B leaves it as it is).' : ' (limit 6).');
  h += `<section class="card"><h2>${t}</h2><p>${d}</p><div class="pair"><div><b class="l">A: as it is</b><audio controls preload="none" src="${a(c + '-A')}"></audio></div><div><b class="l">B: the change</b><audio controls preload="none" src="${a(c + '-B')}"></audio></div></div><p class="chk">Checked: the same ${cl.check1.mixA} notes in both clips, every line sounds as notes alone. ${g}</p></section>`;
}
fs.writeFileSync(out, fs.readFileSync(__dirname + '/page-template.html', 'utf8').replace('@@CARDS@@', h));
