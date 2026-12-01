// D1158-D1159, THE SYNTHESIZERS' AND CHIPS' GESTURES MEASURED (src/touch/synth-hands.ts's trims; Batch 3): each sound's lead and bass
// through the real engine offline on a phone (a mobile context), notes E3-E5 held `dur` s, each render's loudness through the phone
// model (two 600 Hz high-passes, ebur128) and full band, against the same notes as today (`today`: the landing in the middle, no
// Play.hands). Also the spectrum in four bands (125-500, 500-2k, 2-5k, 5k+ Hz) over each note's whole length and over 20-140 ms,
// and the pitch wobble (cents, peak to peak, from the zero crossings of the held notes) so a gesture's audibility is a number.
// Each job: {name, preset, voice, play, cmds: [[s after the onset, Sounding.synth cmd]], every: [s, cmd] (sent every s from the onset)}.
// Needs Playwright and a dev server with no hot reload on PORT. usage: PORT=<port> [ONLY=<substring,...>] [DESKTOP=1: a computer's context, the full-band numbers are its] node tools/touch/gesture/calib-synth.cjs <out dir>
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const { execFileSync, spawnSync } = require('child_process');
const [out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const G = {};
let MIDIS_NOW, XP = {};
const J = (name, preset, voice, play, extra = {}) => ({ name, preset, voice, play: { ...play, ...XP }, dur: 1.2, midis: MIDIS_NOW, ...extra });
const jobs = [];
// [label, preset, kind, voices to test]
const SOUNDS = [['son', 'analog', 'switchedOn', [0, 4]], ['chip', 'chip', 'classic', [0, 4]], ['sid', 'sid64', 'sid', [0, 4]], ['voc', 'vocalSynth', 'vocal', [0, 4]], ['vochi', 'vocalSynth', 'vocal', [0], [67, 70, 72, 75, 77]], ['sonhi', 'analog', 'switchedOn', [0], [67, 70, 72, 75, 77]], ['vochiL', 'vocalSynth', 'vocal', [0], [67, 70, 72, 75, 77], { legato: true, from: 65 }], ['vochiG', 'vocalSynth', 'vocal', [0], [67, 70, 72, 75, 77], { lineDb: -1.28, level: 1.34 }]];
for (const [lab, preset, kind, voices, midis, xp] of SOUNDS) for (const v of voices) {
  const n = `${lab}${v}`; const h = { kind }; MIDIS_NOW = midis; XP = xp || {};
  jobs.push(J(`${n}-today`, preset, v, { touch: 0.5 }));
  jobs.push(J(`${n}-rest`, preset, v, { touch: 0.5, hands: h }));
  jobs.push(J(`${n}-flick`, preset, v, { touch: 0.5, hands: h }, { cmds: [[0.03, { kind: 'flick' }]] }));
  for (const pv of [1, 0.5, -0.5, -1]) jobs.push(J(`${n}-push${pv > 0 ? '+' : ''}${pv}`, preset, v, { touch: 0.5, hands: h }, { cmds: [[0.05, { kind: 'push', v: pv }]] }));
  jobs.push(J(`${n}-shake`, preset, v, { touch: 0.5, hands: h }, { every: [0.1, { kind: 'shake', e: 1 }] }));
  jobs.push(J(`${n}-shake.5`, preset, v, { touch: 0.5, hands: h }, { every: [0.1, { kind: 'shake', e: 0.5 }] }));
}
// D1170, round two: SET=bold measures the candidates of synth-lab.ts instead (each job carries its `lab`).
if (process.env.SET === 'bold') {
  jobs.length = 0;
  const B = [['son', 'analog', 'switchedOn', [0, 4]], ['gb', 'gameboy', 'gameboy', [0, 4]], ['tom', 'tomita', 'tomita', [0, 4]]];
  for (const [lab, preset, kind, voices] of B) for (const v of voices) {
    MIDIS_NOW = undefined; XP = {};
    const n = `${lab}${v}`; const h = { kind };
    jobs.push(J(`${n}-today`, preset, v, { touch: 0.5 }));
    const pushes = lab === 'son' ? [['ladder', { son: { push: 'ladder' } }], ['big', { son: { push: 'ladder', big: true } }], ['morph', { son: { push: 'morph' } }], ['phaser', { son: { push: 'phaser' } }]] : [[lab === 'gb' ? 'dutyCrush' : 'echo', {}]];
    for (const [pn, L] of pushes) {
      jobs.push(J(`${n}-${pn}-rest`, preset, v, { touch: 0.5, hands: h }, { lab: L }));
      for (const pv of [1, 0.5, -0.5, -1]) jobs.push(J(`${n}-${pn}-push${pv > 0 ? '+' : ''}${pv}`, preset, v, { touch: 0.5, hands: h }, { lab: L, cmds: [[0.05, { kind: 'push', v: pv }]] }));
    }
    const shakes = lab === 'son' ? [['graded', { son: { shake: 'graded' } }], ['ring', { son: { shake: 'ring' } }]] : lab === 'gb' ? [['same', { gb: { shake: 'same' } }]] : [['wheel', {}]];
    for (const [sn, L] of shakes) for (const e of [0.3, 0.6, 1]) jobs.push(J(`${n}-${sn}-shake${e}`, preset, v, { touch: 0.5, hands: h }, { lab: L, every: [0.1, { kind: 'shake', e }] }));
  }
}
const only = process.env.ONLY;
const run = only ? jobs.filter((j) => only.split(',').some((o) => j.name.includes(o))) : jobs;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const desk = !!process.env.DESKTOP;
  const ctx = await b.newContext(desk ? { viewport: { width: 1280, height: 720 } } : { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.error('pageerror', e.message));
  await p.goto(`http://localhost:${process.env.PORT}/bench.html`); await p.waitForTimeout(1500);
  for (const job of run) {
    const r = await p.evaluate(async (job) => {
      const SR = 24000;
      const { fugueById } = await import('/src/touch/fugue.ts');
      const chipM = await import('/src/touch/chip.ts'); const snd = await import('/src/touch/sound.ts');
      const f = fugueById('wtc1f01'); snd.setPreset(job.preset); snd.setBacking(false);
      { const lab = await import('/src/touch/synth-lab.ts'); lab.setLab(job.lab || {}); }
      const midis = job.midis || [52, 57, 62, 67, 72]; const gap = job.dur + 0.4; const dur = midis.length * gap + 0.6;
      const Real = window.AudioContext; let ac = null;
      window.AudioContext = function () { ac = new OfflineAudioContext(2, Math.ceil(SR * dur), SR); return ac; };
      const ch = new chipM.Chip(); window.AudioContext = Real; ch.lag = 0;
      await ch.prepare(midis, midis, chipM.openingOf(f));
      const sds = midis.map((m, k) => { const at = 0.2 + k * gap; return { at, sd: ch.note(m, at, job.dur, chipM.voicing(job.voice, 5, true), { lead: true, ...job.play }) }; });
      const sched = [];
      for (const { at, sd } of sds) {
        for (const [dt, c] of job.cmds || []) sched.push([at + dt, () => sd.synth?.(c)]);
        if (job.every) for (let x = 0; x < job.dur; x += job.every[0]) sched.push([at + x, () => sd.synth?.(job.every[1])]);
      }
      sched.sort((a, b) => a[0] - b[0]);
      const q = 128 / SR; const fns = new Map();
      for (const [t, fn] of sched) { const tt = Math.ceil(t / q) * q; const k = tt.toFixed(6); if (!fns.has(k)) fns.set(k, { tt, list: [] }); fns.get(k).list.push(fn); }
      for (const { tt, list } of fns.values()) ac.suspend(tt).then(() => { for (const g of list) g(); ac.resume(); });
      const buf = await ac.startRendering(); const L = buf.getChannelData(0), R = buf.getChannelData(1);
      const pcm = new Int16Array(L.length); let peak = 0; for (let i = 0; i < L.length; i++) { const x = (L[i] + R[i]) / 2; peak = Math.max(peak, Math.abs(x)); pcm[i] = Math.max(-1, Math.min(1, x)) * 32767; }
      let s = ''; const u8 = new Uint8Array(pcm.buffer); for (let j = 0; j < u8.length; j += 0x8000) s += String.fromCharCode(...u8.subarray(j, j + 0x8000));
      return { b64: btoa(s), peak, failed: ch.failed, gap, midis, notes: midis.map((m, k) => 0.2 + k * gap) };
    }, job);
    const raw = `${out}/${job.name}.raw`; fs.writeFileSync(raw, Buffer.from(r.b64, 'base64'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw, `${out}/${job.name}.wav`]);
    const pcm = new Int16Array(fs.readFileSync(raw).buffer.slice(0)); fs.unlinkSync(raw);
    const lu = (af) => { const o = spawnSync('ffmpeg', ['-nostats', '-i', `${out}/${job.name}.wav`, '-af', af, '-f', 'null', '-'], { encoding: 'utf8' }).stderr; const m = o.match(/I:\s+(-?[\d.]+) LUFS/g) || []; return parseFloat((m.pop() || 'I: -99').split(/\s+/)[1]); };
    // spectrum in four bands over each note's whole length (after 120 ms) and its first 120 ms, averaged over the five notes
    const bands = [[125, 500], [500, 2000], [2000, 5000], [5000, 12000]];
    const N = 2048;
    const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let len = 2; len <= n; len <<= 1) { const ang = (-2 * Math.PI) / len; const wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k]; const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } } } };
    const power = (from, to) => { const acc = [0, 0, 0, 0]; let frames = 0; for (const t0 of r.notes) { for (let s = Math.round((t0 + from) * 24000); s + N <= Math.round((t0 + to) * 24000) + 1 && s + N <= pcm.length; s += N / 2) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (pcm[s + i] / 32768) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1))); fft(re, im); for (let bi = 0; bi < 4; bi++) { let e = 0; for (let k = Math.ceil((bands[bi][0] * N) / 24000); k <= Math.floor((bands[bi][1] * N) / 24000); k++) e += re[k] * re[k] + im[k] * im[k]; acc[bi] += e; } frames++; } } return acc.map((e) => (frames ? 10 * Math.log10(e / frames + 1e-20) : -99)); };
    const whole = power(0.15, job.dur - 0.05), start = power(0.02, 0.14);
    // pitch wobble: autocorrelation pitch per 40 ms frame (10 ms hop) of the held part, cents peak to peak (3-frame smoothed), averaged over the notes
    const MIDIS = r.midis;
    const wob = (() => { const outW = []; for (const [ni, t0] of r.notes.entries()) { const f0 = 440 * 2 ** ((MIDIS[ni] - 69) / 12); const P = 24000 / f0; const lo = Math.floor(P / 1.12), hi = Math.ceil(P * 1.12); const a = Math.round((t0 + 0.35) * 24000), e = Math.round((t0 + job.dur - 0.1) * 24000); const cents = []; for (let s0 = a; s0 + 960 + hi < e; s0 += 240) { let best = -1, bl = 0; for (let L = lo; L <= hi; L++) { let c = 0, e0 = 0, e1 = 0; for (let i = 0; i < 960; i++) { const x = pcm[s0 + i], y = pcm[s0 + i + L]; c += x * y; e0 += x * x; e1 += y * y; } const nc = c / Math.sqrt(e0 * e1 + 1); if (nc > best) (best = nc), (bl = L); } if (best > 0.5) cents.push(1200 * Math.log2(P / bl)); } if (cents.length < 8) continue; const sm = cents.map((_, i) => (cents[Math.max(0, i - 1)] + cents[i] + cents[Math.min(cents.length - 1, i + 1)]) / 3); outW.push(Math.max(...sm) - Math.min(...sm)); } return outW.length ? outW.reduce((x, y) => x + y, 0) / outW.length : null; })();
    // timbre motion: the standard deviation (dB) of the 500-2k and 2-5k band levels frame to frame over the held part
    const mod = (() => { const res = [[], []]; for (const t0 of r.notes) { const lv = [[], []]; for (let s0 = Math.round((t0 + 0.35) * 24000); s0 + 1024 <= Math.round((t0 + job.dur - 0.1) * 24000); s0 += 512) { const re = new Float64Array(1024), im = new Float64Array(1024); for (let i = 0; i < 1024; i++) re[i] = (pcm[s0 + i] / 32768) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 1023)); fft(re, im); [[500, 2000], [2000, 5000]].forEach(([lo2, hi2], bi) => { let e = 0; for (let k = Math.ceil((lo2 * 1024) / 24000); k <= Math.floor((hi2 * 1024) / 24000); k++) e += re[k] * re[k] + im[k] * im[k]; lv[bi].push(10 * Math.log10(e + 1e-20)); }); } lv.forEach((v, bi) => { if (v.length > 4) { const m = v.reduce((x, y) => x + y, 0) / v.length; res[bi].push(Math.sqrt(v.reduce((x, y) => x + (y - m) ** 2, 0) / v.length)); } }); } return res.map((v) => (v.length ? v.reduce((x, y) => x + y, 0) / v.length : null)); })();
    G[job.name] = { phone: lu('highpass=f=600,highpass=f=600,ebur128'), full: lu('ebur128'), peak: r.peak, failed: r.failed, whole, start, wobbleCents: wob, modDb: mod };
    if (process.env.PERNOTE) G[job.name].perNote = r.notes.map((t0) => { const o = spawnSync('ffmpeg', ['-nostats', '-i', `${out}/${job.name}.wav`, '-af', `atrim=${t0 + 0.05}:${t0 + job.dur - 0.05},highpass=f=600,highpass=f=600,ebur128`, '-f', 'null', '-'], { encoding: 'utf8' }).stderr; const m = o.match(/I:\s+(-?[\d.]+) LUFS/g) || []; return parseFloat((m.pop() || 'I: -99').split(/\s+/)[1]); });
    const g = G[job.name];
    console.log(job.name.padEnd(16), 'phone', g.phone.toFixed(2), 'full', g.full.toFixed(2), 'peak', r.peak.toFixed(3), 'whole', whole.map((x) => x.toFixed(1)).join('/'), 'start', start.map((x) => x.toFixed(1)).join('/'), 'wob', wob === null ? '-' : wob.toFixed(0), 'mod', mod.map((x) => (x === null ? '-' : x.toFixed(1))).join('/'), G[job.name].perNote ? 'PN ' + G[job.name].perNote.map((x) => x.toFixed(1)).join(' ') : '', r.failed ? `FAILED ${r.failed}` : '');
  }
  const prev = fs.existsSync(`${out}/levels${desk ? '-desk' : ''}.json`) ? JSON.parse(fs.readFileSync(`${out}/levels${desk ? '-desk' : ''}.json`, 'utf8')) : {};
  fs.writeFileSync(`${out}/levels${desk ? '-desk' : ''}.json`, JSON.stringify({ ...prev, ...G }, null, 1));
  await b.close();
})();
