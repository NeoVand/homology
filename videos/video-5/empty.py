# empty.py [scene …] : stretches in which there is (almost) nothing to see, over the joins of the scenes, with the words spoken meanwhile
import json,subprocess,sys,numpy as np,concurrent.futures as cf
SC=json.load(open('ep05/scenes.json')); W=sorted([w for q in json.load(open('../film/v1/src/routes/v5/talk.json'))['turns'] for w in q['words']],key=lambda w:w[1]); N=sys.argv[1:]
def one(x):
    n,a,b=x; r=subprocess.run(['nice','ffmpeg','-v','error','-i',f'v5/dr/{n}.mp4','-vf','fps=10,scale=320:180:flags=area,format=gray','-threads','1','-f','rawvideo','-'],capture_output=True).stdout
    F=np.frombuffer(r,np.uint8).reshape(-1,180,320).astype(float); out=[]
    for i,f in enumerate(F):
        g=f[4:-4,4:-4]; d=np.abs(g-np.median(g.reshape(43,4,39,8).transpose(0,2,1,3).reshape(43,39,-1),axis=2).repeat(4,0).repeat(8,1)); out.append((round(a+i/10,1),n,float((np.maximum(g-26,0)>8).mean()*100),float(d.max())))
    return out
with cf.ThreadPoolExecutor(3) as ex: R=sorted(sum(ex.map(one,[s for s in SC if not N or s[0] in N]),[]))
B={}
for t,n,p,m in R: k=round(t,1); B[k]=max(B.get(k,(0,'',0))[0],p),n,m
T=sorted(B); i=0
while i<len(T):
    if B[T[i]][0]<0.05:
        j=i
        while j+1<len(T) and B[T[j+1]][0]<0.05: j+=1
        L=T[j]-T[i]+.1; w=' '.join(x[0] for x in W if x[2]>T[i] and x[1]<T[j]+.1)
        if L>=.6: print(f'{T[i]:7.1f}  {L:4.1f} s  {B[T[i]][1]:9} {B[T[j]][1]:9} | {w}')
        i=j+1
    else: i+=1
