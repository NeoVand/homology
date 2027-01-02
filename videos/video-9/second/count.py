# count.py : how much of the film lies on the shelf
src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); exec('\n'.join(src[:i]))
H=call('GET',f"/list/{st['run']}").json(); D={}
for n,k in pieces(): D.setdefault(n,[0,0]); D[n][1]+=1; D[n][0]+=f'full-{n}-{k:02d}.done' in H
print(sum(a for a,b in D.values()),'of',sum(b for a,b in D.values()),'| open:',' '.join(f'{n} {a}/{b}' for n,(a,b) in D.items() if a<b))
