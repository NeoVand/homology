# the storyboard page of video 4: page/index.html and page/img/*.jpg
import json,re,html,os,shutil
S0='/tmp/claude-0/s/522685247607/scratchpad'; TL=json.load(open(S0+'/film/v1/src/routes/v4/talk.json'))['turns']; SC=json.load(open('scenes.json'))
SHOT={l.split()[0]:l.split()[1:] for l in open('shots.txt') if l.strip()}
SEC=[('open','A question to start with'),('plane','Two numbers'),('more','More than three'),('walk','Calculating with addresses'),('ask','An equation is a question'),('rule','A rule has a shape'),('angle','A turn is an address too'),('but','But we chose all of that'),('tri','Once around the triangle'),('cube','What a corner is missing'),('close','The same for everyone')]
# title, what moves, new for the book (or '')
I={
'dark':('One of them is gold','More than two thousand points in the dark, and one is gold. A small ring looks for it and doesn’t know where to start. Then a cross appears, the points fly together into a solid, and the gold one gets its address. The Ergo knot ties itself in the corner.','A solid made of nothing but points'),
'cross':('Two number lines','The number line from video 2 lies on the floor. A second one crosses it at zero. A light walks to three, two, and then the other way around, to two, three, and arrives somewhere else.','The two walks, side by side'),
'every':('An address for every point','The grid grows, and at every crossing there’s a point with its address.',''),
'descartes':('Descartes','His portrait from the book, and beside it a curve that he wrote down himself. Then the curve becomes a clock, and its hands go to eleven.','His curve, the folium'),
'fly':('The third number','The gold point takes off from the floor. Three threads show its three numbers, and the address counts along.','A point that flies, with a live address'),
'dims':('One, two, three, many','A line, a square and a cube, each with a point and its address. Below them, a list with 784 numbers.',''),
'tiles':('A portrait as a point','Descartes again. His portrait turns into 28 by 28 tiles of glass. They’re read out row by row, and every tile rises as high as it is bright. Then all of them fly together into a single point.','A portrait you can take apart into 784 numbers'),
'cloud':('Neighbours','All the portraits of the book as points in a cloud. The nearest neighbour of Descartes is Leibniz. That’s calculated, not invented.','The cloud of portraits, to turn and look at'),
'add':('Adding addresses','A light walks along the first address and then along the second one. The threads show the short way, and the golden one is the sum.','Two walks that add up'),
'mix':('A straight line','A light moves from a to b and changes from gold to teal on the way. The row of beads below shows how much there is of each. Then the formula comes in, one part at a time.','The straight line as a mixture'),
'morph':('A ball becomes a cube','A hundred and fifty points on a ball, and each of them walks straight to its place on a cube. Halfway through it’s half ball and half cube, and then it all goes back.','The ball that walks into a cube, with a slider'),
'circle':('Ask every point','Two points are asked first, one says yes and one says no. Then the question runs through the whole plane. Everyone who says no goes out, and a circle is left.','Ask the points yourself'),
'sphere':('One square more','The camera comes down from above, a third direction appears, and the points that say yes make a sphere.',''),
'cones':('Two cones','The viewer gets a moment to guess. Then a sheet of glass cuts through at different heights, and each cut leaves a circle. Together they’re two cones. Two scoops of ice cream arrive, and the lower one falls out.','Two cones, sliced at any height'),
'square':('The shape of a rule','On every number stands a column as high as its square. The tops of the columns make the curve.','Columns that make a graph'),
'train':('A slope','A small train of glass on its rails, and above it the line that it draws. The steps show that every hour climbs by eighty.','The train and its line'),
'land':('A landscape','Every point of a map gets a height. The columns grow, and a landscape settles on top of them.','A map that rises into a landscape'),
'mountain':('The mountain of the book','The mountain from the front page. The path up to the top lights up.',''),
'turn':('An angle is a turn','Three dials fill up, a full turn, a half and a quarter.',''),
'babylon':('360, and for a moment 400','A sky with a ring of 360 marks. For the French the marks move closer together until there are 400, and then they go back.','The ring that changes from 360 to 400'),
'pendulum':('One pendulum','It swings, then it goes all the way around. On the right, a point does the same on a circle, and that circle is all of its positions.','A pendulum and its circle'),
'torus':('Two pendulums','The wild swing on the left is really calculated. On the right, the two angles first are two circles. Then the second circle is carried around the first one, and there’s the torus. The swing is a path on it.','The double pendulum and its torus, both moving'),
'move':('But wait','A triangle on the grid, with an address at each corner. Then the grid moves and turns, and every address changes. The triangle doesn’t. In the end the grid goes, and the triangle is still there.','Move the grid and watch the addresses change'),
'around':('Once around','A light walks around the triangle and turns at each corner. The dial on the right turns with it, and after three corners it’s full. Then the triangle gets long, thin and tiny, and the dial stays full.','The walk around a triangle, with a dial that turns along'),
'inside':('The angles inside','At each corner, the outer and the inner angle make a half turn. The three inner ones move over and lie side by side, and that’s a half turn too, however the triangle moves.','Three angles that always make a half turn'),
'corner':('The corner of a cube','Three right angles meet at the corner. It’s cut open along an edge and folded flat, and there’s a gap of ninety degrees.','The corner that folds flat'),
'eight':('Eight times ninety','What’s missing at each corner flies over to the right. Eight pieces fill two dials.','The missing angles, collected in two dials'),
'twenty':('Twenty times thirty-six','The solid from the beginning, now in glass. Its twelve pentagons light up, then its twenty corners. The viewer can calculate first, and then the pieces fill the same two dials.',''),
'seine':('The notebook in the Seine','Three more solids and the same number. They fly into a small notebook, and the notebook sails off in a paper boat. The boat sinks. The pages come loose, and the theorem lights up below.','Descartes’ notebook, for the history box'),
'two':('The same two','Three solids, whose corners, edges and faces light up as they’re counted. It’s two each time, and it’s the two in “two full turns”.',''),
'round':('Until it’s a ball','Twelve corners become 42, then 162, then 642, and the total doesn’t change. In the end it’s a ball, with the missing angle spread over it as thousands of tiny lights.','From the solid with twelve corners to the ball, step by step'),
'frame':('A torus with corners','A picture frame of glass. Eight outer corners in gold, eight inner ones in violet. Together they make zero.','The frame, with gold and violet corners'),
'start':('Two starts','Back to the points from the beginning. One cross gives the gold point one address, and another cross gives it a different one. Then both crosses go, the solid fills with glass, and 720 is the same for everyone.','One point with two addresses'),
'cut':('Two ways to cut a torus','The same torus twice, cut into 56 triangles on the left and into 224 on the right. The counts are different, the answer is the same.','One torus, cut in two ways'),
'book':('All of it is in the book','The pictures of the day hang side by side. In the film these will be the new figures from the book itself.',''),
'far':('How far apart are they?','Two points, and the question for video 5. Pythagoras comes in, and at “he’s usually right” the right angle lights up. The Ergo knot ties itself in the corner.',''),
}
E=html.escape; mm=lambda t:f'{int(t//60)}:{int(t%60):02d}'
def sentences(u):
    P=[p for p in re.split(r"(?<=[.?!])\s+",u['text']) if p]; k=0
    for p in P:
        n=len([x for tok in p.split() for x in re.findall(r"[a-z0-9]+(?:'[a-z]+)?",tok.lower().replace('’',"'").replace('é','e'))]); yield p,u['words'][min(k,len(u['words'])-1)][1]; k+=n
