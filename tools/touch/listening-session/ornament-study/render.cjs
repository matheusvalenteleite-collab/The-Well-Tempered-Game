// Ornament study (branch study-ornaments-lift): one real game (the player's line alone) on an offline context, a scripted thumb, today's code against each
// proposal (src/touch/orn-study.ts ORN_STUDY flags, set in the page). usage: PORT=5301 node render.cjs <out dir> [clip key ...]  ->  <out>/<clip>-<A|B>.f32 + .json
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const PORT = process.env.PORT || '5301', SR = 32000, ID = 'wtc2p09', VOICE = 2;
// Notes of the window by their onset tick in track 0 (the bass of Prelude 9 in E major, harpsichord): 128..132 hold a long free cadential note (130, four beats)
// then a printed trill (131, two beats).
const FREE_ON = 128640 + 0, PRINT_ON = 145920;
const leg = (dy, ms, dx = 0) => ({ dy, ms, dx });
const rest = (ms) => ({ dy: 0, ms, dx: 0 });
module.exports.leg = leg; module.exports.rest = rest;
module.exports.render = async function (outDir, key, variant, flags, clip) {
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on("console", (m) => { if (process.env.DBG && m.text().startsWith("DBG")) console.log(m.text()); }); p.on("pageerror", (e) => console.error('pageerror', key, e.message));
  await p.goto(`http://localhost:${PORT}/bench.html`);
  await p.waitForTimeout(1500);
  const r = await p.evaluate(async ([ID, VOICE, SR, clip, flags]) => {
    const N = 128, dt = N / SR;
    const fm = await import('/src/touch/fugue.ts'); await fm.loadExtras(); await fm.loadPiece(ID);
    const f = fm.fugueById(ID);
    const chipM = await import('/src/touch/chip.ts');
    const { setPreset, setBacking, playerSound } = await import('/src/touch/sound.ts');
    const PS = await import('/src/touch/piece-sound.ts');
    const sound = playerSound(PS.PIECE_SOUND[ID] ?? 'chip');
    const { ProtoGame } = await import('/src/bench/proto-game.ts');
    const { protoById } = await import('/src/bench/protos.ts');
    const { tempoOf } = await import('/src/touch/tempi.ts');
    const { loadColours } = await import('/src/touch/colour.ts'); await loadColours().catch(() => {});
    await import('/src/bench/proto-game.ts'); const ORN_STUDY = window.__ORN_STUDY;
    Object.assign(ORN_STUDY, flags);
    setPreset(sound); setBacking(true);
    const Real = window.AudioContext; let ac = null;
    const dur = clip.dur;
    window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
    const ch = new chipM.Chip(); window.AudioContext = Real; ch.lag = 0;
    const notesF = f.voices[VOICE];
    const i0 = clip.from, NN = clip.n, win = notesF.slice(i0, i0 + NN);
    const from = win[0][0], until = win[NN - 1][0] + win[NN - 1][1];
    await ch.prepare(f.voices.flat().map((n) => n[2]), notesF.map((n) => n[2]), chipM.openingOf(f));
    Object.defineProperty(performance, 'now', { value: () => ac.currentTime * 1000, configurable: true, writable: true });
    const log = []; const n0 = ch.note.bind(ch);
    ch.note = (midi, at, d, v, pl = {}) => { log.push({ midi, at, dur: d, lead: !!pl.lead }); return n0(midi, at, d, v, pl); };
    const g = new ProtoGame(f, [VOICE], from, protoById('ladder'), { bpm: tempoOf(ID), legato: false, until, fail: false, wait: false, solo: true, ornHint: false, scale: false }, ch);
    const tr = g.tracks[0].notes.filter((n) => n.on >= from && n.on < until);
    const rowH = 18, st = tr.map((n) => n.step), y0 = 200 + ((Math.min(...st) + Math.max(...st)) / 2) * rowH;
    g.rows = { yOf: (s) => y0 - s * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 };
    const first = g.timeAt(from);
    const tl = []; let tid = 100;
    tr.forEach((n, i) => {
      const side = i % 2 ? 'right' : 'left', c0 = { side, x: side === 'left' ? 60 : 784, y: g.rows.yOf(n.step), w: 844, h: 390 };
      const on = g.timeAt(n.on), end = g.timeAt(n.on + n.dur) - 0.045;
      let id = ++tid, y = c0.y, x = c0.x; const prog = clip.per[i] ?? [];
      tl.push([on, () => g.down(id, c0, performance.now())]);
      const doMoves = (steps, t0) => { let tt = t0; for (const s of steps) { if (s.dy || s.dx) { const n_ = Math.max(2, Math.round(s.ms / 10)); for (let k = 1; k <= n_; k++) { const ty = (s.dy || 0) / n_, tx = (s.dx || 0) / n_; tl.push([tt + (s.ms / 1000) * k / n_, () => { y += ty; x += tx; g.move(id, { ...c0, x, y }, performance.now()); }]); } } tt += s.ms / 1000; } return tt; };
      let cursor = on;
      for (const part of prog) {
        if (part.lift !== undefined) { const tu = cursor + part.lift / 1000; tl.push([tu, () => g.up(id, performance.now())]); cursor = tu + part.rest / 1000; const nid = ++tid; tl.push([cursor, () => { id = nid; y = c0.y; x = c0.x; g.down(nid, c0, performance.now()); }]); continue; }
        cursor = doMoves(part.steps, Math.max(cursor, on + part.at / 1000)) + 0.004;
      }
      const lift = part_end(clip.per[i], on, end);
      tl.push([lift, () => g.up(id, performance.now())]);
    });
    function part_end(per, on, end) { return end; }
    tl.sort((a, b) => a[0] - b[0]);
    let k = 1, done = false, ti = 0;
    const tick = () => { const now = ac.currentTime; while (ti < tl.length && tl[ti][0] <= now + 1e-9) tl[ti++][1](); if (!done) done = g.step(); k++; if (k * dt < dur - dt) ac.suspend(k * dt).then(tick); ac.resume(); };
    ac.suspend(dt).then(tick);
    const buf = await ac.startRendering();
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    const tOf = (idx) => g.timeAt(tr[idx].on);
    const cropFrom = clip.cropNote !== undefined ? tOf(clip.cropNote) - clip.before : first - 0.15;
    const i1 = Math.max(0, Math.round(cropFrom * SR)), n = Math.min(L.length - i1, Math.round((clip.endNote !== undefined ? g.timeAt(tr[clip.endNote].on + tr[clip.endNote].dur) + clip.after - cropFrom : clip.len) * SR));
    const out = new Float32Array(n * 2); for (let i = 0; i < n; i++) { out[2 * i] = L[i1 + i]; out[2 * i + 1] = R[i1 + i]; }
    const u8 = new Uint8Array(out.buffer); let s = ''; for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
    const t0 = i1 / SR;
    return { pcm: btoa(s), sound, t0, len: n / SR, written: tr.map((q) => [g.timeAt(q.on) - t0, g.timeAt(q.on + q.dur) - t0, q.midi]),
      sounded: log.filter((x) => x.lead).map((x) => ({ midi: x.midi, at: x.at - t0, dur: x.dur })),
      performed: [...g.performed.entries()].map(([k2, q]) => ({ k: k2, kind: q.kind, free: q.free, n: q.parts.length })), diag: g.diagCounts };
  }, [ID, VOICE, SR, clip, flags]).catch((e) => ({ error: String(e) }));
  await ctx.close(); await b.close();
  if (r.error) { console.log(key, variant, 'ERROR', r.error); return null; }
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(`${outDir}/${key}-${variant}.f32`, Buffer.from(r.pcm, 'base64')); delete r.pcm;
  fs.writeFileSync(`${outDir}/${key}-${variant}.json`, JSON.stringify({ ...r, flags, title: clip.title }));
  return r;
};
