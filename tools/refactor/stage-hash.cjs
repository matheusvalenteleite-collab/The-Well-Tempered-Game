// Paint every piece's stage at four moments (and QUIET mode once) and print a hash of the pixels.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { let s = 7; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; let t = 0; performance.now = () => (t += 16); Date.now = () => 1.7e12 + (t += 16); });
  p.on('pageerror', (e) => console.error('pageerror', e.message));
  await p.goto(`http://localhost:${process.env.PORT}/bench.html`); await p.waitForTimeout(1500);
  const out = await p.evaluate(async () => {
    const F = await import('/src/touch/fugue.ts'); await F.loadExtras(); await F.loadAllPieces();
    const { paintStage, hasStage } = await import('/src/touch/stage-bg.ts');
    const c = document.createElement('canvas'); c.width = 466; c.height = 215; const g = c.getContext('2d', { willReadFrequently: true });
    const res = {}; let n = 0;
    for (const f of [...F.PIECES, ...F.MORE_BACH]) {
      const end = Math.max(...f.voices.flat().map((x) => x[0] + x[1]), f.barTicks);
      const hs = [];
      for (const [i, fr] of [0, 0.25, 0.6, 0.97].entries()) for (const mode of i === 1 ? ['full', 'quiet'] : ['full']) {
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 466, 215);
        const now = fr * end; const drawn = paintStage(g, 466, 215, f, { now, t0: now - 200, span: f.barTicks * 4, sec: 3 + i * 7.3 }, mode);
        const d = g.getImageData(0, 0, 466, 215).data; let h = 2166136261; for (let j = 0; j < d.length; j += 1) h = Math.imul(h ^ d[j], 16777619) >>> 0;
        hs.push((drawn ? 'D' : '-') + h.toString(16)); if (drawn) n++;
      }
      res[f.id] = hs.join(' ');
    }
    return { res, n };
  });
  console.error('drawn frames', out.n, 'pieces', Object.keys(out.res).length);
  console.log(JSON.stringify(out.res, null, 0).replace(/","/g, '",\n"'));
  await b.close();
})();
