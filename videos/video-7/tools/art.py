import base64,json,subprocess,sys
from pathlib import Path; from concurrent.futures import ThreadPoolExecutor
W=Path(__file__).parent
J={
'top':('2048x2048','opaque',"A perfectly flat, evenly lit texture that fills the whole square edge to edge: galaxy mirror glaze poured on a cake, seen exactly from above, macro: deep midnight blue, near-black indigo, rich violet and a little magenta flow into each other in large, soft, elegant swirls like a spiral galaxy whose centre is in the middle of the square, with fine golden dust and tiny golden flecks scattered along the swirls. Very smooth, liquid, no reflections, no highlights, no light source visible, no rim, no edge of a cake, no plate, no candles, no text."),
'letter':('1024x1536','transparent',"A single sheet of an old handwritten letter from the year 1742, seen exactly from the front, whole sheet visible with a margin on all sides: aged warm ivory laid paper with soft folds and slightly uneven edges, covered with elegant, flowing, dense brown ink handwriting of the eighteenth century that is deliberately not readable, only the rhythm of lines, with a few short lines of calculations and a note written along the left margin by the same hand, a small signature at the bottom right. Warm soft light. No recognisable words, no modern letters, no stamp, no background, no shadow. Transparent background."),
'curtain':('1536x1024','opaque',"Texture of heavy night-blue silk velvet theatre curtain in deep regular vertical folds, exactly frontal, filling the whole picture from edge to edge, no top and no bottom visible, evenly lit from the front with a soft warm light from below, deep blue-violet tones, very dark valleys, fine velvet sheen on the ridges, about twelve folds across the picture, all of equal width. No text, no stage, no floor."),
}
def go(k):
    z,bg,p=J[k]; b={'model':'gpt-image-2.6-sunburst','prompt':p,'size':z,'quality':'high','background':bg,'output_format':'png','n':1}; r=W/f'm-{k}.json'; r.write_text(json.dumps(b))
    a=json.loads(subprocess.run(['curl','-sS','-m','400','-H','Content-Type: application/json','--data-binary',f'@{r}','https://api.openai.com/v1/images/generations'],capture_output=True,text=True).stdout or '{}'); r.unlink()
    if 'data' not in a: return k+' '+json.dumps(a.get('error',a))[:300]
    (W/f'{k}.png').write_bytes(base64.b64decode(a['data'][0]['b64_json'])); return k+' ok'
with ThreadPoolExecutor(3) as p:
    for r in p.map(go,sys.argv[1:] or J): print(r,flush=True)
