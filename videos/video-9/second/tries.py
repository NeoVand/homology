# tries.py piece … : films these pieces in the cloud at once and says how long each took (per picture, without the start of the browser it is a little less)
import sys; A=sys.argv[1:]; src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); exec('\n'.join(src[:i]))
S=[a.rsplit('-',1) for a in A]; start('small',[job(n,int(k)) for n,k in S]); wait(A)
for a in A: print(a,st['sec'][a])
