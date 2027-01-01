# the facts of the new film, computed
from math import isqrt, comb
from itertools import permutations, product
# 1. 991 n^2 + 1: first square
def pell(D):
    a0=isqrt(D); m,d,a=0,1,a0; h1,h=1,a0; k1,k=0,1
    while h*h-D*k*k!=1:
        m=d*a-m; d=(D-m*m)//d; a=(a0+m)//d; h1,h=h,a*h+h1; k1,k=k,a*k+k1
    return h,k
x,y=pell(991); print('991:',y,len(str(y)),'check',x*x-991*y*y==1,'seconds since big bang*1e9',13.8e9*3.156e7*1e9,'ratio',y/(13.8e9*3.156e7*1e9))
# 2. Koenigsberg: bridges between A Kneiphof, B south, C north, D east
def trails(E):
    n=len(E); best=0; cnt=0; full=0
    def go(v,used,l):
        nonlocal best,cnt,full
        ext=False
        for i,(a,b) in enumerate(E):
            if used>>i&1: continue
            if a==v or b==v: ext=True; go(b if a==v else a,used|1<<i,l+1)
        if not ext: cnt+=1; best=max(best,l); full+=(l==n)
    for v in {x for e in E for x in e}: go(v,0,0)
    return cnt,best,full
K=[('A','B'),('A','B'),('A','C'),('A','C'),('A','D'),('B','D'),('C','D')]
print('Koenigsberg: all walks until stuck, longest, complete:',trails(K)); 
for name,drop in (('today (5 bridges)',None),):
    # today: two destroyed (Kraemer A-C? Schmiede A-C) -> remaining: A-B twice? see map
    for E in ([('A','B'),('A','B'),('A','D'),('B','D'),('C','D')],[('A','B'),('A','C'),('A','D'),('B','D'),('C','D')],[('A','B'),('A','C'),('A','B'),('A','C'),('A','D')]):
        from collections import Counter
        print(E,dict(Counter(x for e in E for x in e)),trails(E))
# 3. Euclid's machine
def spf(n):
    i=2
    while i*i<=n:
        if n%i==0: return i
        i+=1
    return n
L=[2]
for _ in range(7):
    p=1
    for q in L: p*=q
    L.append(spf(p+1)) if p+1<10**15 else None
print('Euclid from 2:',L)
for S in ([2,3,5],[2,3,5,7],[2,3,5,7,11],[2,3,5,7,11,13],[3,5],[7,11]):
    p=1
    for q in S: p*=q
    print(S,p+1,spf(p+1),(p+1)//spf(p+1))
# 4. Chomp: does the first player win every board up to 7x7? and the winning first bites for 3x4 (chocolate)
from functools import lru_cache
@lru_cache(None)
def win(s): # s: row lengths, non increasing; poison is the last square (0,0); who must move; eat -> lose
    for r in range(len(s)):
        for c in range(s[r]):
            if (r,c)==(0,0): continue
            t=tuple(min(x,c) if i>=r else x for i,x in enumerate(s)); t=tuple(x for x in t if x)
            if not win(t): return True
    return False
def first(a,b): return [(r,c) for r in range(a) for c in range(b) if (r,c)!=(0,0) and not win(tuple(x for x in (min(b,c) if i>=r else b for i in range(a)) if x))]
print('Chomp first player wins all up to 5x7:',all(win((b,)*a) for a in range(1,6) for b in range(1,8) if a*b>1)); print({(a,b):first(a,b) for a,b in ((3,4),(4,5),(4,6),(3,7),(5,6))})
print('balls: 20 rounds 1 in',2**20,'; 50 rounds',2**50)
