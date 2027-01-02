// D1223, CLEAR VOICE: the player's line, the band and the mix rendered through the real engine offline, stereo, for the
// measure (measure.py) and the listening page (workshop/listening/player-distinct/). bass-phone/render.cjs's way (D645): an
// OfflineAudioContext stepped by suspend every 512 samples, ProtoGame with play.html's reading, the player's voice driven note
// by note (rows matched to its steps: every tap right), a mobile context, DRUMS off, the player's level on its bus as BenchApp
// sets it; CLEAR VOICE off or one candidate (chip/player-clear.ts CLEAR_CANDIDATES) on the player's bus (Chip.setClear).
// `part`: "mix" (everything), "player" (the band muted by ProtoGame's own mute) or "band" (the player's notes at 1e-6).
// Needs Playwright and a dev server with no hot reload on PORT.
// usage: node tools/touch/player-clear/render.cjs <out dir> <jobs.json>
//   jobs: [{name, piece, sound?, player, part, clear: "off"|"A"|"B"|"C", from?: bar, secs}]
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const { execFileSync } = require('child_process');
const PORT = process.env.PORT || '5300';
const [outDir, jobsFile] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const job of jobs) {
    const out = `${outDir}/${job.name}.wav`;
    if (fs.existsSync(out)) continue;
    const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.error('pageerror', job.name, e.message));
    await p.goto(`http://localhost:${PORT}/bench.html`);
    await p.waitForTimeout(1500);
    const t0 = Date.now();
    const r = await p.evaluate(async (job) => {
      const SR = 32000, N = 512, dt = N / SR;
      const fm = await import('/src/touch/fugue.ts');
      await fm.loadExtras();
      if (fm.loadPiece) await fm.loadPiece(job.piece);
      const chipM = await import('/src/touch/chip.ts');
      const PC = await import('/src/touch/chip/player-clear.ts');
      const { setPreset, setBacking, playerSound } = await import('/src/touch/sound.ts');
      const { PIECE_SOUND } = await import('/src/touch/piece-sound.ts');
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById, easyOf } = await import('/src/bench/protos.ts');
      const { playReading } = await import('/src/touch/readings.ts');
      const { tempoOf } = await import('/src/touch/tempi.ts');
      const { loadColours } = await import('/src/touch/colour.ts');
      await loadColours().catch(() => {});
      const f = fm.fugueById(job.piece);
      const sound = playerSound(job.sound || PIECE_SOUND[f.id] || 'chip');
      setPreset(sound);
      setBacking(false);
      const bpm = tempoOf(f.id);
      const reading = playReading(f.id);
      const from = job.from ? fm.barStart(f, job.from) : 0;
      const tps = (f.tpq * bpm) / 60;
      const until = Math.min(f.length, from + job.secs * tps);
      const dur = (until - from) / tps + 10;
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      const pv = job.player;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[pv].map((n) => n[2]), chipM.openingOf(f));
      const mute = job.part === 'player' ? f.voices.map((_, u) => u).filter((u) => u !== pv) : [];
      if (job.part === 'band') { const o = ch.note.bind(ch); ch.note = (m, at, d, v, pl = {}) => o(m, at, d, v, pl.lead ? { ...pl, level: 1e-6 } : pl); }
      const proto = protoById('ladder');
      const g = new ProtoGame(f, [pv], from, proto, { bpm, legato: false, easy: easyOf(proto.id), fail: false, bt: false, reading, ornHint: false, scale: false, mute, until }, ch);
      g.wall = () => 0;
      ch.mine.gain.value = g.lift ?? 1;
      ch.setClear(job.clear === 'off' ? null : PC.CLEAR_CANDIDATES[job.clear], pv === f.voices.length - 1);
      const W = 844, H = 390, y0 = 330, rowH = 9;
      g.rows = { yOf: (st) => y0 - st * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 };
      const notes = g.tracks[0].notes.filter((n, i, a) => n.on >= from && n.on < until && !n.ride && !(i > 0 && a[i - 1].on === n.on));
      let ni = 0, id2 = 0, held = null, done = false;
      const step = () => {
        const now = ac.currentTime;
        while (ni < notes.length && g.timeAt(notes[ni].on) <= now + 1e-4) {
          const n = notes[ni++];
          id2++;
          const side = id2 % 2 ? 'left' : 'right';
          g.down(id2, { side, x: side === 'left' ? 0.11 * W : 0.89 * W, y: g.rows.yOf(n.step), w: W, h: H }, 0);
          if (held) g.up(typeof held === 'object' ? held.id : held, 0);
          held = id2;
          const nx = notes[ni];
          if (!nx || nx.on > n.on + n.dur) held = { id: id2, end: g.timeAt(n.on + n.dur) - 0.02 };
        }
        if (held && typeof held === 'object' && now >= held.end) { g.up(held.id, 0); held = null; }
        if (!done) done = g.step();
      };
      let k = 1;
      const tick = () => { step(); k++; if (k * dt < dur - dt) ac.suspend(k * dt).then(tick); ac.resume(); };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const i0 = Math.max(0, Math.round(g.timeAt(from) * SR)), i1 = Math.min(L.length, Math.round((g.timeAt(until) + 2.5) * SR));
      const n = i1 - i0;
      const pcm = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) { pcm[2 * i] = Math.max(-1, Math.min(1, L[i0 + i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, R[i0 + i])) * 32767; }
      window.__pcm = pcm;
      return { piece: f.id, sound, player: pv, voices: f.voices.length, name: f.voiceNames?.[pv], sr: SR, n, lift: g.lift, stolen: ch.stolen, taps: notes.length };
    }, job).catch((e) => ({ error: String(e) }));
    if (r.error) { console.log(job.name, 'ERROR', r.error); await ctx.close(); continue; }
    const size = 1 << 20, bytes = r.n * 4, parts = [];
    for (let i = 0; i * size < bytes; i++) parts.push(Buffer.from(await p.evaluate(([i, s]) => { const a = new Uint8Array(window.__pcm.buffer, i * s, Math.min(s, window.__pcm.byteLength - i * s)); let x = ''; for (let j = 0; j < a.length; j += 0x8000) x += String.fromCharCode(...a.subarray(j, j + 0x8000)); return btoa(x); }, [i, size]), 'base64'));
    const raw = `${outDir}/${job.name}.raw`;
    fs.writeFileSync(raw, Buffer.concat(parts));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(r.sr), '-ac', '2', '-i', raw, out]);
    fs.unlinkSync(raw);
    fs.writeFileSync(`${outDir}/${job.name}.json`, JSON.stringify(r));
    console.log(job.name, r.sound, `p${r.player} ${r.name}/${r.voices}`, job.part, job.clear, ((Date.now() - t0) / 1000).toFixed(0) + 's', (r.n / r.sr).toFixed(1) + 's audio', 'lift', r.lift?.toFixed(2), 'stolen', r.stolen, 'taps', r.taps);
    await ctx.close();
  }
  await b.close();
})();
