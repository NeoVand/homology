exec(open('tri.py').read().split('for t in np.linspace')[0])
import itertools
def worst(y0,y1,x0,x1,row):
    w=9
    for t in np.linspace(-.45,2.4,120):
        tu=e((t+.45)/1.2);gx=e((t-x0)/(x1-x0));gy=e((t-y0)/(y1-y0));P=[]
        for i,q in enumerate(D):
            q=np.array(q)-S/2;c=q.mean(0);r=(1-tu)*TU[i]*np.pi/2;R=np.array([[np.cos(r),-np.sin(r)],[np.sin(r),np.cos(r)]]);P.append((q-c)@R.T+np.array([row[i]+(c[0]-row[i])*gx,c[1]*gy]))
        w=min(w,min(gap(P[i],P[j]) for i in range(4) for j in range(i)))
    return round(w,4)
for y0,y1,x0,x1 in [(.4,1.3,.9,2.1),(.3,1.2,1.0,2.2),(.3,1.1,1.1,2.3)]:
    print(y0,y1,x0,x1,worst(y0,y1,x0,x1,ROW),'swapped',worst(y0,y1,x0,x1,[-1.35,1.35,4.05,-4.05]))
