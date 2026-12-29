import json,html,re,sys; sys.path.insert(0,'ep01'); from plan import V,SEC; from rules import R,GATE; from looks import LOOKS; from forbook import B; from script import S as S0; from talk_text import T as TK, SECTION_PAUSE
LOOK={a:(h,v) for a,h,v,_ in S0}; LOOK['open']=('One idea underneath','Six pictures, each on screen as it is spoken: a surface that bends, a current running round the edge of a thin crystal, a knot, a cloud of points, a field flowing out through a sphere, the staircase from the book’s front page. We see all six side by side. Then the people: sixty-eight portraits from the book’s history boxes, in the order they were born, with threads of light passing from one to the next. At last the whole wall of figures lights up, joined by the same thin, moving threads.'); LOOK['begin']=('What you need','The lights go down until only the book’s first figure is left, then spread again from there. The four signs of arithmetic appear in colored glass, one by one; their strokes bend, close into a ring, and the ring swells into a torus. Then a low flight over the whole landscape.')
LOOK['idea']=('The central idea','Poincaré, 1895, beside a torus that never stops moving. Two surfaces that keep bending without ever becoming each other. Then a long row of shapes, each with its algebra beside it. Two shapes go into a machine, two answers come out, and the answers differ.')
LOOK['euler']=('The first clue','Euler between a cube and an icosahedron. A glass ball bends without end while one number stays the same. Then the corners, edges and faces of a cube, counted one by one, then those of an icosahedron. A new edge is drawn across a face, then hundreds more, and the count stays the same. Then the torus, where it comes out differently.')
LOOK['homology']=('Homology','A loop on the sphere, and the region it encloses. Two loops on the torus that enclose nothing. The surface breaks into triangles, the triangles into matrices, and the matrices into one line. Then Emmy Noether, and a lattice in which loops are added like arrows.')
LOOK['maps']=('The language of maps','Shapes and the arrows between them, and underneath, groups and theirs. Then a disk whose points are stirred, and the one point that ends where it began: Brouwer’s theorem, with his portrait beside it. John Nash, with his portrait, turns the disk into a game.')
LOOK['cohomology']=('Cohomology','The impossible staircase and the ball that climbs it forever. The impossible triangle, taken apart. Beside it the portraits of Lionel Penrose and his son Roger, who published it together. Sensors, currencies and heights that agree side by side and not all the way round. Three famous formulas, and Stokes, turn into one. Then a surface that bends while its total curvature stays fixed.')
LOOK['why']=('Out in the world','A crystal with a current running round its edge, and a whole number behind it, with the portrait of David Thouless, who explained it with his colleagues. A cloud of points in which a torus slowly appears. Two knots, and the grids of numbers that tell them apart.')
LOOK['road']=('The road ahead','The mountain from the book’s front page. We climb it by its trail, one part after another: a light goes on for every chapter, and beside it appear the figures of that part. At the top, the star. Three threads of light show the three roads. Then the four ideas, side by side, each with a small picture and its formula.')
LOOK['close']=('Before we start','A single golden line finds its way round a torus: it stops, goes back, and tries again until it closes up. The torus is turned, stretched and taken apart. Then the numbers 0, 1, 2, 3, where the next video begins..')
S=[(a,*LOOK[a],L) for a,L in TK]; WHO=dict(M='Neo',A='Ellie')
P=[('Prelude','The question, and the language it is written in.','gold'),('Foundations','Sets, groups and linear algebra. Only what homology needs.','blue'),('Shapes','What stays the same when a space is stretched and bent.','teal'),('Homology','How algebra captures the shape of a space.','rose'),('Cohomology','From local measurements to the shape of the whole.','violet'),('The bigger picture','Why it all fits together, and where the road goes next.','green')]
INBOOK={1,2,3,4,5,'1.1',6}; SIGNED={1,2,3,4}   # numbers of the videos signed off as perfect
def E(x,q=False):
    x=re.sub(r"(?<=\w)'(?=\w)",'’',x); x=re.sub(r'"([^"]*)"',r'“\1”',x); return html.escape(x,False)
FACT=json.load(open('facts.json')); names=dict(re.findall(r"P\('([\w-]+)', ['\"]([^'\"]+)['\"]",open('/tmp/claude-0/s/522685247607/scratchpad/book-v1/src/lib/content/people.ts').read())); short={'al-khwarizmi':'Al-Khwarizmi','khayyam':'Khayyam','liu-hui':'Liu Hui','de-rham':'De Rham','vaughan-jones':'Vaughan Jones','elie-cartan':'Élie Cartan','cartan':'Henri Cartan','lionel-penrose':'Lionel Penrose','mac-lane':'Mac Lane','brouwer':'Brouwer'}
def who(v):
    P=[p for x in v['s'] for p in FACT[v['ch']]['P'].get(str(x),[])]+LOOKS[v['n']][1]; o=[]
    for p in P:
        if p not in o: o.append(p)
    return [short.get(p,names[p].split()[-1]) for p in o]
figs=lambda v:[f for x in v['s'] for f in FACT[v['ch']]['F'].get(str(x),[])]
data=[[v['n'],v['ch'],(f"{v['s'][0]}–{v['s'][-1]}" if len(v['s'])>1 and v['s']==list(range(v['s'][0],v['s'][-1]+1)) else ', '.join(map(str,v['s']))),int(v['short']),E(v['t']),E(v['q']),E(LOOKS[v['n']][0]),who(v),[f.split('.')[-1] for f in figs(v)]] for v in V]
gate=''.join(f'<li><b>{E(a)}</b><span>{E(b)}</span></li>' for a,b in GATE)
def say(L):
    o=''; last=''
    for q in L:
        o+='<p>'+(f'<b>{WHO[q[0]]}</b> ' if q[0]!=last else '')+E(q[1])+'</p>'; last=q[0]
        if len(q)>2 and q[2]>=1.5: o+='<p class="rest">a moment to think</p>'
    return o
script=''.join(f'<article><div><h3>{E(h)}</h3><p>{E(v)}</p></div><div class="say">{say(t)}</div></article>' for _,h,v,t in S)
rules=''.join(f'<section><h3>{E(h)}</h3><ul>'+''.join(f'<li>{E(x)}</li>' for x in ([L] if isinstance(L,str) else L))+'</ul></section>' for h,L in R)
book=''.join(f'<div class="fb"><h3>Video {n}: {E(t)} <span>{"in the book" if n in INBOOK else "goes in once the video is signed off"}</span></h3><ul>'+''.join(f'<li><small>{E(k)}</small><b>{E(a)}</b><span>{E(w)}</span><span class="at">{E(s)}</span></li>' for k,a,w,s,_ in L)+'</ul></div>' for n,t,L in B)
nw=sum(len(q[1].split()) for *_,L in S for q in L)
T=open('page/tpl.html').read()
for k,v in dict(DATA=json.dumps(data,ensure_ascii=False,separators=(',',':')),PARTS=json.dumps([[a,b,c] for a,b,c in P],ensure_ascii=False),CH=json.dumps({c:SEC[c]['t'] for c in SEC},ensure_ascii=False),SCRIPT=script,RULES=rules,GATE=gate,BOOK=book,N=str(len(V)),SH=str(sum(v['short'] for v in V)),WORDS=f'{nw:,}').items(): T=T.replace('{{'+k+'}}',v)
assert '{{' not in T; open('page/index.html','w').write(T); print(len(T))
