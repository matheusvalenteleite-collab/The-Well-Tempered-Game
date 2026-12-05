// DUB listening clips through the REAL game engine (batch branch; docs/design/DUB-INSTRUMENT-SPEC.md, 4.4). Not a simulation:
// ProtoGame plays the piece offline on a Chip (render-hands.cjs's way), the studio's patches are the engine's patches, and the desk
// (src/touch/dub-batch.ts) is Web Audio on that Chip. Gestures are SCRIPTED (the same times on every studio), taken from the
// written notes of the player's line. Stereo out, 32 kHz.
// usage: PORT=5300 node tools/touch/dub/render-dub.cjs <out dir> <jobs.json>
//  job: {name, piece, player, fromBar, secs, studio?: dub|dubArk|dubTechno, sound?: "berlinSchool", gestures: bool, drums: bool,
//        stem?: {voice: n} (only that band voice, the player off) | {player: true} (only the player's line)}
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
      const SR = 32000, N = 512, dt = N / SR;
      const { fugueById, barStart, loadExtras } = await import('/src/touch/fugue.ts');
      await loadExtras();
      const chipM = await import('/src/touch/chip.ts');
      const sndM = await import('/src/touch/sound.ts');
      const { setPreset, setBacking, playerSound } = sndM;
      const { ProtoGame } = await import('/src/bench/proto-game.ts');
      const { protoById, easyOf, BAR } = await import('/src/bench/protos.ts');
      const { playReading } = await import('/src/touch/readings.ts');
      const { tempoOf } = await import('/src/touch/tempi.ts');
      const { loadColours } = await import('/src/touch/colour.ts');
      const dub = await import('/src/touch/dub-batch.ts');
      await loadColours().catch(() => {});
      const f = fugueById(job.piece);
      let sound;
      if (job.studio) { dub.installDubPatches(); sound = dub.DUB_PRESETS[job.studio]; } else sound = playerSound(job.sound);
      setPreset(sound);
      setBacking(false);
      const bpm = tempoOf(f.id);
      const reading = playReading(f.id);
      const from = barStart(f, job.fromBar);
      const tps = (f.tpq * bpm) / 60;
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * (job.secs + 10)), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      const pv = job.player;
      const spb = 60 / bpm;
      const desk = job.studio ? new dub.Desk(ch, job.studio, spb) : null;
      if (desk && job.noWet) { desk.bandEcho.gain.value = 0; desk.springSend.gain.value = 0; }
      await ch.prepare(f.voices.flat().map((n) => n[2]), f.voices[pv].map((n) => n[2]), chipM.openingOf(f));
      const all = f.voices.map((_, u) => u);
      const stem = job.stem;
      const playerOn = !stem || !!stem.player;
      const mute = !stem ? [] : stem.band ? (all.length > 2 ? [pv, all.length - 1] : [pv]) : stem.player ? all.filter((u) => u !== pv) : all.filter((u) => u !== stem.voice);
      const proto = protoById('ladder');
      const g = new ProtoGame(f, [pv], from, proto, { bpm, legato: false, easy: easyOf(proto.id), fail: false, bt: false, reading, ornHint: false, scale: false, mute }, ch);
      g.wall = () => 0;
      if (desk) desk.rewire(ch);
      const seenNotes = [];
      { const n0 = ch.note.bind(ch); ch.note = (m, at, dur, v, pl = {}) => { seenNotes.push({ m, at: +at.toFixed(3), dur: +dur.toFixed(3), lead: !!pl.lead }); return n0(m, at, dur, v, pl); }; }
      ch.mine.gain.value = g.lift ?? 1;
      const W = 844, H = 390, y0 = 330, rowH = 9, bw = W * BAR;
      g.rows = { yOf: (st) => y0 - st * rowH, stepAt: (y) => Math.round((y0 - y) / rowH), rowH, xOf: () => 0 };
      const xOf = (side, strength) => (side === 'left' ? strength * bw : W - strength * bw);
      const notes = g.tracks[0].notes.filter((n, i, a) => !n.ride && !(i > 0 && a[i - 1].on === n.on) && n.on >= from);
      const t0 = g.timeAt(from);
      const tEnd = t0 + job.secs;
      const rel = (tt) => tt - t0;
      // --- the scripted gesture track, from the player's WRITTEN notes (same for every studio of one piece) ---
      const nl = notes.map((n) => ({ a: g.timeAt(n.on), d: g.timeAt(n.on + n.dur) - g.timeAt(n.on) - 0.02 })).filter((n) => n.a < tEnd);
      const longest = (lo, hi, min = 0.3) => { let best = null; for (const n of nl) if (rel(n.a) >= lo && rel(n.a) <= hi && n.d >= min && (!best || n.d > best.d)) best = n; return best; };
      const barsT = []; for (let k = job.fromBar; k < job.fromBar + 60; k++) { try { const tt = g.timeAt(barStart(f, k)); if (tt < tEnd) barsT.push(tt); } catch { break; } }
      const barNear = (sec) => barsT.reduce((m, x) => (Math.abs(rel(x) - sec) < Math.abs(rel(m) - sec) ? x : m), barsT[0]);
      const barLen = barsT.length > 1 ? barsT[1] - barsT[0] : 4 * spb;
      const track = [];
      const add = (e) => { if (e) track.push(e); };
      for (const w of [[2, 6], [12, 16], [26, 29], [33, 35.5]]) { const n = longest(w[0], w[1]); if (n) add({ kind: 'flick', t: n.a, d: n.d }); }
      const pu1 = barNear(8); add({ kind: 'push', t: pu1, v: 0.6, until: pu1 + barLen });
      const pu2 = barNear(19); add({ kind: 'push', t: pu2, v: 1, until: pu2 + 2 * barLen });
      const hn = longest(28, 33, spb * 0.9); if (hn && hn.a > pu2 + 2 * barLen) add({ kind: 'hold', t: hn.a, d: hn.d });
      add({ kind: 'shake', t: g.timeAt(barStart(f, job.fromBar)) + Math.min(36.5, job.secs - 3), secs: 1.5 });
      track.sort((x, y) => x.t - y.t);
      if (desk && job.gestures) for (const e of track) {
        if (e.kind === 'flick') desk.flick(e.t, e.d, 0.8);
        else if (e.kind === 'hold') desk.hold(e.t, e.d);
        else if (e.kind === 'push') { desk.push(e.t, e.v); desk.release(e.until); }
        else if (e.kind === 'shake') desk.shake(e.t, e.secs, 0.8);
      }
      // --- drums: one-drop (or the techno four) on the quarter grid of the passage ---
      if (desk && job.drums) {
        let bar = job.fromBar;
        for (const bt of barsT) {
          const bs = barStart(f, bar), be = barStart(f, bar + 1);
          const nq = Math.round((be - bs) / f.tpq);
          for (let q = 0; q < nq; q++) desk.drum(g.timeAt(bs + q * f.tpq), q, nq === 4);
          bar++;
        }
      }
      let ni = 0, id2 = 0, held = null, done = false;
      const step = () => {
        const now = ac.currentTime;
        while (playerOn && ni < notes.length && g.timeAt(notes[ni].on) <= now + 1e-4 && g.timeAt(notes[ni].on) < tEnd) {
          const n = notes[ni++];
          id2++;
          const side = id2 % 2 ? 'left' : 'right';
          const y = g.rows.yOf(n.step);
          g.down(id2, { side, x: xOf(side, 0.5), y, w: W, h: H }, 0);
          if (held) g.up(held.id, 0);
          held = { id: id2, e: g.timeAt(n.on + n.dur) - 0.02 };
        }
        if (held && now >= held.e) { g.up(held.id, 0); held = null; }
        if (!done) done = g.step();
      };
      let k = 1;
      const tick = () => { step(); k++; if (k * dt < Math.min(tEnd + 1.5, job.secs + 10 - 2 * dt)) ac.suspend(k * dt).then(tick); ac.resume(); };
      ac.suspend(dt).then(tick);
      const buf = await ac.startRendering();
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const i0 = Math.max(0, Math.round((t0 - 0.05) * SR)), n = Math.min(L.length - i0, Math.round((job.secs + 1.2) * SR));
      const pcm = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) { pcm[2 * i] = L[i0 + i]; pcm[2 * i + 1] = R[i0 + i]; }
      window.__pcm = pcm;
      const written = seenNotes.filter((x) => x.at >= t0 - 0.01 && x.at < tEnd).length;
      return { sr: SR, n, t0, bpm, spb, written, played: notes.filter((x) => g.timeAt(x.on) < tEnd).length, track: track.map((e) => ({ ...e, t: +rel(e.t).toFixed(2), until: e.until ? +rel(e.until).toFixed(2) : undefined, d: e.d ? +e.d.toFixed(2) : undefined })), deskLog: desk ? desk.log.map((x) => ({ at: +rel(x.at).toFixed(2), what: x.what })) : [], notesSeen: seenNotes.filter((x) => x.at >= t0 - 0.01 && x.at < tEnd).map((x) => ({ m: x.m, at: +rel(x.at).toFixed(3), dur: x.dur, lead: x.lead })), voices: f.voices.length };
    }, job);
    const size = 1 << 20, bytes = r.n * 8, parts = [];
    for (let i = 0; i * size < bytes; i++) parts.push(Buffer.from(await p.evaluate(([i, s]) => { const a = new Uint8Array(window.__pcm.buffer, i * s, Math.min(s, window.__pcm.byteLength - i * s)); let x = ''; for (let j = 0; j < a.length; j += 0x8000) x += String.fromCharCode(...a.subarray(j, j + 0x8000)); return btoa(x); }, [i, size]), 'base64'));
    const raw = `${outDir}/${job.name}.raw`;
    fs.writeFileSync(raw, Buffer.concat(parts));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(r.sr), '-ac', '2', '-i', raw, '-c:a', 'pcm_f32le', out]);
    fs.unlinkSync(raw);
    fs.writeFileSync(`${outDir}/${job.name}.json`, JSON.stringify({ job, ...r }));
    console.log(job.name, `notes ${r.written}/${r.played}`, `track ${r.track.length}`);
    await ctx.close();
  }
  await b.close();
})();
