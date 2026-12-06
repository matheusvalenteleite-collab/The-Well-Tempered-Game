#!/usr/bin/env python3
"""Builds docs/reviews/study-legato/legato-page/index.html (plain, clips by relative path) and, with --inline <out>, a one-file copy with the mp3s embedded.
usage: legato-page-build.py [--inline out.html]"""
import json, sys, base64, html, os
D = "docs/reviews/study-legato/legato-page"
rep = json.load(open(f"{D}/report.json"))
ROWS = [
 ("violin", "Violin", "top line", "bars 6 to 7", False),
 ("traverso", "Flute (traverso)", "top line", "bars 6 to 7", False),
 ("voice", "Voice", "second line", "bars 3 to 4", False),
 ("harpsichord", "Harpsichord", "second line", "bars 1 to 3", True),
 ("organ", "Organ", "second line", "bars 1 to 3", True),
 ("piano", "Piano", "second line", "bars 1 to 3", True),
 ("guitar", "Guitar (stands in for the lute)", "top line", "bars 6 to 7", False),
 ("harp", "Harp", "third line", "bars 7 to 9", True),
]
NOTES = {
 "violin": "A slide on the violin is a glide of the one sounding note. A hand-over is a fresh bow stroke.",
 "traverso": "Hand-over A and the re-attacked version A2 are the same clip on the flute, so it is shown once. In the slide clips the flute may add the short arrival ornaments the game plays today.",
 "voice": "Hand-over A and the re-attacked version A2 are the same clip for the voice, so it is shown once. A slide is a glide of the held sound.",
 "harpsichord": "On the harpsichord the old note rings into the new one in the slur clips, as on a real harpsichord played overlegato. Listen whether it blurs.",
 "organ": "On the organ the slur leaves no gap between the notes.",
 "piano": "On the piano the slur plays the second note a little softer than a fresh strike.",
 "guitar": "The game has no lute, so this row uses its guitar. In the slide clips the guitar may add the short arrival ornaments the game plays today.",
 "harp": "On the harp the old string rings into the new one, as on a real harp: listen whether it blurs. The ninth note of this passage sounds a little noisy, and it does so in today's game too. It has not been fixed.",
}
CLIP = {
 "A": ("A", "Hand-over, as the game plays it today"),
 "A2": ("A2", "Hand-over, re-attacked"),
 "B": ("B", "Slide, slurred (ornament kept where today's game plays one)"),
 "M": ("M", "Mixed: slide and hand-over alternate"),
 "T": ("T", "Slide, exactly as the game plays it today"),
}
def mp3(k, c):
    p = f"{D}/clips/{k}-{c}.mp3"
    if INLINE: return "data:audio/mpeg;base64," + base64.b64encode(open(p, "rb").read()).decode()
    return f"clips/{k}-{c}.mp3"
INLINE = "--inline" in sys.argv

def strip(k, r):
    W = r["written"]; dif = set(r["variants"]["T_vs_B"]["differs_at"])
    lo, hi = min(w[2] for w in W), max(w[2] for w in W)
    w_, h_ = 300, 54
    out = [f'<svg class="strip" viewBox="0 0 {w_} {h_}" role="img" aria-label="The twelve notes of the passage; the notes where clip B and clip T differ are filled">']
    pts = []
    for i, w in enumerate(W):
        x = 14 + i * (w_ - 28) / (len(W) - 1); y = h_ - 10 - (w[2] - lo) / max(hi - lo, 1) * (h_ - 20)
        pts.append((x, y))
    out.append('<polyline fill="none" stroke="var(--line)" stroke-width="1" points="' + " ".join(f"{x:.1f},{y:.1f}" for x, y in pts) + '"/>')
    for i, (x, y) in enumerate(pts):
        on = i in dif
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{5 if on else 3.2}" fill="{"var(--accent)" if on else "var(--bg)"}" stroke="{"var(--accent)" if on else "var(--muted)"}" stroke-width="1.5"/>')
    out.append("</svg>")
    n = len(dif)
    return "".join(out) + f'<p class="small">Filled notes (arriving at notes {", ".join(str(i + 1) for i in sorted(dif))}) are where B and T sound different. At the other notes today\'s game plays an ornament in both.</p>'

cards = []
for k, name, line, bars, kb in ROWS:
    r = rep["rows"][k]
    keys = [c for c in ["A", "A2", "B", "M", "T"] if c in r["clips"]]
    if k in ("traverso", "voice"): keys.remove("A2")
    clips = ""
    for c in keys:
        lab, desc = CLIP[c]
        if c == "A" and k in ("traverso", "voice"): lab, desc = "A = A2", "Hand-over (today's and re-attacked are the same here)"
        clips += f'<div class="clip"><div class="cl"><b>{lab}</b><span>{html.escape(desc)}</span></div><audio controls preload="none" src="{mp3(k, c)}"></audio></div>'
    q1 = f'<fieldset><legend>Do slide (B) and hand-over ({"A" if k in ("traverso","voice") else "A2"}) sound like two different joins, both right for this instrument?</legend>' + "".join(
        f'<label><input type="radio" name="q-{k}" value="{v}"> {t}</label>' for v, t in [("yes", "Yes"), ("alike", "Too alike"), ("different", "Too different"), ("wrong", "Wrong for the instrument")]) + "</fieldset>"
    q2 = ""
    if kb:
        q2 = f'<fieldset><legend>Where no ornament applies, keep today\'s slide (T) or the slur (B)?</legend>' + "".join(
            f'<label><input type="radio" name="t-{k}" value="{v}"> {t}</label>' for v, t in [("T", "Today's slide (T)"), ("B", "The slur (B)"), ("either", "No preference")]) + "</fieldset>"
    cards.append(f'''<section class="row" id="{k}"><h2>{name}</h2>
<p class="pass">The Canon (BWV 846), {line}, {bars}. Twelve notes.</p>
<div class="clips">{clips}</div>
{strip(k, r) if kb else ""}
<p class="note">{html.escape(NOTES[k])}</p>
<div class="q">{q1}{q2}</div></section>''')

