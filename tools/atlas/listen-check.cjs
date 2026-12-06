// The Atlas LISTEN tab's offline check: the built page (docs/catalogue/atlas/listen/) opened in Chromium, its own engine
// (window.__atlasListen) played into an OfflineAudioContext for SECONDS, for each piece × sound. Each clip must be non-silent and
// pitched (most 40 ms windows periodic: normalised autocorrelation peak ≥ 0.5 at a lag between 40 Hz and 2 kHz).
// usage: node tools/atlas/listen-check.cjs [dir=docs/catalogue/atlas/listen] [sounds=chip,sid64,analog] [pieces=wtc1f01,inv01,chor001] [mix=JSON]
// (mix, Dnew-claude-atlas-listen-1: the mixer's voices, e.g. '[["c2Flute","c2Bandolim"],null,null,null]', set before ▶.)
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const dir = path.resolve(process.argv[2] || 'docs/catalogue/atlas/listen');
const SOUNDS = (process.argv[3] || 'chip,sid64,analog').split(',');
const PIECES = (process.argv[4] || 'wtc1f01,wtc2p05,chor001').split(',');
const MIX = process.argv[5] ? JSON.parse(process.argv[5]) : null;
const SR = 32000, SECONDS = 8;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.bin': 'application/octet-stream' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = path.join(dir, u === '/' ? 'index.html' : u);
  if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
function judge(L) {
  let e = 0;
  for (const v of L) e += v * v;
  const rms = Math.sqrt(e / L.length);
  const W = 1280, lo = Math.floor(SR / 2000), hi = Math.floor(SR / 40);
  let loud = 0, pitched = 0;
  for (let s = 0; s + W + hi < L.length; s += W) {
    let e0 = 0;
    for (let i = 0; i < W; i++) e0 += L[s + i] * L[s + i];
    if (Math.sqrt(e0 / W) < 2e-3) continue;
    loud++;
    let best = 0;
    for (let lag = lo; lag <= hi; lag++) {
      let c = 0, e1 = 0;
      for (let i = 0; i < W; i++) { c += L[s + i] * L[s + i + lag]; e1 += L[s + i + lag] * L[s + i + lag]; }
      const r = c / Math.sqrt(e0 * e1 + 1e-12);
      if (r > best) best = r;
    }
    if (best >= 0.5) pitched++;
  }
  return { rms: +rms.toFixed(4), loud, pitched, share: loud ? +(pitched / loud).toFixed(2) : 0 };
}
(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const port = server.address().port;
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let bad = 0;
  for (const id of PIECES) for (const sound of SOUNDS) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    p.on('pageerror', (e) => console.error('pageerror', id, sound, e.message));
    await p.goto(`http://localhost:${port}/index.html`);
    await p.waitForFunction(() => window.__atlasListen && window.__atlasListen.f, null, { timeout: 60000 });
    const r = await p.evaluate(async ([id, sound, SR, SECONDS, MIX]) => {
      const e = window.__atlasListen;
      e.stop();
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, SR * (SECONDS + 2), SR); return ac; };
      const q = [];
      e.frame = (fn) => (q.push(fn), q.length);
      e.unframe = () => { q.length = 0; };
      e.chip = null;
      await e.setPiece(id, sound);
      if (MIX) await e.setMix(MIX);
      const playing = e.play();
      await new Promise((ok) => setTimeout(ok, 0));
      window.AudioContext = Real;
      const dt = 512 / SR;
      let k = 1;
      const tick = () => {
        for (const fn of q.splice(0)) fn();
        k++;
        if (k * dt < SECONDS + 1) ac.suspend(k * dt).then(tick);
        ac.resume();
      };
      await playing;
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0);
      const u8 = new Uint8Array(L.buffer, 0, L.length * 4);
      let s = '';
      for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      const pk = window.__atlasPacks || { hits: [], misses: [] };
      return { piece: e.f.id, sound: e.sound, mix: e.instruments(), hits: pk.hits.length, dirs: [...new Set(pk.hits.map((k) => k.split('/').slice(0, 2).join('/')))], misses: [...new Set(pk.misses)].slice(0, 5), pcm: btoa(s) };
    }, [id, sound, SR, SECONDS, MIX]).catch((err) => ({ error: String(err) }));
    if (r.error) { console.log(id, sound, 'ERROR', r.error); bad++; await p.close(); continue; }
    const L = new Float32Array(Buffer.from(r.pcm, 'base64').buffer.slice(0));
    const j = judge(L);
    const ok = j.rms > 2e-3 && j.share >= 0.5 && (!/Sampled|Organ/.test(sound) || r.hits > 0);
    if (!ok) bad++;
    console.log(ok ? 'ok ' : 'BAD', id, sound, JSON.stringify(j), 'packed files', r.hits, MIX ? 'mix ' + JSON.stringify(r.mix) : '', (r.dirs || []).join(','), r.misses.length ? 'missing ' + r.misses.join(' ') : '');
    await p.close();
  }
  await b.close();
  server.close();
  process.exit(bad ? 1 : 0);
})();
