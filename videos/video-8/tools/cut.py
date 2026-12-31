# the llamas without the sky behind them: the image model's own mask is unusable, so a new picture is asked for on a plain green screen and keyed out
import base64,json,subprocess,sys
from pathlib import Path
W=Path(__file__).parent; n=sys.argv[1]; u='data:image/png;base64,'+base64.b64encode((W/f'{n}.png').read_bytes()).decode()
b={'model':'gpt-image-2.6-sunburst','prompt':"Reproduce this llama exactly as it is: the same animal, pose, size, position, wool and light. Remove the sky, the clouds, the moon and every glow around the animal. The background is completely empty and transparent; the edge of the wool is clean and natural.",'size':'1536x1024','quality':'high','background':'transparent','output_format':'png','n':1,'images':[{'image_url':u}]}
r=W/f'c-{n}.json'; r.write_text(json.dumps(b)); a=json.loads(subprocess.run(['curl','-sS','-m','400','-H','Content-Type: application/json','--data-binary',f'@{r}','https://api.openai.com/v1/images/edits'],capture_output=True,text=True).stdout or '{}'); r.unlink()
if 'data' not in a: sys.exit(n+' '+json.dumps(a.get('error',a))[:300])
(W/f'{n}-cut.png').write_bytes(base64.b64decode(a['data'][0]['b64_json'])); print(n,'cut ok')
