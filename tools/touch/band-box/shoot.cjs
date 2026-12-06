/**
 * D1897 (lead designer): BAND IN THE BOX prototype stills. Plays a piece on the built game, jumps to a bar, injects
 * the avatar overlay (overlay.js, a treatment chosen by ?bbx=A|B|C) and screenshots. Mock-up only: the game is not changed.
 *
 *   npx vite build && npx vite preview --port 5310 &
 *   node tools/touch/band-box/shoot.cjs OUT_DIR [treatments=A,B,C,none] [sizes=932x430,667x375]
 */
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const out = path.resolve(process.argv[2] || 'band-box-shots');
const TREAT = (process.argv[3] || 'none,A,B,C').split(',');
const SIZES = (process.argv[4] || '932x430,667x375').split(',').map(s => s.split('x').map(Number));
const URL = 'http://localhost:5310/play.html?unlock=all';
const LEAD_S = 4.5;
const OVERLAY = fs.readFileSync(path.join(__dirname, 'overlay.js'), 'utf8');
// [name, id, tab, bar, bpm (quarters), quarters a bar]
const SHOTS = (process.env.SHOTS ? JSON.parse(process.env.SHOTS) : [
  ['i02', 'wtc1f02', 'I', 7.3, 70, 4],
  ['i01', 'wtc1f01', 'I', 12.2, 60, 4],
]);
fs.mkdirSync(out, { recursive: true });

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [W, H] of SIZES) for (const [name, id, tab, bar, bpm, qpb] of SHOTS) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ctx.addInitScript(() => {
      localStorage.setItem('tb-unlock-all', '1');
      window.__skip = 0;
      const d = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime');
      Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get() { return d.get.call(this) + window.__skip; } });
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => console.error('pageerror', e.message));
    await p.goto(URL);
    for (let i = 0; i < 10 && await p.$('#intro'); i++) { await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(1200); }
    const x = await p.$('#install-hint-x'); if (x) await x.click().catch(() => {});
    await p.click('#tab-book-' + tab);
    const pick = (await p.$('#tile-' + id)) ? '#tile-' + id : '#card-' + id;
    await p.$eval(pick, el => { el.scrollIntoView({ block: 'center' }); el.click(); });
    await p.waitForTimeout(400);
    await p.evaluate(() => { window.__t0 = performance.now(); });
    await p.click((await p.$('#sel-play')) ? '#sel-play' : '#play');
    await p.waitForTimeout(2500);
    const target = (bar - 1) * qpb * 60 / bpm + LEAD_S;
    await p.evaluate(tg => { window.__skip = tg - (performance.now() - window.__t0) / 1000 - 0.25; }, target);
    await p.waitForTimeout(400);
    await p.evaluate(OVERLAY);
    for (const t of TREAT) {
      await p.evaluate(t => { window.__bbx = t; }, t);
      await p.waitForTimeout(120);
      // freeze the frame: pause the clock for the shot by reading the same instant
      await p.screenshot({ path: path.join(out, `${name}-${t}-${W}.png`) });
    }
    const info = await p.evaluate(() => window.__bbxInfo || null);
    console.log(name, W, JSON.stringify(info));
    await ctx.close();
  }
  await b.close();
})();
