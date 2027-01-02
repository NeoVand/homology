# alive.py STATE.json : which orders of this state are still open, which came back without their pieces
import sys,os; os.environ['FILMQ']='film-v9b.json'; os.environ['CLOUDST']=sys.argv[1]; A=sys.argv[1:]; src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); exec('\n'.join(src[:i]))
C=st['calls']; I=list(C.items()); o=[]; bad=[]
for k in range(0,len(I),40):
    r=call('POST','/poll',json={'ids':[v for _,v in I[k:k+40]]}).json()
    for n,v in I[k:k+40]:
        x=r.get(v)
        if x is None: o.append(n)
        elif x['code']!=0 or not x['files']: bad.append((n,x['code'],x['log'][-120:].replace('\n',' ')))
print('open:',*o); print('came back empty:',*[b[0] for b in bad]); print(*[b for b in bad[:3]],sep='\n')
