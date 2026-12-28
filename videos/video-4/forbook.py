# rewrites the list "Video 4" in videos/FOR-THE-BOOK.md
import re,glob,os
S='STUDIO/film/v1/src/routes/v4/'; F='/home/user/homology/videos/FOR-THE-BOOK.md'
W={}
for f in glob.glob(S+'s_*.ts'):
    for n in re.findall(r'^\t([a-z]+): \{$',open(f).read(),re.M): W[n]=os.path.basename(f)
A='“An address for every point”'
R=[('Figure','Whole grid lines with exact corners','The lines of a grid are never interrupted for a number, and squares close exactly. For every figure with a grid.','the drawing kit of the book','wire.ts, kit4.ts (Board)'),
('Figure','The walks to (3, 2) and (2, 3), side by side','One sees at once why the order of the two numbers matters, and what a minus sign does.','0.2, '+A,'cross'),
('Animation','The curve of Descartes, drawn slowly','It’s the curve from his letter of 1638. A point runs along it with its two numbers, and one point is checked: 27/8 + 27/8 is the same as 3 · 3/2 · 3/2.','0.2, '+A+', history box','folium'),
('Figure','A point that flies, with a live address','The third number is the height. The step from the sheet into space.','0.2, '+A,'fly'),
('Figure','A photo with two tiles, then three, then four','A picture is a point: with two tiles one can still see the plane it lives in.','0.2, '+A+'; again in 3.8 (the shape of data)','two, three'),
('Figure','A portrait taken apart into 784 numbers','The same step with a real portrait. The tiles become one long column of numbers.','0.2, '+A+'; again in 3.8','tiles'),
('Figure','How far apart are two pictures?','Tile by tile, the differences add up to one number.','0.2, distance; again in 3.8','compare'),
('Figure','A cloud and its shadows','Turn the cloud and its shadow changes. The widest shadow is the best map: that is principal component analysis, without the word.','3.8','shadow'),
('Figure','The map of all 72 portraits','Everyone in the book as a point, laid out by principal component analysis. Neighbors look alike, and that is calculated.','0.2, '+A+'; again in 3.8','map, near'),
('Animation','The cloud of portraits gets its edges and triangles','From people to points to a shape, in one move.','3.8, first figure','shape'),
('Animation','Two walks that add up','Adding addresses, seen as walking on.','0.2, '+A,'add'),
('Figure','The number t','A walk from A to B with a number line for t below it, and an example with numbers.','0.2, '+A+'; linked from 2.3','mix, try'),
('Figure','From Descartes to Leibniz','The straight line between two portraits. Halfway there, it’s half of each.','0.2, '+A,'faces'),
('Figure','A circle becomes a square','Every point walks along its own ray. With the formula and a slider for t.','2.3, straight-line homotopies','flat'),
('Figure','A ball becomes a cube','The same idea, one dimension up.','2.3, straight-line homotopies','solid'),
('Figure','Ask every point','The question runs through the plane as a field of color, and the points that say yes are a circle.','0.2, '+A+', with the figure that tests points','circle, sphere'),
('Figure','Two cones, slice by slice','One equation, one height at a time, and at zero a single point.','0.2, '+A+'; again in 2.4, as a surface with one bad point','cones'),
('Figure','A sheet of glass that cuts the cones','Circle, ellipse, parabola, hyperbola. Each cut is shown straight on too, and becomes the path of a comet, a thrown ball, or the light of a lamp.','0.2, a new history box on the conic sections (Apollonius, Kepler)','tilt'),
('Animation','A number line that grows a parabola','One, four, nine, then the halves, the quarters, and so on, until it’s a curve.','0.2, '+A+', with the graph figure','square'),
('Figure','The steam train and its graph','Where slope comes from: the same step up for every hour. Then a faster train with a stop.','0.2, '+A+', with the graph figure','train'),
('Animation','A map that rises into a landscape','A rule with two numbers has a landscape for a graph. Mountains, valleys and passes come back with Morse theory.','0.2, '+A+'; again in 3.4 and 4.1','land'),
('Animation','360, and for a moment 400','Why a full turn has 360 parts, and that it could have been otherwise.','0.2, “Angles”','babylon'),
('Figure','A pendulum and its circle','All of its positions together make a circle.','0.2, “Angles”; again in 2.4','pendulum'),
('Figure','The double pendulum and its torus','Two angles are one point on the torus. The torus is made of circles that ride on a circle.','2.4 and 0.2, “Angles”','torus'),
('Figure','Which numbers belong to the shape?','Move the grid and every address changes, but the triangle stays. The question behind the whole book.','0.2, “Angles”','move'),
('Figure','The walk around a triangle, with a dial','The dial turns along, and it is always one full turn.','0.2, “Angles”, with the walk around the triangle','around'),
('Figure','Three angles make half a turn','540 − 360 = 180, and the three corners always fill the same half disk.','0.2, “Angles”, with the walk around the triangle','inside'),
('Figure','Take one square away','Four squares lie flat. Take one away, close the gap, and the corner of a cube stands up.','2.6, figure on angle defect','fold'),
('Figure','A little missing, a lot missing','A slider for the missing angle, and next to it how sharp the corner gets.','2.6, figure on angle defect','sharp'),
('Figure','Four solids, one sum','8 · 90, 4 · 180, 6 · 120 and 20 · 36 always fill the same two dials.','2.6, Descartes’ theorem','count'),
('Animation','The notebook of Descartes','It opens, sinks in the Seine, dries page by page, and Leibniz copies it.','2.6, history box on Descartes','notebook, seine, drying, copy'),
('Animation','From twelve corners to the ball','The corners get finer and the missing angle spreads out, until it is curvature.','2.6 and 4.8','round'),
('Figure','720 points of light','One light for every degree. Squeeze the ball and they move, but there are always 720.','4.8, Gauss–Bonnet','squeeze'),
('Figure','Outside a ball, inside a saddle','Gold lights and violet lights on the torus, as many of one as of the other. They cancel out.','4.8, Gauss–Bonnet; 2.6 at the torus','saddle'),
('Figure','One point with two addresses','Two people, two starts, two addresses, and one shape.','0.2, '+A,'start'),
('Animation','One torus, cut in two ways','28 − 84 + 56 and 112 − 336 + 224: both give 0, and the homology is the same.','2.6 and 3.5 (the cutting does not matter)','cut'),
('Helper','Glass that hides softly','While glass fades in, the threads behind it fade out just as slowly. For every figure in which a surface appears.','the drawing kit of the book','kit4.ts (veil)')]
def made(m):
    if '.ts' in m: return m
    N=m.split(', '); D={}
    for n in N: D.setdefault(W[n],[]).append(n)
    return ', '.join(f'{f} ({", ".join(v)})' for f,v in D.items())
t=open(F).read(); i=t.index('## Video 4'); j=t.find('\n## ',i+5); j=len(t) if j<0 else j
B='## Video 4: An address for every point\n\nWaits for the user to sign off the film. The files are in `video-4/`. This list belongs to the second version of the film.\n\n| Done | Kind | What | Why | Where in the book | Made in |\n|---|---|---|---|---|---|\n'+''.join(f'| ☐ | {k} | {a} | {b} | {c} | `{made(m)}` |\n' for k,a,b,c,m in R)
open(F,'w').write(t[:i]+B+t[j:]); print(len(R),'rows; after:',repr(t[j:j+60]))
