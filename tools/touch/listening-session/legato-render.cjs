// L5 (D1972-D1973): the legato A/B renderer. One real game (the player's line alone), offline context, the thumbs scripted:
// a SLIDE = one thumb moving to the next note's row, arriving at the next onset; a HAND-OVER = the other thumb landing at the
// onset as the first lifts (12 ms before). Same timing in every clip. The C variants (A2, B's slur, M) sit behind the page-only
// option window.__legatoC = { slide: bool, hand: bool } (read by src/bench/legato-c.ts); never a game setting.
// usage: PORT=5300 node legato-render.cjs <spec.json> <out dir>
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const PORT = process.env.PORT || '5300', SR = 44100;
const [specFile, outDir] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'));
// spec.rows: [{ key, preset, piece, voice, from, count, bpm, nv?, clips: { A: {joins:'HHH..', c:{slide,hand}}, ... } }]
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  for (const row of spec.rows) for (const [ck, clip] of Object.entries(row.clips)) {
    const key = `${row.key}-${ck}`;
    if (process.env.ONLY && !key.match(process.env.ONLY)) continue;
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.error('pageerror', key, e.message));
    await p.goto(`http://localhost:${PORT}/bench.html`);
    await p.waitForTimeout(1200);
    const r = await p.evaluate(async ([row, clip, SR]) => {
      const N = 128, dt = N / SR;
      window.__legatoC = clip.c ?? null;
      const fm = await import('/src/touch/fugue.ts'); await fm.loadExtras(); await fm.loadPiece(row.piece);
      const f0 = fm.fugueById(row.piece);
            const f = f0, VOICE = row.voice;
      const chipM = await import('/src/touch/chip.ts');
      const { setPreset, setBacking, playerSound } = await import('/src/touch/sound.ts');
      const sound = row.preset;
      setPreset(sound); setBacking(true);
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById } = await import('/src/bench/protos.ts');
      const { loadColours } = await import('/src/touch/colour.ts'); await loadColours().catch(() => {});
      const notes = f.voices[VOICE].slice(row.from, row.from + row.count);
      const from = notes[0][0], until = notes[notes.length - 1][0] + notes[notes.length - 1][1];
      const dur = Math.ceil((until - from) / f0.tpq * 60 / row.bpm) + 5;
      const Real = window.AudioContext; let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip(); window.AudioContext = Real; ch.lag = 0;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[VOICE].map((n) => n[2]), chipM.openingOf(f));
      Object.defineProperty(performance, 'now', { value: () => ac.currentTime * 1000, configurable: true, writable: true });
      const log = []; const n0 = ch.note.bind(ch);
      ch.note = (midi, at, d, v, pl = {}) => { log.push({ midi, at, dur: d, lead: !!pl.lead, legato: pl.legato, slur: pl.slur, soft: pl.soft, level: pl.level, glide: !!pl.glideIn }); return n0(midi, at, d, v, pl); };
      const g = new ProtoGame(f, [VOICE], from, protoById('ladder'), { bpm: row.bpm, legato: false, until, fail: false, wait: false, solo: true, ornHint: false, scale: false }, ch);
      const rowH = 18, st = g.tracks[0].notes.map((n) => n.step), y0 = 200 + ((Math.min(...st) + Math.max(...st)) / 2) * rowH;
      g.rows = { yOf: (s) => y0 - s * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 };
      const tr = g.tracks[0].notes, first = g.timeAt(from);
      const tl = []; let tid = 100;
      const sides = ['left', 'right'];
      const c0 = (side, y) => ({ side, x: side === 'left' ? 60 : 784, y, w: 844, h: 390 });
      let side = 0, id = ++tid, curY = null;
      const SLIDE_MS = clip.slideMs ?? 110;
      for (let i = 0; i < tr.length; i++) {
        const n = tr[i], on = g.timeAt(n.on), end = g.timeAt(n.on + n.dur);
        const yy = g.rows.yOf(n.step);
        const j = i === 0 ? 'D' : clip.joins[i - 1]; // D = fresh down
        if (j === 'D') { const mid = id; tl.push([on, () => g.down(mid, c0(sides[side], yy), performance.now())]); curY = yy; }
        else if (j === 'H') {
          const old = id, oldSide = sides[side], oy = curY; side = 1 - side; id = ++tid; const nid = id, ns = sides[side];
          tl.push([on - 0.012, () => g.up(old, performance.now())]);
          tl.push([on, () => g.down(nid, c0(ns, yy), performance.now())]); curY = yy;
        } else { // S
          const sid = id, side_ = sides[side], from_ = curY, SM = Math.min(SLIDE_MS, 0.55 * (on - g.timeAt(tr[i - 1].on)) * 1000), steps = Math.max(4, Math.round(SM / 8));
          tl.push([on - (SM / 1000) - 0.001, () => { const hh = g.held.get(sid); if (hh) hh.slideDir = undefined; }]); // harness: a real thumb slides one way only (D271); the clip needs the sound of a slide either way
          for (let k = 1; k <= steps; k++) { const t = on - (SM / 1000) * (1 - k / steps), yk = from_ + (yy - from_) * k / steps; tl.push([t, () => g.move(sid, c0(side_, yk), performance.now())]); }
          curY = yy;
        }
        if (i === tr.length - 1) { const lid = id, ls = sides[side]; tl.push([end - 0.045, () => g.up(lid, performance.now())]); }
      }
      tl.sort((a, b) => a[0] - b[0]);
      let k = 1, done = false, ti = 0;
      const tick = () => { const now = ac.currentTime; while (ti < tl.length && tl[ti][0] <= now + 1e-9) tl[ti++][1](); if (!done) done = g.step(); k++; if (k * dt < dur - dt) ac.suspend(k * dt).then(tick); ac.resume(); };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1), i0 = Math.max(0, Math.round((first - 0.2) * SR)), n = Math.min(L.length - i0, Math.round((g.timeAt(until) - first + 2.4) * SR));
      const out = new Float32Array(n * 2); for (let i = 0; i < n; i++) { out[2 * i] = L[i0 + i]; out[2 * i + 1] = R[i0 + i]; }
      const u8 = new Uint8Array(out.buffer); let s = ''; for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      const t0 = i0 / SR;
      return { pcm: btoa(s), sound, t0, written: tr.map((q) => [g.timeAt(q.on) - t0, g.timeAt(q.on + q.dur) - t0, q.midi, q.step]),
        sounded: log.filter((x) => x.lead !== undefined).map((x) => ({ ...x, at: x.at - t0 })),
        performed: [...g.performed.entries()].map(([k2, q]) => ({ k: k2, kind: q.kind, n: q.parts.length })), diag: g.diagCounts, misses: g.slideMisses,
        tapped: (g.art ? { legato: g.art.legato, legatoOf: g.art.legatoOf } : null) };
    }, [row, clip, SR]).catch((e) => ({ error: String(e) }));
    if (r.error) { console.log(key, 'ERROR', r.error); await ctx.close(); continue; }
    fs.writeFileSync(`${outDir}/${key}.f32`, Buffer.from(r.pcm, 'base64')); delete r.pcm;
    fs.writeFileSync(`${outDir}/${key}.json`, JSON.stringify({ ...r, joins: clip.joins, row: row.key }));
    console.log(key, r.sound, 'written', r.written.length, 'sounded', r.sounded.length, JSON.stringify(r.diag), JSON.stringify(r.misses), JSON.stringify(r.tapped));
    await ctx.close();
  }
  await b.close();
})();
