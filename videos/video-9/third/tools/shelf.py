# shelf.py missing | get DIR scene|scene-k … : what is still missing; brings pieces here
import os,sys,json,collections; A=sys.argv[1:]; os.environ['FILMQ']='film-v9c.json'; os.environ.setdefault('CLOUDST','cloud-v9c.json')
src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); sys.argv=['x']; exec('\n'.join(src[:i])); SC=json.load(open(Q['sc'])); HV=Q['pv']; P=[(n,k) for n,a,b in SC for k in range(-(-(round(b*30)-round(a*30))//HV.get(n,150)))]
if A[0]=='missing':
    H=call('GET',f"/list/{st['run']}").json(); c=collections.Counter(n for n,k in P if f'pv-{n}-{k:02d}.done' not in H); print(sum(c.values()),'missing:',dict(c))
else:
    os.makedirs(A[1],exist_ok=True); A=[a for a in A if a!='--new'] if '--new' not in A else A; H=call('GET',f"/list/{st['run']}").json(); W=[(n,k) for n,k in P if (n in A[2:] or f'{n}-{k}' in A[2:] or A[2]=='all') and f'pv-{n}-{k:02d}.done' in H and not (os.path.exists(f'{A[1]}/pv-{n}-{k:02d}.mkv') and '--new' not in A)]
    with cf.ThreadPoolExecutor(6) as ex: list(ex.map(lambda p:get(f'pv-{p[0]}-{p[1]:02d}.mkv',f'{A[1]}/pv-{p[0]}-{p[1]:02d}.mkv'),W))
    print(len(W),'pieces',sum(os.path.getsize(f'{A[1]}/pv-{n}-{k:02d}.mkv') for n,k in W)>>20,'MiB')
