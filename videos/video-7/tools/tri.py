import math
S=[114,-87.5,28,-141.9,162.5,-22.8]; E=[120-21.3,-60-21.3,60-21.3,-120-21.3,180-21.3,-21.3]
P=lambda d:(math.cos(math.radians(d)),math.sin(math.radians(d)))
def meet(a,b,c,d):
    x=(b[0]-a[0],b[1]-a[1]);y=(d[0]-c[0],d[1]-c[1]);z=x[0]*y[1]-x[1]*y[0];s=((c[0]-a[0])*y[1]-(c[1]-a[1])*y[0])/z;return(a[0]+s*x[0],a[1]+s*x[1])
for k in range(11):
    x=k/10; D=[a+(b-a)*x for a,b in zip(S,E)]; p=[P(d) for d in D]; T=[meet(p[0],p[1],p[2],p[3]),meet(p[2],p[3],p[4],p[5]),meet(p[4],p[5],p[0],p[1])]
    A=sum(T[i][0]*T[(i+1)%3][1]-T[(i+1)%3][0]*T[i][1] for i in range(3))/2; print(x,round(A,5),[round(math.hypot(T[i][0]-T[(i+1)%3][0],T[i][1]-T[(i+1)%3][1]),3) for i in range(3)])
