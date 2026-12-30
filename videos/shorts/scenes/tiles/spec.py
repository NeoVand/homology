import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('2'); FILM='2'; MUSIC=430; TAIL=3
PARTS=[('new','tiles-24',0,-1,.9),F('thirteen is ten plus three','sixty nine',1.0),F('now make it a square','two a b',.9,449),F('they may well be','all of mathematics',.9),F('and if you forget','will notice',0)]
NUM={'13':'thirteen','10':'ten','3':'three','9':'nine','30':'thirty','169':'a hundred and sixty nine','a²':'a squared','b²':'b squared','2ab':'two a b','60':'sixty'}
CAPS="""What’s *g13 times 13*,|without a pencil?|Cut a floor into four tiles.
13 is 10 plus 3.|The big tile is a hundred,|the small one is 9,|and the two in between|are 30 each.|That makes *g169*.
Now make it a square,|a plus b times itself.|One big tile, a².|One small tile, b².|And two tiles in between|that have the same size.|*r2ab*.
They may well be|the most forgotten tiles|in all of mathematics.
And if you forget|the two in between,|the floor is 60 tiles short,|and somebody will notice."""
