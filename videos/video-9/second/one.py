# one.py piece … : fetches single pieces to v9b/pc
import sys; A=sys.argv[1:]; src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); exec('\n'.join(src[:i])); os.makedirs(EP+'/pc',exist_ok=True)
for a in A: n,k=a.rsplit('-',1); get(f'full-{n}-{int(k):02d}.mkv',f'{EP}/pc/full-{n}-{int(k):02d}.mkv')
