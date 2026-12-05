const PR = (await import('/src/touch/sound/presets.ts')).PRESETS; const fh = PR.find((p) => p.id === 'fluteHarp');
// A and B without the sound's room (C keeps it). I/2 on this sound is the game's harp over cello (octave-seats.ts);
// the cello's seat raised 2x (+6 dB), the same in A, B and C: the game's balance masks it in bars 29-33 (check 4).
const OS = (await import('/src/touch/octave-seats.ts')).OCTAVE_SEATS; OS.fluteHarp.wtc1p02[2][1] = ["seaCello", 0.12, 2];
if (!window.__keepRoom) delete fh.fx;
