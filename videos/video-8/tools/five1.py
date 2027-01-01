import os,sys,subprocess,json
sys.argv=['x']; os.environ.update(FILMQ='film-v8t.json',CLOUDST='cloud-v8-t5.json'); src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
os.makedirs('v8/t5',exist_ok=True)
for i in range(6,12): get(f'full-five-{i:02d}.mkv',f'v8/t5/{i:02d}.mkv')
get('full-five-06.done','v8/t5/done'); print(open('v8/t5/done').read()[:200])
open('v8/t5/l.txt','w').write(''.join(f"file '{i:02d}.mkv'\n" for i in range(6,12)))
