// The fixed set of screens, at both phone sizes, with chance and movement stopped. usage: PORT=.. node screens.cjs <out dir>
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs');
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const TABS = ['book-I', 'book-II', 'book-AOF', 'book-INV', 'book-GOLD', 'book-MORE', 'book-CHORALES'];
(async () => {
  const b = await chromium.launch();
  await Promise.all([[932, 430], [667, 375]].map(async ([W, H]) => {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await ctx.addInitScript(() => { localStorage.setItem('tb-unlock-all', '1'); let s = 12345; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; });
    const open = async () => {
      const p = await ctx.newPage();
      p.on('pageerror', (e) => console.error('pageerror', e.message));
      await p.goto(`http://localhost:${process.env.PORT}/play.html?unlock=all`, { waitUntil: 'commit' });
      await p.waitForSelector('#intro, #tab-book-I', { timeout: 40000 });
      for (let i = 0; i < 30 && (await p.$('#intro')); i++) { await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(500); }
      const x = await p.$('#install-hint-x'); if (x) await x.click().catch(() => {});
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
      return p;
    };
    const shot = (p, n) => p.screenshot({ path: `${out}/${W}-${n}.png`, animations: 'disabled', caret: 'hide' });
    const p = await open();
    const seen = (sel) => p.waitForSelector(sel, { state: 'attached', timeout: 20000 });
    const firstCard = async (n) => { if (!(await p.$('[id^="tile-"]'))) return; await p.evaluate(() => document.querySelector('[id^="tile-"]').click()); await p.waitForTimeout(400); await shot(p, n + '-card'); };
    for (const t of TABS) {
      await p.click('#tab-' + t); await seen(t === 'book-MORE' ? '[id^="family-"]' : '[id^="tile-"], [id^="card-"]:not(#card-basics), [id^="work-"]'); await p.waitForTimeout(700);
      await shot(p, t);
      if (t !== 'book-MORE') { await firstCard(t); continue; }
      // MORE BACH opens on its families: each one's own screen, and its first piece's card where pieces show at once.
      const families = await p.evaluate(() => [...document.querySelectorAll('[id^="family-"]:not([disabled])')].map((e) => e.id));
      for (const f of families) {
        await p.click('#tab-book-I'); await seen('#tile-wtc1f01'); await p.click('#tab-book-MORE');
        if (!(await p.waitForSelector('#' + f, { state: 'attached', timeout: 1500 }).catch(() => null))) { for (let i = 0; i < 4 && !(await p.$('#' + f)); i++) { await p.click('#more-back'); await p.waitForTimeout(200); } await seen('#' + f); }
        await p.evaluate((i) => document.getElementById(i).click(), f); await p.waitForTimeout(500);
        await shot(p, 'more-' + f.slice(7)); await firstCard('more-' + f.slice(7));
      }
    }
    for (const id of ['lite-settings', 'lite-howto', 'lite-new']) { const q = await open(); await q.click('#' + id); await q.waitForTimeout(700); await shot(q, id); await q.close(); }
  }));
  await b.close();
})();
