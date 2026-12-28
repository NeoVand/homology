# video 4 (0.2, sections 7–8): "An address for every point", second version. Neo = M, Ellie = A. A number after a turn = extra seconds of silence, for the viewer to look and think.
SECTION_PAUSE=3.2
T=[
('open',[
('A',"There are a lot of points in this picture, and one of them is gold. How would you tell someone on the phone exactly where it is?",3.0),
('M',"A little to the left."),
('A',"To the left of what?",1.2),
('M',"That's the trouble. An address has to start somewhere. But once we've agreed on a start, a few numbers are enough for any point there is, and whole shapes turn into numbers, too."),
('A',"And at the end, we'll find a number that was there before we agreed on anything."),
]),
('plane',[
('M',"So we choose a point, and call it the origin. Through it runs the line of numbers. Now take a second one, and turn it, until it stands straight up."),
('A',"From here, our gold point is three to the right, and two up. So that's its address, three, two.",.8),
('M',"And where do you end up with two, three?",2.0),
('A',"Somewhere else. The first number always says how far across, and the second one how far up. With a minus, you go left, or down."),
('M',"Every point has one address, and every address has one point. The two numbers are called coordinates."),
]),
('curve',[
('A',"René Descartes showed the world what you can do with them, in 1637. And he did most of his thinking in bed. He never got up before eleven."),
('M',"So next time somebody wakes you, tell them you're doing geometry.",.6),
('A',"This curve is one of his. Follow the point. It comes in from the top left, runs through the origin, goes once around, crosses its own path, and leaves at the bottom right.",1.6),
('M',"Now try to describe that shape to someone in words. With coordinates, it takes one line. X cubed, plus Y cubed, equals three times X times Y.",1.4),
('A',"Take the tip of the leaf. It's at one and a half, one and a half. Cube both numbers, and add them, and you get six and three quarters. And three times one and a half, times one and a half, is six and three quarters, too."),
('M',"Every point on the curve passes that test, and no other point does. So a shape has turned into algebra."),
]),
('dims',[
('M',"Now let the point fly. Two numbers aren't enough anymore, because we also need its height. Three, two, five."),
('A',"One number on a line, two on a sheet, three in space. How many numbers you need to say where you are, that's the dimension."),
('M',"So what would four numbers be? Or seven hundred and eighty-four?",2.8),
('A',"You've been looking at points like that all your life. Every photo is one."),
]),
('picture',[
('M',"Take the smallest photo in the world. It has two tiles. Each of them can be any shade of gray, from zero, that's black, to one, that's white."),
('A',"Two tiles, two numbers. So the photo is a point in a square. Make the left tile brighter, and the point moves to the right. Make the right tile brighter, and it moves up.",1.0),
('M',"In this corner, both of them are black. In that one, both are white. And along the diagonal, the two tiles are always the same."),
('A',"With three tiles, there's one more direction, and the point moves around in a cube.",1.2),
('M',"And with four?",1.8),
('A',"Nobody can draw that. But four tiles are still four numbers, and you can calculate with them, exactly as before."),
('M',"So let's be brave. Here's Descartes again, twenty-eight tiles across, and twenty-eight down. For every tile, write down how bright it is. That's seven hundred and eighty-four numbers, in one long address.",.8),
('A',"And one address is one point. The whole portrait is a single point, in a space with seven hundred and eighty-four dimensions.",1.8),
('M',"Make one tile a little brighter, and the point moves a little. There's one direction for every tile."),
]),
('cloud',[
('A',"Now do that with every portrait in the book. Seventy-two people, seventy-two points. How far apart are two of them? You compare the pictures, tile by tile. The more the tiles differ, the greater the distance.",1.2),
('M',"But nobody can look at a cloud in seven hundred and eighty-four dimensions. All we ever get to see is its shadow."),
('A',"And a cloud has many shadows. In this one, everybody lands on top of everybody else. So we turn the cloud, until the shadow is as wide as it can be.",2.6),
('M',"There. Now look who ended up where. On the left, there's a lot of dark hair. And on the right, there are bald heads, and white beards.",2.2),
('A',"Nobody told the computer what hair is. It only had the numbers, and that's the direction in which these pictures differ the most."),
('M',"And in all seven hundred and eighty-four dimensions, the one closest to Descartes is Leibniz. It must be the hair.",.8),
('A',"So a pile of pictures is a cloud of points, and a cloud has a shape. Later on, we'll learn how to measure it."),
]),
('walk',[
('M',"How do you calculate with addresses? Place by place. Go three across and one up. Then one back, and two up. Add the first numbers, and add the second ones, and you know where you are. Two, three."),
]),
('mix',[
('A',"And now something we'll use all the time. How do you walk in a straight line, from A to B?",1.0),
('M',"You mix them. At the start, it's all A. A quarter of the way, it's three quarters of A, and one quarter of B. Halfway, it's half and half. And at the end, it's all B."),
('A',"So one number is enough to say how far along you are. Call it T. At zero, you're at A. At one, you're at B. And the more you take of B, the less is left of A.",.6),
('M',"One minus T times A, plus T times B.",1.2),
('A',"Let's try it. A is at one, one. B is at five, three. When T is one quarter, take three quarters of one, plus one quarter of five. That's two. Now the second numbers. Three quarters of one, plus one quarter of three. That's one and a half.",1.2),
('M',"And it works in any space there is. Remember, a portrait is a point, too. So let A be Descartes, and let B be Leibniz.",3.4),
('A',"Halfway there, it's half Descartes, and half Leibniz. And the hair can stay as it is."),
]),
('morph',[
('M',"Now do it with a whole shape. Here's a circle, and around it, there's a square. Every point on the circle needs a partner on the square. So go straight out from the center, through the point, until you hit the square.",.8),
('A',"Each point walks along its own straight line, and they all use the same T. At zero, it's the circle. At one, it's the square. And on the way, it's a bit of both.",2.2),
('M',"Nothing gets torn, and no two points ever meet. And it runs backwards just as well.",1.6),
('A',"One dimension up, it's the same idea. A ball, and around it, a cube. Straight out from the center, until you hit the cube. And off they go.",3.4),
('M',"When one shape turns into another in these films, there's usually a line like this behind it. And one day, it'll be a tool for proofs. It's called a homotopy."),
]),
('ask',[
('A',"Now the other way around. X squared plus Y squared equals four. That's one equation with two unknowns. What's the solution?",2.4),
('M',"There isn't just one, so let's ask the points. Two, zero. Four plus zero is four. That's a yes. One, one. That's only two. So it's a no."),
('A',"Ask all of them, and look at the ones who said yes.",1.8),
('M',"A circle. So an equation is a question, and its shape is everyone who says yes."),
('A',"In space, there's one more square. And everyone who says yes is on a sphere.",1.0),
('M',"What about this one? X squared plus Y squared equals Z squared.",2.6),
('A',"If you can't picture it, cut it into slices. At height one, it's a circle of radius one. At height two, the radius is two. At zero, it's a single point. And further down, it opens up again."),
('M',"Two cones, tip to tip.",1.0),
]),
('conics',[
('A',"And now we can play. Take a flat sheet of glass, and cut the cones with it. Straight across, it's a circle. That one we know. Now tilt the glass a little.",1.6),
('M',"An ellipse. That's the path of a comet around the sun.",1.2),
('A',"Tilt it more, until it's exactly as steep as the side of the cone. Now the curve never closes.",1.4),
('M',"A parabola. That's the path of a ball, when you throw it.",1.2),
('A',"And even steeper, the glass cuts both of the cones, and the curve comes in two pieces.",1.4),
('M',"A hyperbola. You can look at one tonight. A lamp with a shade paints it on the wall.",1.0),
('A',"The Greeks knew all of them, about eighteen hundred years before anyone found an ellipse in the sky."),
('M',"Sometimes the answer comes first, and then it has to wait for the question."),
]),
('rule',[
('A',"A rule has a shape, too. Take the rule that squares a number. One goes to one. Two goes to four. Three goes to nine. And every answer stands on top of its number, as a height.",.8),
('M',"With a minus, it's the same. Minus two goes to four. And in between, there are more numbers, and more, and every one of them gets its height.",1.8),
('A',"That's the graph of the rule. And we've met this curve before. It's a parabola.",1.2),
]),
('train',[
('M',"The simplest graphs are straight. Here's a train. After one hour, it's gone eighty kilometers. After three hours, it's two hundred and forty. How fast is it?",2.6),
('A',"In those two hours, it went a hundred and sixty kilometers. So for every step to the right, the line climbs by eighty. That's the slope, and here, the slope is the speed.",.8),
('M',"If the train goes faster, the line gets steeper. And while it waits at a station, the line is flat."),
('A',"And if a rule takes two numbers, there's a height above every point of a map. Its graph is a landscape.",1.0),
('M',"You may know this one. It's the mountain from the front page of the book. Later on, we'll walk up there, and add up every step of the climb. That's where cohomology begins."),
]),
('angle',[
('M',"There's one more kind of number we need. An angle is a turn. All the way around is three hundred and sixty degrees, half of it is a hundred and eighty, and a quarter is a right angle, ninety."),
('A',"We have the three hundred and sixty from the astronomers of Babylon. The French once tried to make it four hundred, and it didn't catch on."),
('M',"And an angle can be an address. Here's a pendulum, and one number tells you how it hangs. When you've gone all the way around, you're back at zero, so all of its positions together make a circle."),
('A',"Now hang a second pendulum from the first one. That's two angles. So what shape do all the positions make now?",3.2),
('M',"The first angle takes you around this way. And for every one of those, the second one takes you around that way."),
('A',"It's a torus. Every point on it is one position of the pendulum, and every swing is a path. It looks wild on the left, and on the right, somebody's just going for a walk.",1.5),
]),
('but',[
('A',"But wait. We chose the origin, and we chose the lines. If I move them, and turn them a little, every address changes."),
('M',"It does. The points haven't moved at all, and still, none of the numbers are the same."),
('A',"So which numbers belong to the shape, and not to us?",3.2),
('M',"That's the question behind this whole series. And the first answer is a walk."),
]),
('tri',[
('A',"Walk once around a triangle. At every corner, you turn a little. When you're back where you started, looking the same way as before, how much have you turned?",3.0),
('M',"Once around. Three hundred and sixty degrees. Make the triangle long, or thin, or tiny, and it's still once around.",.8),
('A',"And what about the angles inside? At every corner, the turn and the angle inside make a straight line together, and that's a hundred and eighty. There are three corners, so all of it together is five hundred and forty.",.6),
('M',"Take away the full turn, and a hundred and eighty is left. That's the three angles inside. Always.",.8),
('A',"No origin, no lines, no addresses. That number belongs to the triangle."),
]),
('gap',[
('M',"Now for the best part. Four squares around one point. Four right angles make three hundred and sixty degrees, one full turn. So they lie flat on the table.",.8),
('A',"Take one of them away. Now there's a gap, and ninety degrees are missing.",1.6),
('M',"Close the gap. Pull the two edges together, and keep an eye on the middle.",3.0),
('A',"It stands up. It has to, because there isn't enough left to lie flat. And that's the corner of a cube.",1.4),
('M',"So a corner is a place where a piece of the full turn is missing. When only a little is missing, it's almost flat. When a lot is missing, it's sharp.",1.8),
]),
('count',[
('A',"A cube has eight corners, and every one of them is missing ninety degrees. Eight times ninety is seven hundred and twenty. Keep that number in mind.",1.2),
('M',"Here's a tetrahedron. At every corner, there are three triangles, with sixty degrees each. That makes a hundred and eighty, so another hundred and eighty are missing. And it has four corners.",1.8),
('A',"Four times a hundred and eighty. Seven hundred and twenty.",1.0),
('M',"That could be an accident. So take the octahedron. Four triangles at every corner make two hundred and forty, so a hundred and twenty are missing. Six corners.",1.8),
('A',"Seven hundred and twenty.",1.0),
('M',"Now twelve pentagons. There are twenty corners, and every corner is missing only thirty-six degrees. Twenty times thirty-six?",2.4),
('A',"Seven hundred and twenty again. The corners change, and the sum doesn't. It's always two full turns.",1.6),
]),
('seine',[
('M',"Descartes knew that. For every solid without dents, it's always two full turns. He wrote it in a notebook, around 1630.",.6),
('A',"When he died, his papers were sent home to Paris. And on the last few miles, the boat sank in the Seine.",5.0),
('M',"They spent three days under water. Then somebody fished them out, and hung them up to dry, page by page.",.8),
('A',"Years later, a young man with a lot of hair copied some of those pages. The notebook is lost today. The copy by Leibniz is all we have."),
('M',"The paper suffered. The theorem didn't.",1.0),
('A',"And maybe you remember the two. Corners, minus edges, plus faces. For all of these solids, it's two, and it's the same two.",1.2),
]),
('ball',[
('M',"Now give the solid more corners, and more. Each of them is missing less and less.",2.0),
('A',"Until there aren't any corners anymore. It's a ball. And the two full turns are still there, spread out evenly over the whole surface. That's what we call curvature.",1.4),
('M',"Squeeze the ball, and the curvature moves. There's more of it where it's pointed, and less of it where it's flat. But add it all up, and it's still two full turns.",1.6),
('A',"And a torus? On the outside, it bends like a ball. On the inside, it bends like a saddle, and there, the curvature counts as minus. Together, it's exactly zero.",1.6),
]),
('close',[
('M',"So how do you tell someone exactly where a point is? You agree on a start, and then it only takes a few numbers."),
('A',"But the start was our choice. Someone else gets other numbers. And some numbers come out the same for everyone, because they belong to the shape."),
('M',"Homology is made exactly like that. We cut a shape into triangles, any way we like, and we calculate. And whoever cuts it differently gets the same answer.",1.0),
('A',"Everything from today is in the book, for you to drag, and slice, and walk around. The link is below."),
('M',"Next time. One point is here, and one is there, and all you know is their coordinates. How far apart are they?"),
('A',"We'll ask Pythagoras. He's usually right."),
]),
]
if __name__=='__main__':
    import re
    w=sum(len(t[1].split()) for _,s in T for t in s); q=sum(t[2] if len(t)>2 else 0 for _,s in T for t in s)+SECTION_PAUSE*(len(T)-1); print(w,'words,',round(w/152+q/60,1),'minutes; Neo',round(sum(len(t[1].split()) for _,s in T for t in s if t[0]=='M')/w,2))
    tt=0
    for n,s in T:
        d=sum(len(t[1].split())/152*60+(t[2] if len(t)>2 else 0)+.35 for t in s); print(f'{int(tt//60)}:{int(tt%60):02d} {n} {d:.0f}s'); tt+=d+SECTION_PAUSE
    X=' '.join(t[1] for _,s in T for t in s).lower()
    print('forbidden:',[b for b in [" hole",'straw','mug','doughnut','obviously','wow','subscribe','this video','welcome','hello','—','easy to see','teacher','pupil'] if b in X])
    print('turns by the same voice in a row:',[(n,i) for n,s in T for i in range(1,len(s)) if s[i][0]==s[i-1][0]],[T[k][0] for k in range(1,len(T)) if T[k][1][0][0]==T[k-1][1][-1][0]])
