# waits for the parts of a join that is already running (state cloud-4k5b.json); a part that fails is only named
import sys,time; sys.argv=['cloud.py','none']; src=open('cloud.py').read(); exec(src[:src.index("\nif __name__")])
L=[k for k in range(1,41) if k not in (25,26)]; I={k:st['calls'][f'part-{k}'] for k in L}; bad=[]
while L:
    r=call('POST','/poll',json={'ids':[I[k] for k in L]}).json()
    for k in list(L):
        x=r.get(I[k])
        if x is None: continue
        L.remove(k)
        if x['code']: bad.append(k); print('FAILED part',k,x['log'][-300:],flush=True)
    print(38-len(L),'of 38',flush=True); time.sleep(8)
print('REST',*bad)
