# phr.py file … : every phrase w('…') of the scene files must occur exactly once in its section (without a browser)
import json,re,sys
from pathlib import Path
R=Path('/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v5'); T=json.load(open(R/'talk.json'))['turns']; norm=lambda s: re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e'))
W={}; [W.setdefault(t['scene'],[]).append([x[0] for x in t['words']]) for t in T]
def cnt(sec,p): P=norm(p); return sum(L[i:i+len(P)]==P for L in W.get(sec,[]) for i in range(len(L)))
bad=0
for f in (sys.argv[1:] or sorted(R.glob('s_*.ts'))):
    s=Path(R/f).read_text(); al=dict(re.findall(r"(\w+) = words\('(\w+)'\)(?!\()",s))
    for m in re.finditer(r"words\('(\w+)'\)\((?:'([^']*)'|\"([^\"]*)\")",s):
        n=cnt(m[1],m[2] or m[3]); 
        if n!=1: print(Path(f).name,m[1],repr(m[2] or m[3]),n); bad+=1
    for a,sec in al.items():
        for m in re.finditer(r"(?<![\w.])"+a+r"\((?:'([^']*)'|\"([^\"]*)\")",s):
            n=cnt(sec,m[1] or m[2]); 
            if n!=1: print(Path(f).name,sec,repr(m[1] or m[2]),n); bad+=1
print('phrases:',bad,'wrong')
