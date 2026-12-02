"""D1189 (prototype, research): a movement of the Mass in B minor read as two whole-piece readings (wtc-reading/2), for the
listening page only (docs/wtc/readings/mass/, which tools/touch/readings.ts does not load: nothing in the game changes).
Generalised from mass-kyrie1-print.py (Kyrie I, 01); the same script now writes 01 and 12 (Cum Sancto Spiritu). For 01 its two
files are byte-for-byte those the Kyrie script wrote.

1. THE PRINT (bwv232-NN-print.json), as D871 read the Art of Fugue: the Bach-Gesellschaft's marks (BG 6, ed. Rietz, 1856) where two
   transcriptions of it agree at the same note: kuwitt's CC0 MusicXML (the game's own source, data/sources/mass-b-minor/pdmx/4266076.mxl,
   the measures of the parts the game plays) and CCARH's MuseData encoding (bitbucket.org/musedata/bach, bg/vocal/0232/stage2/<NN'>/
   (C) CCARH: a check only, never shipped; give its folder as the second argument). CCARH numbers the movements as the Bach-Gesellschaft
   does: Kyrie I is its folder 01, Cum Sancto Spiritu its folder 11 (its folder 12 is the Credo). Read: slurs (both ends at the same
   onsets), staccato dots, p/f, fermatas. Not read: the trills (the game's notes already carry them, keepOrnaments), the continuo's figures.
   Only the layers the game plays are read (the game's xmlVoices: staff 1 voice 1; Tromba I of Cum Sancto also voice 2).
2. THE WORDS (bwv232-NN-words.json): the print, plus the sung lines' words (the game's own Latin underlay, data/touch/more-bach.json
   `lyrics`, from kuwitt's file): every melisma (two or more notes on one syllable) joined as one gesture (a legato rule over its notes
   but the last); the syllable's last note is left to the band's articulation layer (src/touch/music-articulation.ts `words`: a fresh
   start before a new syllable, a stressed syllable let go half as much: lengths only, never louder).

usage (from the repository root): python3 -I tools/touch/listening-session/mass-print.py <01|12> <MuseData folder of that movement> [output folder]
"""
import json, re, sys, zipfile, xml.etree.ElementTree as ET
from fractions import Fraction as F

TPQ = 1920
# Per movement: the game's voices (tools/touch/more-bach.ts, 0-based parts of 4266076.mxl: `lines`), the measures (1-based, inclusive:
# `range`), the layers the game plays (`layers`, default part:1:1) and CCARH's files for the voices, in the game's order.
PIECES = {
    '01': {
        'id': 'bwv232-01', 'title': 'Mass in B minor, BWV 232: 1. Kyrie eleison I', 'script': 'mass-kyrie1-print.py', 'beats': 4,
        'range': (1, 126), 'layers': {},
        'parts': [6, 7, 8, 12, 15, 16, 17, 24, 25, 26, 29, 31, 38],
        'ccarh': ['02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'],
        'tempo': {'text': 'Adagio', 'changes': [{'on': 4 * 4 * TPQ, 'text': 'Largo ed un poco piano', 'kind': 'word'}], 'notes': []},
        'tempo_caveat': '"Largo ed un poco piano" (bar 5) is recorded as a tempo word, not played as a level: "piano" there may mean "softly" or "gently/slowly".',
        'bg_no': '01',
    },
    '12': {
        'id': 'bwv232-12', 'title': 'Mass in B minor, BWV 232: 12. Cum Sancto Spiritu', 'script': 'mass-print.py', 'beats': 3,
        'range': (916, 1043), 'layers': {1: {'1', '2'}},
        'parts': [1, 2, 3, 4, 6, 9, 15, 16, 17, 24, 25, 26, 29, 31, 38],
        # CCARH 11: 02 Tromba 1 (its sound part; 01 is the Corno da caccia, whose one bar-1 note kuwitt writes in Tromba I's second voice),
        # s02 Tromba 2 (the score part), 03 Tromba 3, 04 Timpani, 06 Flauto 2, 07 Oboe 1, 10-12 Violino 1, 2, Viola, 13-17 the voices, 18 Continuo.
        'ccarh': ['02', 's02', '03', '04', '06', '07', '10', '11', '12', '13', '14', '15', '16', '17', '18'],
        'tempo': {'text': 'Vivace', 'changes': [], 'notes': []},
        'tempo_caveat': '"Vivace" is the tempo word of CCARH\'s header (D:Vivace); kuwitt\'s file has no tempo word. It is recorded, not played: the game plays the movement at its own tempo.',
        'bg_no': '11',
    },
}


