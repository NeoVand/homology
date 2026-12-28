# video 4 (0.2, sections 7–8): "An address for every point". Neo = M, Ellie = A. A number after a turn = extra seconds of silence, for the viewer to think.
SECTION_PAUSE=3.5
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
('A',"René Descartes showed the world what you can do with them, in 1637. He turned geometry into algebra."),
('M',"And he did most of his thinking in bed. He never got up before eleven."),
('A',"So next time somebody wakes you, tell them you're doing geometry."),
]),
('more',[
('M',"Now let the point fly. Two numbers aren't enough anymore, because we also need its height. Three, two, five."),
('A',"One number on a line, two on a sheet, three in space. How many numbers you need to say where you are, that's the dimension."),
('M',"So what would four numbers be? Or seven hundred and eighty-four?",2.4),
('A',"Take Descartes again, and cut his portrait into tiles, twenty-eight across and twenty-eight down. For every tile, write down how bright it is. That's seven hundred and eighty-four numbers."),
('M',"Which is an address. So the whole portrait is a single point, in a space with seven hundred and eighty-four dimensions."),
('A',"Nobody can picture that space. But you can calculate in it, exactly as you do on a sheet of paper. And with a whole gallery of portraits, you get a cloud of points. That's how data gets a shape."),
('M',"By the way, the point closest to Descartes is Leibniz. It must be the hair."),
]),
('walk',[
('M',"How do you calculate with addresses? Place by place. Go three across and one up. Then one back, and two up. Add the first numbers, and add the second ones, and you know where you are. Two, three."),
('A',"And how do you walk in a straight line, from A to B? You mix them. At the start, it's all A. Halfway, it's half of A and half of B. And at the end, it's all B."),
('M',"One minus T times A, plus T times B. T is a clock that runs from zero to one."),
('A',"Now do it with every point of a shape at the same time. Each point of a ball gets its own point on a cube, and they all start walking.",1.5),
('M',"Half ball, half cube. When one shape turns into another in these films, there's usually a line like this behind it. And one day, it'll be a tool for proofs. It's called a homotopy."),
]),
('ask',[
('A',"Now the other way around. X squared plus Y squared equals four. That's one equation with two unknowns. What's the solution?",2.4),
('M',"There isn't just one, so let's ask the points. Two, zero. Four plus zero is four. That's a yes. One, one. That's only two. So it's a no."),
('A',"Ask all of them, and look at the ones who said yes.",1.6),
('M',"A circle. So an equation is a question, and its shape is everyone who says yes."),
('A',"In space, there's one more square. And everyone who says yes is on a sphere."),
('M',"What about this one? X squared plus Y squared equals Z squared.",2.6),
('A',"If you can't picture it, cut it into slices. At height one, it's a circle of radius one. At height two, the radius is two. At zero, it's a single point. And further down, it opens up again."),
('M',"Two cones, tip to tip. If you'd like to try that with ice cream, be quick."),
]),
('rule',[
('A',"A rule has a shape, too. Take a number, and square it. Then stand the answer on top of it, as a height. Do that with every number, and you've drawn the graph."),
('M',"The simplest graphs are straight. After one hour, a train has gone eighty kilometers. After three hours, it's two hundred and forty. How fast is it?",2.6),
('A',"A hundred and sixty kilometers in two hours. So for every step to the right, the line climbs by eighty. That's the slope, and here, the slope is the speed."),
('M',"And if a rule takes two numbers, there's a height above every point of a map. Its graph is a landscape."),
('A',"You may know this one. It's the mountain from the front page of the book. Later on, we'll walk up there, and add up every step of the climb. That's where cohomology begins."),
]),
('angle',[
('M',"There's one more kind of number we need. An angle is a turn. All the way around is three hundred and sixty degrees, half of it is a hundred and eighty, and a quarter is a right angle, ninety."),
('A',"We have the three hundred and sixty from the astronomers of Babylon. The French once tried to make it four hundred, and it didn't catch on."),
('M',"And an angle can be an address. Here's a pendulum, and one number tells you how it hangs. When you've gone all the way around, you're back at zero, so all of its positions together make a circle."),
('A',"Now hang a second pendulum from the first one. That's two angles. So what shape do all the positions make now?",3.2),
('M',"The first angle takes you around this way. And for every one of those, the second one takes you around that way."),
('A',"It's a torus. Every point on it is one position of the pendulum, and every swing is a path. It looks wild on the left, and on the right, somebody's just going for a walk."),
]),
('but',[
('A',"But wait. We chose the origin, and we chose the lines. If I move them, and turn them a little, every address changes."),
('M',"It does. The points haven't moved at all, and still, none of the numbers are the same."),
('A',"So which numbers belong to the shape, and not to us?",3.2),
('M',"That's the question behind this whole series. And the first answer is a walk."),
]),
('tri',[
('A',"Walk once around a triangle. At every corner, you turn a little. When you're back where you started, looking the same way as before, how much have you turned?",3.0),
('M',"Once around. Three hundred and sixty degrees. Make the triangle long, or thin, or tiny, and it's still once around."),
('A',"And what about the angles inside? At every corner, the turn and the angle inside make a straight line together, and that's a hundred and eighty. Three times that is five hundred and forty. Take away the full turn, and what's left is a hundred and eighty. Always."),
('M',"No origin, no lines, no addresses. That number belongs to the triangle."),
]),
('cube',[
('A',"Now leave the sheet of paper, and look at the corner of a cube. Three squares meet there, three right angles, and that makes two hundred and seventy. Where's the rest?",2.6),
('M',"Cut the corner open, and press it flat. There's a gap of ninety degrees. That's what the corner is missing, and it's the reason that it's a corner."),
('A',"A cube has eight of them. Eight times ninety is seven hundred and twenty."),
('M',"Now this one. Twelve pentagons, and twenty corners, and every corner is missing only thirty-six degrees. Twenty times thirty-six?",2.2),
('A',"Seven hundred and twenty again. That's two full turns."),
('M',"Descartes knew that. For every solid without dents, it's always two full turns. It was in a notebook, around 1630. Later, the boat that carried it sank in the Seine, and it spent three days under water."),
('A',"The paper suffered. The theorem didn't."),
('M',"And maybe you remember the two. Corners, minus edges, plus faces. For all of these solids, it's two, and it's the same two."),
('A',"Now give it more and more corners. Each of them is missing less and less, until it's a ball. And it's still two full turns, spread out evenly over the whole surface. That's curvature."),
('M',"On a torus, the outer corners are missing something, and the inner ones have too much. Together, it's exactly zero."),
]),
('close',[
('A',"So how do you tell someone exactly where a point is? You agree on a start, and then it only takes a few numbers."),
('M',"But the start was our choice. Someone else gets other numbers. And some numbers come out the same for everyone, because they belong to the shape."),
('A',"Homology is made exactly like that. We cut a shape into triangles, any way we like, and we calculate. And whoever cuts it differently gets the same answer.",1.0),
('M',"Everything from today is in the book, for you to drag, and slice, and walk around. The link is below."),
('A',"Next time. One point is here, and one is there, and all you know is their coordinates. How far apart are they?"),
('M',"We'll ask Pythagoras. He's usually right."),
]),
]
if __name__=='__main__':
    import re
    w=sum(len(t[1].split()) for _,s in T for t in s); q=sum(t[2] if len(t)>2 else 0 for _,s in T for t in s)+SECTION_PAUSE*(len(T)-1); print(w,'words,',round(w/152+q/60,1),'minutes; Neo',round(sum(len(t[1].split()) for _,s in T for t in s if t[0]=='M')/w,2))
    tt=0
    for n,s in T:
        d=sum(len(t[1].split())/152*60+(t[2] if len(t)>2 else 0)+.35 for t in s); print(f'{int(tt//60)}:{int(tt%60):02d} {n} {d:.0f}s'); tt+=d+SECTION_PAUSE
    X=' '.join(t[1] for _,s in T for t in s).lower()
    print('forbidden:',[b for b in ['hole','straw','mug','doughnut','obviously','wow','subscribe','this video','welcome','hello','—','easy to see','teacher','pupil'] if b in X])
