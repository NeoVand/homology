# fsheet.py OUT step W cols scene|a-b … : sheets from the FILMED pieces (v9c/pv/*.mkv), one picture every `step` seconds, with the time of the film under it
import sys,json,subprocess,os,numpy as np; from concurrent.futures import ThreadPoolExecutor; from PIL import Image,ImageDraw
OUT,st,W,C=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); Q=json.load(open('film-v9c.json')); SC=json.load(open('ep9c/sc.json')); HV=Q['pv']; H=W*9//16; jobs=[]
for x in sys.argv[5:]:
    if x[0].isdigit(): a,b=map(float,x.split('-')); R=[(n,max(a,p),min(b,q)) for n,p,q in SC if p<b and q>a]
    else: R=[(n,p,q) for n,p,q in SC if n==x]
    for n,a,b in R:
        a0=next(p for m,p,_ in SC if m==n); pc=HV.get(n,150); t=a+.02
        while t<b: f=int(round((t-a0)*30)); jobs.append((n,t,f//pc,f%pc)); t+=st
def one(k):
    n,K=k; f=f'v9c/pv/pv-{n}-{K:02d}.mkv'; J=sorted((j[3],j[1]) for j in jobs if (j[0],j[2])==k); 
    if not os.path.exists(f): return [(t,n,None) for _,t in J]
    sel='+'.join(f'eq(n\\,{i})' for i,_ in J); r=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f"select='{sel}',scale={W}:{H}:flags=area",'-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout; A=np.frombuffer(r,'u1'); A=A[:len(A)//(W*H*3)*(W*H*3)].reshape(-1,H,W,3); return [(t,n,A[i] if i<len(A) else None) for i,(_,t) in enumerate(J)]
with ThreadPoolExecutor(4) as ex: P=sorted((x for L in ex.map(one,dict.fromkeys((j[0],j[2]) for j in jobs)) for x in L),key=lambda x:x[0])
R=-(-len(P)//C); S=Image.new('RGB',(C*(W+4),R*(H+18)),(24,26,44)); d=ImageDraw.Draw(S)
for i,(t,n,a) in enumerate(P):
    x,y=(i%C)*(W+4),(i//C)*(H+18)
    if a is not None: S.paste(Image.fromarray(a),(x,y))
    d.text((x+6,y+H+3),f'{n} {int(t//60)}:{t%60:04.1f} ({t:.1f})',fill=(170,180,210))
S.save(f'ep9c/look/{OUT}.jpg',quality=88); print(OUT,len(P),'pictures',S.size,'missing',sum(a is None for _,_,a in P))
