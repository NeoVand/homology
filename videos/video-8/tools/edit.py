# edit.py from to size prompt [transparent] : a new picture from one that is there
import base64,json,subprocess,sys
from pathlib import Path
W=Path(__file__).parent; a,b,z,p=sys.argv[1:5]; u='data:image/png;base64,'+base64.b64encode((W/f'{a}.png').read_bytes()).decode()
q={'model':'gpt-image-2.6-sunburst','prompt':p,'size':z,'quality':'high','background':sys.argv[5] if len(sys.argv)>5 else 'opaque','output_format':'png','n':1,'images':[{'image_url':u}]}
r=W/f'E-{b}.json'; r.write_text(json.dumps(q)); d=json.loads(subprocess.run(['curl','-sS','-m','420','-H','Content-Type: application/json','--data-binary',f'@{r}','https://api.openai.com/v1/images/edits'],capture_output=True,text=True).stdout or '{}'); r.unlink()
if 'data' not in d: sys.exit(b+' '+json.dumps(d.get('error',d))[:300])
(W/f'{b}.png').write_bytes(base64.b64decode(d['data'][0]['b64_json'])); print(b,'ok')
