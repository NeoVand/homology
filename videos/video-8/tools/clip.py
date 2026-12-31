# clip.py out.mp4 scene… : the finished pieces of some scenes from the shelf as one small 1080p clip, with the film's sound
import os,sys,json,subprocess
O,*W=sys.argv[1:]; sys.argv=['x']; os.environ.update(FILMQ='film-v8.json',CLOUDST='cloud-v8-4k.json'); src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
have=call('GET',f"/list/{st['run']}").json(); print([ (n,[h for h in sorted(have) if h.startswith(f'full-{n}-') and h.endswith('.done')]) for n in W]); print([ (h,have[h]) for h in sorted(have) if h.startswith(f'full-{W[0]}-')][:4])
