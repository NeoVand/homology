import os,sys,json
os.environ.update(FILMQ='film-v7.json',CLOUDST='cloud-v7-4k.json')
src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); sys.argv=['x']; exec('\n'.join(src[:k]))
P=['promise-1','hundred-2']; r=call('POST','/poll',json={'ids':[st['calls'][n] for n in P]}).json()
for n in P:
    x=r.get(st['calls'][n]); print(n,None if x is None else (x['code'],x.get('seconds'),x['files'],x['log'][-300:]))
H=call('GET',f"/list/{st['run']}").json(); print([ (f,H[f]) for f in H if f.startswith('full-promise-0') or f.startswith('full-hundred-0')])
