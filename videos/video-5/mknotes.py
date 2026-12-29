# the footnotes of video 5 -> routes/v5/notes.json  [from, to, lines, chapter, left?]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v5/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('é','e'))
def w(sec,p,end=False):
    A=[x for q in Q if q['scene']==sec for x in q['words']]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,H); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [w('proof','people have found more')+.6, w('proof','one of them is by')+.2, ['Elisha Loomis collected about 370 of them in one book.'],None,0,1],
 [w('proof','he only needed half')+.6, w('proof','as far as we know')+1.4, ['Half the height, times the top plus the bottom.','Here, both of those are $a+b$.'],None],
 [w('stairs','the staircase gets as close')+.6, w('stairs','length is all about direction',True)+1.0, ['Closer and closer, and still the lengths do not agree.'],None,1180],
 [w('stairs','so the taxi goes seven')+.1, w('stairs','and the driver knew')+2.6, ['Both are honest distances. This one is called the taxicab metric.'],'Chapter 2.1'],
 [w('tablet','this tablet comes from')-.1, w('tablet',"there's a square")+.8, ['YBC 7289, in the Babylonian Collection at Yale.'],None],
 [w('tablet','every one of those digits')-.1, w('tablet',"somebody's homework",True)+1.2, ['$\\sqrt2$ never ends, and it is not a fraction.'],'Chapter 0.3'],
 [w('dist','now hold one end')+.6, w('dist','a circle is simply')+3.6, ['A set in which every two points have a distance','is called a metric space.'],'Chapter 2.1',1130],
 [w('corner','because the way into a corner')+.2, w('corner','and the walls stay')+1.6, ['To the middle of a corner ball, it is $\\sqrt n$.','That ball takes $1$ of it, so $r=\\sqrt n-1$ is left.'],None],
 [w('corner','just keep adding squares')+1.2, w('corner','but what it says')-.4, ['The space of all lists of $n$ numbers is called $\\mathbb{R}^n$.'],'Chapter 2.1'],
 [w('cloud','what stays for a long time')-.2, w('cloud',"that's called persistent homology",True)+1.6, ['The shape of data.'],'Chapter 3.8'],
 [w('cloud','in 2022 researchers')+.4, w('cloud','every moment is one point')-.1, ['R. J. Gardner and others, Toroidal topology of population activity','in grid cells, Nature 602 (2022).'],None],
 [w('cloud','every moment is one point')+.3, w('cloud','and the cloud had a shape')+1.2, ['This cloud is computed from a model of such cells.'],None],
 [w('ant',"and that's good news")+.2, w('ant',"and then she knows that",True)+1.2, ['Gauss found this in 1827 and called it a remarkable theorem.'],'Chapter 4.8',760],
 [w('ant',"it's the curvature of the ball")-.2, w('ant','the ant found it on foot')+.9, ['The theorem of Gauss and Bonnet.'],'Chapter 4.8'],
 [w('wheel','one full turn')+.9, w('wheel','and a little bit more',True)+.3, ['A circle is a stretch of line with its two ends glued together.'],'Chapter 2.2'],
 [w('radian','so an angle can be a length')+.3, w('radian','three hundred and sixty was')+.8, ['Measured like this, an angle is in radians.'],None],
 [w('ball','and a wall can be unrolled')+.3, w('ball','four of its own disks',True)+.6, ['A wall that can be unrolled has curvature zero. A ball never does.'],'Chapter 4.8'],
 [w('ball',"that's a lot harder")+.5, w('ball','he put the ball into')+2.6, ['On the Sphere and Cylinder, around 225 BC.'],None],
 [w('ball','cicero went looking')+.4, w('ball','he found it in the bushes')-.15, ['He tells the story himself, in the Tusculan Disputations.'],None,0,1],
 [w('ball',"that's no accident")+.1, w('ball','its own share of the curvature',True)+1.2, ['With radius $r$, the curvature is $1/r^2$, and the surface is $4\\pi r^2$.','Together, it is always $4\\pi$.'],'Chapter 4.8'],
 [w('waves','cosine squared plus sine')+.2, w('waves','equals one',True)+2.0, ['$\\cos^2T$ is short for $(\\cos T)^2$.'],None],
 [w('waves','and from above')-.1, w('waves','a quarter turn ahead')+3.2, ['$\\cos T=\\sin\\left(T+\\frac{\\pi}{2}\\right)$'],None],
 [w('waves','then somebody translated it')+.2, w('waves','the fold of a robe')+2.4, ['Written down without vowels, jiba and jaib look the same.'],None],
 [w('sum','every sound and every line')+.2, w('sum','is a sum of simple circles',True)+1.0, ['A sum like this is called a Fourier series.'],None],
 [w('sum',"later on we'll take")+.6, w('sum','tells you about the shape',True)+1.0, ['The Hodge decomposition.'],'Chapter 4.4'],
 [w('loop','you can stretch it')+.4, w('loop','that never changes',True)+1.4, ['The winding number.'],'Chapter 2.3'],
 [w('loop',"and here's a number")+.2, w('loop',"that's where topology begins",True)+1.6, ['$\\pi_1(S^1)\\cong\\mathbb{Z}$ : up to stretching, the loops around a circle','are the whole numbers.'],'Chapter 2.3']]
N.sort(key=lambda x:x[0])
for a,b in zip(N,N[1:]):
    assert a[1]<=b[0]+1.6,(a,b)
    a[1]=min(a[1],b[0]-.05)
N=[[round(a,2),round(b,2),*r] for a,b,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
