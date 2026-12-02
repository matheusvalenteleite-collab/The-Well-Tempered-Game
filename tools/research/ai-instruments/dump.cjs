// D1375 (research trial): dumps a piece's notes (ticks, pitch, voice), tempo and bars to JSON from a running vite dev server (port 5300).
// usage: node dump.cjs <out.json> [piece id, default wtc1f02]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:5300/bench.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate(async (ID) => {
    const fm = await import('/src/touch/fugue.ts'); await fm.loadExtras(); await fm.loadPiece(ID);
    const f = fm.fugueById(ID); const { tempoOf } = await import('/src/touch/tempi.ts');
    return { id: f.id, tpq: f.tpq, bpm: tempoOf(f.id), meter: f.meter, voiceNames: f.voiceNames, bars: f.bars, length: f.length, voices: f.voices };
  }, process.argv[3] || 'wtc1f02');
  fs.writeFileSync(process.argv[2], JSON.stringify(r)); await b.close();
})();
