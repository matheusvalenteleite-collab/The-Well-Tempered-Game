/**
 * D1303 (the owner: the LISTEN button covered info of many pieces; "a durable fix, such that any pieces eventually in the game will not suffer from
 * this problem"): on the built game (play.html, the developer view's unlocked device), at 932 x 430 and 667 x 375, EVERY piece card on the phone's
 * selection screen (every tile of every collection tab: the WTC's fugues, the Art of Fugue, the Inventions and Sinfonias, Goldberg, MORE BACH,
 * the chorales; a key's PRELUDE as well as its FUGUE where the pair switch is there) is chosen in turn and its right column checked:
 *   - no control or text overlaps another (their visible boxes: clipped by the column's own clipping, a scrolled part not counted);
 *   - nothing is cut off with no way to reach it (a part clipped where the column does not scroll);
 *   - no button's words run past the button;
 *   - the footer (PLAY, ♪ LISTEN, ...) stands wholly on the screen, LISTEN smaller than PLAY and below it, and the footer overlaps nothing above.
 * It fails (exit 1) with the pieces and the pair of things that overlap, so a future piece, or a future control, cannot regress.
 *
 *   npx vite build && npx vite preview --port 5310 &
 *   node tools/touch/selection-overlap.cjs [http://localhost:5310/play.html]
 */
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://localhost:5310/play.html';
const SIZES = [[932, 430], [667, 375]];

/** Run in the page: the card's problems (a list of strings). */
function check() {
  const col = document.getElementById('sel-right');
  if (!col) return { errors: ['no right column'], scroll: false };
  const errors = [];
  const label = (e) => (e.id ? '#' + e.id : e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : e.tagName.toLowerCase()) + (e.textContent ? ` "${e.textContent.trim().slice(0, 18)}"` : '');
  const clipOf = (e) => {
    // The visible box of an element: its box cut by every clipping ancestor up to (and including) the column.
    let r = e.getBoundingClientRect();
    let box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    const full = { ...box };
    let scrolled = false;
    for (let a = e.parentElement; a; a = a.parentElement) {
      const cs = getComputedStyle(a);
      const clipsY = cs.overflowY !== 'visible', clipsX = cs.overflowX !== 'visible';
      if (clipsX || clipsY) {
        const q = a.getBoundingClientRect();
        if (clipsX) (box.l = Math.max(box.l, q.left)), (box.r = Math.min(box.r, q.right));
        if (clipsY) (box.t = Math.max(box.t, q.top)), (box.b = Math.min(box.b, q.bottom));
        if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && a.scrollHeight > a.clientHeight + 1) scrolled = true;
      }
      if (a === col) break;
    }
    return { box, full, scrolled };
  };
  const atoms = [];
  const seen = new Set();
  const walk = (e) => {
    if (e.nodeType !== 1) return;
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const tag = e.tagName;
    const isPic = e.classList.contains('sel-piece-pic');
    if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT' || isPic || tag === 'CANVAS' || tag === 'IMG' || tag === 'svg') {
      const r = e.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) atoms.push({ e, rect: r });
      return;
    }
    // Own text: the box of the text itself.
    const own = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (own.length) {
      const rg = document.createRange();
      let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
      for (const n of own) {
        rg.selectNodeContents(n);
        for (const q of rg.getClientRects()) if (q.width > 0 && q.height > 0) (l = Math.min(l, q.left)), (t = Math.min(t, q.top)), (r = Math.max(r, q.right)), (b = Math.max(b, q.bottom));
      }
      if (r > l) atoms.push({ e, rect: { left: l, top: t, right: r, bottom: b, width: r - l, height: b - t }, text: true });
    }
    for (const c of e.children) walk(c);
  };
  walk(col);
  let scroll = false;
  const items = atoms.map((a) => {
    const c = clipOf(a.e);
    // For a text atom the clip is of its own box (not the element's wider one).
    const r = a.rect;
    const box = { l: Math.max(r.left, c.box.l), t: Math.max(r.top, c.box.t), r: Math.min(r.right, c.box.r), b: Math.min(r.bottom, c.box.b) };
    const area = (x) => Math.max(0, x.r - x.l) * Math.max(0, x.b - x.t);
    const fullBox = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    if (c.scrolled) scroll = true;
    const vis = area(box) / Math.max(1, area(fullBox));
    // Cut off where the column does not scroll to it (a part under 85% visible and not within a scrolling region).
    if (vis < 0.85 && !c.scrolled) errors.push(`${label(a.e)} is cut off (${Math.round(vis * 100)}% visible), no scroll`);
    return { e: a.e, box, area: area(box), scrolled: c.scrolled };
  });
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    if (a.area <= 0 || b.area <= 0) continue;
    const w = Math.min(a.box.r, b.box.r) - Math.max(a.box.l, b.box.l);
    const h = Math.min(a.box.b, b.box.b) - Math.max(a.box.t, b.box.t);
    if (w > 1.5 && h > 1.5 && !a.e.contains(b.e) && !b.e.contains(a.e)) errors.push(`${label(a.e)} overlaps ${label(b.e)} (${Math.round(w)}x${Math.round(h)} px)`);
  }
  for (const a of atoms) if (a.e.tagName === 'BUTTON' && a.e.scrollWidth > a.e.clientWidth + 2 && getComputedStyle(a.e).overflow !== 'visible') errors.push(`${label(a.e)}: its words run past the button`);
  // The footer.
  const play = document.getElementById('sel-play') || document.getElementById('sel-play-fugue');
  const listen = document.getElementById('sel-listen') || document.getElementById('sel-listen-fugue');
  const actions = document.getElementById('sel-actions');
  if (!play || !actions) errors.push('no PLAY or no footer');
  else {
    const pr = play.getBoundingClientRect(), ar = actions.getBoundingClientRect();
    if (ar.bottom > innerHeight + 0.5 || ar.top < 0) errors.push(`the footer is off the screen (${Math.round(ar.top)}-${Math.round(ar.bottom)} of ${innerHeight})`);
    if (listen) {
      const lr = listen.getBoundingClientRect();
      if (!(lr.height < pr.height)) errors.push(`LISTEN (${Math.round(lr.height)} px) is not smaller than PLAY (${Math.round(pr.height)} px)`);
      if (lr.top < pr.bottom - 0.5 && !document.getElementById('sel-pair')) errors.push('LISTEN is not below PLAY');
    }
    // Nothing of the card above stands over the footer.
    const piece = document.getElementById('sel-piece');
    if (piece && piece.getBoundingClientRect().bottom > ar.top + 0.5) errors.push('the info runs into the footer');
  }
  return { errors, scroll };
}

