exec(open('rules.py').read())
import json
R={}
def run(pid,specs):
    p,V,ent,bar=load(pid); taken=set(); out=[]
    # subject notes
    E={(vi,i) for vi in (0,1) for i,n in enumerate(V[vi]) if (vi,n[0]) in ent}
    out.append(('SUBJECT(rule S)',len(E),''))
    taken|=E
    for name,fn in specs:
        S=fn(V,ent,bar)
        if isinstance(S,tuple): S=S[0]
        S=S-taken; taken|=S
        b=bars_of(S,V,bar)
        out.append((name,len(S),'%s..%s'%(b[0],b[-1]) if b else ''))
    tot=sum(len(v) for v in V)
    print('==',pid,'total',tot,'covered',len(taken))
    for o in out: print('   %-55s %4d  %s'%o)
X=lambda ent:ent
specs={
'bwv772':[('16th step pairs from 8th',lambda V,e,b:stepPairs(V,480,960,excl=e)),
          ('16th leaps >=4th detached',lambda V,e,b:leaps(V,480,5,excl=e)),
          ('8ths step portato',lambda V,e,b:walk(V,960,excl=e)[0]),('8ths leap staccato',lambda V,e,b:walk(V,960,excl=e)[1]),
          ('long tied suspensions held',lambda V,e,b:longs(V,2400))],
'bwv773':[('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e)),
          ('16th leaps',lambda V,e,b:leaps(V,480,5,excl=e)),('8ths rep carried',lambda V,e,b:walk(V,960,excl=e)[2]),
          ('long held',lambda V,e,b:longs(V,1440))],
'bwv774':[('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e)),('16th leaps',lambda V,e,b:leaps(V,480,5,excl=e)),
          ('8ths leap staccato',lambda V,e,b:walk(V,960,excl=e)[1]),('8ths step portato',lambda V,e,b:walk(V,960,excl=e)[0]),('long held',lambda V,e,b:longs(V,1440))],
'bwv775':[('16th runs >=5 slurGroup',lambda V,e,b:runs(V,480,5,excl=e)),('16th leaps',lambda V,e,b:leaps(V,480,5,excl=e)),
          ('8ths leap staccato',lambda V,e,b:walk(V,960,excl=e)[1]),('8ths step portato',lambda V,e,b:walk(V,960,excl=e)[0]),('long held',lambda V,e,b:longs(V,1440))],
'bwv776':[('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e)),('16th leaps',lambda V,e,b:leaps(V,480,5,excl=e)),
          ('8ths step portato',lambda V,e,b:walk(V,960,excl=e)[0]),('8ths leap staccato',lambda V,e,b:walk(V,960,excl=e)[1]),
          ('quarters+ held (cantus)',lambda V,e,b:longs(V,1920))],
'bwv777':[('syncopated 8ths join',lambda V,e,b:synco(V,960)),('32nd pairs slur2',lambda V,e,b:stepPairs(V,240,480,excl=e)),
          ('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e)),('8ths step portato',lambda V,e,b:walk(V,960,excl=e)[0]),('8ths leap staccato',lambda V,e,b:walk(V,960,excl=e)[1])],
'bwv778':[('16th runs slurGroup',lambda V,e,b:runs(V,480,4,excl=e)),('16th leaps',lambda V,e,b:leaps(V,480,5,excl=e)),
          ('dotted 8th (held)',lambda V,e,b:byval(V,1440,excl=e)),('8ths leap',lambda V,e,b:walk(V,960,excl=e)[1]),('long/pedal held',lambda V,e,b:longs(V,2400))],
'bwv779':[('8ths leap staccato',lambda V,e,b:walk(V,960,excl=e)[1]),('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e)),
          ('16th leaps',lambda V,e,b:leaps(V,480,5,excl=e))],
'bwv780':[('long/dissonant held',lambda V,e,b:longs(V,1440)),('sighs 16th->8th',lambda V,e,b:sighs(V,480,960,excl=e)),
          ('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e)),('16th leaps',lambda V,e,b:leaps(V,480,4,excl=e))],
'bwv781':[('8th leaps staccato',lambda V,e,b:walk(V,960,excl=e)[1]),('8th steps portato',lambda V,e,b:walk(V,960,excl=e)[0]),('long held',lambda V,e,b:longs(V,1920))],
'bwv782':[('16th runs slurGroup',lambda V,e,b:runs(V,480,5,excl=e)),('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e)),('16th leaps',lambda V,e,b:leaps(V,480,5,excl=e)),
          ('8ths step portato',lambda V,e,b:walk(V,960,excl=e)[0]),('8ths leap',lambda V,e,b:walk(V,960,excl=e)[1]),('long held',lambda V,e,b:longs(V,1920))],
'bwv783':[('repeated/long cantus notes',lambda V,e,b:longs(V,1920)),('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e)),('16th broken-chord holdOver',lambda V,e,b:brokenChord(V,480,2880,excl=e)),
          ('8ths leap',lambda V,e,b:walk(V,960,excl=e)[1])],
'bwv784':[('16th broken chords holdOver',lambda V,e,b:brokenChord(V,480,1920,excl=e)),('8ths leap staccato',lambda V,e,b:walk(V,960,excl=e)[1]),('8ths step portato',lambda V,e,b:walk(V,960,excl=e)[0]),('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e))],
'bwv785':[('32nd groups slurGroup',lambda V,e,b:byval(V,240,excl=e)),('16th leaps staccato',lambda V,e,b:leaps(V,480,3,excl=e)),('8ths leap',lambda V,e,b:walk(V,960,excl=e)[1])],
'bwv786':[('8th leaps staccato',lambda V,e,b:walk(V,960,excl=e)[1]),('8th steps portato',lambda V,e,b:walk(V,960,excl=e)[0]),
          ('16th runs slurGroup',lambda V,e,b:runs(V,480,5,excl=e)),('16th step pairs',lambda V,e,b:stepPairs(V,480,960,excl=e)),('16th leaps',lambda V,e,b:leaps(V,480,5,excl=e))],
}
for pid in sorted(specs): run(pid,specs[pid])

# lean: notes starting on a downbeat (bar line), both voices
for pid in sorted(specs):
    p,V,ent,bar=load(pid)
    ons={b['on'] for b in p['bars']}
    print('LEAN',pid,sum(1 for v in V for n in v if n[0] in ons))
