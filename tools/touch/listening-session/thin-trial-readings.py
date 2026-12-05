"""D1570 (trial, research only): the B readings of the first thin-texture trial
(docs/research/thin-textures/TRIAL-PROPOSAL.md, D1550). Lengths only: marks (portato, staccato), slurs and
breaths in the wtc-reading/2 format, applied BY RULE to the game's notes (GENERAL-RULES.md §2-§5 and the
prelude profiles preludes/wtc1p20.md, wtc2p12.md, wtc1p02.md). No dynamics, no tempo, no character text
(a reading's character or tempo word can bring a palette: level and colour, not length).
Writes docs/research/thin-textures/trial/<name>.json; check 3 (thin-trial-check.cjs) derives the touched notes from it."""
import json, os

P = json.load(open('data/touch/pieces.json'))
OUT = 'docs/research/thin-textures/trial'
os.makedirs(OUT, exist_ok=True)
S, E = 480, 960


def piece(pid):
    return [p for p in P if p['id'] == pid][0]


def bar_on(f, n):
    return [b['on'] for b in f['bars'] if b['n'] == n][0]


def groups(f, v):
    """A voice's notes grouped by onset (II/12's voice 0 holds thirds): (on, dur, top pitch, [pitches])."""
    by = {}
    for n in f['voices'][v]:
        by.setdefault(n[0], []).append(n)
    out = []
    for on in sorted(by):
        ns = by[on]
        out.append((on, max(n[1] for n in ns), max(n[2] for n in ns), [n[2] for n in ns]))
    return out


def step(a, b):
    return abs(a[2] - b[2]) <= 2


def nxt(gs, i):
    """The next group if it follows at once (no rest between), else None."""
    if i + 1 < len(gs) and gs[i + 1][0] == gs[i][0] + gs[i][1]:
        return gs[i + 1]
    return None


class R:
    def __init__(self, f):
        self.f, self.marks, self.slurs, self.breaths, self.used, self.count = f, [], [], [], set(), {}

    def slur(self, v, gs, i, j, rule, last_short):
        self.slurs.append({'v': v, 'from': gs[i][0], 'to': gs[j][0], 'kind': 'slur', 'lastShort': last_short, 'role': rule})
        for k in range(i, j + 1):
            self.used.add((v, gs[k][0]))
        self.count[rule] = self.count.get(rule, 0) + (j - i + 1)

    def mark(self, v, g, art, rule):
        self.marks.append({'v': v, 'on': g[0], 'p': g[2], 'art': art, 'conf': 'rule'})
        self.used.add((v, g[0]))
        self.count[rule] = self.count.get(rule, 0) + 1

    def breath(self, bars, why):
        for b in bars:
            on = bar_on(self.f, b)
            for v in range(len(self.f['voices'])):
                if any(n[0] < on for n in self.f['voices'][v]):
                    self.breaths.append({'v': v, 'on': on, 'kind': 'breath', 'why': why})

    def write(self, name, title):
        out = {'format': 'wtc-reading/2 (whole piece)', 'piece': self.f['id'], 'title': title,
               'edition': {'id': 'trial', 'author': 'thin-texture trial rules (D1550), applied by Claude'},
               'tempo': {'text': None, 'changes': [], 'notes': []}, 'character': None,
               'marks': self.marks, 'slurs': self.slurs, 'dyn': [], 'hairpins': [], 'text': [], 'breaths': self.breaths,
               'voicing': [], 'rules': [], 'sections': [], 'ornaments': [], 'caveats': ['A trial for the ear; lengths only.']}
        json.dump(out, open(f'{OUT}/{name}.json', 'w'), indent=1)
        print(name, json.dumps(self.count), 'breaths', len(self.breaths))


