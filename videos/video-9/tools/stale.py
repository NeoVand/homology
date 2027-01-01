# stale.py scene … : takes the old pieces of these scenes off the shelf (their length has changed), then lists what is left of them
import os,sys
A=sys.argv[1:]; sys.argv=['x']; src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
start('small',[{'name':'stale','cmd':'mkdir -p series/v9; rm -f '+' '.join(f'$RUN/full-{n}-[0-9][0-9].*' for n in A)+'; echo ok > series/v9/stale.txt','out':['series/v9/stale.txt']}]); wait(['stale']); H=call('GET',f"/list/{st['run']}").json(); print('left of them:',[x for x in H if any(x.startswith(f'full-{n}-') for n in A)][:8])
