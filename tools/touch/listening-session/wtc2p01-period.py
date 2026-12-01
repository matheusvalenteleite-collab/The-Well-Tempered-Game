"""D1166 (trial): a period-practice articulation of WTC II prelude 1, applied BY RULE to the game's notes
(no edition prints it; the rules are the 18th-century keyboard treatises' general ones, as they are usually
summarised: C.P.E. Bach, Versuch I (1753), ch. 3; Türk, Klavierschule (1789), ch. 6):
  1. stepwise sixteenths in pairs from the beat or half-beat: slurred two by two, the second lighter and let go early;
  2. eighths that move by step: portato (a little apart, carried); by leap: staccato (about half their value,
     C.P.E. Bach's "neither slurred nor detached nor held: half the value");
  3. longer notes, and sixteenths by leap: no mark (the instrument's own table);
  4. a light beat-led weight ("leggiero": the downbeat leaned on, the off-beats lighter).
No dynamics, no tempo. D1187: the owner approved it (D1186); written to docs/wtc/readings/period/wtc2p01-period.json,
which tools/touch/readings.ts loads as the piece's PERIOD RULES reading (readings.ts WHOLE_PERIOD)."""
import json
P = json.load(open('data/touch/pieces.json')); f = [p for p in P if p['id'] == 'wtc2p01'][0]
S, E = 480, 960
marks, slurs = [], []
for v, vs in enumerate(f['voices']):
    ns = sorted(vs)
    i = 0
    while i < len(ns):
        on, d, p = ns[i][:3]
        nx = next((n for n in ns[i + 1:] if n[0] > on), None)
        if d == S and on % E == 0 and nx and nx[0] == on + S and nx[1] == S and abs(nx[2] - p) <= 2:
            slurs.append(dict(v=v, **{'from': on, 'to': nx[0]}, kind='slur', lastShort=True, role='rule 1: a stepwise pair'))
            i += 1
        elif d == E and nx and nx[0] == on + E:
            marks.append(dict(v=v, on=on, p=p, art='portato' if abs(nx[2] - p) <= 2 else 'staccato', conf='rule'))
        i += 1
out = {'format': 'wtc-reading/2 (whole piece)', 'piece': 'wtc2p01', 'title': 'Praeludium I (BWV 870/1): period rules (trial)',
       'edition': {'id': 'period', 'author': 'rules of the treatises, applied by Claude (trial)'},
       'tempo': {'text': 'leggiero', 'changes': [], 'notes': []}, 'character': 'leggiero (rule 4)',
       'marks': marks, 'slurs': slurs, 'dyn': [], 'hairpins': [], 'text': [], 'breaths': [], 'voicing': [], 'rules': [],
       'sections': [], 'ornaments': [], 'caveats': ['No edition prints this: rules applied mechanically to every voice; a trial for the ear.']}
json.dump(out, open('docs/wtc/readings/period/wtc2p01-period.json', 'w'), indent=1)
print(len(marks), 'marks', len(slurs), 'pairs')
