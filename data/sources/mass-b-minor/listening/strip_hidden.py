import sys,zipfile,re
src,dst=sys.argv[1],sys.argv[2]
z=zipfile.ZipFile(src); n=[x for x in z.namelist() if not x.startswith('META')][0]
t=z.read(n).decode('utf-8')
cnt={'hidden':0,'hidden_chord':0}
def rep(m):
  s=m.group(0)
  if 'print-object="no"' not in s.split('>')[0]: return s
  d=re.search(r'<duration>(\d+)</duration>',s)
  if '<chord/>' in s: cnt['hidden_chord']+=1; return ''
  cnt['hidden']+=1
  return f'<forward><duration>{d.group(1)}</duration></forward>' if d else ''
t2=re.sub(r'<note\b[^>]*>[\s\S]*?</note>',rep,t)
open(dst,'w').write(t2)
print(sys.argv[1][-20:],cnt)
