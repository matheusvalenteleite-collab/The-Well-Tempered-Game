// Dnew-balance-candidates-1..4: the four balance candidates' B variants (render.cjs runs the printed body in the page before the
// render; the game untouched, A = the game as it is). usage: node pre.cjs <voices|brass|psych|guitar> <A|B>
// Each B is the smallest change to the table that holds the sound's levels, written as the edit it would be if the owner chooses it.
const [which, v] = process.argv.slice(2);
const dB = (d) => +(10 ** (d / 20)).toFixed(3);
// 1. SOLO VOICES (presets.ts soloVoices.by[4]): the tenor's seat gets a gain, 2 dB under (the third element of a Slot).
// 2. BACH BRASS (presets.ts bachBrass.by[3], by[4]): the horn (the alto) 2 dB under.
// 3. PSYCH (presets.ts krautrock.by[4]): the fuzz tenor 3 dB under, the Mellotron soprano and the synth alto 1 dB over.
// 4. GUITAR QUARTET (sampled.ts PERIOD.choroGuitar, the alto's recordings): the A4 recording left out, so the notes round A4 are read
//    from the neighbouring recordings instead (the guitar/ folder's A4 loses 10 dB in its first 120 ms; its neighbours 1 to 3).
const seat = (id, table, tweak) => `
const { presetById } = await import('/src/touch/sound.ts');
const p = presetById('${id}');
for (const n of [${table}]) p.by[n] = p.by[n].map((s) => { const g = ${tweak}[s[0]]; return g === undefined ? s : [s[0], s[1], (s[2] ?? 1) * g]; });
`;
const T = {
  voices: seat('soloVoices', '4', `{ singT: ${dB(-2)} }`),
  brass: seat('bachBrass', '3, 4', `{ bachHorn: ${dB(-2)} }`),
  psych: seat('krautrock', '4', `{ k2Fuzz: ${dB(-3)}, k2Tron: ${dB(1)}, k2Synth: ${dB(1)} }`),
  guitar: `
const S = await import('/src/touch/sampled.ts');
S.PERIOD.choroGuitar.only = ['A2','As5','B1','B3','Cs3','Cs5','D2','Ds4','E3','E5','Fs2','Fs4','G3','G5'];
`,
};
if (!T[which] || !['A', 'B'].includes(v)) throw new Error('usage: pre.cjs <voices|brass|psych|guitar> <A|B>');
process.stdout.write(v === 'B' ? T[which] : '');
