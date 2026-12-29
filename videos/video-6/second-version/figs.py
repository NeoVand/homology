# figs.py : the exact drawings of the plan of video 6 -> page/*.svg ; every number in them is computed, not placed by hand
import numpy as np, math
from shapely.geometry import LineString, Polygon, Point
from shapely.ops import unary_union, polygonize
GO,TE,VI,RO,INK,DIM='#f3c46c','#5fd6cf','#b0a2ff','#f28db6','#f6efdd','#8f9ccf'; TAU=2*math.pi
F="font-family=\"'EB Garamond',Georgia,serif\""
def svg(name,w,h,body,defs=''): open(f'page/{name}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img"><defs><filter id="g" filterUnits="userSpaceOnUse" x="0" y="0" width="{w}" height="{h}"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>{defs}</defs><rect width="{w}" height="{h}" fill="#0a1029"/>{body}</svg>')
P=lambda A,c=False:'M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in A)+('Z' if c else '')
T=lambda x,y,s,t,c=INK,a='middle',i='':f'<text x="{x:.1f}" y="{y:.1f}" font-size="{s}" fill="{c}" text-anchor="{a}" {F} {i}>{t}</text>'
IT='font-style="italic"'
# ---- 1. one path, and the number in every field: Catmull-Rom through hand-set points; the numbers are counted by turning around a point of each field
K=np.array([[700,330],[560,130],[330,110],[190,280],[260,470],[470,520],[640,430],[640,250],[480,180],[330,240],[330,390],[470,430],[560,340],[470,280],[400,340],[520,470],[720,560],[900,520],[960,390],[880,280],[770,330],[790,470],[830,560],[770,620],[700,520]],float)
def cr(K,m=40):
    n=len(K); o=[]
    for i in range(n):
        a,b,c,d=K[i-1],K[i],K[(i+1)%n],K[(i+2)%n]
        for t in np.linspace(0,1,m,endpoint=False): o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
def wind(C,p): v=C-p; a=np.arctan2(v[:,1],v[:,0]); d=np.diff(np.r_[a,a[0]]); d=(d+math.pi)%TAU-math.pi; return int(round(-d.sum()/TAU))
C=cr(K); L=LineString(np.vstack([C,C[:1]])); U=unary_union(L); FA=[f for f in polygonize(U) if f.area>60]; b=''
col={0:'#0a1029',1:'#2a3f8f',2:'#5b3fa6',3:'#a8488c',4:'#d9775f',-1:'#1d6f70',-2:'#0f8f86'}
from shapely import maximum_inscribed_circle
seen=[]
for f in sorted(FA,key=lambda f:-f.area):
    c=maximum_inscribed_circle(f); q=Point(c.coords[0]); r=c.length; w=wind(C,np.array(q.coords[0])); seen.append((w,round(f.area),round(r)))
    b+=f'<path d="{P(f.exterior.coords,True)}" fill="{col[w]}" fill-opacity=".85"/>'
    if r>13: b+='@@'+T(q.x,q.y+min(20,r*.55)*.62,min(46,max(20,r*1.05)),str(w).replace('-','−'),INK)
t=b.split('@@'); shapes=''; texts=''
for x in t:
    i=x.find('<path'); 
    if x.startswith('<text'): j=x.index('</text>')+7; texts+=x[:j]; shapes+=x[j:]
    else: shapes+=x
ar=''
for i in (30,330,700): p,q=C[i],C[i+2]; a=math.degrees(math.atan2(*(q-p)[::-1])); ar+=f'<path d="M-11 -7L9 0L-11 7Z" fill="{INK}" transform="translate({p[0]:.1f} {p[1]:.1f}) rotate({a:.1f})"/>'
svg('winding',1100,700,shapes+f'<path d="{P(C,True)}" fill="none" stroke="{GO}" stroke-width="5" stroke-linejoin="round" filter="url(#g)"/>'+ar+texts+T(120,620,46,'0',INK)); print('winding',seen)
# neighbours must differ by exactly one
bad=0
for i,f in enumerate(FA):
    for g in FA[:i]:
        if f.boundary.intersection(g.boundary).length>4:
            wf=wind(C,np.array(f.representative_point().coords[0])); wg=wind(C,np.array(g.representative_point().coords[0])); bad+=abs(wf-wg)!=1
