// dump a voice's notes (index, midi, ms, interval to next) for choosing a passage: node legato-probe.cjs <piece> <voice>
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const [ID, VOICE] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  await p.goto(`http://localhost:${process.env.PORT || 5300}/bench.html`); await p.waitForTimeout(1200);
  const r = await p.evaluate(async ([ID, VOICE]) => {
    const fm = await import('/src/touch/fugue.ts'); await fm.loadExtras(); await fm.loadPiece(ID);
    const f = fm.fugueById(ID); const { tempoOf } = await import('/src/touch/tempi.ts');
    const bpm = tempoOf(ID); const v = f.voices[+VOICE];
    return { bpm, nv: f.voices.length, ppq: f.ticksPerBeat ?? null, keys: Object.keys(f), notes: v.slice(0, 80).map((n) => n.slice(0, 4)) };
  }, [ID, VOICE]);
  console.log(JSON.stringify(r).slice(0, 3000)); await b.close();
})();
