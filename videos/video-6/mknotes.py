# the footnotes of video 6 -> routes/v6/notes.json  [from, to, lines, chapter]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v6/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower())
def w(sec,p,end=False):
    A=[x for q in Q if q['scene']==sec for x in q['words']]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [tok(x[0])[0] if tok(x[0]) else '' for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,H); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [w('open','cohomology is about')+.3, w('open','you\'ll have met')+.4, ['Both of them get chapters of their own.'],'Chapters 3.3 and 4.2'],
 [w('wheel','is called pi',True)-.2, w('wheel','for a ferris wheel')+.4, ['$\\pi$ is the Greek letter p, as in periphery.'],'Chapter 0.6'],
 [w('pi','that a circle as large')-.2, w('pi','he worked out sixteen')-.2, ['He counted in sixties, like the people of Babylon.'],'Chapter 0.6'],
 [w('rope','whatever the pond looks')+.2, w('rope','turned around once',True)+.4, ['The bends of a curve like this always add up to one whole turn.'],'Chapter 4.8'],
 [w('pizza','but if you take more slices')-.2, w('pizza',"it's a rectangle",True)+.3, ['Ever thinner pieces, added up: that\'s what an integral does.'],'Chapter 4.3'],
 [w('angle','is called one radian')+.3, w('angle','now do it again')+.6, ['The word was first printed in 1873, in an exam in Belfast.'],'Chapter 0.6'],
 [w('angle','it goes on to four pi')-.3, w('angle','so the answer to our question')+.2, ['An angle that keeps on counting: a first look at cohomology.'],'Chapter 4.4'],
 [w('where','is called the sine')+.4, w('where','like formulas')+.6, ['$\\cos$ and $\\sin$ are short for cosine and sine.'],'Chapter 0.6',1010],
 [w('where','many people had to'), w('where','around a pond',True)+.5, ['$\\cos^2\\alpha$ is short for $(\\cos\\alpha)^2$.'],'Chapter 0.6'],
 [w('sine','and the cosine is only')+.4, w('sine','missing to the top')+.2, ['In Latin it was the sinus of the complement: co-sinus.'],'Chapter 0.6'],
 [w('time','you\'ve walked two pi times')+.3, w('time','and the sine of that',True)+.2, ['With a clock, a walk that comes back is called a loop.'],'Chapter 2.3',1010],
 [w('time',"it's a spring")+.2, w('time','it has two turns')-1.6, ['Later, this spring comes back as the lift of a loop.'],'Chapter 2.3'],
 [w('wobble',"the number of turns doesn't")+.1, w('wobble','no reason to',True)+.5, ['A number that survives every bending: a homotopy invariant.'],'Chapter 2.3'],
 [w('more','so the number doesn\'t belong'), w('more','allowed to touch',True)+.3, ['In homology, this number comes back as $H_1(\\mathbb R^2\\setminus\\{0\\})=\\mathbb Z$.'],'Chapter 3.3'],
 [w('more','and in here it\'s three')+.2, w('more','by exactly one',True)+.2, ['Two loops in space have a number like this, too.'],'Chapter 3.7'],
 [w('more','if the answer is zero')-.2, w('more','turns into ink',True)+.2, ['Fonts and drawing programs really do it like this.'],'Chapter 0.6'],
 [w('whither','and both of them can travel')+.3, w('whither','nobody needs a lamp')+1.6, ['A way that comes back is a cycle, and a lamp is a cocycle.'],'Chapters 3.1 and 4.1'],
 [w('whither','on a torus you need')+1.0, w('whither','stand in for the other',True)+.1, ['For the torus, this will read $H^1(T^2)=\\mathbb Z^2$.'],'Chapter 4.2'],
 [w('whither','everything inside is gone')+.2, w('whither','to calculate in homology',True)+.2, ['Adding loops until the inside cancels: a chain and its boundary.'],'Chapter 3.2'],
 [w('whither','every sample is')+.2, w('whither','in a billion',True)+.2, ['The quantum Hall effect: its steps are counted by cohomology.'],'Chapters 4.8 and 5.3'],
 [w('end','yes')+.9, w('end','yes')+5.0, ['In mathematics, “or” can also mean both.'],'Chapter 0.7']]
N.sort(key=lambda x:x[0]); N=[[round(a,2),round(b,2),*r] for a,b,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for a,b in zip(N,N[1:]): assert a[1]<=b[0],(a,b)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
