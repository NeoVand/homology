# heavy.py piece … : films single pieces and says how long each took
import os,sys
A=sys.argv[1:]; sys.argv=['x']; os.environ.update(FILMQ='film-v9.json',CLOUDST=os.environ.get('CLOUDST','cloud-v9-1.json'),QUIET='900'); src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
start('small',[job(m.rsplit('-',1)[0],int(m.rsplit('-',1)[1])) for m in A]); wait(A,lambda m:start('small',[job(m.rsplit('-',1)[0],int(m.rsplit('-',1)[1]))])); print('HEAVY',{m:st['sec'][m] for m in A})