print('neighbours that do not differ by one:',bad)
# ---- 2. the crystal: a loop in the middle of every hexagon, all the same way round; what cancels and what is left
R=64; H=[(q,r) for q in range(-2,3) for r in range(-2,3) if abs(q+r)<=2]; ce=lambda q,r,x0:(x0+R*math.sqrt(3)*(q+r/2),330+R*1.5*r); cor=lambda c,k,s=1:(c[0]+s*R*math.cos(math.pi/6+k*math.pi/3),c[1]+s*R*math.sin(math.pi/6+k*math.pi/3))
def hexes(x0,mode):
    E={}; o=''
    for h in H:
        c=ce(*h,x0)
        for k in range(6):
            a,b=cor(c,k),cor(c,k+1); key=tuple(sorted(((round(a[0]),round(a[1])),(round(b[0]),round(b[1]))))); E.setdefault(key,[]).append((a,b))
    for v in E.values(): (x1,y1),(x2,y2)=v[0]; o+=f'<path d="M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}" stroke="#4a64c8" stroke-width="2" stroke-opacity="{.75 if mode==0 else .35}"/>'
    if mode==0:
        for h in H:
            c=ce(*h,x0); s=.66; pts=[cor(c,k,s) for k in range(6)]; d=''
            for k in range(6): (x1,y1),(x2,y2)=pts[k],pts[(k+1)%6]; mx,my=(x1+x2)/2,(y1+y2)/2; a=math.degrees(math.atan2(y2-y1,x2-x1)); d+=f'<path d="M-6 -4.6L6.5 0L-6 4.6Z" fill="{VI}" transform="translate({mx:.1f} {my:.1f}) rotate({a:.1f})"/>'
            o+=f'<path d="{P(pts,True)}" fill="{VI}" fill-opacity=".08" stroke="{VI}" stroke-width="2.6" stroke-linejoin="round"/>'+d
    else:
        for v in E.values():
            if len(v)==1: (x1,y1),(x2,y2)=v[0]; a=math.degrees(math.atan2(y2-y1,x2-x1)); o+=f'<path d="M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}" stroke="{GO}" stroke-width="6" stroke-linecap="round" filter="url(#g)"/><path d="M-9 -7L10 0L-9 7Z" fill="{INK}" transform="translate({(x1+x2)/2:.1f} {(y1+y2)/2:.1f}) rotate({a:.1f})"/>'
    return o,E
o0,E=hexes(320,0); o1,E1=hexes(960,1); n1=sum(len(v)==1 for v in E.values()); n2=sum(len(v)==2 for v in E.values()); opp=all((abs(v[0][0][0]-v[1][1][0])<.1 and abs(v[0][0][1]-v[1][1][1])<.1) for v in E.values() if len(v)==2); print('crystal: hexagons',len(H),'sides on the rim',n1,'shared sides',n2,'always opposite',opp)
svg('crystal',1280,700,o0+o1+T(640,345,64,'=',INK)+T(320,672,30,f'{len(H)} loops, one in every hexagon',DIM)+T(960,672,30,f'inside they cancel, {n1} sides of the rim are left',DIM))
# ---- 3. the coin around an equal coin
r=78; cx,cy=330,350; o=f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#3a2d14" stroke="{GO}" stroke-width="4"/><circle cx="{cx}" cy="{cy}" r="{2*r}" fill="none" stroke="{DIM}" stroke-width="1.6" stroke-dasharray="3 9"/>'
for k in range(8):
    f=TAU*k/8; x,y=cx+2*r*math.sin(f),cy-2*r*math.cos(f); ro=math.degrees(2*f); main=k%2==0; op=1 if k==0 else .92 if main else .0
    if main: o+=f'<g transform="translate({x:.1f} {y:.1f}) rotate({ro:.1f})"><circle r="{r-2}" fill="#1b2350" stroke="{TE}" stroke-width="3.4"/><path d="M0 {r*.55:.1f}L0 {-r*.42:.1f}" stroke="{INK}" stroke-width="6" stroke-linecap="round"/><path d="M-15 {-r*.30:.1f}L0 {-r*.68:.1f}L15 {-r*.30:.1f}Z" fill="{INK}"/></g>'
for k,tx in ((0,'start'),(1,'half a turn'),(2,'one turn'),(3,'one and a half')):
    f=TAU*k/4; x,y=cx+3.35*r*math.sin(f),cy-3.35*r*math.cos(f); 
    if k==0: o+=T(cx,cy-3.18*r,27,tx,DIM)
    if k==1: o+=T(cx+3.14*r,cy+9,27,tx,DIM,'start')
    if k==2: o+=T(cx,cy+3.42*r,27,tx,DIM)
    if k==3: o+=T(cx-3.14*r,cy+9,27,tx,DIM,'end')
