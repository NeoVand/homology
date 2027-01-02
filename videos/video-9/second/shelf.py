# shelf.py : which pieces of every scene lie on the cloud's shelf already (draft: mid-, film: full-). usage: FILMQ=… CLOUDST=… python3 ep9b/shelf.py mid|full
import sys,re
k=sys.argv[1]; src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); exec('\n'.join(src[:i])); have=call('GET',f"/list/{st['run']}").json(); D={}
for n,i in pieces(): D.setdefault(n,[0,[]]); (D[n].__setitem__(0,D[n][0]+1) if f'{k}-{n}-{i:02d}.done' in have else D[n][1].append(i))
print('whole:',*[n for n,(a,m) in D.items() if not m]); print('missing:',{n:m for n,(a,m) in D.items() if m})
