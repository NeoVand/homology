import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('4'); FILM='4'; MUSIC=732; TAIL=3
PARTS=[('new','pendulum-24',0,-1,.9),F("here's a pendulum",'make a circle',1.0,735),F('now hang a second','is a path',.9),('new','pend2-24',0,-1,0)]
NUM={}
CAPS="""This looks like *rchaos*.|But it’s a walk|on the surface of a ring.
Here’s a pendulum,|and one number|tells you how it hangs.|When you’ve gone|all the way around,|you’re back at zero.|So all of its positions|together|make a *gcircle*.
Now hang a second pendulum|from the first one.|That’s two angles.|So what shape|do all the positions make now?
The first angle|takes you around this way.|And for every one of those,|the second one|takes you around that way.
It’s a *gtorus*.|Every point on it|is one position|of the pendulum,|and every swing is a path.
So up here, it looks wild.|And down there, somebody’s|just *ggoing for a walk*."""
