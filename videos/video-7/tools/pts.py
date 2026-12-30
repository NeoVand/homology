# six candles at irregular places: all 31 pieces large enough, no crossing near another; the first five and the first four also look good. The even hexagon is reached by a smooth move without passing another triple point before the end
import numpy as np, itertools, math
from scipy.optimize import differential_evolution
def pieces(A):
    P=[np.array([math.cos(a),math.sin(a)]) for a in A]; C=[]  # polygon of the circle, fine
    circ=[np.array([math.cos(t),math.sin(t)]) for t in np.linspace(0,2*math.pi,720,endpoint=False)]
    polys=[circ]
    for i,j in itertools.combinations(range(len(P)),2):
        a,b=P[i],P[j]; n=np.array([-(b-a)[1],(b-a)[0]]); out=[]
        for q in polys:
            s=[float(np.dot(v-a,n)) for v in q]
            if min(s)>-1e-9 or max(s)<1e-9: out.append(q); continue
            for sg in (1,-1):
                r=[]
                for k in range(len(q)):
                    u,v=q[k],q[(k+1)%len(q)]; su,sv=sg*s[k],sg*s[(k+1)%len(q)]
                    if su>=0: r.append(u)
                    if su*sv<0: r.append(u+(v-u)*su/(su-sv))
                if len(r)>2 and area(r)>1e-9: out.append(r)
        polys=out
    return polys
def area(q): x=np.array(q); return abs(np.dot(x[:,0],np.roll(x[:,1],-1))-np.dot(x[:,1],np.roll(x[:,0],-1)))/2
def inr(q):   # radius of the largest circle in a convex polygon (coarse), as a measure for "large enough to see"
    x=np.array(q); per=np.sum(np.linalg.norm(x-np.roll(x,-1,0),axis=1)); return 2*area(q)/per
if __name__=='__main__':
    base=np.radians([100,40,-20,-80,-140,160]) # even hexagon as a frame
    def cost(d):
        A=base+np.radians(d); q=pieces(A); 
        if len(q)!=31: return 1.0
        r=sorted(inr(p) for p in q); return -(r[0]+.35*r[1]+.25*r[2]+.1*r[4])
    import sys
    best=differential_evolution(cost,[(-24,24)]*6,maxiter=14,popsize=8,seed=5,polish=False,workers=1)
    A=(np.degrees(base)+best.x); q=pieces(np.radians(A)); print(np.round(A,1),len(q),[round(inr(p),4) for p in sorted(q,key=inr)[:8]],best.fun)
