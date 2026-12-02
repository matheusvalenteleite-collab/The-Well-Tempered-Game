"""D1309 (trial): THE PRINT AND THE WORDS FOR EVERY MOVEMENT OF THE MASS, as mass-print.py made them for Kyrie I and Cum Sancto (D1189).
The same method (a mark kept only where two transcriptions of the Bach-Gesellschaft's text agree at the same note: kuwitt's CC0 MusicXML,
the game's own notes, and CCARH's MuseData encoding, a check only, never shipped), generalised so that no movement needs a hand-made table:

- THE LINES: each movement's lines (part number, layers, measures, file) read from the game's import spec (tools/touch/more-bach.ts), so the
  reading's voices are the game's voices.
- CCARH'S PART FOR EACH LINE: CCARH files are named by part ("Violino 1; Fl. trav. 1, 2", "SOPRANO 1, 2"); each game line takes the file of
  its movement whose notes agree with the line's best (the share of onsets in common), a name that matches breaking ties.
- THE ALIGNMENT: the Bach-Gesellschaft numbers some of the game's pieces as one movement (Gloria with Et in terra pax, the Sanctus with the
  Pleni, the Confiteor with Et expecto), so CCARH's times are moved by the offset that puts most of its onsets on kuwitt's (searched, not
  assumed); kuwitt's onsets are put on the game's the same way (an upbeat). A line whose best agreement is under MIN_AGREE is left without
  marks (reported).

usage (repository root): python3 -I tools/touch/listening-session/mass-print-all.py <CCARH bg/vocal/0232/stage2 folder> [ids...] [--out DIR]
Writes docs/wtc/readings/mass/<id>-print.json and <id>-words.json (Kyrie I's and Cum Sancto's are mass-print.py's: left as they are).
"""
import json, re, sys, os, zipfile, xml.etree.ElementTree as ET
from fractions import Fraction as F
from collections import Counter

TPQ = 1920
MIN_AGREE = 0.6
# A line whose kuwitt onsets sit on the game's less than this (a line the import merged or cut differently) is left without marks.
MIN_ON_GAME = 0.9
# The game's movement -> the Bach-Gesellschaft's (CCARH's folder); a list where the BG numbering is unsure (searched).
BG = {'02': ['02'], '03': ['03'], '04': ['04'], '05': ['04'], '06': ['05'], '07': ['06'], '08': ['07'], '09': ['08'], '10': ['09'], '11': ['10'],
      '13': ['12'], '14': ['13'], '15': ['14'], '16': ['15'], '17': ['16'], '18': ['17'], '19': ['18'], '20': ['19'], '21': ['19', '20'],
      '22': ['21'], '22b': ['21'], '23': ['22'], '24': ['23'], '26': ['24'], '27': ['25']}


def specs():
    src = open('tools/touch/more-bach.ts', encoding='utf8').read()
    out = {}
    # Kyrie II, Gratias, Dona (MASS_FIRST: written out) and the massMovement entries.
    for m in re.finditer(r'id: "(bwv232-\d\d)",(.*?)credit:', src, re.S):
        body = m.group(2)
        if 'xmlParts' not in body: continue
        out[m.group(1)] = {'file': re.search(r'xml: "([^"]+)"', body).group(1), 'parts': [int(x) for x in re.search(r'xmlParts: \[([^\]]*)\]', body).group(1).split(',')],
                           'voices': re.findall(r'"(\d+:\d+:[\d|:]+)"', re.search(r'xmlVoices: \[([^\]]*)\]', body).group(1)),
                           'range': tuple(int(x) for x in re.search(r'xmlRanges: \[\[(\d+), (\d+)\]\]', body).groups())}
    seg = src[src.index('const MASS_MOVEMENTS'):src.index('const MASS: Spec[]')]
    for ch in seg.split('{ n: ')[1:]:
        n = re.match(r'\d+', ch).group(0)
        suf = re.search(r'idSuffix: "(\w)"', ch[:400])
        pid = f'bwv232-{int(n):02d}' + (suf.group(1) if suf else '')
        lines = [int(a) for a, _ in re.findall(r'\[(\d+), "([^"]+)"\]', re.search(r'lines: \[(.*?)\]\],', ch, re.S).group(1) + ']')]
        lay = {int(k): v for k, v in re.findall(r'(\d+): "([\d:|]+)"', re.search(r'layers: \{([^}]*)\}', ch).group(1))} if 'layers:' in ch[:1500] else {}
        out[pid] = {'file': re.search(r'file: "([^"]+)"', ch).group(1), 'parts': lines, 'voices': [lay.get(p, f'{p}:1:1') for p in lines],
                    'range': tuple(int(x) for x in re.search(r'range: \[(\d+), (\d+)\]', ch).groups())}
    return out


