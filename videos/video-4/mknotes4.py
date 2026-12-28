# the footnotes of video 4 → routes/v4/notes.json  [from, to, lines, chapter, left?]
import json,re
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v4/'; Q=json.load(open(R+'talk.json'))['turns']; tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('é','e'))
def w(sec,p,end=False):
    A=[x for q in Q if q['scene']==sec for x in q['words']]; p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sec,p,H); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
N=[[w('curve','x cubed plus')-.2, w('curve','take the tip of the leaf')-.2, ['The folium of Descartes, from his letters of 1638.','Folium is Latin for leaf.'],None,1180],
 [w('cloud','how far apart are two')+.2, w('cloud','the greater the distance',True)+1.0, ['For every tile, take the difference and square it.','Add them all up. The distance is the square root of the sum.'],None],
 [w('cloud','so we turn the cloud')+.6, w('cloud',"it only had the numbers",True)+1.2, ['This is called principal component analysis.','Some pictures are moved a little, so that nobody hides anybody.'],None],
 [w('cloud',"later on we'll learn")-.3, w('cloud','how to measure it',True)+1.3, ['Persistent homology, the shape of data.'],'Chapter 3.8'],
 [w('mix','one minus t times a')+.9, w('mix','one minus t times a')+6.2, ['$t$ is a parameter: it runs from $0$ to $1$,','and for every $t$, there is one point on the way.'],None],
 [w('morph','so go straight out from the center')-.2, w('morph','each point walks')-.1, ['$p$ : a point on the circle.','$q$ : where the ray from the center through $p$ meets the square.'],None],
 [w('morph','each point walks')+.7, w('morph','and it runs backwards')+1.8, ['At time $t$, every $p$ has gone the fraction $t$ of its way to $q$.'],None],
 [w('morph','straight out from the center until')-.2, w('morph','and off they go')+2.6, ['$p$ : a point on the ball. Divide it by its largest coordinate,','without the sign, and you get $q$, on the cube.'],None],
 [w('morph','and one day')-.2, w('morph',"it's called a homotopy",True)+1.6, ['A straight-line homotopy.'],'Chapter 2.3'],
 [w('conics','a lamp with a shade')-.3, w('conics','a lamp with a shade')+4.2, ['The light leaves the shade as a cone,','and the wall is the sheet of glass.'],None],
 [w('train','every step of the climb')-.4, w('train',"that's where cohomology begins",True)+.9, ['Heights, steps and climbs.'],'Chapter 4.1'],
 [w('angle',"it's a torus")-.1, w('angle','and every swing is a path')+2.8, ['The space of all positions of a double pendulum.'],'Chapter 2.4'],
 [w('gap','so a corner is a place')+.2, w('gap',"it's sharp",True)+1.0, ['What is missing at a corner is called the angle defect.'],'Chapter 2.6'],
 [w('seine','corners minus edges')-.1, w('seine',"it's the same two",True)+.4, ['$V-E+F$, the Euler characteristic.'],'Chapter 2.6'],
 [w('ball','now give the solid more')+.2, w('ball','less and less',True)+1.6, ['$\\delta_1,\\delta_2,\\ldots$ : what is missing at the corners.'],None],
 [w('ball','spread out evenly')+.6, w('ball',"that's what we call curvature",True)+1.0, ['The curvature $K$, added up','over the whole sphere.'],'Chapter 4.8'],
 [w('ball','counts as minus')+.4, w('ball',"together it's exactly zero",True)+1.6, ['The sum is always $360^\\circ$ times the Euler characteristic.'],'Chapter 4.8'],
 [w('close','and we calculate')+.9, w('close','gets the same answer',True)+1.2, ['$H_1$, the first homology group of the torus.'],'Chapter 3.4']]
N.sort(key=lambda x:x[0])
for a,b in zip(N,N[1:]): assert a[1]<=b[0]+.01,(a,b)
N=[[round(a,2),round(b,2),*r] for a,b,*r in N]; json.dump(N,open(R+'notes.json','w'),ensure_ascii=False,indent=0)
for n in N: print(n[0],n[1],round(n[1]-n[0],1),n[2],n[3])
