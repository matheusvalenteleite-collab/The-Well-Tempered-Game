const { render } = require('./render.cjs'); const { CLIPS } = require('./clips.cjs');
const out = process.argv[2], only = process.argv.slice(3);
(async () => { for (const [k, c] of Object.entries(CLIPS)) { if (only.length && !only.includes(k)) continue;
  for (const v of ['A', 'B']) { const clip = { ...c, per: c.per ?? (v === 'A' ? c.perA : c.perB) };
    const r = await render(out, k, v, v === 'B' ? { [c.flag]: true } : {}, clip);
    if (r) console.log(k, v, r.sound, r.len.toFixed(1) + 's', 'sounded', r.sounded.length, JSON.stringify(r.performed)); }
  if (c.perB) await render(out, k, 'C', {}, { ...c, per: c.perB }); } })();
