"""D1581 (thin textures, round 2): THE FIGURE ENGINE. One general engine in place of the trial's four hand-made scripts
(tools/touch/listening-session/thin-trial-readings.py, D1570): it reads a piece's notes and writes a wtc-reading/2 reading
of LENGTHS ONLY (marks: portato, staccato, tenuto; slurs; breaths) by the figure rules of
docs/research/thin-textures/GENERAL-RULES.md §2-§3, deepened per ROUND-2-PLAN.md §2. Never a note added, removed or moved;
no dynamics, no tempo, no character text (a character word can bring a palette: level, not length).

Three values per piece (ROUND-2-PLAN.md §3; D1188: no period values on the modern instruments):
  period   harpsichord, organ, and the bands of period instruments: every rule below.
  modern   piano and the modern ensembles (NOT_PERIOD): rule S, runs, held notes, breaths; no pairs or sighs (no "second
           short"), every walking eighth portato (détaché), as the trial's clip 2 (B won).
  plucked  lute, harp: a fresh pluck per note, so no slurs: breaths only (the trial's clip 4).

Per-piece facts come from the profiles (docs/research/thin-textures/{preludes,inventions,sinfonias,two-part}/<id>.md, their
JSON recipe: the breaths) and from the data (entries, cadences); none is invented here.

Usage: python3 tools/touch/thin/figure-engine.py [ids...]   (no ids: every piece in TARGETS)
Writes docs/wtc/readings/figures/<id>-figures.json (period), <id>-figuresModern.json, <id>-figuresPlucked.json, and a
report to docs/research/thin-textures/round2/engine-report.md."""
import json, os, re, sys
from fractions import Fraction

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
os.chdir(ROOT)
PIECES = {p['id']: p for p in json.load(open('data/touch/pieces.json')) + json.load(open('data/touch/more-bach.json'))}
OUT = 'docs/wtc/readings/figures'
REP = 'docs/research/thin-textures/round2'
S, E = 480, 960

# GENERAL-RULES §4: the 22 preludes needing no new capability; the Inventions, Sinfonias and Duets.
PRELUDES = ['wtc1p05', 'wtc1p07', 'wtc1p09', 'wtc1p11', 'wtc1p14', 'wtc1p16', 'wtc1p18', 'wtc1p19', 'wtc1p20', 'wtc1p22', 'wtc1p23',
            'wtc2p01', 'wtc2p02', 'wtc2p04', 'wtc2p07', 'wtc2p08', 'wtc2p09', 'wtc2p10', 'wtc2p11', 'wtc2p12', 'wtc2p18', 'wtc2p24']
TWO_PART = [f'bwv{n}' for n in range(772, 806)]
TARGETS = [p for p in PRELUDES + TWO_PART if p in PIECES]
# GENERAL-RULES §7: where the data's voices are not hands, the breaths are kept but no rule reads a voice as a line's shape.
VOICES_NOT_HANDS = {'wtc1p18', 'wtc1p22', 'wtc1p23'}


def profile(pid):
    for d in ('preludes', 'inventions', 'sinfonias', 'two-part'):
        f = f'docs/research/thin-textures/{d}/{pid}.md'
        if os.path.exists(f):
            m = re.search(r'```json\n(.*?)```', open(f).read(), re.S)
            if m:
                try:
                    return json.loads(m.group(1))
                except ValueError:
                    return {}
    return {}


def bar_on(f, n):
    xs = [b['on'] for b in f['bars'] if b['n'] == n]
    return xs[0] if xs else None


def metre(f):
    num, den = (int(x) for x in str(f.get('meter') or '4/4').split('/'))
    return num, den


def groups(f, v):
    """A voice's notes grouped by onset (chords in one voice): (on, dur, top pitch, [pitches])."""
    by = {}
    for n in f['voices'][v]:
        by.setdefault(n[0], []).append(n)
    return [(on, max(n[1] for n in by[on]), max(n[2] for n in by[on]), [n[2] for n in by[on]]) for on in sorted(by)]


def step(a, b):
    return 0 < abs(a[2] - b[2]) <= 2


def leap(a, b, semis=3):
    return abs(a[2] - b[2]) >= semis


def nxt(gs, i):
    if i + 1 < len(gs) and gs[i + 1][0] == gs[i][0] + gs[i][1]:
        return gs[i + 1]
    return None


