import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=585; TAIL=3
PARTS=[('new','head-24',0,-1,.9),F('first a space as you know it','the same',.9),F('and now we want five cubes','much more room',.9),F('and now only three cubes','upside down',0)]
NUM={}
CAPS="""In this world,|you can see|*gthe back of your own head*.|You only have to|look straight ahead.
First, a space as you know it.|We build it out of cubes,|and around every edge,|there are *gfour* of them.|You can fly through it forever,|and it always looks the same.
And now, we want *tfive* cubes|around every edge.|In our space,|that’s one too many.|In Bolyai’s, they fit exactly.|Every one of these cubes|is as large as the one|that we’re in.|There’s just|so much more room.
And now, only *rthree* cubes|around every edge.|That world closes up.|Eight cubes,|and that’s all of it.|There’s no wall,|and no edge.|But if you fly|straight ahead,|you come back|from behind.|And if nothing|was in your way,|you’d see the back|of your own head,|*gupside down*."""
