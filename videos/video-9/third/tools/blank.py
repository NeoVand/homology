# blank.py [scene …] : when is there nothing to see? Every filmed piece, 10 pictures a second, small; nothing = hardly any edge in the picture. Spans longer than 1.3 s, with what is being said
import sys,json,subprocess,os,numpy as np; from concurrent.futures import ThreadPoolExecutor
Q=json.load(open('film-v9c.json')); SC=json.load(open('ep9c/sc.json')); HV=Q['pv']; W=sys.argv[1:]; J=[(n,a,k) for n,a,b in SC if not W or n in W for k in range(-(-(round(b*30)-round(a*30))//HV.get(n,150)))]; w,h=320,180
def one(j):
    n,a,k=j; f=f'v9c/pv/pv-{n}-{k:02d}.mkv'
    if not os.path.exists(f): return []
    r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-threads','2','-i',f,'-vf',f'fps=10,scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout,'u1').reshape(-1,h,w).astype('f4')
    g=np.abs(np.diff(r,axis=2)).max((1,2)); return [(a+k*HV.get(n,150)/30+i/10,x) for i,x in enumerate(g)]
with ThreadPoolExecutor(4) as ex: P=sorted(x for L in ex.map(one,J) for x in L)
T=json.load(open('v9c/talk.json'))['turns']; ws=[(x[1],x[0]) for q in T for x in q['words']]; say=lambda a,b:' '.join(x for t,x in ws if a-.2<t<b+.2); a=None; tot=0
for (t,x),nx in zip(P,P[1:]+[(1e9,99)]):
    e=x<9
    if e and a is None: a=t
    if a is not None and (not e or nx[0]-t>.5):
        if t-a>1.3: n=next(n for n,p,q in SC if q>t-.05); print(f'{a:7.1f} {t-a:4.1f} s  {n:9} “{say(a,t)[:110]}”'); tot+=t-a
        a=None
print('together',round(tot,1),'s')
