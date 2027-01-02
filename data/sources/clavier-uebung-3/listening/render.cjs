// D1130: the St Anne fugue's listening page (a copy of data/sources/bach-582/listening/render.cjs), with the piece's own tempo map
// (D1129): a job's `factors` [section II, section III] replace the map's (shares of section I's quarter-note tempo).
// OfflineAudioContext stepped by suspend, ProtoGame with Herr Bach's demonstration on the player's voice, a phone context, no drums),
// on PIPE ORGAN with a line-up given for the piece (each voice's organ colour, as chamberOrgan's `pieces` would hold it), the
// registration left at its default (stops null: every voice sounds its line-up's colour). Stereo, 32 kHz, raw float32 interleaved.
// usage: PORT=<port> node render.cjs <jobs.json> <out dir>
//   jobs.json: [{ name, piece, fromBar, toBar, voice, lineup: [[patch, pan, level?], ...] | null, factors?: [number, number], bpm? }]
// D1143: also the chorale preludes 676 and 677 (jobs-676-677.json; their page workshop/listening/cu3-chorales/).
// D1146: every real line by the band by the shared stand-in (tools/touch/render-check/standin.cjs), the piece's own id kept.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const fs = require('fs');
const { SRC } = require('../../../../tools/touch/render-check/standin.cjs');
const OLD = !!process.env.OLD; // OLD=1: the harness as it was (the demonstration on a real line), to measure its wrong notes
const PORT = process.env.PORT || '5321';
const [jobsFile, outDir] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
const SR = 32000;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const job of jobs) {
    if (fs.existsSync(`${outDir}/${job.name}.f32`)) continue;
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.error('pageerror', job.name, e.message));
    await p.goto(`http://localhost:${PORT}/bench.html`);
    await p.addScriptTag({ content: SRC });
    await p.waitForTimeout(1500);
    const t0 = Date.now();
    const r = await p.evaluate(async ([J, SR, OLD]) => {
      const N = 512, dt = N / SR;
      const fm = await import('/src/touch/fugue.ts');
      await fm.loadExtras();
      const f = fm.fugueById(J.piece);
      const chipM = await import('/src/touch/chip.ts');
      const snd = await import('/src/touch/sound.ts');
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById, easyOf } = await import('/src/bench/protos.ts');
      const { tempoOf } = await import('/src/touch/tempi.ts');
      const tm = await import('/src/touch/tempo-map.ts');
      const pr = snd.presetById('chamberOrgan');
      // D1142: every real line by the band (D1140's fix); the demonstration is on a silent stand-in line. A job with no line-up: the sound's own default
      // (`by`), as when the clips were made, the form's registration still in force (the piece's own entry, which would stand it aside, hidden from the game).
      const n0 = f.voices.length, voice = OLD ? J.voice : n0;
      const base = J.lineup ?? pr.by[n0];
      if (!OLD) {
        window.__wtc.standIn(f, pr, base);
        if (!J.lineup) { const e = pr.pieces[f.id]; delete pr.pieces[f.id]; Object.defineProperty(pr.pieces, f.id, { enumerable: true, configurable: true, get: () => (new Error().stack.includes('pieceLineUp') ? e : undefined) }); }
      } else if (J.lineup) pr.pieces = { ...(pr.pieces ?? {}), [f.id]: { [n0]: J.lineup } };
      snd.setPreset('chamberOrgan');
      snd.setBacking(true);
      const bpm = J.bpm ?? tempoOf(f.id);
      const from = fm.barStart(f, J.fromBar), until = J.toBar ? fm.barStart(f, J.toBar + 1) : f.length;
      let spec = tm.tempoMapOf(f.id);
      if (spec && J.factors) spec = { ...spec, entries: spec.entries.map((e, i) => ({ ...e, factor: J.factors[i] ?? e.factor })) };
      const minF = Math.min(1, ...(spec?.entries ?? []).map((e) => e.factor ?? 1));
      const dur = ((until - from) / f.tpq) * 60 / bpm / minF + 8;
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[voice].map((n) => n[2]), chipM.openingOf(f));
      const proto = protoById('ladder');
      const g = new ProtoGame(f, [voice], from, proto, { bpm, legato: false, easy: easyOf(proto.id), fail: false, until, ornHint: false, scale: false, demo: true, ...(spec ? { tempoMap: { spec, defaultBpm: bpm } } : {}) }, ch);
      // Every note checked: an organ stop, never another sound's instrument (the first BWV 582 clips came out on the piano).
      const odd = new Set();
      { const o = ch.single.bind(ch); ch.single = (m, at, d, v, p) => { const named = Object.entries(snd.PATCHES).find(([, q]) => q === v.patch)?.[0]; if (!v.patch || (named && !named.startsWith('org'))) odd.add(named ?? 'none'); /* an unnamed patch is an organ rank: a plenum pedal's 16', a merged registration */ return o(m, at, d, v, p); }; }
      g.wall = () => 0;
      const log = window.__wtc.watch(ch);
      { const st = g.notes.map((n) => n.step), mid = (Math.min(...st) + Math.max(...st)) / 2, rowH = 12, y0 = 200 + mid * rowH; g.rows = { yOf: (s) => y0 - s * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 }; }
      const first = g.timeAt(from);
      const secsMusic = g.timeAt(until) - first;
      let k = 1, done = false;
      const tick = () => {
        if (!done) done = g.step();
        k++;
        if (k * dt < dur - dt) ac.suspend(k * dt).then(tick);
        ac.resume();
      };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      if (snd.preset().id !== 'chamberOrgan' || odd.size) throw new Error('not on the organ: ' + snd.preset().id + ' ' + [...odd].join(','));
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const i0 = Math.round(first * SR), n = Math.min(L.length - i0, Math.round((secsMusic + 3) * SR));
      const st = new Float32Array(2 * n);
      for (let i = 0; i < n; i++) { st[2 * i] = L[i0 + i] ?? 0; st[2 * i + 1] = R[i0 + i] ?? 0; }
      const u8 = new Uint8Array(st.buffer);
      let s = '';
      for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      const check = window.__wtc.check(f, g, log, from, until, OLD ? [J.voice] : [...Array(n0).keys()]);
      const patches = base.map((x) => x[0]);
      return { check, bpm, factors: spec?.entries.map((e) => e.factor), secs: +(n / SR).toFixed(2), patches, stolen: ch.stolen, failed: ch.failed, pcm: btoa(s) };
    }, [job, SR, OLD]);
    fs.writeFileSync(`${outDir}/${job.name}.f32`, Buffer.from(r.pcm, 'base64'));
    delete r.pcm;
    fs.writeFileSync(`${outDir}/${job.name}.json`, JSON.stringify({ ...r, job }));
    console.log(job.name, ((Date.now() - t0) / 1000).toFixed(0) + 's', JSON.stringify(r));
    await ctx.close();
  }
  await b.close();
})();
