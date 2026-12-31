# gen.py name size quality prompt : one picture from the image model → ep07/art/<name>.png
import sys,json,base64,subprocess
n,size,q,p=sys.argv[1:5]; b=dict(model='gpt-image-2.6-sunburst',prompt=p,size=size,quality=q,n=1,background=(sys.argv[5] if len(sys.argv)>5 else 'opaque'),output_format='png')
r=subprocess.run(['curl','-s','-m','420','https://api.openai.com/v1/images/generations','-H','content-type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
d=json.loads(r)
if 'data' not in d: print(n,str(d)[:400]); sys.exit(1)
open(f'/tmp/claude-0/s/522685247607/scratchpad/series/ep08/art/{n}.png','wb').write(base64.b64decode(d['data'][0]['b64_json'])); print(n,'ok')
