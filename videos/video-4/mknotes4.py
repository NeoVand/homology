# the footnotes of video 4 → routes/v4/notes.json  [from, to, lines, chapter, left?]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v4/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('é','e'))
def w(sec,p,end=False):
    A=[x for q in Q if q['scene']==sec for x in q['words']]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,H); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[[w('walk',"it's called a homotopy")-.6, w('walk',"it's called a homotopy",True)+2.6, ['$(1-t)\\,a+t\\,b$ : a straight-line homotopy.'],'Chapter 2.3'],
 [w('angle',"it's a torus")-.1, w('angle','and every swing is a path')+2.6, ['The space of all positions of a double pendulum.'],'Chapter 2.4'],
 [w('cube','cut the corner open')+.6, w('cube',"it's a corner",True)+.2, ['The missing angle is called the angle defect.'],'Chapter 2.6'],
 [w('cube','corners minus edges')-.1, w('cube',"it's the same two",True)+.2, ['$V-E+F$, the Euler characteristic.'],'Chapter 2.6'],
 [w('cube',"and it's still two full turns")+.3, w('cube',"that's curvature",True)+.5, ['The curvature $K$, added up','over the whole sphere.'],'Chapter 4.8'],
 [w('close','gets the same answer')-.2, w('close','gets the same answer',True)+1.3, ['$H_1$, the first homology group of the torus.'],'Chapter 3.4']]
N=[[round(a,2),round(b,2),*r] for a,b,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
