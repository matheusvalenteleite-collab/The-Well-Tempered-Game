// D1382: POP CHOIR + YOU's listening page: the PRE patch (render.cjs PRE=<js>) for a render of piece ID with the player on VOICE:
// POP CHOIR's sound with CAPELLA's singers in its seats (the player's line on the singer of its type: soprano, alto, tenor, bass by
// POP CHOIR's cast for the line count), and the neutral syllable: one "a" per phrase (breath to breath: a rest of an eighth or more)
// on the player's line, so the push bends the vowel (vox-bend.ts needs Play.sung); another line (muted in these renders) carries an
// "o" and an "e" so the singer's darker and brighter neighbours load (Opening.vowels). For this render only; the game is untouched.
// usage: node pre.cjs <id> <voice>  → prints the JS body
const [id, voice] = process.argv.slice(2);
process.stdout.write(`
const fm = await import('/src/touch/fugue.ts'); const f = fm.fugueById(${JSON.stringify(id)}); const V = ${+voice};
const phr = (notes) => { const out = []; let s = null, e = null; for (const [on, dur] of notes) { if (s === null) { s = on; e = on + dur; continue; } if (on - e >= f.tpq / 2) { out.push([s, e]); s = on; } e = Math.max(e, on + dur); } if (s !== null) out.push([s, e]); const pk = []; let last = 0; for (const [a, b] of out) { pk.push(a - last, b - a, 'a'); last = a; } return pk; };
const k = V === 0 ? 1 : 0, n0 = f.voices[k][0][0];
f.lyrics = f.voices.map((n, v) => v === V ? phr(n) : v === k ? [n0, 1, 'o', 1, 1, 'e'] : []);
const { presetById } = await import('/src/touch/sound.ts'); const pr = presetById('popChoir');
const CAST = { 1: ['capSop'], 2: ['capSop', 'capBas'], 3: ['capSop', 'capAlt', 'capBas'], 4: ['capSop', 'capAlt', 'capTen', 'capBas'], 5: ['capSop', 'capAlt', 'capTen', 'capBas', 'capBas'] };
const by = {}; for (const [n, row] of Object.entries(pr.by)) by[n] = CAST[n] ? row.map(([p, pan], i) => [CAST[n][i] ?? p, pan]) : row;
pr.by = by; pr.slots = ['capSop', 'capSop', 'capAlt', 'capTen', 'capBas'];
`);
