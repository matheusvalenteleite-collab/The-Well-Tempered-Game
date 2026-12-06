// Dnew-claude-beatles-abbey-drums-1: the BEATLES / ABBEY ROAD drums listening page: machine check, mp3s, page.
// usage: node beatles-abbey-page.cjs <render dir> <out.html>
// Renders (render.cjs BY_SOUND, bars 1 on, 36 s at most): <sound>--<piece>-A today's drums, -B the new, -N the music without drums.
// Checks per clip: (1) the same notes in A, B and N, every voice, all found; (2) the drums are there in A and B (at least 8 hits in the
// drum track, clip minus N); (3) no clipping; (4) B's drum track differs from A's; (5) no masking: the drums at least 10 dB under the
// music on the whole, and over the music in at most 10% of 50 ms frames (A's are reported for comparison); (6) the drums audible:
// no more than 26 dB under the music.
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const [dir, out] = process.argv.slice(2), SR = 32000;
const rd = (k) => { const j = JSON.parse(fs.readFileSync(`${dir}/${k}.json`)); const b = fs.readFileSync(`${dir}/${k}.f32`); return { ...j, f: new Float32Array(b.buffer, b.byteOffset, b.length / 4) }; };
const rms = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, x.length)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const sub = (a, b) => { const n = Math.min(a.length, b.length), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = a[i] - b[i]; return o; };
const peak = (x) => { let p = 0; for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs(x[i])); return p; };
const hits = (x) => { const w = Math.round(0.01 * SR) * 2, env = []; for (let i = 0; i + w <= x.length; i += w) env.push(rms(x.subarray(i, i + w)));
  const mx = Math.max(...env, 1e-9); let n = 0, last = -99;
  for (let i = 1; i < env.length - 1; i++) if (env[i] > 0.1 * mx && env[i] >= env[i - 1] && env[i] > env[i + 1] && i - last > 6) { n++; last = i; }
  return n; };
