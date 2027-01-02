// D1158-D1159, THE LISTENING PAGE for Batch 3 (the synthesizers' and chips' hands): workshop/listening/batch3-gestures/. Takes the wavs
// tools/touch/gesture/render-hands.cjs rendered (<sound>-today, -flick, -push, -shake for each of the four sounds), matches every
// clip's loudness to its sound's TODAY clip through the phone model (two 600 Hz high-passes, ebur128: D508), encodes mp3s and writes
// the page and levels.json (what each clip measured before and after matching).
// usage: node tools/touch/gesture/batch3-page.cjs <dir of wavs> <out dir (workshop/listening/batch3-gestures)>
const fs = require('fs');
const { execFileSync, spawnSync } = require('child_process');
const [inDir, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const lu = (file, af) => { const o = spawnSync('ffmpeg', ['-nostats', '-i', file, '-af', af, '-f', 'null', '-'], { encoding: 'utf8' }).stderr; const m = o.match(/I:\s+(-?[\d.]+) LUFS/g) || []; return parseFloat((m.pop() || 'I: -99').split(/\s+/)[1]); };
const phone = (f) => lu(f, 'highpass=f=600,highpass=f=600,ebur128');
const full = (f) => lu(f, 'ebur128');
const SOUNDS = [
  { s: 'son', name: 'SWITCHED-ON', piece: 'Fugue II/20 (A minor), the top voice, bars 5 to 8', tag: 'The Moog synthesizer of Switched-On Bach.',
    flick: 'Land with a quick sideways flick: the note starts with a bright, resonant "spit", as the filter snaps open and settles. Every second note is flicked; the others are plain.',
    push: 'Hold a long note and push the thumb sideways and leave it there: the filter knob turns. One way the note brightens and opens, the other way it closes and darkens. The first long note is pushed one way, the next the other.',
    shake: 'Hold a long note and shake the thumb to and fro: a vibrato, as if the mod wheel were moved. The harder the shake, the deeper it is.' },
  { s: 'chip', name: 'CLASSIC CHIP', piece: 'Fugue II/17 (A flat major), the top voice, bars 4 to 7', tag: 'The sound chip of the 8-bit console.',
    flick: 'Land with a quick sideways flick: a tiny upward "blip" of pitch into the note, as a tracker\'s quick note slide. Every second note is flicked; the others are plain. Listen for a small "bwip" at the very start.',
    push: 'Hold a long note and push the thumb sideways and leave it there: the pulse changes width in steps (thin and bright, medium, square and round). One way thinner, the other way rounder.',
    shake: 'Hold a long note and shake the thumb to and fro: a tracker vibrato, fast and wide. The harder the shake, the faster and deeper it gets.' },
  { s: 'sid', name: 'SID 64', piece: 'Fugue I/24 (B minor), the top voice, bars 17 to 20', tag: 'The Commodore 64\'s sound chip.',
    flick: 'Land with a quick sideways flick: a little click of noise at the start, the "hard restart" trick of C64 composers. Every second note is flicked; the others are plain.',
    push: 'Hold a long note and push the thumb sideways and leave it there: the chip\'s filter sweeps. One way a resonant, whistling lowpass sweep, the other a gentler darkening. The first long note is pushed one way, the next the other.',
    shake: 'Hold a long note and shake the thumb to and fro: the pulse width is modulated, the shimmering "chorus" of the SID. The harder the shake, the faster and wider the shimmer.' },
  { s: 'voc', name: 'VOCAL SYNTH', piece: 'Fugue I/12 (F minor), the top voice, bars 12 to 15', tag: 'A synthesized choir.',
    flick: 'Land with a quick sideways flick: a crisper start to the syllable, a firmer "d" or "n". Every second note is flicked; the others are plain.',
    push: 'Hold a long note and push the thumb sideways and leave it there: the vowel changes. One way "ah" turns toward "eh" and "ee"; the other way toward "oh" and "oo". The first long note goes one way, the next the other.',
    shake: 'Hold a long note and shake the thumb to and fro: the singer\'s vibrato. The harder the shake, the deeper it is.' },
];
const GEST = [['today', 'TODAY', 'How the game plays it now: the thumb lands and holds, nothing more.'], ['flick', 'FLICK', null], ['push', 'PUSH', null], ['shake', 'SHAKE', null]];
const levels = {};
for (const s of SOUNDS) {
  const ref = `${inDir}/${s.s}-today.wav`;
  const target = phone(ref);
  for (const [g] of GEST) {
    const src = `${inDir}/${s.s}-${g}.wav`;
    const before = { phone: phone(src), full: full(src) };
    const gain = g === 'today' ? 0 : target - before.phone;
    const dst = `${outDir}/${s.s}-${g}.mp3`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-af', `volume=${gain.toFixed(2)}dB`, '-ac', '1', '-b:a', '128k', dst]);
    const mp3 = { phone: phone(dst), full: full(dst) };
    levels[`${s.s}-${g}`] = { before, gainDb: +gain.toFixed(2), after: mp3 };
    console.log(`${s.s}-${g}`.padEnd(12), 'phone', before.phone.toFixed(2), '->', mp3.phone.toFixed(2), 'gain', gain.toFixed(2), 'full', before.full.toFixed(2));
  }
}
fs.writeFileSync(`${outDir}/levels.json`, JSON.stringify(levels, null, 1));
const card = (s) => `
  <section class="card">
    <h2>${s.name}</h2>
    <p class="muted">${s.tag} ${s.piece}. You hear the player's line alone, played by the game's own engine with the phone's sound.</p>
    ${GEST.map(([g, label, text]) => `
    <div class="clip">
      <button class="play" data-src="${s.s}-${g}.mp3">▶ ${label}</button>
      <audio preload="none" src="${s.s}-${g}.mp3"></audio>
      <span class="what">${text ?? s[g]}</span>
    </div>`).join('')}
  </section>`;
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Synthesizers and chips: flick, push, shake</title>
<style>
  :root { --bg: #0b0d18; --card: #141833; --fg: #ece6cf; --muted: #9aa1c8; --line: #2a3160; --gold: #f4e9a8; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 16px/1.5 system-ui, -apple-system, Segoe UI, sans-serif; }
  main { max-width: 860px; margin: 0 auto; padding: 24px 16px 64px; }
  h1 { font-size: 22px; margin: 0 0 6px; color: var(--gold); }
  h2 { font-size: 18px; margin: 0 0 4px; color: var(--gold); }
  p { margin: 6px 0; }
  .muted { color: var(--muted); font-size: 14px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 14px; margin: 16px 0; }
  .clip { display: flex; align-items: flex-start; gap: 12px; margin: 12px 0; }
  .clip .what { flex: 1; font-size: 15px; }
  button.play { min-width: 104px; min-height: 44px; border-radius: 8px; border: 1px solid var(--gold); background: transparent; color: var(--fg); font-size: 15px; cursor: pointer; flex: none; }
  button.play.on { background: var(--gold); color: #111; }
  ul { margin: 6px 0 6px 18px; padding: 0; }
</style>
</head>
<body>
<main>
  <h1>Synthesizers and chips: flick, push, shake</h1>
  <p>One way of playing for all four sounds: <b>a flick</b> as the thumb lands (the bite of the attack), <b>a push</b> (lean the held thumb one way and leave it there: the tone knob), <b>a shake</b> (move it to and fro: the motion). Each sound answers in its own machine's way. Under every sound: today's sound first, then the three gestures on the same passage.</p>
  <p class="muted">Nothing here is in the game for players. It is behind a switch in the developer view (SETTINGS › SYNTH &amp; CHIP HANDS, off), and the TEST SCENES there put you on a piece of each sound to try it with your own thumbs. Every clip is levelled to the same loudness as TODAY through the phone model, so any difference you hear is colour and motion, not volume.</p>
  <p><b>What to listen for:</b> can you hear each gesture, on the phone speaker? Does it sound like <i>that</i> machine and not a generic effect? Is the flick a bite, the push a knob you could play with, the shake a vibrato or shimmer you could steer?</p>
${SOUNDS.map(card).join('')}
  <h2>What to decide</h2>
  <ul>
    <li>For each sound and gesture: keep, strengthen, soften or drop.</li>
    <li>Whether the grammar (flick = bite, push = tone knob, shake = motion) is the way to go for the other four (GAME BOY, SUPER 16-BIT, BERLIN SCHOOL, TOMITA).</li>
  </ul>
</main>
<script>
let current = null;
document.querySelectorAll('button.play').forEach((b) => {
  const a = b.parentElement.querySelector('audio');
  b.addEventListener('click', () => {
    if (current && current !== a) { current.pause(); current.currentTime = 0; document.querySelectorAll('button.play.on').forEach((x) => x.classList.remove('on')); }
    if (a.paused) { a.play(); b.classList.add('on'); current = a; } else { a.pause(); a.currentTime = 0; b.classList.remove('on'); }
  });
  a.addEventListener('ended', () => b.classList.remove('on'));
});
</script>
</body>
</html>
`;
fs.writeFileSync(`${outDir}/index.html`, html);
console.log('wrote', `${outDir}/index.html`);
