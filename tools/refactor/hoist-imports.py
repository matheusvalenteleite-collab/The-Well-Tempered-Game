import re,sys
p=sys.argv[1]; s=open(p).read(); lines=s.split('\n'); imp=[]; rest=[]; i=0
while i<len(lines):
    l=lines[i]
    if l.startswith('import '):
        block=[l]
        while not re.search(r'from\s+"[^"]+";\s*$|^import\s+"[^"]+";\s*$',block[-1]): i+=1; block.append(lines[i])
        imp+=block
    else: rest.append(l)
    i+=1
hdr_end=next(k for k,l in enumerate(rest) if l.strip().endswith('*/'))+1 if rest[0].startswith('/**') else 0
open(p,'w').write('\n'.join(rest[:hdr_end]+imp+rest[hdr_end:]))
