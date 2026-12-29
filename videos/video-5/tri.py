# do the four triangles ever touch while they turn and close to the frame?
import numpy as np
a,b=1.4,2.0;S=a+b;ROW=[-4.05,4.05,1.35,-1.35];TU=[0,-1,-2,1]
D=[[(0,0),(a,0),(0,b)],[(S,0),(S,a),(a,0)],[(S,S),(b,S),(S,a)],[(0,S),(0,b),(b,S)]]
e=lambda x:(lambda x:x*x*(3-2*x))(np.clip(x,0,1))
def gap(A,B):
    g=-9
    for X in(A,B):
        for i in range(3):
            d=X[(i+1)%3]-X[i];n=np.array([d[1],-d[0]])/np.linalg.norm(d);p=A@n;q=B@n;g=max(g,q.min()-p.max(),p.min()-q.max())
    return g
for t in np.linspace(-.45,2,99):
    tu=e((t+.45)/1.2);go=e((t-.55)/1.45);P=[]
    for i,q in enumerate(D):
        q=np.array(q)-S/2;c=q.mean(0);r=(1-tu)*TU[i]*np.pi/2;R=np.array([[np.cos(r),-np.sin(r)],[np.sin(r),np.cos(r)]]);P.append((q-c)@R.T+np.array([ROW[i]+(c[0]-ROW[i])*go,c[1]*go]))
    m=min((gap(P[i],P[j]),i,j) for i in range(4) for j in range(i))
    if m[0]<.05: print(round(t,2),round(m[0],3),m[1:],end=' | ')
