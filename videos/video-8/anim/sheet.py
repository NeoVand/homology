# sheet.py from out size prompt : a sheet of poses, drawn from one of our own pictures, in full colour with clean edges (PNG, transparent)
import base64,json,subprocess,sys,time
from pathlib import Path
a,b,z,p=sys.argv[1:5]; u='data:image/png;base64,'+base64.b64encode(Path(a).read_bytes()).decode(); t=time.time()
q={'model':'gpt-image-2.6-sunburst','prompt':p,'size':z,'quality':'high','background':'transparent','output_format':'png','n':1,'images':[{'image_url':u}]}
r=Path(f'E-{b}.json'); r.write_text(json.dumps(q)); d=json.loads(subprocess.run(['curl','-sS','-m','540','-H','Content-Type: application/json','--data-binary',f'@{r}','https://api.openai.com/v1/images/edits'],capture_output=True,text=True).stdout or '{}'); r.unlink()
if 'data' not in d: sys.exit(b+' '+json.dumps(d.get('error',d))[:500])
Path(b+'.png').write_bytes(base64.b64decode(d['data'][0]['b64_json'])); print(b,'ok',round(time.time()-t),'s')
