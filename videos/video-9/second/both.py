# both.py [order] : what is missing on the two shelves (main run + the run on top). People pieces count only from the upper shelf. 'order' films what is missing (names: both.py order scene-k …)
import os,sys; os.environ['FILMQ']='film-v9b.json'; os.environ['CLOUDST']='cloud-v9q.json'
src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); A=sys.argv[1:]; sys.argv=['x']; exec('\n'.join(src[:i]))
main=json.load(open('cloud-v9b.json'))['run']; up=st['run']; L=lambda r:{n[5:-5] for n in call('GET',f'/list/{r}').json() if n.endswith('.done')}
W={'file','reading','opening','count','doubters','door','axioms','dream','london','doorm','yesno','endless','ask','verdict','doubter'}; R={'konig':range(11,19),'euler':[*range(5,18),*range(130,144)],'today':range(44,73)}
need_up={f'{n}-{k:02d}' for n,k in pieces() if n in W or k in R.get(n,())}; alln={f'{n}-{k:02d}' for n,k in pieces()}; a,b=L(main),L(up); mu=sorted(need_up-b); mm=sorted(alln-need_up-a-b)
if __name__=='__main__': print(f'upper shelf {len(need_up)-len(mu)} of {len(need_up)}, missing:',' '.join(mu)); print(f'main shelf {len(alln-need_up)-len(mm)} of {len(alln-need_up)}, missing:',' '.join(mm))