def read_xml(path, cfg):
    z = zipfile.ZipFile(path)
    name = [n for n in z.namelist() if n.endswith('.xml') and not n.startswith('META')][0]
    root = ET.fromstring(z.read(name))
    parts = root.findall('part')
    out = []
    for pi in cfg['parts']:
        keep = cfg['layers'].get(pi, {'1'})
        div = 1; t = F(0); notes = []; dyn = []; opens = {}; slurs = []; marks = []
        for m in parts[pi].findall('measure')[cfg['range'][0] - 1:cfg['range'][1]]:
            pos = t; last_on = t; far = t
            for el in m:
                if el.tag == 'attributes' and el.findtext('divisions'): div = int(el.findtext('divisions'))
                elif el.tag == 'backup': pos -= F(int(el.findtext('duration')), div)
                elif el.tag == 'forward': pos += F(int(el.findtext('duration')), div)
                elif el.tag == 'direction':
                    off = el.findtext('offset'); at = pos + (F(int(off), div) if off else 0)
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
    q = 4; pos = F(0); last_on = F(0); body = False
    opens = []; slurs = set(); dyn = set(); marks = set(); notes = set()
    for line in open(path, encoding='latin-1'):
        line = line.rstrip('\r\n')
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
    return {'slurs': slurs, 'dyn': dyn, 'marks': marks, 'notes': notes}


BEATS = 4