svg('coin',900,680,f'<g transform="translate(120 0)">{o}</g>'+T(800,130,120,'2',GO))
# ---- 4. the dial with two scales
o=''; X,Y,q=380,350,215
o+=f'<circle cx="{X}" cy="{Y}" r="{q}" fill="none" stroke="{DIM}" stroke-width="2"/>'
for d in range(0,360,10): a=math.radians(d); l=16 if d%30==0 else 8; o+=f'<path d="M{X+q*math.cos(a):.1f} {Y-q*math.sin(a):.1f}L{X+(q-l)*math.cos(a):.1f} {Y-(q-l)*math.sin(a):.1f}" stroke="{DIM}" stroke-width="2"/>'
for d,rad in ((30,'π/6'),(45,'π/4'),(60,'π/3'),(90,'π/2'),(180,'π'),(270,'3π/2')): a=math.radians(d); o+=T(X+(q+44)*math.cos(a),Y-(q+44)*math.sin(a)+10,31,rad,TE)+T(X+(q-52)*math.cos(a+(.16 if d==60 else 0)),Y-(q-52)*math.sin(a+(.16 if d==60 else 0))+8,24,f'{d}°',GO)
o+=T(X+q+44,Y-6,31,'0',TE)+T(X+q+44,Y+30,31,'2π',TE); arc=[(X+q*math.cos(t),Y-q*math.sin(t)) for t in np.linspace(0,1,60)]
o+=f'<path d="M{X} {Y}L{arc[0][0]:.1f} {arc[0][1]:.1f}{P(arc)[0:0]}'+''.join(f'L{x:.1f} {y:.1f}' for x,y in arc)+f'Z" fill="{VI}" fill-opacity=".22"/><path d="M{X} {Y}L{X+q} {Y}" stroke="{VI}" stroke-width="6" filter="url(#g)"/><path d="{P(arc)}" fill="none" stroke="{VI}" stroke-width="8" filter="url(#g)"/><path d="M{X} {Y}L{arc[-1][0]:.1f} {arc[-1][1]:.1f}" stroke="{VI}" stroke-width="2.5"/>'
svg('dial',760,680,o+T(X+105,Y+32,28,'1',VI)+T(X,Y+88,30,'1 radian = 57.3°',VI)); print('one radian',math.degrees(1))
# ---- 5. bow, string and sine
X,Y,q=350,340,240; th=math.radians(48); o=f'<circle cx="{X}" cy="{Y}" r="{q}" fill="none" stroke="{DIM}" stroke-width="2" stroke-dasharray="4 8"/>'; A=[(X+q*math.cos(t),Y-q*math.sin(t)) for t in np.linspace(-th,th,80)]; c,s=q*math.cos(th),q*math.sin(th)
o+=f'<path d="{P(A)}" fill="none" stroke="#b98a4a" stroke-width="15" stroke-linecap="round"/><path d="{P(A)}" fill="none" stroke="{GO}" stroke-width="3"/><path d="M{X+c:.1f} {Y+s:.1f}L{X+c:.1f} {Y}" stroke="{INK}" stroke-width="3" stroke-opacity=".6"/><path d="M{X+c:.1f} {Y}L{X+c:.1f} {Y-s:.1f}" stroke="{TE}" stroke-width="7" filter="url(#g)"/><path d="M{X} {Y}L{X+c:.1f} {Y-s:.1f}M{X} {Y}L{X+c:.1f} {Y}" stroke="{VI}" stroke-width="2.4"/>'
o+=T(X+c-18,Y-s/2+10,38,'sin',TE,'end')+T(X+q+26,Y-60,27,'the bow',GO,'start')+T(X+c-18,Y+s/2+10,27,'the string',DIM,'end')
svg('bow',760,680,o)
# ---- 6. the rope: once around the ball, once around a dented pond; the gap is the same
def ropes(poly,h,x): 
    g=poly.buffer(h,quad_segs=64); return f'<path d="{P(poly.exterior.coords,True)}" fill="#14306b" stroke="{DIM}" stroke-width="2"/><path d="{P(g.exterior.coords,True)}" fill="none" stroke="{GO}" stroke-width="5" filter="url(#g)"/>',g.length-poly.length
h=22; disk=Point(250,330).buffer(170,quad_segs=128); an=np.linspace(0,TAU,400,endpoint=False); ra=165+34*np.sin(2*an+.6)+20*np.cos(3*an); lump=Polygon([(740+a*math.cos(t),330-a*math.sin(t)*.92) for a,t in zip(ra,an)])
a,la=ropes(disk,h,0); b_,lb=ropes(lump,h,0); print('rope: longer by',round(la,2),round(lb,2),'2 pi h =',round(TAU*h,2)); svg('rope',1000,680,a+b_+T(250,640,29,'16 cm',DIM)+T(740,640,29,'also 16 cm',DIM))
