# big1.py name size : the same picture once more, larger, with the first one as the model
import base64,json,subprocess,sys
from pathlib import Path
W=Path(__file__).parent; n,z=sys.argv[1:3]; u='data:image/png;base64,'+base64.b64encode((W/f'{n}.png').read_bytes()).decode()
b={'model':'gpt-image-2.6-sunburst','prompt':"Reproduce this picture exactly as it is: the same composition, the same objects at exactly the same places, the same colours and light. Only render it with much higher resolution and finer, crisper detail. Change nothing else, add nothing, remove nothing.",'size':z,'quality':'high','output_format':'png','n':1,'images':[{'image_url':u}]}
r=W/f'B-{n}.json'; r.write_text(json.dumps(b)); a=json.loads(subprocess.run(['curl','-sS','-m','500','-H','Content-Type: application/json','--data-binary',f'@{r}','https://api.openai.com/v1/images/edits'],capture_output=True,text=True).stdout or '{}'); r.unlink()
if 'data' not in a: sys.exit(n+' '+json.dumps(a.get('error',a))[:300])
(W/f'{n}-big.png').write_bytes(base64.b64decode(a['data'][0]['b64_json'])); print(n,z,'ok')
