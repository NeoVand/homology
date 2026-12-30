import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('4'); FILM='4'; MUSIC=434; TAIL=3
PARTS=[('new','square-24',0,-1,.9),F("here's a circle and",'hit the square',.9),F('each point walks','bit of both',.9),F('nothing gets torn','just as well',.9),F('one dimension up','off they go',.9),F('when one shape turns','called a homotopy',0)]
NUM={}
CAPS="""How does a circle|turn into a square|without *gtearing*?
Here’s a circle,|and around it,|there’s a square.|Every point on the circle|needs a partner|on the square.|So go straight out|from the center|through the point|until you hit the square.
Each point walks along|its own straight line,|and they all use the same *gt*.|At zero, it’s the circle.|At one, it’s the square.|And on the way,|it’s a bit of both.
Nothing gets torn,|and no two points ever meet.|And it runs backwards|just as well.
One dimension up,|it’s the same idea.|A ball,|and around it, a cube.|Straight out from the center|until you hit the cube,|and off they go.
When one shape|turns into another|in these films,|there’s usually a line|like this behind it.|And one day,|it’ll be a tool for proofs.|It’s called a *vhomotopy*."""
