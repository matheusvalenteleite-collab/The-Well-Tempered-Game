// D1263, ACCORDION's registers for the listening page (render.cjs PRE; the game untouched): B the CLARINET (the default), C the MASTER, D the MUSETTE.
const reg = { B: 'accClar', C: 'accMaster', D: 'accMusette' }[process.argv[2]];
if (!reg) throw new Error('B, C or D');
process.stdout.write(`
const { PRESETS } = await import('/src/touch/sound/presets.ts');
const ac = PRESETS.find((p) => p.id === 'accordion');
const sw = (sl) => sl.map((s) => [s[0] === 'accClar' ? '${reg}' : s[0], ...s.slice(1)]);
ac.by = Object.fromEntries(Object.entries(ac.by).map(([n, sl]) => [n, sw(sl)]));
`);