say={n:[] for n,_,_ in SC}
for u in TL:
    for p,t in sentences(u):
        own=[s for s in SC if s[1]+0.12<=t]; n=own[-1][0]; L=say[n]
        if L and L[-1][0]==u['who'] and L[-1][2]==id(u): L[-1][1]+=' '+p
        else: L.append([u['who'],p,id(u)])
sec_of={n:next(u['scene'] for u in TL if u['a']>=a-0.2 or u['b']>a+1) for n,a,b in SC}
shutil.rmtree('page/img',ignore_errors=True); os.makedirs('page/img')
num={n:i+1 for i,(n,_,_) in enumerate(SC)}; out=[]; key={'dark':1,'cross':1,'tiles':1,'mix':1,'morph':1,'circle':2,'cones':2,'torus':2,'corner':1,'seine':1,'round':1,'start':1,'move':0,'around':1}
pics={n:[f'{n}-{i+1}.jpg' for i,_ in enumerate(SHOT[n])] for n in num}
for n in num:
    for t,f in zip(SHOT[n],pics[n]): shutil.copy(f'st/{n}-{t}.jpg','page/img/'+f)
from PIL import Image
sheet=''; N=len(num); SP=Image.new('RGB',(400*6,225*6))
for i,n in enumerate(num):
    k=key.get(n,len(pics[n])-1); SP.paste(Image.open('page/img/'+pics[n][k]).resize((400,225),Image.LANCZOS),(400*(i%6),225*(i//6)))
    sheet+=f'<a href="#scene-{num[n]}"><i style="background-position:{i%6*20}% {i//6*20}%"></i><span>{num[n]}. {E(I[n][0])}</span></a>'
SP.save('page/img/sheet.jpg',quality=86)
body=''
for sk,st in SEC:
    L=[s for s in SC if sec_of[s[0]]==sk]; body+=f'<section><h2>{E(st)}<small>{mm(L[0][1])} to {mm(L[-1][2])}</small></h2>'
    for n,a,b in L:
        P=''.join(f'<button type="button" data-n="{num[n]}"><img src="img/{f}" loading="lazy" width="1920" height="1080" alt="Scene {num[n]}, {E(I[n][0])}, picture {i+1}"></button>' for i,f in enumerate(pics[n]))
        W=''.join(f'<p class="{w}"><b>{"Neo" if w=="neo" else "Ellie"}</b>{E(p)}</p>' for w,p,_ in say[n]) or '<p class="none">Nobody speaks here.</p>'
        bk=f'<p class="bk"><b>New for the book</b>{E(I[n][2])}</p>' if I[n][2] else ''
        body+=f'<article id="scene-{num[n]}" class="n{len(pics[n])}"><h3>Scene {num[n]}. {E(I[n][0])}<small>{round(b-a)} seconds</small></h3><div class="pics">{P}</div><div class="say">{W}</div><div class="mov"><p><b>What moves</b>{E(I[n][1])}</p>{bk}</div></article>'
    body+='</section>'
T=open('story.html').read().replace('%SHEET%',sheet).replace('%BODY%',body).replace('%N%',str(len(SC))); open('page/index.html','w').write(T)
print(len(SC),'scenes',sum(len(p) for p in pics.values()),'pictures',sum(1 for v in I.values() if v[2]),'for the book;', [n for n in num if not say[n]]); print({k:[n for n in num if sec_of[n]==k] for k,_ in SEC})

Q=S0+'/sb4'; shutil.rmtree(Q,ignore_errors=True); shutil.copytree('page/img',Q); shutil.copy('page/index.html',Q)
