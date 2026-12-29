# the footnotes of video 5 -> routes/v5/notes.json  [from, to, lines, chapter, x?, up?]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v5/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('é','e'))
def w(sec,p,end=False):
    A=[x for q in Q if q['scene']==sec for x in q['words']]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,H); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[
 [w('squares','a squared plus b squared')+.2, w('squares','equals c squared',True)+2.0, ['There are hundreds of proofs. The next one needs no counting.'],'Chapter 0.5'],
 [w('clay','the root of two')+.4, w('clay','and never repeat',True)+.9, ['$\\sqrt2$ is not a fraction. That can be proved in a few lines.'],'Chapter 0.7'],
 [w('clay','this clay tablet')-.1, w('clay','palm of your hand',True)+.4, ['YBC 7289, in the Babylonian Collection at Yale.'],None],
 [w('rulers','whatever keeps all three')+.1, w('rulers','start to build spaces',True)+.7, ['Points with a distance that keeps these rules: a metric space.'],'Chapter 2.1'],
 [w('more','one square for every number')+.8, w('more','nobody can go there')+1.6, ['The space of all lists of $n$ numbers is called $\\mathbb{R}^n$.'],'Chapter 2.1'],
 [w('shadow',"and that's why we calculate")+2.2, w('shadow','some of them seem to touch',True)+.6, ['Choosing the shadow that shows the most is called principal component analysis.'],None],
 [w('pair','descartes next to leibniz')+.6, w('pair','the difference is large',True), ['The brightness of a tile goes from $0$ for black to $1$ for white.'],None],
 [w('cloud','the neighbors make a net')-.2, w('cloud','but which distance')+3.2, ['Such a net, filled in, is called a Vietoris–Rips complex.'],'Chapter 3.8'],
 [w('cloud','what stays for a long time')-.2, w('cloud',"we're traveling to",True)+1.0, ['The shape of data.'],'Chapter 3.8'],
 [w('rat','in 2022')+.4, w('rat','each of these cells')-.1, ['R. J. Gardner and others, Toroidal topology of population activity','in grid cells, Nature 602 (2022).'],None],
 [w('rat','and a run through the box')+.3, w('rat','see what stays',True)+.4, ['This cloud is computed from a model of such cells.'],None],
 [w('rat','what stayed was a torus')+.3, w('rat','but the map of it')+.6, ['One way to build a torus: glue the opposite sides of a square.'],'Chapter 2.2'],
 [w('end','how could anyone tell')+.2, w('end',"i'd ask my feet",True)+2.4, ['The answer has a name: the winding number.'],'Chapter 2.3']]
N.sort(key=lambda x:x[0])
for a,b in zip(N,N[1:]):
    assert a[1]<=b[0]+1.6,(a,b)
    a[1]=min(a[1],b[0]-.05)
N=[[round(a,2),round(b,2),*r] for a,b,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
