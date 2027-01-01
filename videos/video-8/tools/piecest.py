# pieces.py piece … : packs the studio as it is now, keeps the shelf, and films only these single pieces again (state file in CLOUDST)
import os,sys
A=sys.argv[1:]; sys.argv=['x']; os.environ.setdefault('FILMQ','film-v8t.json'); src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
pack(True); D=lambda m:job(m.rsplit('-',1)[0],int(m.rsplit('-',1)[1])); start('small',[D(m) for m in A]); wait(A,lambda m:start('small',[D(m)])); print('PIECES READY',{m:st['sec'].get(m) for m in A})
