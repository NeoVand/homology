# look4k.py [loop] [scene …] : fetches every scene that is filmed whole, checks every picture (cm.py), keeps the result and a sheet (one picture per second), deletes the pieces again. loop: goes on until the film is complete
import sys,io,contextlib; A=sys.argv[1:]; LOOP='loop' in A; A=[a for a in A if a!='loop']; src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); exec('\n'.join(src[:i]))
os.makedirs(EP+'/mo',exist_ok=True); os.makedirs(EP+'/pc',exist_ok=True); PY='../pyv/bin/python'; idle=0
def one(n,K,H):
    L=[os.path.abspath(f'{EP}/pc/full-{n}-{k:02d}.mkv') for k in K]; pr=subprocess.Popen([PY,'cm.py',n,EP+'/mo',*L],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,env={**os.environ,'EAT':'1'})
    for f in L:
        while sum(os.path.exists(x) for x in L)>=4 and pr.poll() is None: time.sleep(.5)
        if pr.poll() is not None: break
        with contextlib.redirect_stdout(io.StringIO()): get(os.path.basename(f),f)
    a,b=pr.communicate(); print((a.strip().split('\n') or ['?'])[-1] if pr.returncode==0 else 'FAILED '+n+b[-300:],flush=True)
while True:
    try: H=call('GET',f"/list/{st['run']}").json()
    except Exception as e: print('list',str(e)[:80]); time.sleep(30); continue
    D={}
    for n,k in pieces(): D.setdefault(n,[]).append(k)
    W=[n for n,K in D.items() if all(f'full-{n}-{k:02d}.done' in H for k in K) and (n in A if A else not os.path.exists(f'{EP}/mo/mo-{n}.json'))]
    for n in W:
        try: one(n,D[n],H)
        except Exception as e: print('again later',n,str(e)[:120],flush=True)
    done=sum(f'full-{n}-{k:02d}.done' in H for n,K in D.items() for k in K); print(time.strftime('%H:%M'),done,'pieces filmed',flush=True)
    if not LOOP or all(os.path.exists(f'{EP}/mo/mo-{n}.json') for n in D): break
    time.sleep(40)