class Reading:
    def __init__(self, f, values):
        self.f, self.values = f, values
        self.marks, self.slurs, self.breaths, self.used, self.count = [], [], [], set(), {}
        self.touch = {}  # (v, on) -> rule name, for the density guard

    def free(self, v, gs, i, j):
        return all((v, gs[k][0]) not in self.used for k in range(i, j + 1))

    def slur(self, v, gs, i, j, rule, last_short):
        self.slurs.append({'v': v, 'from': gs[i][0], 'to': gs[j][0], 'kind': 'slur', 'lastShort': last_short, 'role': rule})
        for k in range(i, j + 1):
            self.used.add((v, gs[k][0]))
            self.touch[(v, gs[k][0])] = 'slur%d' % len(self.slurs)  # each slur its own touch
        self.count[rule] = self.count.get(rule, 0) + (j - i + 1)

    def mark(self, v, g, art, rule):
        self.marks.append({'v': v, 'on': g[0], 'p': g[2], 'art': art, 'conf': 'rule'})
        self.used.add((v, g[0]))
        self.touch[(v, g[0])] = art
        self.count[rule] = self.count.get(rule, 0) + 1

    def breath_at(self, v, on, why):
        if any(b['v'] == v and b['on'] == on for b in self.breaths):
            return
        self.breaths.append({'v': v, 'on': on, 'kind': 'breath', 'why': why})
        self.count['breath'] = self.count.get('breath', 0) + 1


# ---- rule S: the subject planned once, copied to every entry by the note's place (an inversion keeps the same places) ----
def subject_plan(gs, values):
    """Touches for the subject's own notes, by index: [('slur', i, j, lastShort) | ('mark', i, art)]."""
    plan, used = [], set()
    n = len(gs)
    # a rising or falling stepwise group of 3-8 quick notes in one direction: one slur (BWV 772: C D E F).
    i = 0
    while i < n:
        j = i
        while j + 1 < n and gs[j][1] <= S and gs[j + 1][1] == gs[i][1] and nxt(gs, j) and step(gs[j], gs[j + 1]) \
                and (j == i or (gs[j + 1][2] - gs[j][2]) * (gs[j][2] - gs[j - 1][2]) > 0) and j - i < 7:
            j += 1
        if j - i >= 2:
            plan.append(('slur', i, j, False))
            used |= set(range(i, j + 1))
            i = j + 1
        else:
            i += 1
    # the rest of the subject's quick notes light (portato); a note left by a leap short; a long note held full.
    for i in range(n):
        if i in used:
            continue
        g, m = gs[i], (gs[i + 1] if i + 1 < n else None)
        if m is not None and leap(g, m, 5) and g[1] <= E:
            plan.append(('mark', i, 'staccato' if values == 'period' else 'portato'))
        elif S <= g[1] <= E:  # notes under a sixteenth are ornament speed: no portato on each
            plan.append(('mark', i, 'portato'))
    return plan


def rule_s(r, f):
    ents = f.get('entries') or []
    if not ents:
        return
    first = next((e for e in ents if e['form'] == 'subject'), ents[0])
    v0 = first['voice']
    gs0 = [g for g in groups(f, v0) if first['on'] <= g[0] < first['end']]
    plan = subject_plan(gs0, r.values)
    for e in ents:
        v = e['voice']
        gs = groups(f, v)
        idx = {g[0]: k for k, g in enumerate(gs)}
        ons = [n[0] for n in e['notes']]
        ks = [idx.get(on) for on in ons]
        for t in plan:
            if t[0] == 'slur':
                _, i, j, ls = t
                if j < len(ks) and ks[i] is not None and ks[j] is not None and ks[j] - ks[i] == j - i and r.free(v, gs, ks[i], ks[j]):
                    r.slur(v, gs, ks[i], ks[j], 'S subject slur', ls)
            else:
                _, i, art = t
                if i < len(ks) and ks[i] is not None and (v, gs[ks[i]][0]) not in r.used:
                    r.mark(v, gs[ks[i]], art, 'S subject ' + art)


