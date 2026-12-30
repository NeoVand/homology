# views.py who view n : one direction of the sheet at full size, transparent; the two views from behind are drawn after the profile
import base64,json,subprocess,sys
from pathlib import Path
from PIL import Image
W=Path(__file__).parent; SH=dict(walker=('t_walker2',540,205,(265,757,1255)),elder=('t_elder1',700,125,(255,738,1252)),rower=('t_rower1',660,148,(258,740,1252)))
k,v,n=sys.argv[1:4]; f,S,y0,cx=SH[k]; im=Image.open(W/f'art/{f}.png').convert('RGB'); bg=im.getpixel((5,5))
def crop(i): o=Image.new('RGB',(S,S),bg); o.paste(im.crop((max(0,cx[i]-S//2),y0,min(1536,cx[i]+S//2),y0+S)),(max(0,S//2-cx[i]),0)); p=W/f'art/c_{k}{v}{n}{i}.png'; o.resize((1024,1024),Image.LANCZOS).save(p); return p
u=lambda p:{'image_url':'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode()}
NB={'walker':"other heads or hats","elder":"other heads","rower":"other heads"}[k]
KEEP="Redraw image 1 in full resolution, sharper and with finer detail, but otherwise exactly as it is: the same head, the same view, the same outline, the same face, the same size and the same position in the picture, down to the pixel. If parts of %s are visible at the edges, leave them away. Even, soft light, no hard shadows, no coloured rim of light. Smooth, natural skin. Isolated on a transparent background."%NB
BK="Image 1 shows a head in profile, image 2 the same head from the front. Draw this same head once more, %s Exactly the same size as in image 1: the top of the hat, the lower edge of the hat, the ear, the bun or braid and the lower end of the neck lie at exactly the same heights. The same hat, the same hair, the same colours. Orthographic, no perspective, the head upright. Even, soft light, no hard shadows, no coloured rim of light. Isolated on a transparent background, centred."
Q={'0':(KEEP,[0]),'45':(KEEP,[1]),'90':(KEEP,[2]),'135':(BK%"turned further by 45 degrees, so that we see it obliquely from behind, from its right rear: the back of the hat and of the hair with the bun or the braid, the right ear, and only a narrow part of the right cheek; no eye, no nose, no mouth. The face would point to the right and away from us.",[2,0]),'180':(BK%"strictly from behind: only the hat, the hair with the bun or the braid, the backs of both ears and the neck; nothing of the face.",[2,0])}[v]
b={'model':'gpt-image-2.6-sunburst','prompt':Q[0],'size':'1024x1024','quality':'high','background':'transparent','output_format':'png','n':1,'images':[u(crop(i)) for i in Q[1]]}
r=W/f'v-{k}{v}{n}.json'; r.write_text(json.dumps(b)); a=json.loads(subprocess.run(['curl','-sS','-m','500','-H','Content-Type: application/json','--data-binary',f'@{r}','https://api.openai.com/v1/images/edits'],capture_output=True,text=True).stdout or '{}'); r.unlink()
if 'data' not in a: sys.exit(k+v+' '+json.dumps(a.get('error',a))[:300])
(W/f'art/v_{k}_{v}_{n}.png').write_bytes(base64.b64decode(a['data'][0]['b64_json'])); print(k,v,n,'ok',flush=True)
