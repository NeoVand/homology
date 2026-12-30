import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('6'); FILM='6'; MUSIC=765; TAIL=3
PARTS=[('new','spring-24',0,-1,1.0),F('we take the circle','to the right',.9,770),F("it's a spring",'has two turns',1.0),F('if you look at it','circle again',.8),F('but look at it','at every moment',.9,810),F("that's where the famous","from two sides",0)]
NUM={}
CAPS="""This *gspring* and this circle|are the same walk.|So is this wave.
We take the circle,|and pull it apart|along the time.|The start stays where it is,|and the later it is,|the further it moves|to the right.
It’s a spring,|and on a spring,|you can count.|One round has one turn.|If you go around twice|before the clock shows one,|it has two turns.
If you look at it|from the front,|all the moments|lie on top of each other.|That’s the *gcircle* again.
But look at it from the side,|and you see|how high up you were|at every moment.
That’s where|the famous *twave* comes from.|It’s the sine.|And from above,|it’s the cosine.|It’s one and the same walk,|seen from two sides."""
