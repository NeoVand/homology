# fx5.py : the cues of video 5, taken from the spoken words exactly as the scenes take them -> v11/cues.json
import json,re
J=json.load(open('v11/talk.json')); tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('-',' ').replace('é','e'))
def words(sc):
    A=[(t,w[1],w[2]) for q in J['turns'] if q['scene']==sc for w in q['words'] for t in tok(w[0])]
    def f(p,end=False):
        p=tok(p); H=[i for i in range(len(A)-len(p)+1) if [x[0] for x in A[i:i+len(p)]]==p]; assert len(H)==1,(sc,p,len(H)); return A[H[0]+len(p)-1][2] if end else A[H[0]][1]
    return f
C=[]; q=lambda t,k,v=0,p=0,d=1.2:C.append(dict(t=round(t,3),k=k,v=v,p=round(p,2),d=round(d,2)))
def run(ts,vs,k='step',p=lambda i:0): [q(t,k,v,p(i)) for i,(t,v) in enumerate(zip(ts,vs))]
S={n:(a,b) for n,a,b in json.load(open('ep11/scenes.json'))}; from math import sin; A=lambda n:S[n][0]; B=lambda n:S[n][1]; END=round(B('pack'),2)
# one language for the whole film: a step across, a note a little higher for up, and yes comes home. What is found (the theorem, the five, the seven, the ring, the torus) is the same chord, and what is still missing is a far note.
right=lambda t,p=0:(q(t,'step',0,p-.08),q(t+.2,'note',4,p+.08)); beads=lambda t,n,dt,p0=-.4,p1=.4,k='tick',m=3,mod=8:run([t+dt*i for i in range(n)],[(i*m)%mod for i in range(n)],k,lambda i:p0+(p1-p0)*i/max(1,n-1))
from math import cos,pi
cosd=lambda i:cos(i/5*pi)
# ---- the question
w=words('start'); q(.5,'air',0,-.2,5.0); q(w('page one hundred')-.2,'slab',0,.1); beads(w('everything on the first'),14,.16,-.4,.4,'leaf'); q(w('so how do you get there')+.2,'far',3,0); beads(w('no step on it'),10,.24,-.4,.4,'step'); q(w('higher than the one before')+.3,'home'); q(w('look at the map once')-.3,'open',0,0,2.4); beads(w('before we set off'),6,.2,-.3,.3,'bead')
# ---- packing
w=words('pack'); q(w('it begins with')+.2,'open',0,0,1.6); run([w('negative numbers')+.1,w('letters points')+.1,w('points with an address')+.1,w('and the distance between')+.2],[0,1,2,3],'slab',lambda i:-.3+.2*i); q(w('we go through them because every')+.2,'turn',0,0,1.4); run([w('in disguise and')+.0+.3*i for i in range(4)],[0,2,1,4],'note',lambda i:-.35+.23*i); q(w('to recognize it')+.2,'chord')
q(w('go through your bag')-.3,'glide',0,0,1.6); q(w("that nothing is missing")+.4,'home'); q(w('how to read a page')-.2,'slab',1,.3); q(w('what a definition')+.1,'note',1,.25); q(w('what a proof has')+.1,'note',3,.35); q(w('has to do',True)+.6,'glide',0,.1,1.4); q(w('has to do',True)+1.8,'lid',0,0)
# ---- foundations
w=words('found'); q(w('we start building')+.2,'open',0,0,1.6); q(w('a set')+.1,'round',0,0,1.6); run([w('collection of things')+.0+.35*i for i in range(3)],[0,2,4],'slab',lambda i:-.3+.3*i); run([w('come arrows')+.1+.3*i for i in range(4)],[0,1,2,3],'thread',lambda i:-.3+.2*i); q(w('calling different things')+.5,'glide',0,.2,1.4); q(w('different things the same',True),'home',0,.2)
q(w("what's left of arithmetic")+.2,'turn',0,-.2,1.4); q(w('when you forget')+.3,'turn',1,.2,1.4); q(w('about numbers')+.3,'home'); run([w('in many books')+.2+.3*i for i in range(5)],[0,1,2,3,4],'slab',lambda i:-.4+.2*i); q(w("nobody tells you what")+.4,'far',2,0); run([w('is the answer to')+.1+.36*i for i in range(5)],[0,1,2,3,4],'note',lambda i:-.4+.2*i)
# ---- shapes
w=words('shapes'); q(w('we stretch them')+.1,'stretch',1,-.3,1.8); q(w('we glue them')+.1,'round',0,0,2.2); beads(w('we build them from')-.2,18,.13,.1,.5,'bead'); q(w('from triangles',True)+.2,'home',0,.3); q(w('is made of triangles')-.2,'turn',0,-.2,1.6); beads(w('you can write it down')+.2,14,.16,.0,.4,'tick'); q(w('you can calculate with')+.3,'chord',0,.2)
# ---- the summit
w=words('summit'); q(w('on one side the shapes')+.1,'glide',0,-.35,1.6); q(w('on the other side')+.2,'glide',1,.35,1.6); q(w('which loops are')+.1,'round',0,-.2,1.6); q(w('and which ones')+.1,'round',0,.2,1.6); q(w('the answer is a group')+.2,'note',2,.1); q(w("that's homology")+.2,'chord')
q(w('after that comes')+.4,'open',0,-.2,1.6); run([w('you write a number on')+.15+.3*i for i in range(6)],[0,1,2,3,4,5],'step',lambda i:-.3+.5*(1-cosd(i))/2); run([w('a map writes')-.3+.42*i for i in range(6)],[0,1,2,3,4,5],'note',lambda i:-.3+.12*i); q(w('and then you ask')+.2,'thread',2,-.1,1.4); q(w('at the same time')+.0,'far',3,.3)
q(w('from up there')+.2,'air',0,0,4.0); run([w('curvature')+.1,w('electrons')+.1,w('clouds of data')+.1,w('and mathematics that')+.4],[0,2,3,5],'note',lambda i:-.4+.27*i); q(w('working on today')+.5,'image',4,.3)
# ---- how
w=words('how'); q(w('one question and stays')+.2,'open',0,0,1.6); q(w('something to look at')+.1,'swell',0,-.1,1.6); beads(w('then we play'),10,.22,-.3,.3,'step'); q(w('and then we say')+.2,'thread',1,.2,1.6); q(w('the formula comes last')+.2,'home'); q(w('and you don')+.2 if 0 else w("what it wants")+.0,'far',2,.2); q(w('go back a minute')+.0,'fall',0,0,1.8)
q(w("it's one small step")+.2,'image',1,0); q(w('went by too quickly')+.2,'glide',1,.2,1.4); q(w('once you have it')+.2,'slab',0,0); beads(w('the rest of the stairs')+.1,8,.2,-.3,.4,'step'); q(w('and now and then')+.3,'round',0,0,2.0); q(w('down here on the left')-.1,'thread',0,-.4,1.6); q(w('it tells you what something')+.2,'note',1,-.35); q(w('in which chapter')+.1,'note',2,-.3); q(w('you can ignore it')+.2,'thread',0,0,1.6); q(w("it's a door")+.1,'thread',1,.1,1.4); q(w('and you can open')+.2,'open',0,.2,2.0); q(w('whenever you like')+.3,'chord',0,.2)
# ---- the book
w=words('book'); q(w('the chapters are')+.0,'open',0,0,1.8); q(w('it opens in your')+.2,'tick',2,.2); q(w('and its pictures')+.1,'glide',0,0,1.5); q(w('they let you try')+.2,'turn',0,-.1,1.5); q(w("when you've turned it over")-.2,'turn',1,.1,1.8); q(w('with your own hands')+.5,'note',2,0); q(w('play with one figure')-.1,'turn',0,0,1.4); q(w('or try one')+.1,'glide',0,0,1.4); q(w('end of the chapter')+.4,'tick',3,-.1)
q(w('and if something refuses')+.1,'swell',0,0,2.0); q(w('sleep on it')+.3,'air',0,0,6.0); q(w('sleep on it')+1.6,'far',1,-.2); q(w('how often a knot')+.0,'rope',0,0,2.6) if 0 else q(w('how often a knot')+.0,'glide',0,0,2.6); q(w('by the morning')+.5,'home')
# ---- the road
w=words('go'); q(w("you don't have to take")+.3,'open',0,0,1.8); beads(w('the map in the book')+.1,16,.13,-.4,.4,'tick'); beads(w('for the knots')+.0,9,.14,-.2,.1,'bead'); beads(w('or for the data')+.1,9,.14,.0,.3,'bead'); q(w('the shortest way there')+.2,'note',3,.1); beads(w('take the whole road'),14,.24,-.4,.3,'step'); q(w('the view from the top')+.6,'home'); q(w('when somebody carries')-.7,'wings',0,-.3,2.6)
q(w('and what do you have')+.2,'glide',0,0,1.4); run([w('add')+.0,w('subtract')+.0,w('multiply')+.0,w('divide')+.0],[0,1,2,3],'slab',lambda i:-.3+.2*i); q(w("all you need")+.2,'note',2,0); q(w('toothbrush')+.3,'thud',0,0); q(w("then let's pack")-.05,'swell',2,0,.9); q(w("then let's pack")+.55,'lid',0,0); q(w("then let's pack")+.75,'open',0,0,1.4); q(w('is a number')+.9,'thud',1,-.2); q(w('and it makes trouble')+.2,'step',4,-.2); q(w('and it makes trouble')+1.05,'thud',0,-.2)
q(w("less than nothing")-.2,'stretch',1,0,3.4); q(w('less than nothing',True)+.9,'far',2,0); q(B('pack')-4.6,'end')
C.sort(key=lambda c:c['t']); K=[]; L={}
for c in C:                                  # never a rattle: of every quick run only as many small sounds as stay at least 0.13 s apart
    if c['k'] in('tick','bead','leaf') and c['t']-L.get(c['k'],-9)<.129: continue
    L[c['k']]=c['t']; K.append(c)
C=K; assert all(c['t']>=0 for c in C); json.dump(C,open('v11/cues.json','w')); import collections; print(END,len(C),collections.Counter(c['k'] for c in C)); print('longer than 7 s without a sound:',[(round(b['t']-a['t'],1),a['t']) for a,b in zip(C,C[1:]) if b['t']-a['t']>7]); print('crowded (more than 11 in 1 s):',[c['t'] for i,c in enumerate(C) if len([1 for d in C[i:i+16] if d['t']-c['t']<1])>11][:12])