(async () => {
  let failed = 0;
  for (const [W, H] of SIZES) {
    const b = await chromium.launch();
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => { try { localStorage.setItem('tb-unlock-all', '1'); } catch (e) {} });
    // BREAK=1: the layout as it was before D1303 (the picture rigid, the column clipping), to see that this check catches it.
    if (process.env.BREAK) await ctx.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '.sel-right .sel-piece{overflow:hidden !important} .sel-right .sel-piece-pic{flex:none !important} .sel-actions .sel-listen{min-height:40px !important}'; document.head.appendChild(st); }); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto(URL + '?unlock=all');
    for (let i = 0; i < 30 && (await p.$('#intro')); i++) { await p.mouse.click(W / 2, H / 2); await p.waitForTimeout(1200); } await p.waitForTimeout(500);
    const x = await p.$('#install-hint-x'); if (x) await x.click().catch(() => {});
    const tabs = await p.evaluate(() => [...document.querySelectorAll('.sel-tab')].map((e) => e.id));
    let cards = 0, scrolled = 0;
    const bad = [];
    for (const tab of tabs) {
      await p.click('#' + tab); await p.waitForTimeout(500);
      const tiles = await p.evaluate(() => [...document.querySelectorAll('[id^="tile-"]')].map((e) => e.id));
      for (const tile of tiles) {
        await p.evaluate((id) => document.getElementById(id)?.scrollIntoView({ block: 'center' }), tile);
        await p.click('#' + tile).catch(() => {}); await p.waitForTimeout(120);
        const states = [['', null]];
        if (await p.$('#sel-stage-prelude:not([disabled])')) states.push(['prelude', '#sel-stage-prelude']);
        for (const [what, sel] of states) {
          if (sel) { await p.click(sel); await p.waitForTimeout(120); }
          const r = await p.evaluate(check);
          cards++;
          if (r.scroll) scrolled++;
          if (r.errors.length) bad.push(`${tile.slice(5)}${what ? ' (' + what + ')' : ''}: ${[...new Set(r.errors)].slice(0, 4).join('; ')}`);
          if (sel) { await p.click('#sel-stage-fugue'); await p.waitForTimeout(80); }
        }
      }
    }
    if (bad.length) failed++;
    console.log(`${W}x${H}: ${cards} piece cards over ${tabs.length} collections: ${bad.length ? bad.length + ' FAIL' : 'ok'} (${scrolled} need a scroll of the info)`);
    for (const l of bad.slice(0, 40)) console.log('  ' + l);
    if (bad.length > 40) console.log(`  ... and ${bad.length - 40} more`);
    await b.close();
  }
  console.log(failed ? 'selection-overlap: FAILED' : 'selection-overlap: ok');
  process.exit(failed ? 1 : 0);
})();