# ---- the figure rules, in order; no note is touched twice ----
def figures(r, f):
    num, den = metre(f)
    bar_len = 4 * 1920 * num // den
    compound = den == 8 and num in (6, 9, 12)
    beat = 3 * E if compound else (bar_len if (den == 8 and num == 3) else 1920 * 4 // den)
    walking = {E} | ({S} if (den == 8 and num == 3 and r.values == 'period') else set())  # modern: 3/8 sixteenths stay legato
    period = r.values == 'period'
    for v in range(len(f['voices'])):
        gs = groups(f, v)
        n = len(gs)
        # 1. held notes: a note that starts off the beat and sounds over it (syncopation, suspension) held full;
        #    stepping down to its resolution, the pair slurred and the resolution released early (as a sigh).
        for i, g in enumerate(gs):
            if (v, g[0]) in r.used or g[1] < E:
                continue
            crosses = g[0] % beat != 0 and (g[0] // beat) != ((g[0] + g[1] - 1) // beat)
            if not crosses:
                continue
            m = nxt(gs, i)
            if period and m and 0 < g[2] - m[2] <= 2 and (v, m[0]) not in r.used:
                r.slur(v, gs, i, i + 1, 'held: suspension into its resolution', True)
            else:
                r.mark(v, g, 'tenuto', 'held: syncopation full')
        # 2. compound metres: three equal notes filling a beat's thirds, by step or third, one slur (Sinfonia findings).
        if compound and period:
            for i in range(n - 2):
                a, b, c = gs[i], gs[i + 1], gs[i + 2]
                if a[0] % beat == 0 and a[1] * 3 == beat and b[1] == a[1] and c[1] == a[1] and nxt(gs, i) and nxt(gs, i + 1) \
                        and 0 < abs(a[2] - b[2]) <= 4 and 0 < abs(b[2] - c[2]) <= 4 and r.free(v, gs, i, i + 2):
                    r.slur(v, gs, i, i + 2, 'threes slur3', False)
        # 3. a run into a goal: 3-8 quick notes by step in one direction, then a longer note: one slur, the goal fresh.
        i = 0
        while i < n:
            j = i
            while j + 1 < n and gs[i][1] <= S and gs[j + 1][1] == gs[i][1] and nxt(gs, j) and step(gs[j], gs[j + 1]) \
                    and (j == i or (gs[j + 1][2] - gs[j][2]) * (gs[j][2] - gs[j - 1][2]) > 0) and j - i < 7:
                j += 1
            goal = nxt(gs, j)
            if j - i >= 2 and goal and goal[1] >= 2 * gs[i][1] and r.free(v, gs, i, j):
                r.slur(v, gs, i, j, 'run into a goal', False)
                i = j + 1
            else:
                i += 1
        # 4. turn groups: values under a sixteenth slurred into the longer note they lead to (II/12's turns).
        i = 0
        while i < n:
            j = i
            while j < n and gs[j][1] < S and (j == i or nxt(gs, j - 1)):
                j += 1
            if j > i + 0 and j < n and nxt(gs, j - 1) and gs[j][1] > gs[j - 1][1] and r.free(v, gs, i, j) and period:
                r.slur(v, gs, i, j, 'turn into its note', False)
                i = j + 1
            else:
                i = max(j, i + 1)
        # 5. period only: stepwise quick pairs from the beat's subdivision, the second short (C.P.E. Bach, Türk).
        if period:
            for i in range(n - 1):
                a, b = gs[i], gs[i + 1]
                if a[1] <= S and b[1] == a[1] and a[0] % (2 * a[1]) == 0 and nxt(gs, i) and step(a, b) and r.free(v, gs, i, i + 1):
                    r.slur(v, gs, i, i + 1, 'pair slur2', True)
        # 6. repeated notes in a motive short (Bach's own dots, Goldberg Var. 20): two quick notes on one pitch, the first short.
        for i in range(n - 1):
            a, b = gs[i], gs[i + 1]
            if a[1] <= E and a[2] == b[2] and nxt(gs, i) and (v, a[0]) not in r.used:
                r.mark(v, a, 'staccato' if period else 'portato', 'repeated note short')
        # 7. walking notes (eighths; in 3/8 the sixteenths too): by step portato, by leap staccato (modern: all portato).
        for i, g in enumerate(gs):
            m = nxt(gs, i)
            if g[1] not in walking or not m or (v, g[0]) in r.used:
                continue
            if not period or step(g, m):
                r.mark(v, g, 'portato', 'walking by step portato')
            else:
                r.mark(v, g, 'staccato', 'walking by leap staccato')
        # 8. a quick note left by a leap of a fourth or more: detached (half its value).
        for i, g in enumerate(gs):
            m = nxt(gs, i)
            if g[1] <= S and m and leap(g, m, 5) and (v, g[0]) not in r.used:
                r.mark(v, g, 'staccato' if period else 'portato', 'quick leap detached')


def breaths(r, f, prof):
    """From the data's cadences (after the arrival note, in every voice that goes on) and the profile's bars (at the bar)."""
    cads = f.get('cadences') or []
    cad_bars = {c['bar'] for c in cads}
    last_on = max(n[0] for vv in f['voices'] for n in vv)
    for c in cads:
        for v, vv in enumerate(f['voices']):
            sounding = [n for n in vv if n[0] <= c['on'] < n[0] + n[1]] or [n for n in vv if n[0] >= c['on']][:1]
            if not sounding:
                continue
            end = max(n[0] + n[1] for n in sounding)
            if end <= last_on and any(n[0] == end for n in vv):
                r.breath_at(v, end, f"cadence in {c['key']} ({c['kind']})")
    listed = []  # the profiles write breaths three ways: {bar, reason}, {bars: [..], reason}, [bar, reason]
    for b in prof.get('breaths') or []:
        if isinstance(b, dict):
            for bar in ([b['bar']] if 'bar' in b else (b.get('bars') or [])):
                listed.append((bar, b.get('reason', '')))
        else:
            listed.append((b[0], b[1] if len(b) > 1 else ''))
    for bar, why in listed:
        if not isinstance(bar, int) or bar in cad_bars:
            continue
        on = bar_on(r.f, bar)
        if on is None:
            continue
        for v, vv in enumerate(f['voices']):
            if any(n[0] < on for n in vv) and any(n[0] >= on for n in vv):
                r.breath_at(v, on, why)


def density(r, f):
    """ROUND-2-PLAN §2.7: the longest stretch (bars) in which a voice keeps one touch (the mechanical complaint, measured)."""
    num, den = metre(f)
    bar_len = 4 * 1920 * num // den
    worst = (0, None, None)
    for v in range(len(f['voices'])):
        run, start, prev = 0, None, None
        for g in groups(f, v):
            if g[1] > E:  # long notes are not the mechanical complaint
                prev, start, run = None, g[0], 0
                continue
            t = r.touch.get((v, g[0]), 'plain')
            t = 'slur' if t.startswith('slur') and t == prev else t
            if t == prev:
                run = g[0] + g[1] - start
            else:
                prev, start, run = t, g[0], g[1]
            if run > worst[0]:
                worst = (run, v, prev)
    return round(worst[0] / bar_len, 1), worst[1], worst[2]


def build(pid, values):
    f = PIECES[pid]
    r = Reading(f, values)
    prof = profile(pid)
    if values != 'plucked' and pid not in VOICES_NOT_HANDS:
        rule_s(r, f)
        figures(r, f)
    breaths(r, f, prof)
    suffix = {'period': 'figures', 'modern': 'figuresModern', 'plucked': 'figuresPlucked'}[values]
    out = {'format': 'wtc-reading/2 (whole piece)', 'piece': pid,
           'title': f"{pid}: FIGURE RULES ({values} values)",
           'edition': {'id': suffix, 'author': 'FIGURE RULES (D1581), applied by rule'},
           'tempo': {'text': None, 'changes': [], 'notes': []}, 'character': None,
           'marks': r.marks, 'slurs': r.slurs, 'dyn': [], 'hairpins': [], 'text': [], 'breaths': r.breaths,
           'voicing': [], 'rules': [], 'sections': [], 'ornaments': [], 'lengthsOnly': True,
           'caveats': ['Lengths only: no note added, removed or moved; no loudness (D1581).']}
    os.makedirs(OUT, exist_ok=True)
    json.dump(out, open(f'{OUT}/{pid}-{suffix}.json', 'w'), separators=(',', ':'))
    total = sum(len(groups(f, v)) for v in range(len(f['voices'])))
    return r, total, density(r, f)


def main(ids):
    os.makedirs(REP, exist_ok=True)
    lines = ['# Figure engine report (D1581)', '', 'Generated by tools/touch/thin/figure-engine.py. Per piece and value set: touched notes / note groups, the rules applied, and the density guard (the longest stretch, in bars, one voice keeps one touch; above 4 is flagged).', '']
    for pid in ids:
        for values in ('period', 'modern', 'plucked'):
            r, total, (dbars, dv, dt) = build(pid, values)
            flag = ' **FLAG**' if dbars > 4 and dt != 'plain' else (' (plain)' if dbars > 4 else '')
            lines.append(f"- {pid} {values}: {len(r.used)}/{total} touched, {len(r.breaths)} breaths; " + ', '.join(f'{k} {v}' for k, v in sorted(r.count.items())) + f"; longest one-touch stretch {dbars} bars (voice {dv}, {dt}){flag}")
    open(f'{REP}/engine-report.md', 'w').write('\n'.join(lines) + '\n')
    print('\n'.join(lines[4:]))


if __name__ == '__main__':
    main(sys.argv[1:] or TARGETS)
