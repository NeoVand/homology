# every footnote in its scene, in the middle of its time: the arguments for tms.mjs
import json
S=json.load(open('ep08/scenes.json')); N=json.load(open('../film/v1/src/routes/v8/notes.json')); o={}
for a,b,*_ in N:
    for t in ((a+b)/2,):
        L=sorted([x for x in S if x[1]<=t<x[2]],key=lambda x:-min(t-x[1],x[2]-t)); o.setdefault(L[0][0],[]).append(round(t,1))
print('\n'.join(f"{k}&fn@{','.join(map(str,v))}" for k,v in o.items()))
