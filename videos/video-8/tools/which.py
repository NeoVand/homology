# which.py a-b … : the pieces of the film in these seconds, and the parts to join again
import json,sys
sc=json.load(open('ep08/scenes.json')); pc=json.load(open('film-v8.json'))['pc']; NF=115012; out=[]; parts=set()
for s in sys.argv[1:]:
    a,b=map(float,s.split('-'))
    for n,x,y in sc:
        if x<b and y>a:
            p=pc.get(n,300)/60; out+=[f'{n}-{k}' for k in range(int((max(a,x)-x)/p),int((min(b,y)-x-1e-6)/p)+1)]
    parts|={q for q in range(1,41) if NF*(q-1)//40<b*60 and NF*q//40>a*60}
print(*out); print('parts',*sorted(parts),file=sys.stderr)
