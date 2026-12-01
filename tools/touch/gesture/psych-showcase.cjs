// D1199, PSYCH'S GUITAR SHOWCASE: the player's fuzz guitar (PSYCH, the middle of three voices) through the real engine offline (a
// phone context, the player's notes alone, the band's chain), each held note played by a thumb path fed to the game's own reader
// (guitaring.ts GuitarHand: the pick, the bend, the pedalboard's push, shake and wah pedal), every 10 ms. `fx` false: today's guitar
// (the lane's fuzz and echo, the bend alone) under the same thumb.
// usage: PORT=<port> node tools/touch/gesture/psych-showcase.cjs <out dir> <jobs.json>
//   jobs: [{name, fx, labFx?, beat?, tail?, notes: [{midi, at, hold, land?, path?: [[s, dx]...], wob?: {t0, t1, a0, a1, hz}}]}]
//   path: the thumb's offset from its landing (bar widths), linear between points; wob: a to-and-fro added, its width a0 → a1.
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const { execFileSync } = require('child_process');
const [outDir, jobsFile] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.error('pageerror', e.message));
  await p.goto(`http://localhost:${process.env.PORT || 5311}/bench.html`);
  await p.waitForTimeout(1500);
  for (const job of jobs) {
    const r = await p.evaluate(async (job) => {
      const SR = 24000;
      const chipM = await import('/src/touch/chip.ts');
      const snd = await import('/src/touch/sound.ts');
      const fx = await import('/src/touch/psych-fx.ts');
      const mech = await import('/src/bench/mechanics.ts');
      const gtr = await import('/src/bench/guitaring.ts');
      mech.lockMech({ guitar: true });
      fx.PSYCH_FX.on = !!job.fx;
      // `labFx`: the design's numbers changed for this job (e.g. {CRUNCH: {trimDb: 3}}), put back after.
      const keep = [];
      for (const [k, o] of Object.entries(job.labFx || {})) { keep.push([fx[k], { ...fx[k] }]); Object.assign(fx[k], o); }
      snd.setPreset('krautrock');
      snd.setBacking(false);
      const end = Math.max(...job.notes.map((n) => n.at + n.hold)) + (job.tail ?? 4);
      const Real = window.AudioContext;
      let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * end), SR); return ac; };
      const ch = new chipM.Chip();
      window.AudioContext = Real;
      ch.lag = 0;
      const midis = job.notes.map((n) => n.midi);
      await ch.prepare(midis, midis);
      const v = chipM.voicing(1, 3, true);
      const sched = [];
      const lerp = (path, u) => { if (!path || !path.length) return 0; if (u <= path[0][0]) return path[0][1]; for (let i = 1; i < path.length; i++) if (u <= path[i][0]) { const [a, x] = path[i - 1], [b2, y] = path[i]; return x + ((y - x) * (u - a)) / Math.max(1e-6, b2 - a); } return path[path.length - 1][1]; };
      for (const n of job.notes) {
        const land = n.land ?? 0.5;
        const gp = gtr.guitarPlay(v.patch, {});
        if (gp.fx) gp.fx.beat = job.beat ?? 0.5;
        if (n.join) gp.lh = n.join;
        let sd = null, hand = null;
        sched.push([n.at, () => { sd = ch.note(n.midi, n.at, 60, v, { lead: true, touch: 0.5, pick: land, guitar: gp }); hand = new gtr.GuitarHand(n.at * 1000, land, 250, !!gp.fx); }]);
        for (let u = 0.01; u < n.hold - 1e-6; u += 0.01) {
          sched.push([n.at + u, () => {
            let dx = lerp(n.path, u);
            const w = n.wob;
            if (w && u >= w.t0 && u <= w.t1) dx += (w.a0 + ((w.a1 - w.a0) * (u - w.t0)) / Math.max(0.01, w.t1 - w.t0)) * Math.sin(2 * Math.PI * w.hz * (u - w.t0));
            hand.move((n.at + u) * 1000, land + dx, [sd]);
            hand.tick((n.at + u) * 1000, [sd]);
          }]);
        }
        sched.push([n.at + n.hold, () => { hand.lift([sd]); sd.stop(ac.currentTime); }]);
      }
      sched.sort((x, y) => x[0] - y[0]);
      const q = 128 / SR;
      const by = new Map();
      for (const [t, fn] of sched) { const tt = Math.max(q, Math.ceil(t / q) * q); const k = tt.toFixed(6); if (!by.has(k)) by.set(k, { tt, list: [] }); by.get(k).list.push(fn); }
      for (const { tt, list } of by.values()) ac.suspend(tt).then(() => { for (const g of list) g(); ac.resume(); });
      const buf = await ac.startRendering();
      fx.PSYCH_FX.on = false;
      for (const [o, was] of keep) Object.assign(o, was);
      const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const pcm = new Int16Array(L.length * 2);
      for (let i = 0; i < L.length; i++) { pcm[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
      let s = '';
      const u8 = new Uint8Array(pcm.buffer);
      for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      return { b64: btoa(s), failed: ch.failed };
    }, job);
    const raw = `${outDir}/${job.name}.raw`;
    fs.writeFileSync(raw, Buffer.from(r.b64, 'base64'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '2', '-i', raw, `${outDir}/${job.name}.wav`]);
    fs.unlinkSync(raw);
    console.log(job.name, r.failed ? `FAILED ${r.failed}` : 'ok');
  }
  await b.close();
})();