def read_xml(path, parts, voices, rng):
    z = zipfile.ZipFile(path)
    name = [n for n in z.namelist() if n.endswith('.xml') and not n.startswith('META')][0]
    root = ET.fromstring(z.read(name))
    P = root.findall('part')
    out = []
    for pi, vs in zip(parts, voices):
        keep = {x.split(':')[-1] for x in vs.split('|')}
        div = 1; t = F(0); notes = []; dyn = []; opens = {}; slurs = []; marks = []
        ms = P[pi].findall('measure')
        # The divisions in force where the slice begins (declared in an earlier measure of the file).
        for m in ms[:rng[0] - 1]:
            for a in m.findall('attributes'):
                if a.findtext('divisions'): div = int(a.findtext('divisions'))
        for m in ms[rng[0] - 1:rng[1]]:
            pos = t; last_on = t; far = t
            for el in m:
                if el.tag == 'attributes' and el.findtext('divisions'): div = int(el.findtext('divisions'))
                elif el.tag == 'backup': pos -= F(int(el.findtext('duration')), div)
                elif el.tag == 'forward': pos += F(int(el.findtext('duration')), div)
                elif el.tag == 'direction':
                    off = el.findtext('offset'); at = pos + (F(int(off), div) if off else 0)
                    if (el.findtext('voice') or '1') in keep:
                        for dd in el.iter('dynamics'):
                            for c in dd: dyn.append((at, c.tag))
                elif el.tag == 'note':
                    dur = F(int(el.findtext('duration') or 0), div)
                    mine = (el.findtext('voice') or '1') in keep
                    chord = el.find('chord') is not None
                    on = last_on if chord else pos
                    sounding = mine and el.find('rest') is None and el.get('print-object') != 'no' and el.find('grace') is None
                    for nt in el.findall('notations'):
                        for a in nt.findall('articulations'):
                            for c in a:
                                if c.tag == 'staccato' and sounding: marks.append((on, 'staccato'))
                        if nt.find('fermata') is not None and sounding: marks.append((on, 'fermata'))
                        for s in nt.findall('slur') if mine else []:
                            k = s.get('number') or '1'
                            if s.get('type') == 'start': opens[k] = on
                            elif s.get('type') == 'stop' and k in opens: slurs.append((opens.pop(k), on))
                    if sounding: notes.append(on)
                    if not chord and el.find('grace') is None: last_on = pos; pos += dur
                far = max(far, pos)
            t = far
        out.append({'slurs': set(slurs), 'dyn': set(dyn), 'marks': set(marks), 'notes': set(notes)})
    return out


def read_musedata(path):
    q = 4; pos = F(0); last_on = F(0); body = False; name = ''
    opens = []; slurs = set(); dyn = set(); marks = set(); notes = set()
    for i, line in enumerate(open(path, encoding='latin-1')):
        line = line.rstrip('\r\n')
        if i == 8: name = line.strip()
        if line.startswith('$'):
            body = True
            mq = re.search(r'Q:(\d+)', line)
            if mq: q = int(mq.group(1))
            continue
        if not body or not line or line[0] in 'gc' or line.startswith(('measure', 'mdouble', 'mheavy', '/')): continue
        if line.startswith('back'): pos -= F(int(line[5:8]), q); continue
        if line.startswith('irst'): pos += F(int(line[5:8]), q); continue
        chord = line[0] == ' '
        s = line[1:] if chord else line
        if not (s[:1] in 'ABCDEFG' or s.startswith('rest')): continue
        dur = F(int(line[5:8] or 0), q)
        on = last_on if chord else pos
        if not s.startswith('rest'):
            nt = line[31:43]
            notes.add(on)
            for ch in nt:
                if ch == '(': opens.append(on)
                elif ch == ')' and opens: slurs.add((opens.pop(), on))
            for d in re.findall(r'pp|p|ff|f', nt): dyn.add((on, d))
            if '.' in nt: marks.add((on, 'staccato'))
            if 'F' in nt: marks.add((on, 'fermata'))
        if not chord: last_on = pos; pos += dur
    return {'name': name, 'slurs': slurs, 'dyn': dyn, 'marks': marks, 'notes': notes}


