import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('1'); FILM='1'; MUSIC=340; TAIL=3
PARTS=[('new','klein-24',0,-1,1.0),F('this is the klein bottle','now it is',1.0),F('so twice the loop','loop itself isn\'t',.7),F("that can't happen with",'numbers',.6),F('with loops it can','prepares you for that',.9),F('on this surface','is clockwise',0)]
NUM={}
CAPS="""Go around this loop once,|and you’ve got something.|Go around it *rtwice*,|and it’s nothing at all.
This is the Klein bottle.|There’s a loop on it|that isn’t the boundary|of anything.|But go around that same loop|*rtwice*, and now it is.
So twice the loop is zero,|but the loop itself isn’t.|That can’t happen|with ordinary numbers.|With loops, it can,|and no drawing|prepares you for that.
On this surface,|nobody can say|which way is *gclockwise*."""
