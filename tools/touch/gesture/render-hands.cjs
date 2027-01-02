// D1158-D1159, THE SYNTHESIZERS' AND CHIPS' HANDS RENDERED FOR THE EAR (the listening page workshop/listening/batch3-gestures/): a passage through the
// real engine offline (render.cjs's way: ProtoGame, a mobile context, the player's line driven note by note), MECH.synth on, and on
// every note of `minDur` s or more the held thumb's gesture, SIDEWAYS across its bar (never along it: no slide, no shake of the ornaments):
//   none    the thumb lands and holds (today's sound; with MECH.synth off it is exactly today's)
//   flick   a fast sideways stroke in the first frames of the landing, on every second note (the others plain, for the contrast)
//   push    out to `amp` of strength from the landing within 0.3 s and held, toward the strong side on one note, the soft on the next
//   shake   to and fro about the landing, `amp` of strength either way at `rate` Hz, from 0.1 s on
// usage: PORT=<port> node tools/touch/gesture/render-hands.cjs <out dir> <jobs.json>
//   jobs: [{name, piece, sound, player, fromBar, secs, solo?: "player", land?, mech?: {synth: true}, psychFx?, hands: {gesture, amp?, rate?, minDur}}]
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
    p.on('console', (m) => { if (m.type() === 'error') console.error('console', job.name, m.text()); });
    await p.goto(`http://localhost:${PORT}/bench.html`);
    await p.waitForTimeout(1500);
    const r = await p.evaluate(async (job) => {
      const SR = 24000, N = 512, dt = N / SR;
      const { fugueById, barStart, loadExtras } = await import('/src/touch/fugue.ts');
      await loadExtras();
      const chipM = await import('/src/touch/chip.ts');
      const { setPreset, setBacking, playerSound } = await import('/src/touch/sound.ts');
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById, easyOf, BAR } = await import('/src/bench/protos.ts');
      const { playReading } = await import('/src/touch/readings.ts');
      const { tempoOf } = await import('/src/touch/tempi.ts');
      const { loadColours } = await import('/src/touch/colour.ts');
      await loadColours().catch(() => {});
      // D1040 draft: `shake3` turns the shake's own voices on (src/touch/shake-voice.ts SHAKE_PROTO).
      { const sv = await import('/src/touch/shake-voice.ts'); sv.SHAKE_PROTO.on = !!job.shake3; }
      // D1199: `psychFx` turns PSYCH's guitar pedalboard on (src/touch/psych-fx.ts PSYCH_FX; needs mech.guitar).
      { const pf = await import('/src/touch/psych-fx.ts'); pf.PSYCH_FX.on = !!job.psychFx; }
      // D1242: `shakeReach`: the shake's reach (src/touch/synth-hands.ts SHAKE_REACH.gain) for the job.
      { const sh = await import('/src/touch/synth-hands.ts'); sh.SHAKE_REACH.gain = job.shakeReach ?? 1; }
      { const lab = await import('/src/touch/synth-lab.ts'); lab.setLab(job.lab || {}); lab.BREATH_LAB.air = !!job.breathAir; lab.STOP_LAB.smooth = !!job.smoothStop; }
      // D1191: patch overrides for a render (e.g. {tomFlute: {breath: 0}}), put back after
      const sndM = await import('/src/touch/sound.ts');
      const restore = [];
      for (const [nm, mod] of Object.entries(job.patchMods || {})) { const P = sndM.PATCHES[nm]; restore.push([P, { ...P }]); Object.assign(P, mod); }
      window.__restore = restore;
      const f = fugueById(job.piece);
      const sound = playerSound(job.sound);
      setPreset(sound);
      setBacking(false);
      const bpm = tempoOf(f.id);
      const reading = playReading(f.id);
      const from = barStart(f, job.fromBar);
      const tps = (f.tpq * bpm) / 60;
      const Real = window.AudioContext;
      let ac = null;
      const lead = 1.5;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * (job.secs + 10)), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      const pv = job.player;
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[pv].map((n) => n[2]), chipM.openingOf(f));
      const mute = job.solo === 'player' ? f.voices.map((_, u) => u).filter((u) => u !== pv) : [];
      // D1061: `mech`: the game's mechanics held for the job (e.g. {guitar: true, tilt: true}: play.html's GUITAR & TILT).
      if (job.mech) (await import('/src/bench/mechanics.ts')).lockMech(job.mech);
      const proto = protoById('ladder');
      const g = new ProtoGame(f, [pv], from, proto, { bpm, legato: false, easy: easyOf(proto.id), fail: false, bt: false, reading, ornHint: false, scale: false, mute }, ch);
      g.wall = () => 0;
      // D1072: every touch as the game took it (time from the passage's start, screen px), for the hand clips (tools/touch/hand-clip).
      const seen = [{ phone: ch.phone }];
      { const n0 = ch.note.bind(ch); ch.note = (m, at, dur, v, pl = {}) => { const sd = n0(m, at, dur, v, pl); if (pl.hands) { seen.push({ m, dur: +dur.toFixed(2), touch: pl.touch, open: pl.open, level: pl.level, legato: pl.legato, lineDb: pl.lineDb, hold: pl.hold }); const s0 = sd.synth; if (s0) sd.synth = (c) => { seen.push({ m, c }); return s0(c); }; } return sd; }; }
      const touches = [];
      for (const k of ['down', 'move', 'up']) { const f0 = g[k].bind(g); g[k] = (id, c, ts) => (touches.push({ k, id, t: ac.currentTime, ...(c && typeof c === 'object' ? { side: c.side, x: c.x, y: c.y } : {}) }), f0(id, c, ts)); }
      ch.mine.gain.value = g.lift ?? 1;
      const W = 844, H = 390, y0 = 330, rowH = 9, bw = W * BAR;
      g.rows = { yOf: (st) => y0 - st * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 };
      const xOf = (side, strength) => (side === 'left' ? strength * bw : W - strength * bw);
      const notes = g.tracks[0].notes.filter((n, i, a) => !n.ride && !(i > 0 && a[i - 1].on === n.on) && n.on >= from);
      const t0 = g.timeAt(from);
      const tEnd = t0 + job.secs;
      const hd = job.hands;
      let ni = 0, id2 = 0, held = null, done = false, nth = 0;
      const gestured = [];
      const step = () => {
        const now = ac.currentTime;
        while (ni < notes.length && g.timeAt(notes[ni].on) <= now + 1e-4 && g.timeAt(notes[ni].on) < tEnd) {
          const n = notes[ni++];
          id2++;
          const side = id2 % 2 ? 'left' : 'right';
          const y = g.rows.yOf(n.step);
          g.down(id2, { side, x: xOf(side, job.land ?? 0.5), y, w: W, h: H }, 0);
          if (held) g.up(held.id, 0);
          const a = g.timeAt(n.on), e = g.timeAt(n.on + n.dur) - 0.02;
          const long = e - a >= hd.minDur;
          if (long) nth++;
          held = { id: id2, side, y, a, e, long, k: nth };
          if (long) gestured.push({ midi: n.midi ?? null, at: +(a - t0).toFixed(3), dur: +(e - a).toFixed(3), k: nth });
        }
        if (held && now >= held.e) { g.up(held.id, 0); held = null; }
        else if (held && held.long && hd.gesture !== 'none') {
          const land = job.land ?? 0.5, u = now - held.a;
          let s = land;
          // D1170: flickDir 'alt' flicks toward the strong side on one flicked note and the soft on the next; 'soft' always soft
          const fs = hd.flickDir === 'soft' ? -1 : hd.flickDir === 'alt' && held.k % 4 === 0 ? -1 : 1;
          if (hd.gesture === 'flick') { if (held.k % 2 === 0) s = u < 0.045 ? land + fs * (hd.amp ?? 0.2) * Math.min(1, u / 0.03) : land + fs * (hd.amp ?? 0.2); }
          // D1170: 'sweep': out and back over the note's length (a slow knob turn), one way then the other
          else if (hd.gesture === 'sweep') { const dir = held.k % 2 ? 1 : -1; const len = held.e - held.a; s = u < 0.06 ? land : land + dir * (hd.amp ?? 0.45) * Math.sin(Math.PI * Math.min(1, (u - 0.06) / Math.max(0.2, len - 0.1))); }
          // D1170: 'amps' cycles the shake's width note by note (gentle, harder, hardest)
          else if (hd.gesture === 'shake' && hd.amps) { const am = hd.amps[(held.k - 1) % hd.amps.length]; s = u < 0.1 ? land : land + am * Math.sin(2 * Math.PI * (hd.rate ?? 4.5) * (u - 0.1)); }
          else if (hd.gesture === 'push') { const dir = held.k % 2 ? 1 : -1; s = u < 0.08 ? land : land + dir * (hd.amp ?? 0.4) * Math.min(1, (u - 0.08) / 0.3); }
          // D1199: 'pushshake': out to `amp` within 0.3 s and held (the fuzz), then to and fro about it from 0.5 s (`shakeAmp`, `rate`: the wah)
          else if (hd.gesture === 'pushshake') { const base = land + (hd.amp ?? 0.2) * Math.min(1, Math.max(0, u - 0.08) / 0.3); s = u < 0.5 ? base : base + (hd.shakeAmp ?? 0.05) * Math.sin(2 * Math.PI * (hd.rate ?? 5) * (u - 0.5)); }
          else if (hd.gesture === 'shake') { s = u < 0.1 ? land : land + (hd.amp ?? 0.1) * Math.sin(2 * Math.PI * (hd.rate ?? 4.5) * (u - 0.1)); }
          g.move(held.id, { side: held.side, x: xOf(held.side, s), y: held.y, w: W, h: H }, 0);
        }
        if (!done) done = g.step();
      };
      let k = 1;
      const tick = () => {
        step();
        k++;
        if (k * dt < Math.min(tEnd + 1.5, job.secs + 10 - 2 * dt)) ac.suspend(k * dt).then(tick);
        ac.resume();
      };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const i0 = Math.max(0, Math.round((t0 - 0.05) * SR)), n = Math.min(L.length - i0, Math.round((job.secs + 1.2) * SR));
      const pcm = new Int16Array(n);
      for (let i = 0; i < n; i++) pcm[i] = Math.max(-1, Math.min(1, (L[i0 + i] + R[i0 + i]) / 2)) * 32767;
      window.__pcm = pcm;
      const orn = [...g.performed.values()].map((p) => ({ kind: p.kind, free: p.free, parts: p.parts.map(([on, d, m]) => [+(g.timeAt(on) - t0).toFixed(3), +(d / tps).toFixed(3), m]) }));
      return { orn, touches: touches.map((x) => ({ ...x, t: +(x.t - t0).toFixed(4) })), W, H, piece: f.id, sound, player: pv, sr: SR, n: pcm.length, t0, gestured, seen: job.debug ? seen.slice(0, 80) : undefined, failed: ch.failed, stolen: ch.stolen, slides: null };
    }, job);
    const size = 1 << 20, bytes = r.n * 2, parts = [];
    for (let i = 0; i * size < bytes; i++) parts.push(Buffer.from(await p.evaluate(([i, s]) => { const a = new Uint8Array(window.__pcm.buffer, i * s, Math.min(s, window.__pcm.byteLength - i * s)); let x = ''; for (let j = 0; j < a.length; j += 0x8000) x += String.fromCharCode(...a.subarray(j, j + 0x8000)); return btoa(x); }, [i, size]), 'base64'));
    const raw = `${outDir}/${job.name}.raw`;
    fs.writeFileSync(raw, Buffer.concat(parts));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(r.sr), '-ac', '1', '-i', raw, out]);
    fs.unlinkSync(raw);
    fs.writeFileSync(`${outDir}/${job.name}.json`, JSON.stringify({ job, ...r }));
    console.log(job.name, r.sound, `p${r.player}`, `gestured ${r.gestured.length}`, `failed ${r.failed}`);
    await ctx.close();
  }
  await b.close();
})();
