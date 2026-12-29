import numpy as np, itertools
from scipy.optimize import linear_sum_assignment
F=lambda x,y: np.array([x-2,y-1.5])
S=[F(k%4+.5,-.5-k//4) for k in range(16)]+[F(4.5+k%3,2.5-k//3) for k in range(9)]
Q=[F((4*(i+.5)-3*(j+.5))/5,(3*(i+.5)+4*(j+.5))/5) for j in range(5) for i in range(5)]
S=np.array(S);Q=np.array(Q)
C=((S[:,None]-Q[None])**2).sum(-1); r,c=linear_sum_assignment(C)
al=np.arctan2(3,4)
def corners(p,a,s):
    q=np.array([[-1,-1],[1,-1],[1,1],[-1,1]])*s/2; R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]); return p+q@R.T
def ov(A,B):
    for X in (A,B):
        for i in range(2):
            n=X[(i+1)%4]-X[i]; n/=np.linalg.norm(n); a=A@n;b=B@n
            if a.max()<=b.min()+1e-3 or b.max()<=a.min()+1e-3: return False
    return True
E5=lambda z:z*z*z*(z*(6*z-15)+10)
def run(D,delay,smin,dz=.9):
    T=np.linspace(0,delay.max()+D,140); bad=0; mx=0
    for t in T:
        z=np.clip((t-delay)/D,0,1); e=E5(z); P=S+(Q[c]-S)*e[:,None]; s=dz*(1-(1-smin)*np.sin(np.pi*e)**.8)
        for i in range(25):
            for j in range(i):
                if np.hypot(*(P[i]-P[j]))<1.3 and ov(corners(P[i],al*e[i],s[i]),corners(P[j],al*e[j],s[j])): bad+=1
    return bad
d=np.linalg.norm(S-Q[c],axis=1)
print('map',c.tolist()); 
order_src=np.linalg.norm(S-F(-.5,5),axis=1); order_src=(order_src-order_src.min())/np.ptp(order_src)
for D in (1.8,2.4):
    for w in (0,.4,.8,1.2):
        for s in (1,.8,.7,.6,.5): print(D,w,s,run(D,order_src*w,s),end=' | ')
        print()