def bar(q):
    return int(q // BEATS) + 1


def main():
    global BEATS
    cfg = PIECES[sys.argv[1]]; md = sys.argv[2]; out = sys.argv[3] if len(sys.argv) > 3 else 'docs/wtc/readings/mass'
    BEATS = cfg['beats']; PIECE = cfg['id']
    K = read_xml('data/sources/mass-b-minor/pdmx/4266076.mxl', cfg)
    C = [read_musedata(f'{md}/{c}') for c in cfg['ccarh']]
    P = [p for p in json.load(open('data/touch/more-bach.json')) if p['id'] == PIECE][0]
    NAMES = P['voiceNames']; SUNG = [v for v, l in enumerate(P['lyrics']) if l]
    tick = lambda q: int(q * TPQ)
    slurs, marks, dyn, disagree, offgrid = [], [], [], [], []
    count = {'kuwitt': 0, 'ccarh': 0, 'agreed': 0, 'kept': 0}
    for v, (k, c) in enumerate(zip(K, C)):
        ons = sorted(n[0] for n in P['voices'][v])
        agreed = k['slurs'] & c['slurs']
        count['kuwitt'] += len(k['slurs']); count['ccarh'] += len(c['slurs']); count['agreed'] += len(agreed)
        for a, b in sorted(k['slurs'] ^ c['slurs']):
            disagree.append(f"{NAMES[v]}, bar {bar(a)}: a slur from beat {float(a % BEATS) + 1:g} to bar {bar(b)} beat {float(b % BEATS) + 1:g} only in {'kuwitt' if (a, b) in k['slurs'] else 'CCARH'}: left out")
        for a, b in sorted(agreed):
            inside = [o for o in ons if tick(a) <= o <= tick(b)]
            if len(inside) < 2: continue
            slurs.append({'v': v, 'from': tick(a), 'to': tick(b), 'kind': 'slur', 'bar': bar(a)})
            count['kept'] += 1
        for a, b in sorted(agreed):
            if tick(a) not in ons or tick(b) not in ons: offgrid.append(f"{NAMES[v]}, bar {bar(a)}: slur {tick(a)}-{tick(b)} not on the game's onsets")
        for on, art in sorted(k['marks'] & c['marks']):
            if tick(on) in ons: marks.append({'v': v, 'on': tick(on), 'art': art, 'bar': bar(on)})
        for on, mk in sorted(k['dyn'] & c['dyn']):
            dyn.append({'on': tick(on), 'voices': [v], 'mark': mk, 'bar': bar(on)})
        for on, mk in sorted(k['dyn'] ^ c['dyn']):
            disagree.append(f"{NAMES[v]}, bar {bar(on)}: {mk} only in one: left out")
    base = {
        'format': 'wtc-reading/2 (whole piece)', 'piece': PIECE, 'title': cfg['title'],
        'tempo': cfg['tempo'],
        'character': None, 'hairpins': [], 'text': [], 'breaths': [], 'voicing': [], 'sections': [], 'ornaments': [],
    }
    caveats = [
        'The marks of the Bach-Gesellschaft (BG 6, ed. Rietz, 1856) as kuwitt (CC0) and CCARH typed them, kept where both agree. The two are'
        ' not fully independent (kuwitt may have started from CCARH\'s data: data/sources/mass-b-minor/SOURCE.md); the BG scan itself was'
        ' not reached (IMSLP asks a human check). Spot checks against Bach\'s Dresden parts (D-Dl Mus.2405-D-21, SLUB, Public Domain Mark):'
        ' docs/wtc/readings/mass/README.md.',
        cfg['tempo_caveat'],
        'p and f are played as the game plays Busoni\'s printed levels (the owner\'s ruling, 1 Dec 2026): terraced, modest (a phone ×0.65),'
        ' before the first printed level the voices play mf (D404); on the synthesized sounds mostly as tone (sound.ts toneAll).',
    ] + disagree
    edition = {'id': 'print', 'name': 'The print: the Bach-Gesellschaft text, Band 6 (ed. Julius Rietz, 1856)',
               'method': 'the marks two transcriptions of it agree on at the same note: kuwitt\'s MusicXML (the game\'s notes) and CCARH\'s MuseData (a check only), tools/touch/listening-session/' + cfg['script']}
    print_r = {**base, 'edition': edition, 'marks': marks, 'slurs': slurs, 'dyn': dyn, 'rules': [], 'caveats': caveats}
    json.dump(print_r, open(f"{out}/{PIECE}-print.json", 'w'), indent=1, ensure_ascii=False)
    # The words: a melisma joined (a legato rule over its notes but the last), from the game's own underlay.
    rules = []; mel = {'syllables': 0, 'melismas': 0, 'notes': 0}
    for v in SUNG:
        L = P['lyrics'][v]; on = 0; syl = []
        for i in range(0, len(L), 3):
            on += L[i]; syl.append((on, on + L[i + 1], L[i + 2]))
        ons = sorted(n[0] for n in P['voices'][v])
        for a, b, text in syl:
            mel['syllables'] += 1
            inside = [o for o in ons if a <= o < b]
            if len(inside) < 2: continue
            mel['melismas'] += 1; mel['notes'] += len(inside) - 1
            rules.append({'scope': {'voices': [v], 'from': inside[0], 'to': inside[-1]}, 'art': 'legato', 'role': f'the words: the melisma on "{text.rstrip("-")}"'})
    words_r = {**base, 'edition': {'id': 'print', 'name': 'The print and the words (trial)',
                                   'method': 'the print\'s marks (above), and every melisma of the sung lines joined as one gesture (the game\'s own Latin underlay)'},
               'marks': marks, 'slurs': slurs, 'dyn': dyn, 'rules': rules,
               'caveats': caveats + ['The words rule is no edition\'s: a melisma joined, applied by rule to the underlay; a fresh start before a new syllable and a'
                                     ' stressed syllable let go half as much are the band\'s articulation layer (src/touch/music-articulation.ts words), lengths only.']}
    json.dump(words_r, open(f"{out}/{PIECE}-words.json", 'w'), indent=1, ensure_ascii=False)
    print(json.dumps({'slurs': count, 'staccato_fermata': len(marks), 'dyn': [(d['bar'], NAMES[d['voices'][0]], d['mark']) for d in dyn], 'words': mel, 'disagreements': disagree, 'offgrid': offgrid}, ensure_ascii=False, indent=1))


main()
