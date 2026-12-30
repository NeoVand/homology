# havelist.py : how many pieces of every scene of the draft are on the shelf already
import sys
src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__") or l.startswith('c=')); exec('\n'.join(src[:k]))
H=call('GET',f"/list/{st['run']}").json(); D={}
for n,k in pieces():
    a=D.setdefault(n,[0,0]); a[1]+=1; a[0]+=f'mid-{n}-{k:02d}.done' in H
print(sum(a for a,_ in D.values()),'of',sum(b for _,b in D.values())); print(' '.join(f'{n}:{a}/{b}' for n,(a,b) in D.items()))
