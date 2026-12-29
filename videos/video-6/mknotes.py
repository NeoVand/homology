# the footnotes of video 6 -> routes/v6/notes.json  [from, to, lines, chapter]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v6/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower())
def w(sec,p,end=False):
    A=[x for q in Q if q['scene']==sec for x in q['words']]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [tok(x[0])[0] if tok(x[0]) else '' for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,H); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [100.7, 105.3, ['$\\pi$ is the Greek letter p, as in periphery.'],'Chapter 0.6'],
 [w('angle','an angle is a length')+.3, w('angle','walk on a circle with radius one',True)+.7, ['Measured like this, an angle is given in radians: $180^\\circ=\\pi$.'],'Chapter 0.6'],
 [w('where','is called the sine')+.4, w('where','like formulas')+.6, ['$\\cos$ and $\\sin$ are short for cosine and sine.'],'Chapter 0.6'],
 [w('where','many people had to'), w('where','around a pond',True)+.6, ['$\\cos^2\\alpha$ is short for $(\\cos\\alpha)^2$.'],'Chapter 0.6'],
 [w('time',"it's a spring")+.2, w('time','it has two turns')-1.6, ['Later, this spring comes back as the lift of a loop.'],'Chapter 2.3'],
 [w('wobble',"the number of turns doesn't")+.1, w('wobble','no reason to',True)+.7, ['A number that survives every bending: a homotopy invariant.'],'Chapter 2.3'],
 [w('jump',"the first number we've"), w('jump',"looking for more numbers")-.7, ['In homology, this number comes back as $H_1(\\mathbb R^2\\setminus\\{0\\})=\\mathbb Z$.'],'Chapter 3.3'],
 [w('jump','every sample is')+.2, w('jump','in a billion',True)+.2, ['The quantum Hall effect: its steps are counted by cohomology.'],'Chapters 4.8 and 5.3'],
 [w('end','yes')+.9, w('end','yes')+5.0, ['In mathematics, “or” can also mean both.'],'Chapter 0.7']]
N.sort(key=lambda x:x[0]); N=[[round(a,2),round(b,2),*r] for a,b,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for a,b in zip(N,N[1:]): assert a[1]<=b[0],(a,b)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
