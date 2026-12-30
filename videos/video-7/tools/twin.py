# twin.py piece … : a second machine films the same piece, because the first one doesn't answer; whichever is ready first counts
import os,sys,json,shutil
P=sys.argv[1:]; shutil.copy('cloud-v7-4k.json','cloud-v7-t.json'); os.environ.update(FILMQ='film-v7.json',CLOUDST='cloud-v7-t.json')
src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
J=lambda m:start('small',[job(m.rsplit('-',1)[0],int(m.rsplit('-',1)[1]))])
for p in P: J(p)
wait(P,J); print('TWINS',flush=True)
