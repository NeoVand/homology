# two.py guide ref out size prompt : one new sheet from two pictures: the poses and the animal
import base64,json,subprocess,sys,time
from pathlib import Path
g,a,b,z,p=sys.argv[1:6]; u=lambda f:{'image_url':'data:image/png;base64,'+base64.b64encode(Path(f).read_bytes()).decode()}; t=time.time()
q={'model':'gpt-image-2.6-sunburst','prompt':p,'size':z,'quality':'high','background':'transparent','output_format':'png','n':1,'images':[u(g),u(a)]}
r=Path(f'E-{b}.json'); r.write_text(json.dumps(q)); d=json.loads(subprocess.run(['curl','-sS','-m','540','-H','Content-Type: application/json','--data-binary',f'@{r}','https://api.openai.com/v1/images/edits'],capture_output=True,text=True).stdout or '{}'); r.unlink()
if 'data' not in d: sys.exit(b+' '+json.dumps(d.get('error',d))[:500])
Path(b+'.png').write_bytes(base64.b64decode(d['data'][0]['b64_json'])); print(b,'ok',round(time.time()-t),'s')
