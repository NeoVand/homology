# the moving storyboard of video 4: page2/index.html, v/*.mp4 (one clip per scene), p/*.jpg
import json,re,html,os,shutil,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
S0='STUDIO'; TL=json.load(open(S0+'/film/v1/src/routes/v4/talk.json'))['turns']; SC=json.load(open('scenes.json')); DR=S0+'/series/v4/dr/'; P='page2'; os.makedirs(P+'/v',exist_ok=True); os.makedirs(P+'/p',exist_ok=True); E=html.escape
T={'dark':'One of them is gold','cross':'Two number lines','every':'An address for every point','descartes':'Descartes, in bed until eleven','folium':'His curve, slowly','fly':'The third number','dims':'One, two, three, many','wall':'Every photo is one','two':'A photo with two tiles','three':'Three tiles, then four','tiles':'A portrait is a point','compare':'How far apart are two pictures?','shadow':'A cloud has many shadows','map':'All the portraits, unfolded','near':'The hair','shape':'A cloud has a shape','add':'Adding addresses','mix':'The number t','try':'A quarter of the way','faces':'From Descartes to Leibniz','flat':'A circle becomes a square','solid':'A ball becomes a cube','circle':'Ask every point','sphere':'One square more','cones':'Two cones','tilt':'Ellipse, parabola, hyperbola','family':'The whole family','square':'The shape of a rule','train':'The train','land':'A landscape','mountain':'The mountain of the book','turn':'An angle is a turn','babylon':'360, and for a moment 400','pendulum':'One pendulum','torus':'Two pendulums','move':'Which numbers belong to the shape?','around':'Once around the triangle','inside':'The angles inside','fold':'Take one square away','sharp':'A little missing, a lot missing','count':'Four solids, one sum','notebook':'The notebook','seine':'The Seine','drying':'Page by page','copy':'The copy by Leibniz','euler':'The same two','round':'Until it’s a ball','squeeze':'Squeeze the ball','saddle':'The torus','start':'Two starts','cut':'Two ways to cut a torus','book':'All of it is in the book','far':'How far apart are they?'}
FB=[('Whole grid lines, solid corners','I rebuilt every line of the film. Lines end solid and meet exactly, and no grid line is interrupted for a number.','cross'),
('Descartes’ curve gets its time','It’s drawn slowly, the point runs along it, and one of its points is checked with numbers.','folium'),
('A picture is a point','Two tiles first, then three, then 784. Then the distance between two pictures, the cloud and its shadows, and all 72 portraits laid out by principal component analysis.','two'),
('t gets its own section','First the walk, then the number line for t, then an example with numbers, then two portraits.','mix'),
('Circle and square, then ball and cube','Footnotes say where each point goes. The glow of the yellow points is whole now.','flat'),
('No extra dots around the origin','The question runs through the plane as a smooth field of color.','circle'),
('No more ice cream','The glass tilts through all the conic sections instead. You see every cut straight on, and it becomes the path of a comet, a thrown ball, or the light of a lamp on the wall.','tilt'),
('The parabola grows slowly','One, four, nine, then the numbers in between.','square'),
('A real train','A steam engine with a tender, a coach and a station. The stairs above it have exact corners.','train'),
('The missing corner, slowly','Four squares, one is taken away, the gap closes, and the corner stands up. Then the same count for four solids.','fold'),
('A real notebook, a real boat','Leather, clasps and pages that turn. The boat sinks in water you can’t see through.','notebook'),
('Curvature','720 points of light, one for every degree. They move when the ball is squeezed, and on the torus they cancel out.','squeeze')]
FIRST=('move',21.5); J=json.load(open('posters.json')) if os.path.exists('posters.json') else {}
num={n:i+1 for i,(n,_,_) in enumerate(SC)}; assert all(n in T for n in num),[n for n in num if n not in T]
def one(s):
    n,a,b=s; shutil.copy(S0+'/series/v4/web/'+n+'.mp4',f'{P}/v/{n}.mp4'); subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{J.get(n,.66)*(b-a):.2f}','-i',DR+n+'.mp4','-frames:v','1','-vf','scale=640:-2:flags=lanczos','-q:v','4',f'{P}/p/{n}.jpg'],check=True)
if 'page' not in sys.argv:
    with ThreadPoolExecutor(3) as ex: list(ex.map(one,SC))
def sent(u):
    k=0
    for p in [p for p in re.split(r"(?<=[.?!])\s+",u['text']) if p]:
        n=len([x for tok in p.split() for x in re.findall(r"[a-z0-9]+(?:'[a-z]+)?",tok.lower().replace('’',"'").replace('é','e'))]); W=u['words']; yield [round(W[min(k,len(W)-1)][1],2),round(W[min(k+n,len(W))-1][2]+.5,2),0 if u['who']=='neo' else 1,p]; k+=n
subprocess.run(['ffmpeg','-v','error','-y','-ss',str(FIRST[1]),'-i',DR+FIRST[0]+'.mp4','-frames:v','1','-q:v','2',f'{P}/p/first.jpg'],check=True)   # the picture before play
C=[x for u in TL for x in sent(u)]
data=json.dumps(dict(s=[[n,T[n],round(a,3),round(b,3)] for n,a,b in SC],c=C,f=FB,j=json.load(open('../film.json'))['same']),ensure_ascii=False).replace('</','<\\/')
open(P+'/index.html','w').write(open('story2.html').read().replace('%DATA%',data)); print(len(SC),'scenes',len(C),'sentences',round(sum(os.path.getsize(f'{P}/v/{n}.mp4') for n in num if os.path.exists(f'{P}/v/{n}.mp4'))/2**20,1),'MiB of clips')
