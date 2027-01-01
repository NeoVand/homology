# edit.py name size quality prompt ref.png [ref2.png …] : a new picture that keeps the things of the reference pictures
import sys,json,base64,subprocess
n,size,q,p=sys.argv[1:5]; A='/tmp/claude-0/s/522685247607/scratchpad/series/ep9b/art/'; c=['curl','-s','-m','420','https://api.openai.com/v1/images/edits']
for k,v in dict(model='gpt-image-2.6-sunburst',size=size,quality=q,n='1',output_format='png',prompt=p).items(): c+=['--form-string',f'{k}={v}']
for f in sys.argv[5:]: c+=['-F',f'image[]=@{A}{f};type=image/png']
r=subprocess.run(c,capture_output=True,text=True).stdout
try: d=json.loads(r)
except Exception: print(n,'no json',r[:300]); sys.exit(1)
if 'data' not in d: print(n,str(d)[:400]); sys.exit(1)
open(A+n+'.png','wb').write(base64.b64decode(d['data'][0]['b64_json'])); print(n,'ok')
