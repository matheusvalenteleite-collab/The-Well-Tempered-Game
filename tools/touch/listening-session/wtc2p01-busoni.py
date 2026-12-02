"""D1166: Busoni's 1915 Book II edition, Praeludium I (BWV 870/1), transcribed into wtc-reading/2.
Busoni doubles the values (his bar = half of the original's; his eighth = the original's sixteenth), so
his bar B is the game's bar ceil(B/2), first half if B is odd. Marks are given by his bar, his eighth and
the pitch; the voice is found by onset and pitch in data/touch/pieces.json. Written to
docs/wtc/readings/busoni-preludes/ (not read by tools/touch/readings.ts: nothing in the game changes)."""
import json, sys
P = json.load(open('data/touch/pieces.json')); f = [p for p in P if p['id'] == 'wtc2p01'][0]
N = 'C C# D Eb E F F# G G# A Bb B'.split()
nm = lambda m: N[m % 12] + str(m // 12 - 1)
def on_of(B, e): return ((B + 1) // 2 - 1) * 7680 + (0 if B % 2 else 3840) + int(e * 480)
def find(B, e, name):
    on = on_of(B, e)
    hits = [(v, n) for v, vs in enumerate(f['voices']) for n in vs if n[0] == on and nm(n[2]) == name]
    if not hits: sys.exit(f'no {name} at Busoni b{B} e{e} (tick {on})')
    v, n = hits[0]
    return dict(v=v, on=on, p=n[2], name=name, bar=(B + 1) // 2, busoniBar=B)
marks = []
def m(B, e, name, art, conf='sure'): marks.append({**find(B, e, name), 'art': art, 'conf': conf})
# b5: "molto tenuto" over the soprano's held E (entered as a tenuto on that note, not as a word: see caveats)
m(5, 0, 'E4', 'tenuto')
# b11: the soprano's three rising eighths under a bracketed slur with dashes; b12 the dash on the soprano's C
for e, n in [(5, 'D4'), (6, 'E4'), (7, 'G4')]: m(11, e, n, 'tenuto', 'likely')
m(12, 0, 'C4', 'tenuto', 'likely')
# b14: the bass's quarters with dashes
for e, n in [(2, 'G2'), (4, 'A2'), (6, 'C#3')]: m(14, e, n, 'tenuto', 'likely')
# b19: dashes over two eighths in the bass; b21 the bass's quarters
for e, n in [(4, 'E3'), (5, 'G3')]: m(19, e, n, 'tenuto', 'likely')
for e, n in [(2, 'A2'), (4, 'Bb2'), (6, 'D3')]: m(21, e, n, 'tenuto', 'likely')
# b40-b45 (the return a fourth higher, "Più dolce"): the soprano's dashes
for e, n in [(5, 'G4'), (6, 'A4'), (7, 'C5')]: m(40, e, n, 'tenuto', 'likely')
m(41, 0, 'F4', 'tenuto')
m(44, 7, 'E5', 'tenuto', 'likely')
m(45, 0, 'A4', 'tenuto')
for e, n in [(0, 'A2'), (2, 'C3'), (4, 'D3'), (6, 'F#3')]: m(43, e, n, 'tenuto', 'likely')
m(44, 0, 'G2', 'tenuto', 'likely')
for e, n in [(4, 'A3'), (5, 'C4')]: m(48, e, n, 'tenuto', 'likely')
for e, n in [(2, 'D3'), (4, 'Eb3'), (6, 'G3')]: m(50, e, n, 'tenuto', 'likely')
m(51, 0, 'C3', 'tenuto', 'likely')
# b68: the fermata over the last chord, every voice
for v, vs in enumerate(f['voices']):
    for n in vs:
        if n[0] == on_of(67, 0) + 3840 * 0 and False: pass
last = 33 * 7680
for v, vs in enumerate(f['voices']):
    for n in vs:
        if n[0] == last: marks.append(dict(v=v, on=last, p=n[2], name=nm(n[2]), bar=34, busoniBar=67, art='fermata', conf='sure'))
ALL = [0, 1, 2]
dyn = [
    dict(on=0, voices=ALL, mark='forte dolce', conf='sure', role='heading level ("forte dolce e legato")'),
    dict(on=on_of(5, 4.5), voices=[2], mark='meno f', conf='sure', role='the bass entering under the held soprano'),
    dict(on=on_of(39, 0), voices=ALL, mark='più dolce', conf='sure', role='the return a fourth higher (footnote 4)'),
]
# hairpins: b10 the leading motive's "< poco >" in the bass; b15, b19 the same swell under the bass
def hp(B, e0, e1, d, v, conf='sure'): return dict(voices=v, from_=0, dir=d, conf=conf, **{'from': on_of(B, e0), 'to': on_of(B, e1)})
hairpins = [hp(10, 0, 4, 'cresc', [2]), hp(10, 4, 8 - 0.01, 'dim', [2]),
            hp(15, 0, 3, 'cresc', [1, 2], 'likely'), hp(15, 3, 8 - 0.01, 'dim', [1, 2], 'likely'),
            hp(19, 0, 4, 'cresc', [2], 'likely'), hp(19, 4, 8 - 0.01, 'dim', [2], 'likely')]
for h in hairpins: h.pop('from_')
text = [dict(on=0, voices=ALL, text='forte dolce e legato', gloss='loud, sweet and joined', conf='sure'),
        dict(on=on_of(39, 0), voices=ALL, text='Più dolce', gloss='sweeter', conf='sure'),
        dict(on=on_of(10, 0), voices=[2], text='poco', gloss='a little (the swell)', conf='sure'),
        dict(on=on_of(60, 0), voices=ALL, text='sosten.', gloss='sustained, held back', conf='sure')]
out = {
  'format': 'wtc-reading/2 (whole piece)',
  'piece': 'wtc2p01', 'title': 'Praeludium I (BWV 870/1)',
  'edition': {'id': 'busoni', 'author': 'Ferruccio B. Busoni', 'title': 'Das wohltemperierte Klavier, Zweiter Teil (Busoni-Ausgabe, Band II, Heft 1)',
              'publisher': 'Breitkopf & Härtel (1915; later Wiesbaden printing, Edition Breitkopf 8276)', 'pages': {'pdf': [5, 6, 7, 8], 'printed': [2, 3, 4, 5]},
              'copyright': 'public domain (Busoni d. 1924; published 1915)',
              'source': 'IMSLP #36337, https://imslp.org/wiki/Das_wohltemperierte_Klavier_II,_BWV_870-893_(Bach,_Johann_Sebastian) (Busoni, Part 1, 1-7)'},
  'tempo': {'text': 'Allegro maestoso', 'changes': [], 'notes': [{'on': on_of(60, 0), 'text': 'sosten.', 'kind': 'broaden', 'applied': False}]},
  'character': 'Allegro maestoso; forte dolce e legato',
  'dynamicPlan': 'forte dolce e legato from the start; the bass meno f at its entry (b. 3); swells on the leading motive (b. 5, 8, 10); Più dolce at the return a fourth higher (b. 20); sosten. near the end (b. 30); a fermata on the last chord.',
  'marks': marks, 'slurs': [], 'dyn': dyn, 'hairpins': hairpins, 'text': text, 'breaths': [], 'voicing': [],
  'rules': [{'scope': {'voices': ALL, 'from': 0, 'to': f['length']}, 'applies': 'every unmarked note', 'art': 'legato', 'source': 'text at b.1 ("forte dolce e legato")', 'conf': 'sure'}],
  'sections': [], 'ornaments': [], 'pedal': [], 'fingering': 'not transcribed',
  'footnotes': [
    {'n': 1, 'de': 'Das Stück ist ursprünglich, ohne Angabe des Tempos, so notiert', 'en': 'The piece is originally notated thus, without a tempo mark (in sixteenths: Busoni doubles the values).'},
    {'n': 2, 'de': 'Von hier an wird die Komposition „thematisch“, die ersten neun Takte des Praeludiums sind als fantasierende Einleitung, der Eintritt des leitenden Motivs ... als der eigentliche Beginn des Hauptstückes zu denken.', 'en': 'From here the piece becomes thematic; the first nine bars are a fantasia-like introduction, the entry of the leading motive the true beginning.'},
    {'n': 3, 'de': 'Der Entschluß des Soprans, die höhere Lage aufzusuchen, soll wie ein Manualwechsel auf der Orgel wirken; wie überhaupt das Ganze der Orgel näher steht, als dem Clavecin.', 'en': "The soprano's decision to seek the higher register should act like a change of manual on the organ, as the whole is closer to the organ than to the harpsichord."},
    {'n': 4, 'de': 'Die nun folgenden siebzehn Takte geben eine fast wörtliche Wiederholung des ersten Teils, in die höhere Quart versetzt.', 'en': 'The next seventeen bars repeat the first part almost literally, a fourth higher.'}],
  'caveats': [
    'Read from the IMSLP scan at 150 dpi, one half page at a time. Busoni prints almost no note-level articulation in this prelude: the heading "forte dolce e legato", long phrase arcs, a few dashes (tenuto) and three swells.',
    'The long phrase arcs are not transcribed (most span several bars across voices that the game splits differently); ties are not slurs.',
    '"molto tenuto" (b.5) stands over the soprano\'s held E: entered as a tenuto on that note, not as a character word (as a word it would set the grave palette for seventeen bars).',
    'The bracketed swells over the soprano at b.56 and b.58 (optional, in parentheses) and the "Idee" ossias (b.10, b.32, b.36-38, b.60) are skipped: an ossia adds notes.',
    'Footnote 3 (a change of manual at b.21) prints no level: nothing entered.',
    'Transcribed by Claude for a listening page (D1166); not proofread by a second reader.'],
}
out['counts'] = {'marks': len(marks), 'dyn': len(dyn), 'hairpins': len(hairpins), 'text': len(text)}
json.dump(out, open('docs/wtc/readings/busoni-preludes/wtc2p01-busoni.json', 'w'), ensure_ascii=False, indent=1)
print(out['counts'])
