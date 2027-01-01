# python3 kit/pack7.py : the shorts of film 8, numbered 51 to 65, in parts below 400 MB → pack/
import os,shutil,glob,subprocess
O='8-1 8-2 8-3 8-10 8-4 8-14 8-5 8-9 8-12 8-6 8-8 8-13 8-7 8-11 8-15'.split(); F=[]
for i,k in enumerate(O,51): f=glob.glob(f'upload/short-{k}-*.mp4'); assert len(f)==1; n=os.path.basename(f[0])[:-4]; F.append((f'{i} {n}',n,sum(os.path.getsize(f'upload/{n}{e}') for e in ('.mp4','-thumbnail.jpg','.txt'))))
P=[[]]; T=0
W=sum(f[2] for f in F); K=-(-W//(330<<20))
for f in F:
    if T+f[2]/2>W/K*len(P) and len(P)<K: P.append([])
    P[-1].append(f); T+=f[2]
for k,p in enumerate(P,1):
    n=f'Ergo Shorts film 8, {k} of {K}'; shutil.rmtree('pack/'+n,ignore_errors=True)
    for d,m,_ in p:
        os.makedirs(f'pack/{n}/{d}'); [os.link(f'upload/{m}{e}',f'pack/{n}/{d}/{m}{e}') for e in ('.mp4','-thumbnail.jpg','.txt')]
    z=f'Ergo-Shorts-film-8-{k}-of-{K}.zip'; os.path.exists('pack/'+z) and os.remove('pack/'+z); subprocess.run(['zip','-0','-q','-r',z,n],cwd='pack',check=True); print(z,p[0][0],'…',p[-1][0],os.path.getsize('pack/'+z)>>20,'MB')
