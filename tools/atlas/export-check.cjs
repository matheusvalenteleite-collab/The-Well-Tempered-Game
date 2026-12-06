// Atlas LISTEN EXPORT check: the built page's EXPORT WAV button, a download caught, the WAV read back: stereo 16-bit, non-silent, pitched.
// usage: node tools/atlas/export-check.cjs [dir=docs/catalogue/atlas/listen]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2] || 'docs/catalogue/atlas/listen');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? 'index.html' : u); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(5322, async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 932, height: 430 }, acceptDownloads: true });
  await pg.goto('http://localhost:5322/'); await pg.waitForTimeout(2500);
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 280000 }), pg.click('text=EXPORT WAV')]);
  const file = await dl.path(); const buf = fs.readFileSync(file);
  const ok = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WAVE';
  const n = (buf.length - 44) / 4, L = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = buf.readInt16LE(44 + i * 4) / 32768;
  const SR = buf.readUInt32LE(24), W = 2048, lo = Math.floor(SR / 2000), hi = Math.floor(SR / 40);
  let loud = 0, pitched = 0;
  for (let s = 0; s + W + hi < n; s += W * 8) { let e0 = 0; for (let i = 0; i < W; i++) e0 += L[s + i] ** 2; if (Math.sqrt(e0 / W) < 2e-3) continue; loud++; let best = 0; for (let lag = lo; lag <= hi; lag += 2) { let c = 0, e1 = 0; for (let i = 0; i < W; i++) { c += L[s + i] * L[s + i + lag]; e1 += L[s + i + lag] ** 2; } best = Math.max(best, c / Math.sqrt(e0 * e1 + 1e-12)); } if (best >= 0.5) pitched++; }
  console.log(dl.suggestedFilename(), 'wav', ok, 'sec', (n / SR).toFixed(1), 'loud windows', loud, 'pitched', pitched);
  const pass = ok && loud > 20 && pitched / loud > 0.6; console.log(pass ? 'PASS' : 'FAIL');
  await b.close(); srv.close(); process.exit(pass ? 0 : 1);
});