PAGE = '''<title>Legato Listening Page</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Space+Grotesk:wght@500;700&display=swap">
<style>
/* Layout: one narrow reading column; each instrument is a band with its clips stacked, then its questions. */
:root{--bg:#f6f7f9;--panel:#ffffff;--fg:#1b2230;--muted:#5d6678;--line:#d5dae3;--accent:#1d5c8c;--accent-fg:#ffffff;--display:"Space Grotesk",system-ui,sans-serif;--body:"Inter",system-ui,sans-serif}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#10151e;--panel:#171e2a;--fg:#e6e9f0;--muted:#98a2b6;--line:#2a3445;--accent:#6fb3e6;--accent-fg:#0b1118;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#10151e;--panel:#171e2a;--fg:#e6e9f0;--muted:#98a2b6;--line:#2a3445;--accent:#6fb3e6;--accent-fg:#0b1118;color-scheme:dark}
body{background:var(--bg);color:var(--fg);font:16px/1.55 var(--body);padding-block:24px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
main{max-width:46rem;margin:0 auto;display:flex;flex-direction:column;gap:20px}
h1,h2{font-family:var(--display);text-wrap:balance;margin:0}
h1{font-size:1.9rem;line-height:1.15}h2{font-size:1.3rem}
.lede,.small,.pass,.note{color:var(--muted);margin:0}.small{font-size:.85rem}
.lede{color:var(--fg)}
.row,.overall,.how{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:18px;display:flex;flex-direction:column;gap:12px;min-width:0}
.how ul{margin:0;padding-left:1.1rem;display:flex;flex-direction:column;gap:4px}
.clips{display:flex;flex-direction:column;gap:8px}
.clip{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:10px;align-items:center}
.cl{display:flex;flex-direction:column;min-width:0}.cl span{font-size:.85rem;color:var(--muted)}
audio{width:100%;min-width:0}
@media(max-width:560px){.clip{grid-template-columns:1fr}}
.strip{width:100%;max-width:340px;height:auto}
.q{display:flex;flex-direction:column;gap:12px;border-top:1px solid var(--line);padding-top:12px}
fieldset{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px 16px;min-width:0}
legend{padding:0;margin-bottom:6px;font-weight:600}
label{display:inline-flex;gap:6px;align-items:center;cursor:pointer}
input[type=radio]{accent-color:var(--accent)}
button{font:inherit;background:var(--accent);color:var(--accent-fg);border:0;border-radius:6px;padding:8px 14px;cursor:pointer}
button:focus-visible,input:focus-visible,audio:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
textarea{width:100%;min-height:9rem;font:.85rem/1.4 ui-monospace,monospace;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:6px;padding:8px;box-sizing:border-box}
</style>
<main>
<header><h1>Legato: slide against hand-over</h1></header>
<p class="lede">Eight instruments, each playing the same short line from the fugue called The Canon (BWV 846), joined in different ways. Nothing here is in the game yet. Please listen, then answer under each instrument.</p>
<div class="how"><b>How to listen</b><ul>
<li><b>Hand-over:</b> the second thumb takes the note. <b>Slide:</b> one thumb slides on to the next note.</li>
<li><b>A</b> is today's hand-over. <b>A2</b> is the new re-attacked hand-over. <b>B</b> is the new slide (a slur), keeping today's ornament where the game plays one now. <b>M</b> slurs two joins and re-attacks two. <b>T</b> is today's slide, on keyboards and harp.</li>
<li>Every clip of one instrument has the same tempo and loudness.</li>
<li>To make each join a slide, the test lifts the game's rule that a touch may slide in one direction only. In the game some of these slides would need a second thumb.</li>
<li>Where B and T differ on keyboards and harp, a small strip of the twelve notes shows which notes change.</li></ul></div>
''' + "\n".join(cards) + '''
<section class="overall"><h2>Overall</h2>
<fieldset><legend>Build it as heard?</legend><label><input type="radio" name="all" value="yes"> Yes</label><label><input type="radio" name="all" value="notyet"> Not yet</label></fieldset>
<div><button id="copy" type="button">Copy my answers</button></div>
<textarea id="out" readonly aria-label="Your answers" placeholder="Your answers appear here as you choose them."></textarea>
</section>
</main>
<script>
(function(){
  var out=document.getElementById("out");
  function summary(){
    var lines=[],seen={};
    document.querySelectorAll("input[type=radio]").forEach(function(r){
      if(seen[r.name])return;seen[r.name]=1;
      var c=document.querySelector('input[name="'+r.name+'"]:checked');
      lines.push(r.name+": "+(c?c.value:"-"));
    });
    out.value=lines.join("\\n");
  }
  document.addEventListener("change",summary);summary();
  document.getElementById("copy").addEventListener("click",function(){
    summary();
    var done=function(){out.focus();out.select();};
    try{navigator.clipboard.writeText(out.value).catch(done);}catch(e){done();}
  });
  document.addEventListener("play",function(e){document.querySelectorAll("audio").forEach(function(a){if(a!==e.target)a.pause();});},true);
})();
</script>
'''
if INLINE:
    open(sys.argv[sys.argv.index("--inline") + 1], "w").write(PAGE)
else:
    open(f"{D}/index.html", "w").write(PAGE)
