// D1321 (research prototype): dumps bwv232-01's notes, underlay (with vox.ts's German-Latin reading), tempo (with its tempo map, secAt per sixteenth) and CAPELLA's tuning to JSON.
// usage: node dump.cjs <out.json> (a vite dev server on port 5300).
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:5300/bench.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => {
    const fm = await import('/src/touch/fugue.ts'); await fm.loadExtras(); await fm.loadPiece('bwv232-01');
    const f = fm.fugueById('bwv232-01');
    const { lyricsOf } = await import('/src/touch/lyrics.ts'); const { sungSyllable } = await import('/src/touch/vox.ts');
    const { tempoOf } = await import('/src/touch/tempi.ts');
    const T = await import('/src/touch/instrument-tuning.ts'); const tu = T.resolveTuning('instrument', 'capella', f.id);
    const out = { tpq: f.tpq, bpm: tempoOf(f.id), meter: f.meter, voiceNames: f.voiceNames, families: f.families, tuning: tu, bars: f.bars, voices: [] };
    const bpm = tempoOf(f.id);
    const { tempoMapSpecOf } = await import('/src/bench/tempo-map-flag.ts');
    const spec = tempoMapSpecOf(f.id);
    const mline = spec ? (await import('/src/touch/tempo-map.ts')).buildTempoMap(f, spec, { refBpm: bpm, defaultBpm: bpm }) : null;
    const mwarp = mline?.moves ? mline.over({ warp: (t) => t, unwarp: (w) => w }, f.length) : null;
    out.secAt = []; for (let t = 0; t <= f.length; t += f.tpq / 4) out.secAt.push((mwarp ? mwarp.warp(t) : t) / f.tpq * 60 / bpm);
    for (let v = 0; v < f.voices.length; v++) {
      const ly = lyricsOf(f, v);
      out.voices.push({ notes: f.voices[v], lyrics: ly ? ly.map((s, i) => ({ ...s, sung: sungSyllable(s.text, ly[i + 1]?.text) })) : null });
    }
    return out;
  });
  fs.writeFileSync(process.argv[2], JSON.stringify(r)); await b.close();
})();
