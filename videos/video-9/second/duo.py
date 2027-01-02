# duo.py : one machine, one or two browsers side by side: how many cores does it use, how long does it take?
import sys; src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); exec('\n'.join(src[:i]))
def multi(name,ps):
    j=job(*ps[0]); pre=j['cmd'][:j['cmd'].index(f'rm -f {EP}/vseg/*.lock')]; run=' '.join(f'(PIECE={n}-{k} NW=1 node vr2c.mjs full {n}; echo DONE {n}-{k} $(date +%s)) &' for n,k in ps)
    return {'name':name,'cmd':'date +%s; '+pre+f'rm -rf {EP}/vseg; mkdir -p {EP}/vseg; echo START $(date +%s) cores $(nproc); cat /sys/fs/cgroup/cpu.max; head -1 /sys/fs/cgroup/cpu.stat; {run} wait; head -1 /sys/fs/cgroup/cpu.stat; echo MEM $(cat /sys/fs/cgroup/memory.peak 2>/dev/null); ls {EP}/vseg','out':[]}
T={'s-count':[('count',83)],'s-flood':[('flood',97)],'s-konig':[('konig',29)],'s-lan':[('lanterns',91)],'s-dream':[('dream',20)],'d-flood':[('flood',98),('flood',99)],'d-konig':[('konig',30),('konig',31)],'t-dream':[('dream',21),('dream',22),('dream',23)],'t-count':[('count',84),('count',85),('count',86)]}
start('small',[multi(n,p) for n,p in T.items()]); left=set(T); t0=time.time()
while left and time.time()-t0<1700:
    r=call('POST','/poll',json={'ids':[st['calls'][n] for n in left]}).json()
    for n in list(left):
        x=r.get(st['calls'][n])
        if x: left.discard(n); print('==',n,x.get('seconds'),x['code'],'\n',x['log'][-420:],flush=True)
    time.sleep(8)