def best_offset(a, b):
    """The shift d (b - d lands on a) that puts most of b's onsets on a's, with the share of a's onsets matched."""
    if not a or not b: return F(0), 0.0
    A = sorted(a); cand = Counter(y - x for x in A[:12] for y in b)
    best = (F(0), 0.0)
    for d, _ in cand.most_common(40):
        s = len(a & {y - d for y in b}) / len(a)
        if s > best[1]: best = (d, s)
    return best


def shift(md, d):
    return {'slurs': {(a - d, b - d) for a, b in md['slurs']}, 'dyn': {(o - d, m) for o, m in md['dyn']}, 'marks': {(o - d, m) for o, m in md['marks']}, 'notes': {o - d for o in md['notes']}}


ROMAN = {'I': '1', 'II': '2', 'III': '3'}


def name_key(n):
    n = n.lower().replace('.', '')
    w = n.split()
    return w[0][:4], (ROMAN.get(w[-1].upper(), w[-1]) if len(w) > 1 else '')


def name_match(game, ccarh):
    gk, gn = name_key(game)
    c = ccarh.lower()
    if gk == 'cont' or gk == 'viol' and 'violoncello' in game.lower(): return 'continuo' in c or 'violoncello' in c
    if gk not in c.replace('soprano', 'sopr').replace('alto', 'alto') and not (gk == 'flau' and 'fl' in c): return False
    return not gn or gn in c


