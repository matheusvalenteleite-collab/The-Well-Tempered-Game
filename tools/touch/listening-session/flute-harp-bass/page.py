import json,base64
d=json.load(open('checks.json'))
names={'A':'A · cello (today)','B':'B · bassoon','C':'C · violone'}
def aud(p,v):
    b=base64.b64encode(open(f'mp3/{p}-{v}.mp3','rb').read()).decode()
    return f'<audio controls preload="none" src="data:audio/mpeg;base64,{b}"></audio>'
sec=''
for p,s in d.items():
    rows=''
    cards=''
    for v in 'ABC':
        x=s['variants'][v]
        diff='—' if v=='A' else f"{x['diff_mix_vs_A_db']:+.1f} dB"
        rows+=f"<tr><th>{names[v]}</th><td>{x['written']}</td><td>{x['sounded_mix'][0]}/{x['written']}</td><td>{x['notes_ok']}/{x['written']}</td><td>{x['clarity_med']:.2f}</td><td>{x['hiss_max']:.3f}</td><td>{x['masked_pct']:.0f}%</td><td>{x['bass_db']:.1f}</td><td>{diff}</td></tr>"
        cards+=f'<div class="clip"><h3>{names[v]}</h3>{aud(p,v)}</div>'
    sec+=f'<section><h2>{s["title"]}</h2><div class="clips">{cards}</div><div class="tw"><table><thead><tr><th></th><th>Bass notes written</th><th>Sound in mix</th><th>Clear pitch alone</th><th>Pitch clarity (median)</th><th>Hiss</th><th>Masked by other lines</th><th>Bass level (dB)</th><th>Mix vs A (RMS)</th></tr></thead><tbody>{rows}</tbody></table></div></section>'
html=f'''<title>Flute & Harp Bass</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{{--bg:#f6f7f8;--fg:#1d2329;--mut:#5b6670;--line:#d5dade;--card:#fff;--acc:#2a5d8f}}
@media (prefers-color-scheme:dark){{:root:not([data-theme="light"]){{--bg:#14181c;--fg:#e4e8eb;--mut:#97a2ab;--line:#2c343b;--card:#1b2127;--acc:#7fb2e3;color-scheme:dark}}}}
:root[data-theme="dark"]{{--bg:#14181c;--fg:#e4e8eb;--mut:#97a2ab;--line:#2c343b;--card:#1b2127;--acc:#7fb2e3;color-scheme:dark}}
body{{background:var(--bg);color:var(--fg);font:16px/1.55 Inter,system-ui,sans-serif;padding-block:24px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}}
main{{max-width:60rem;margin:0 auto}}
h1{{font-size:1.7rem;margin:0 0 .4rem;text-wrap:balance}}h2{{font-size:1.1rem;margin:2rem 0 .8rem;text-wrap:balance}}h3{{font-size:.95rem;margin:0 0 .4rem}}
p,li{{max-width:65ch}}.mut{{color:var(--mut)}}
.clips{{display:grid;grid-template-columns:repeat(auto-fit,minmax(15rem,1fr));gap:12px}}
.clip{{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:12px;min-width:0}}
audio{{width:100%}}
.tw{{overflow-x:auto;margin-top:12px}}
table{{border-collapse:collapse;font-size:.82rem;font-variant-numeric:tabular-nums;min-width:44rem}}
th,td{{border-bottom:1px solid var(--line);padding:6px 8px;text-align:right}}thead th{{color:var(--mut);font-weight:500;vertical-align:bottom}}tbody th{{text-align:left;font-weight:600}}
</style>
<main>
<h1>FLUTE &amp; HARP: a new bass voice</h1>
<p>The owner asked for the cello of FLUTE &amp; HARP to be replaced by another instrument that fits the role and has been praised. Flute, viola and harps are unchanged. Only the bass voice differs between clips. Every clip is the same three passages, rendered by the game's own engine with the FLUTE &amp; HARP sound forced on.</p>
<ul>
<li><b>A, cello.</b> The sound as it ships today.</li>
<li><b>B, bassoon (recommended).</b> The Iowa bassoon of ZELENKA TRIO, with its tonguing and swell. The owner asked for "a very good quality bassoon" (D504), and ZELENKA TRIO is a kept favourite (D1067). The bassoon was the standard continuo bass beside flutes.</li>
<li><b>C, violone (runner-up).</b> The non-vibrato contrabass of CAPELLA, sounding at written pitch. A period 16-foot bass line, but the evidence of praise is thin: the owner said "i like it! cool!" about CAPELLA as a whole (D1278).</li>
</ul>
<p class="mut">Levels of B and C are matched to the cello's bass-alone loudness on the fugue (within 0.1 dB). All three clips of a passage share one overall gain. B and C are render-only trials: nothing in the game has changed. The harp's "resonant" ring trial is not on the dev branch, so it is not used here.</p>
{sec}
<h2>Machine checks</h2>
<p>Run on the rendered audio before you hear it. "Sound in mix" counts written bass notes that start a note in the full mix. "Clear pitch alone" counts bass notes that, rendered with every other line muted, have a clear fundamental at the written pitch (not the previous note's tail). Hiss is the noise share of the bass alone. "Masked" is the share of bass notes whose written-pitch energy is below that of the other lines at that moment. Lower is better.</p>
<ul>
<li>Every written bass note sounds in the mix, for all nine clips.</li>
<li>Bass alone, one to three notes at the edges of the excerpt are cut in the isolated renders, identically for A, B and C.</li>
<li>B has the lowest masking in all three passages. C masks less than A in the fugue and the slow piece, and more than A in the two-part texture (19% against 15%, and 0.8 dB quieter there).</li>
<li>B and C differ from A: the mix differs by 1.2 to 3.7 dB RMS, and the bass spectrum sits lower (B somewhat, C clearly).</li>
<li>The other lines are not bit-identical across variants, because the shared reverb and the bass's sends differ. Their difference is 28 to 54 dB below the signal.</li>
<li>The pitch criterion is rough on the slow piece, where octave doubling and reverb tails confuse it: A also scores only 13 of 26 there.</li>
</ul>
</main>'''
open('page.html','w').write(html)
print(len(html)/1e6)
