# ph.py : every phrase a scene waits for must occur exactly once in its section of the recording
import re,json,glob
T=json.load(open('v9c/talk.json'))['turns']; norm=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e').replace('á','a')); bad=0
W={}
for q in T: W.setdefault(q['scene'],[]).append([x[0] for x in q['words']])
def hits(sc,p): P=norm(p); return sum(ws[i:i+len(P)]==P for ws in W[sc] for i in range(len(ws)-len(P)+1))
for f in sorted(glob.glob('../film/v1/src/routes/v9c/s_*.ts')):
    s=open(f).read(); V=dict(re.findall(r"(\w+) = words\('(\w+)'\)",s))
    L=[(V[v],a or b) for v,a,b in re.findall(r"\b(\w+)\((?:'((?:[^'\\]|\\.)*)'|\"([^\"]*)\")\)",s) if v in V]+[(sc,a or b) for sc,a,b in re.findall(r"words\('(\w+)'\)\((?:'([^']*)'|\"([^\"]*)\")",s)]
    for sc,p in L:
        n=hits(sc,p)
        if n!=1: bad+=1; print(f.split('/')[-1],sc,repr(p),n)
print('phrases checked, wrong:',bad)