def i20(modern):
    f = piece('wtc1p20')
    r = R(f)
    for v in range(2):
        gs = groups(f, v)
        # F1 head: two sixteenths on the dotted-quarter beat slurred into the eighth, by step.
        for i in range(len(gs) - 2):
            a, b, c = gs[i], gs[i + 1], gs[i + 2]
            if a[0] % 2880 == 0 and a[1] == S and nxt(gs, i) and b[1] == S and nxt(gs, i + 1) and c[1] == E and step(a, b) and step(b, c):
                r.slur(v, gs, i, i + 2, 'head slur3', False)
        # F4 (voice 1): the written-out shake, a-b-a chains of sixteenths by step, one slur over the chain.
        if v == 1:
            i = 0
            while i < len(gs):
                j = i
                while j + 1 < len(gs) and gs[j][1] == S and gs[j + 1][1] == S and nxt(gs, j) and step(gs[j], gs[j + 1]) \
                        and (j == i or gs[j + 1][2] == gs[j - 1][2]) and (v, gs[j + 1][0]) not in r.used and (v, gs[j][0]) not in r.used:
                    j += 1
                if j - i >= 2:
                    r.slur(v, gs, i, j, 'shake slurGroup', False)
                    i = j + 1
                else:
                    i += 1
        # F3 (period only): stepwise sixteenth pairs on the eighth, the second short.
        if not modern:
            for i in range(len(gs) - 1):
                a, b = gs[i], gs[i + 1]
                if (v, a[0]) in r.used or (v, b[0]) in r.used:
                    continue
                if a[1] == S and a[0] % E == 0 and nxt(gs, i) and b[1] == S and step(a, b):
                    r.slur(v, gs, i, i + 1, 'pair slur2', True)
        # F2 eighths: period, by leap staccato, by step or repeat portato; modern, all portato (détaché, no period pairing).
        for i, g in enumerate(gs):
            n = nxt(gs, i)
            if g[1] != E or not n or (v, g[0]) in r.used:
                continue
            if modern:
                r.mark(v, g, 'portato', 'eighths portato')
            elif step(g, n):
                r.mark(v, g, 'portato', 'eighths by step portato')
            else:
                r.mark(v, g, 'staccato', 'eighths by leap staccato')
    r.breath([8, 14, 20, 26], 'section ends; bar 26 before the close')
    r.write('wtc1p20-' + ('modern' if modern else 'period'), 'Prelude in A minor (BWV 865/1): thin-texture trial, ' + ('modern' if modern else 'period') + ' values')


def ii12():
    f = piece('wtc2p12')
    r = R(f)
    for v in range(2):
        gs = groups(f, v)
        # The sigh: an eighth (or third) on a beat moving a step to the next eighth or longer, slurred, the second short.
        # Counted by the third's upper note: 22 pairs, 16 falling and 6 rising (the profile's 44 touches).
        for i in range(len(gs) - 1):
            a, b = gs[i], gs[i + 1]
            if (a[0] - 1920) % 1920 == 0 and a[1] == E and nxt(gs, i) and b[1] >= E and step(a, b):
                r.slur(v, gs, i, i + 1, 'sigh slur2', True)
        # 32nd and turn groups (values under a sixteenth) slurred into the longer note they lead to.
        i = 0
        while i < len(gs):
            j = i
            while j < len(gs) and gs[j][1] < S and (j == i or nxt(gs, j - 1)):
                j += 1
            if j > i and j < len(gs) and nxt(gs, j - 1) and gs[j][1] > gs[j - 1][1] and (v, gs[i][0]) not in r.used and (v, gs[j][0]) not in r.used:
                r.slur(v, gs, i, j, 'turn slurGroup', False)
                i = j + 1
            else:
                i = max(j, i + 1)
        # Stepwise sixteenth pairs from the beat or half-beat, the second short.
        for i in range(len(gs) - 1):
            a, b = gs[i], gs[i + 1]
            if (v, a[0]) in r.used or (v, b[0]) in r.used:
                continue
            if a[1] == S and (a[0] - 1920) % E == 0 and nxt(gs, i) and b[1] == S and step(a, b):
                r.slur(v, gs, i, i + 1, 'pair slur2', True)
        # An eighth leaving by leap: half its value.
        for i, g in enumerate(gs):
            n = nxt(gs, i)
            if g[1] == E and n and not step(g, n) and (v, g[0]) not in r.used:
                r.mark(v, g, 'staccato', 'eighth leaps half')
    r.breath([28, 35, 55], 'the double bar; cadence in E-flat minor; cadence in F minor')
    r.write('wtc2p12-period', 'Prelude in F minor (BWV 881/1): thin-texture trial, period values')


def i2():
    f = piece('wtc1p02')
    r = R(f)
    # Plucked (§5): a fresh pluck per note, no slurs (the bar-34 run's slur is not a harp's); hold-over and lean
    # are left out by the proposal. What remains is the breaths.
    r.breath([28, 34, 35, 38], 'Presto; Adagio; Allegro; the last bar')
    r.write('wtc1p02-plucked', 'Prelude in C minor (BWV 847/1): thin-texture trial, plucked')


i20(False)
i20(True)
ii12()
i2()
