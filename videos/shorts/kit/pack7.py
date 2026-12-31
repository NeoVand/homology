# python3 kit/pack7.py : the shorts of film 7, numbered after the 39 of the first delivery, in two parts below 400 MB → pack/
import os,shutil,glob,subprocess
O='7-1 7-8 7-3 7-5 7-9 7-2 7-7 7-10 7-4 7-6 7-11'.split(); F=[]
for i,k in enumerate(O,40): f=glob.glob(f'upload/short-{k}-*.mp4'); assert len(f)==1; n=os.path.basename(f[0])[:-4]; F.append((f'{i} {n}',n,sum(os.path.getsize(f'upload/{n}{e}') for e in ('.mp4','-thumbnail.jpg','.txt'))))
c=min(range(1,len(F)),key=lambda c:max(sum(f[2] for f in F[:c]),sum(f[2] for f in F[c:])))
for k,p in enumerate((F[:c],F[c:]),1):
    n=f'Ergo Shorts film 7, {k} of 2'; shutil.rmtree('pack/'+n,ignore_errors=True)
    for d,m,_ in p:
        os.makedirs(f'pack/{n}/{d}'); [os.link(f'upload/{m}{e}',f'pack/{n}/{d}/{m}{e}') for e in ('.mp4','-thumbnail.jpg','.txt')]
    z=f'Ergo-Shorts-film-7-{k}-of-2.zip'; os.path.exists('pack/'+z) and os.remove('pack/'+z); subprocess.run(['zip','-0','-q','-r',z,n],cwd='pack',check=True); print(z,p[0][0],'…',p[-1][0],os.path.getsize('pack/'+z)>>20,'MB')
