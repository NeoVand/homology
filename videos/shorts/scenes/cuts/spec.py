import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('1'); FILM='1'; MUSIC=233; TAIL=3
PARTS=[('new','cuts-24',0,11,.9),F('draw a loop on the','of a region',.6),('new','cuts-24',12,21,1.0),F('now draw this loop','cut along it',.5),F('the surface stays','in one piece',.9),F("and here's a second one",'the other way',.7),('new','cuts-24',22,35,1.0),('new','cuts-24',36,-1,0)]
NUM={}
CAPS="""You can cut|this ring *gtwice*,|and it still|won’t fall apart.
Draw a loop on the sphere.|Whatever loop you draw,|it’s the boundary of a region.
Cut along it,|and the ball falls|into *rtwo pieces*.
Now draw this loop|on the torus,|and cut along it.
The surface stays|in *tone piece*.
And here’s a second one,|running the other way.
Cut along that one too,|and it’s still in one piece.|It’s a *gsquare*.
No ball can do that,|however much you bend it."""
