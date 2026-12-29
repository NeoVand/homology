# the moving storyboard of video 5: page/index.html, v/*.mp4 (one clip per scene), p/*.jpg
import json,re,html,os,shutil,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
S0='/tmp/claude-0/s/522685247607/scratchpad'; TL=json.load(open(S0+'/film/v1/src/routes/v5/talk.json'))['turns']; SC=json.load(open('scenes.json')); DR=S0+'/series/v5/dr/'; P='page'; os.makedirs(P+'/v',exist_ok=True); os.makedirs(P+'/p',exist_ok=True); E=html.escape
T={'town':'Four across, three up','promise':'What this theorem measures','pour':'Twenty-five tiles','frame':'Four triangles in a frame','wall':'More than 350 proofs','garfield':'One of them by a president','stairs':'The taxi that turns more and more','seven':'Seven and five','clay':'The root of two, in clay','apart':'The recipe','stick':'A stick that’s too long','more':'One more square, and one more','balls':'Too big for its own box','pair':'The distance between two people','grow':'A cloud gets a shape','rat':'The rat and the torus','rope':'Twelve equal parts','crane':'Why cranes are full of triangles','ant':'The ant on the ball','roll':'Once around','same':'The same number, always','earth':'One meter more','cat':'The cat and the football','bend':'An angle is a length','slices':'What a mathematician does to a pizza','three':'One big one, or two smaller ones?','hatbox':'Archimedes and the ring','unroll':'The wall, unrolled','grave':'The grave in the bushes','fourpi':'Four pi, there it is again','shadows':'Two shadows','spring':'One spiral, seen from three sides','sinus':'A typo, nine hundred years old','circles':'Circles on circles','sound':'Joseph Fourier','flows':'A flow, taken apart','turns':'Twice around, and once backwards','post':'The loop and the post','count':'The number that stays','answer':'So how far is it?','works':'Where it works','curved':'Where it fails','book':'All of it is in the book','page':'Two minutes, or an hour'}
FB=[('A city at night','The question of the whole video: seven for the taxi, and how much for the bird? The city, the car and the bird are all modelled.','town'),
('More than 350 proofs','A wall of drawn proofs, for all kinds of triangles. Then the one by James Garfield, and why it’s half of our picture.','wall'),
('The staircase that never becomes a line','The honest objection. Closer and closer, and still seven. We zoom in far enough to see why.','stairs'),
('A real clay tablet','YBC 7289, from Babylonia. The numbers on it are the real ones, and we read them digit by digit.','clay'),
('Too big for its own box','Ten dimensions, seen through an exact slice. The ball in the middle grows with every dimension until it sticks out.','balls'),
('A look ahead: persistent homology','Discs grow around the points of a cloud, and a ring stays. Then the torus that was found in the brain of a rat, in 2022.','rat'),
('A look ahead: curvature','An ant measures the ball she lives on, with three right angles. Eight of her triangles give 720 degrees, the number from video 4.','ant'),
('Sixteen centimeters','A rope around the Earth, one meter longer. A cat fits under it, everywhere.','earth'),
('Pizza','Cut, laid side by side, measured. Then thirty, forty and fifty centimeters around a triangle.','three'),
('Archimedes and his grave','He pushes the ball out to the wall, ring by ring. Later, Cicero finds the grave in the bushes.','grave'),
('Sine is a typo','The bowstring, the word without vowels, the fold of a robe. The shadows in this part are cast by real light.','sinus'),
('A cat made of circles','Eighty circles draw it, exactly. Then a flow is taken apart the same way, a look ahead at cohomology.','circles'),
('The loop and the post','Its length changes all the time. The number of turns never does. That’s homotopy, and the door to topology.','post'),
('Next time','A page of a novel, a page of mathematics, and a pencil.','page')]
FIRST=('town',15.0); J=json.load(open('posters.json')) if os.path.exists('posters.json') else {}
num={n:i+1 for i,(n,_,_) in enumerate(SC)}; assert all(n in T for n in num),[n for n in num if n not in T]
def one(s):
    n,a,b=s; shutil.copy(S0+'/series/v5/web/'+n+'.mp4',f'{P}/v/{n}.mp4'); subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{J.get(n,.66)*(b-a):.2f}','-i',DR+n+'.mp4','-frames:v','1','-vf','scale=640:-2:flags=lanczos','-q:v','4',f'{P}/p/{n}.jpg'],check=True)
if 'page' not in sys.argv:
    with ThreadPoolExecutor(3) as ex: list(ex.map(one,SC))
def sent(u):
    k=0
    for p in [p for p in re.split(r"(?<=[.?!])\s+",u['text']) if p]:
        n=len([x for tok in p.split() for x in re.findall(r"[a-z0-9]+(?:'[a-z]+)?",tok.lower().replace('’',"'").replace('é','e'))]); W=u['words']; yield [round(W[min(k,len(W)-1)][1],2),round(W[min(k+n,len(W))-1][2]+.5,2),0 if u['who']=='neo' else 1,p]; k+=n
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(FIRST[1]),'-i',DR+FIRST[0]+'.mp4','-frames:v','1','-q:v','2',f'{P}/p/first.jpg'],check=True)   # the picture before play
C=[x for u in TL for x in sent(u)]
data=json.dumps(dict(s=[[n,T[n],round(a,3),round(b,3)] for n,a,b in SC],c=C,f=FB,j=json.load(open('../film.json'))['same']),ensure_ascii=False).replace('</','<\\/')
open(P+'/index.html','w').write(open('story.html').read().replace('%DATA%',data)); print(len(SC),'scenes',len(C),'sentences',round(sum(os.path.getsize(f'{P}/v/{n}.mp4') for n in num if os.path.exists(f'{P}/v/{n}.mp4'))/2**20,1),'MiB of clips')
