import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=458; TAIL=3
PARTS=[('new','map-24',0,16,.9),F('there greenland looks','fourteen times as large',.9) if 0 else F('but on the globe','fourteen times as large',.9),('new','map-24',17,-1,.9),F('all of these tiles','get to the edge',0)]
NUM={}
CAPS="""On this map, Greenland|looks as big as *rAfrica*.|The map is *gcheating*.|And it has to.
But on the globe,|it’s small.|Africa is *rfourteen times*|as large.
And this is a map|of a world|that has much more room|than ours.
All of these tiles|have *gthe same size*,|every single one.|They only look smaller|on the way out,|because otherwise,|a world without an end|wouldn’t fit on a page.|You could walk|from tile to tile|*gforever*,|and never get to the edge."""