const over = (d, m) => { const w = Math.round(0.05 * SR) * 2; let n = 0, k = 0; for (let i = 0; i + w <= d.length; i += w) { k++; if (rms(d.subarray(i, i + w)) > rms(m.subarray(i, i + w))) n++; } return n / k; };
const SOUNDS = [
  { id: 'beatles', name: 'BEATLES', what: 'New: a mid-sixties beat-group drummer. Driving eighths on the hi-hat, the snare a hair behind the beat, a push on the kick, the hi-hat opened every other bar. No crash on every entry any more; a fill only after an episode.' },
  { id: 'abbeyRoad', name: 'ABBEY ROAD', what: 'New: the 1969 studio kit. Damped and darker, a tight soft hi-hat, and in the episodes the hi-hat gives way to rolling low and high toms. Fills on the toms only, and only after an episode.' },
];
const PIECES = [
  { id: 'wtc1f02', name: 'WTC I/2, Fugue in C minor (three voices)' },
  { id: 'wtc1f16', name: 'WTC I/16, Fugue in G minor (four voices)' },
  { id: 'wtc1f21', name: 'WTC I/21, Fugue in B-flat major (three voices)' },
];
const res = []; const say = (s, p, name, ok, detail) => res.push({ s, p, name, ok, detail });
const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ba-'));
const raw = ['-f', 'f32le', '-ar', '32000', '-ac', '2'];
const lufs = (f) => +/I:\s+(-?[\d.]+) LUFS/.exec(spawnSync('ffmpeg', ['-hide_banner', '-nostats', ...raw, '-i', f, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:').pop())[1];
const mp3 = {};
for (const S of SOUNDS) for (const P of PIECES) {
  const k = `${S.id}--${P.id}`, A = rd(`${k}-A`), B = rd(`${k}-B`), N = rd(`${k}-N`);
  const n = (x) => Object.values(x.check).map((v) => v[1]);
  say(S.id, P.id, 'the same notes in A, B and the music alone, every voice, all found', JSON.stringify(n(A)) === JSON.stringify(n(B)) && JSON.stringify(n(A)) === JSON.stringify(n(N)) && [A, B, N].every((x) => Object.values(x.check).every((v) => v[0] === v[1])) && n(A).reduce((a, b) => a + b, 0) > 40, `notes per voice ${n(A)}`);
  const dA = sub(A.f, N.f), dB = sub(B.f, N.f), hA = hits(dA), hB = hits(dB);
  say(S.id, P.id, 'the drums are there (at least 8 hits) in A and in B', hA >= 8 && hB >= 8, `A ${hA}, B ${hB} hits`);
  say(S.id, P.id, 'no clipping', peak(A.f) < 0.99 && peak(B.f) < 0.99, `peaks A ${peak(A.f).toFixed(2)}, B ${peak(B.f).toFixed(2)}`);
  const diff = rms(sub(dA, dB)) / Math.max(1e-9, rms(dA));
  say(S.id, P.id, "B's drums differ from A's", diff > 0.3, `difference ${(100 * diff).toFixed(0)}% of A's drum track`);
  const m = db(rms(N.f)), lA = db(rms(dA)) - m, lB = db(rms(dB)) - m, oA = over(dA, N.f), oB = over(dB, N.f);
  say(S.id, P.id, "B's drums under the voices: at least 10 dB under on the whole, over them in at most 10% of moments", lB <= -10 && oB <= 0.1, `B ${lB.toFixed(1)} dB, over in ${(100 * oB).toFixed(0)}% (A ${lA.toFixed(1)} dB, ${(100 * oA).toFixed(0)}%)`);
  say(S.id, P.id, "B's drums audible (no more than 26 dB under the music)", lB >= -26, `${lB.toFixed(1)} dB`);
  // one gain per pair (A at -20 LUFS), so a loudness difference between A and B is real
  const g = -20 - lufs(`${dir}/${k}-A.f32`);
  for (const v of ['A', 'B']) {
    const src = `${dir}/${k}-${v}.f32`, secs = fs.statSync(src).size / 8 / SR, o = `${tmp}/${k}-${v}.mp3`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...raw, '-i', src, '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.891:attack=1:release=40:level=false,afade=t=out:st=${(secs - 1.2).toFixed(2)}:d=1.2`, '-b:a', '96k', o]);
    mp3[`${k}-${v}`] = `data:audio/mpeg;base64,${fs.readFileSync(o).toString('base64')}`;
  }
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clip = (l, d, k) => `<div class="clip"><b>${l}</b><span>${d}</span><audio controls preload="none" src="${mp3[k]}"></audio></div>`;
const cards = SOUNDS.map((S) => `<section><h2>${S.name}</h2><p class="m">${S.what}</p>${PIECES.map((P) => `<h3>${P.name}</h3>${clip('A', 'today', `${S.id}--${P.id}-A`)}${clip('B', 'new', `${S.id}--${P.id}-B`)}`).join('')}</section>`).join('');
const passed = res.filter((r) => r.ok).length;
const html = `<title>Beatles Drums A/B</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{--bg:#fbfaf8;--fg:#1c1b1f;--mut:#615d68;--line:#d9d5de;--card:#f1eff4;--acc:#3d3a8c}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#15141a;--fg:#ebe9ee;--mut:#a29eac;--line:#34323c;--card:#1e1c25;--acc:#a9a6ff;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#15141a;--fg:#ebe9ee;--mut:#a29eac;--line:#34323c;--card:#1e1c25;--acc:#a9a6ff;color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,sans-serif;padding-block:28px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.w{max-width:760px;margin:0 auto;display:grid;gap:18px}h1{font-size:28px;line-height:1.15;margin:0;text-wrap:balance}h2{font-size:20px;margin:0}h3{font-size:14px;color:var(--mut);margin:12px 0 4px}p{margin:0}.m{color:var(--mut);font-size:14px}
.ask{border-left:3px solid var(--acc);background:var(--card);padding:10px 14px}section{border-top:1px solid var(--line);padding-top:16px;display:grid;gap:4px}
.clip{display:grid;grid-template-columns:1.6em minmax(0,1fr);gap:2px 10px;align-items:center;background:var(--card);padding:8px 10px;margin-bottom:6px}.clip b{color:var(--acc);font-size:18px}.clip span{font-size:14px}.clip audio{grid-column:1/-1;width:100%;height:38px}
details{border:1px solid var(--line);padding:8px 12px}summary{cursor:pointer;font-weight:600}li{font-size:13px;margin:2px 0}li span{color:var(--mut)}.bad{color:#c0392b}
</style>
<div class="w"><h1>New drums for BEATLES and ABBEY ROAD</h1>
<p>You said PSYCH's drums sound good and these two need help. What PSYCH does that they did not: a steady groove in the background, about two and a half strokes a beat, well under the voices. The old drummer here played about half as many strokes (1.3 a beat against PSYCH's 2.5) and crashed on every entry, so the groove kept stopping and starting. The new drummers play about 2.3 a beat at the same overall level, keep the groove going through the entries, play a fill only after an episode, and no longer follow the score's loudness. Each sound now has its own drummer.</p>
<div class="ask"><b>The question.</b> For each sound, is B better than A? If yes, I merge it. Notes are identical in A and B, and each pair shares one volume setting, so a loudness difference is real. The clips are the first 30 to 36 seconds of each fugue (the first entry has only hi-hat and cross-stick, as before).</div>
${cards}
<details><summary>Machine check: ${passed} of ${res.length} passed</summary><ul>${res.map((r) => `<li class="${r.ok ? '' : 'bad'}">${r.ok ? 'Pass' : 'FAIL'}: ${esc(r.s)} ${esc(r.p)}: ${esc(r.name)} <span>${esc(r.detail)}</span></li>`).join('')}</ul></details>
</div>`;
fs.writeFileSync(out, html);
for (const r of res) if (!r.ok) console.log('FAIL', r.s, r.p, r.name, r.detail);
console.log(`${passed}/${res.length} passed`, out, (html.length / 1e6).toFixed(1) + ' MB');
for (const r of res) if (/under the voices/.test(r.name)) console.log(r.s, r.p, r.detail);
