import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('5'); FILM='5'; MUSIC=1037; TAIL=3
PARTS=[('new','ring-24',0,-1,.9),F('there are no lines','distances between them',.9),F('choose a distance','make a net',.9),F('but which distance','connected to everybody',.9),F('we start at zero','how long it stays',.9),F('first there are only','an accident',.9),F('but this one is different','in the distances',.9),F('what stays for a long','persistent homology',0)]
NUM={}
CAPS="""There’s a *gshape* hiding|in these points.|And you can find it|without looking.
There are no lines,|only points,|and the distances|between them.
Choose a distance.|Then connect|any two points|that are closer to each other|than that.|So the distance tells you|who your neighbors are,|and the neighbors make a net.
But which distance?|If it’s too small,|nobody has any neighbors.|If it’s too large,|everybody is connected|to everybody.
We start at zero,|and let the distance|grow slowly.|Around every point,|there’s a little disk,|and when two disks touch,|we connect their points.|And for every ring|that appears,|we write down|how long it stays.
First, there are only pieces,|and one after the other,|they join.|Here, a tiny ring opens up,|and it’s gone again right away.|That’s an accident.
But this one is different.|It opens, and it *gstays*,|and the distance|has to grow and grow|before it closes.|That’s the shape|of this cloud.|Nobody has drawn|a ring here.|It’s only in the distances.
What stays for a long time,|we *gtrust*.|What comes and goes,|we call noise.|That’s called|*vpersistent homology*."""
