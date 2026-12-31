# waits for the pieces that are already being filmed, without starting them a second time; long patience, because the pond takes up to half an hour a piece
import os,sys; sys.path.insert(0,'.'); sys.argv=['cloud.py','ping']
import cloud as c
H=c.call('GET',f"/list/{c.st['run']}").json(); J=[p for p in c.pieces() if f'full-{p[0]}-{p[1]:02d}.done' not in H]
def go(m): n,k=m.rsplit('-',1); c.start('small',[c.job(n,int(k))])
N=[f'{n}-{k}' for n,k in J]; miss=[n for n in N if n not in c.st['calls']]; print(len(J),'to wait for,',len(miss),'not started',flush=True)
for n in miss: go(n)
c.wait(N,go); print('FILM4KDONE',flush=True)
