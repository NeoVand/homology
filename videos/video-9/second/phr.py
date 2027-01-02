# phr.py scene file… : every w('…') of a scene file, found exactly once? (fast, without the browser)
import re,json,sys
d=json.load(open('v9b/talk.json')); norm=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e').replace('á','a')); T={}
for t in d['turns']: T.setdefault(t['scene'],[]).append([x[0] for x in t['words']])
for f in sys.argv[1:]:
    s=open(f).read(); names=dict(re.findall(r"(\w+) = words\('(\w+)'\)",s))
    for v,sc in names.items():
        for m in re.finditer(r"(?<![\w.])"+v+r"\((\"[^\"]*\"|'[^']*')",s):
            P=norm(m.group(1)[1:-1]); n=sum(q[i:i+len(P)]==P for q in T[sc] for i in range(len(q)))
            if n!=1: print(f.split('/')[-1],sc,m.group(1),n)
    for sc,p in re.findall(r"words\('(\w+)'\)\((\"[^\"]*\"|'[^']*')",s):
        P=norm(p[1:-1]); n=sum(q[i:i+len(P)]==P for q in T[sc] for i in range(len(q)))
        if n!=1: print(f.split('/')[-1],sc,p,n)
