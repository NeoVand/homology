# gif.py name size frames ms prompt [quality] : a multi-frame picture from the image model → name.gif
import sys,json,base64,subprocess,time
n,size,fr,ms,p=sys.argv[1:6]; q=sys.argv[6] if len(sys.argv)>6 else 'high'
b=dict(model='gpt-image-2.6-sunburst',prompt=p,size=size,quality=q,n=1,output_format='gif',background='transparent',frame_count=int(fr),frame_duration_ms=int(ms)); t=time.time()
r=subprocess.run(['curl','-sS','-m','540','https://api.openai.com/v1/images/generations','-H','content-type: application/json','-d',json.dumps(b)],capture_output=True,text=True).stdout
d=json.loads(r or '{}')
if 'data' not in d: print(n,json.dumps(d)[:700]); sys.exit(1)
open(n+'.gif','wb').write(base64.b64decode(d['data'][0]['b64_json'])); print(n,'ok',round(time.time()-t),'s',{k:v for k,v in d.items() if k!='data'})