def main():
    args = [a for a in sys.argv[1:]]
    out = 'docs/wtc/readings/mass'
    if '--out' in args: out = args[args.index('--out') + 1]; del args[args.index('--out'):args.index('--out') + 2]
    md = args[0]; only = args[1:]
    S = specs()
    data = json.load(open('data/touch/more-bach.json'))
    G = {p['id']: p for p in (data if isinstance(data, list) else data.get('pieces', data.values())) if p['id'].startswith('bwv232')}
    summary = {}
    for num, folders in BG.items():
        pid = f'bwv232-{num}'
        if only and pid not in only: continue
        sp = S[pid]; P = G[pid]; NAMES = P['voiceNames']
        SUNG = [v for v, l in enumerate(P.get('lyrics') or []) if l]
        K = read_xml(f"data/sources/mass-b-minor/pdmx/{sp['file']}", sp['parts'], sp['voices'], sp['range'])
        files = [(f, read_musedata(f'{md}/{f}/{x}')) for f in folders for x in sorted(os.listdir(f'{md}/{f}')) if os.path.isfile(f'{md}/{f}/{x}')]
        slurs, marks, dyn, notes_out = [], [], [], []
        count = {'kuwitt': 0, 'ccarh': 0, 'agreed': 0, 'kept': 0}
        lines = []
        for v, k in enumerate(K):
            ons = sorted(n[0] for n in P['voices'][v])
            # kuwitt onto the game's ticks (an upbeat: the slice's first measure may begin before the game's tick 0).
            gq = {F(o, TPQ) for o in ons}
            dk, sk = best_offset(gq, {x for x in k['notes']})
            k = shift(k, dk)
            # CCARH's part for this line: the best agreement on onsets, a matching name breaking near-ties.
            best = None
            for f, c in files:
                d, s = best_offset(k['notes'], c['notes'])
                score = s + (0.02 if name_match(NAMES[v], c['name']) else 0)
                if best is None or score > best[0]: best = (score, s, f, c['name'], d, c)
            _, agree, folder, cname, d, c = best
            c = shift(c, d)
            lines.append({'line': NAMES[v], 'ccarh': f'{folder}: {cname}', 'agree': round(agree, 3), 'kuwitt_on_game': round(sk, 3)})
            if agree < MIN_AGREE:
                notes_out.append(f'{NAMES[v]}: no CCARH part agrees (best {cname}, {agree:.0%} of onsets): no marks read')
                continue
            if sk < MIN_ON_GAME:
                notes_out.append(f'{NAMES[v]}: kuwitt\'s notes only {sk:.0%} on the game\'s: no marks read')
                continue
            tick = lambda q: int(q * TPQ)
            agreed = k['slurs'] & c['slurs']
            count['kuwitt'] += len(k['slurs']); count['ccarh'] += len(c['slurs']); count['agreed'] += len(agreed)
            for a, b in sorted(agreed):
                if len([o for o in ons if tick(a) <= o <= tick(b)]) < 2: continue
                slurs.append({'v': v, 'from': tick(a), 'to': tick(b), 'kind': 'slur'})
                count['kept'] += 1
            for on, art in sorted(k['marks'] & c['marks']):
                if tick(on) in ons: marks.append({'v': v, 'on': tick(on), 'art': art})
            for on, mk in sorted(k['dyn'] & c['dyn']):
                if on >= 0: dyn.append({'on': tick(on), 'voices': [v], 'mark': mk})
        base = {'format': 'wtc-reading/2 (whole piece)', 'piece': pid, 'title': P['title'], 'tempo': {'text': None, 'changes': [], 'notes': []},
                'character': None, 'hairpins': [], 'text': [], 'breaths': [], 'voicing': [], 'sections': [], 'ornaments': []}
        caveats = ['The marks of the Bach-Gesellschaft (BG 6, ed. Rietz, 1856) as kuwitt (CC0) and CCARH typed them, kept where both agree at the same'
                   ' note (tools/touch/listening-session/mass-print-all.py, D1309). The two are not fully independent (data/sources/mass-b-minor/SOURCE.md).',
                   'p and f are played as the game plays printed levels: terraced, modest (D404, the owner\'s ruling of 1 Dec 2026).'] + notes_out
        print_r = {**base, 'edition': {'id': 'print', 'name': 'The print: the Bach-Gesellschaft text, Band 6 (ed. Julius Rietz, 1856)', 'method': 'kuwitt and CCARH agreeing; mass-print-all.py'},
                   'marks': marks, 'slurs': slurs, 'dyn': dyn, 'rules': [], 'caveats': caveats, 'lines': lines}
        json.dump(print_r, open(f'{out}/{pid}-print.json', 'w'), indent=1, ensure_ascii=False)
        rules = []; mel = 0
        for v in SUNG:
            L = P['lyrics'][v]; on = 0; ons = sorted(n[0] for n in P['voices'][v])
            for i in range(0, len(L), 3):
                on += L[i]; a, b, text = on, on + L[i + 1], L[i + 2]
                inside = [o for o in ons if a <= o < b]
                if len(inside) < 2: continue
                mel += 1
                rules.append({'scope': {'voices': [v], 'from': inside[0], 'to': inside[-1]}, 'art': 'legato', 'role': f'the words: the melisma on "{str(text).rstrip("-")}"'})
        words_r = {**base, 'edition': {'id': 'print', 'name': 'The print and the words (trial)', 'method': 'the print\'s marks, and every melisma of the sung lines joined as one gesture'},
                   'marks': marks, 'slurs': slurs, 'dyn': dyn, 'rules': rules, 'caveats': caveats + ['The words rule is no edition\'s: a melisma joined, by rule (D1189).']}
        json.dump(words_r, open(f'{out}/{pid}-words.json', 'w'), indent=1, ensure_ascii=False)
        summary[pid] = {'slurs': count, 'marks': len(marks), 'dyn': len(dyn), 'melismas': mel, 'weak': [l for l in lines if l['agree'] < 0.9 or l['kuwitt_on_game'] < 0.95]}
        print(pid, json.dumps(summary[pid], ensure_ascii=False))


main()
