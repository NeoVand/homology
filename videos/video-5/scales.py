# raw grays of the 72 portraits at ten scales, the nearest neighbour of Descartes at every scale, the pictures for the film, and the layout that melts 784 squares into one
import json, numpy as np
from PIL import Image
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/'; G=json.load(open(R+'src/routes/v4/gal.json')); K=[k for k in G['keys'] if k not in('garfield','archimedes','cicero','fourier')]; print(len(K))
def load(k):
    im=Image.open(R+f'static/portraits/{k}.webp').convert('L').resize((640,640),Image.LANCZOS); p=.82; a=int((.5-p/2)*640); h=int(p*640); t=int(.06*640); return im.crop((a,t,a+h,t+h))
N=[1,2,4,7,14,28,56,112,224,448]; I={k:load(k) for k in K}; A={k:{n:np.asarray(I[k].convert('F').resize((n,n),Image.BOX))/255 for n in N} for k in K}
near={}
for n in N:
    d=sorted((float(np.sqrt(((A['descartes'][n]-A[k][n])**2).sum())),k) for k in K if k!='descartes'); near[n]=[(k,round(x,4)) for x,k in d[:3]]; print(n,near[n],'leibniz',round(float(np.sqrt(((A['descartes'][n]-A['leibniz'][n])**2).sum())),4))
m1={k:round(float(A[k][1][0,0]),4) for k in K}; print(sorted(m1.items(),key=lambda x:x[1])[:4],sorted(m1.items(),key=lambda x:x[1])[-4:], m1['descartes'],m1['peter-tait'] if 'peter-tait' in m1 else [k for k in K if 'tait' in k])
json.dump({'N':N,'keys':K,'near':near,'one':m1,'D':[round(float(x),4) for x in A['descartes'][28].ravel()],'L':[round(float(x),4) for x in A['leibniz'][28].ravel()],'leib':{n:round(float(np.sqrt(((A['descartes'][n]-A['leibniz'][n])**2).sum())),3) for n in N}},open(R+'src/routes/v5/scales.json','w'))
# --- distances at 28, melt, pictures
J=json.load(open(R+'src/routes/v5/scales.json')); D28={k:float(np.sqrt(((A['descartes'][28]-A[k][28])**2).sum())) for k in K}; J['d28']={k:round(v,4) for k,v in D28.items()}
d=[float(v) for v in np.abs(A['descartes'][28]-A['leibniz'][28]).ravel()]; side=float(np.sqrt(sum(v*v for v in d))); idx=[int(i) for i in np.argsort([-v for v in d]) if d[i]>1e-4]; rect=[[0,0,0,0] for _ in d]
# squarified: rows along the shorter side
def worst(row,w): s=sum(row); return max(w*w*max(row)/s**2, s*s/(w*w*min(row)))
x=y=0.; W=H=side; q=idx[:]
while q:
    w=min(W,H); row=[q[0]]; 
    while len(row)<len(q) and worst([d[i]**2 for i in row+[q[len(row)]]],w)<=worst([d[i]**2 for i in row],w): row.append(q[len(row)])
    s=sum(d[i]**2 for i in row); t=s/w; p=0.
    for i in row:
        l=d[i]**2/t
        rect[i]=[x,y+p,t,l] if W>=H else [x+p,y,l,t]
        p+=l
    if W>=H: x+=t; W-=t
    else: y+=t; H-=t
    q=q[len(row):]
print('side',side,'check area',sum(r[2]*r[3] for r in rect), 'smallest', min(min(r[2],r[3]) for r in rect if r[2]>0))
json.dump({'side':side,'r':[[round(r[0]-side/2,4),round(r[1]-side/2,4),round(r[2],4),round(r[3],4)] for r in rect]},open(R+'src/routes/v5/melt.json','w'))
L=[28,14,7,4,2,1]; o=Image.new('L',(12*28,6*56)); y0=0
for n in L:
    for j,k in enumerate(K): o.paste(Image.fromarray(np.round(A[k][n]*255).astype('uint8')) if n in N else None,((j%12)*n,y0+(j//12)*n))
    y0+=6*n
o.save(R+'static/v5/wall.png')
PP=['descartes','leibniz','tait','seifert','kepler','vietoris']; o=Image.new('L',(448*6,896))
for j,k in enumerate(PP):
    y0=0
    for n in N[::-1]: o.paste(Image.fromarray(np.round(A[k][n]*255).astype('uint8')),(448*j,y0)); y0+=n
o.save(R+'static/v5/mips.png'); J['P']=PP
a,l=A['descartes'][28].ravel(),A['leibniz'][28].ravel()
eq=sorted([(abs(a[i]-l[i]),i,round(float(a[i]),2),round(float(l[i]),2)) for i in range(784) if min(a[i],l[i])>.32])[:6]; di=sorted([(-(a[i]-l[i]),i,round(float(a[i]),2),round(float(l[i]),2)) for i in range(784)])[:6]
print('equal',[(i,i//28,i%28,x,y) for _,i,x,y in eq]); print('apart',[(i,i//28,i%28,x,y) for _,i,x,y in di]); print(sorted(J['d28'].items(),key=lambda x:x[1])[:5],sorted(J['d28'].items(),key=lambda x:x[1])[-3:])
json.dump(J,open(R+'src/routes/v5/scales.json','w'))
