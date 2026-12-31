# every phrase that a scene file waits for must occur exactly once in its section. python3 ep08/phr.py [files]
import re,json,sys,glob
T=json.load(open('v8/talk.json')); R='../film/v1/src/routes/v8/'
W={}
for q in T['turns']: W.setdefault(q['scene'],[]).append('|'); W[q['scene']].extend(re.sub(r"[^a-z0-9' ]",'',x[0].lower()) for x in q['words'])
bad=0
for f in sys.argv[1:] or sorted(glob.glob(R+'s_*.ts')):
    s=open(f).read(); V=dict(re.findall(r"(\w+) = words\('(\w+)'\)",s))
    for m in re.finditer(r"""(?:words\('(\w+)'\)|\b(\w+))\(\s*('(?:[^'\\]|\\.)*'|"[^"]*")""",s):
        sec=m[1] or V.get(m[2]); 
        if not sec: continue
        p=m[3][1:-1].replace("\\'","'").lower().split(); L=W.get(sec,[]); n=sum(L[i:i+len(p)]==p for i in range(len(L)))
        if n!=1: bad+=1; print(f.split('/')[-1],sec,repr(' '.join(p)),n)
print('phrases bad:',bad)
