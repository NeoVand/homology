import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=708; TAIL=3
PARTS=[('new','chess-24',0,9,.9),F('nobody asks whether','playing chess',.9),('new','chess-24',10,-1,.9),F('but wait then i could','full of surprises',0)]
NUM={}
CAPS="""In chess,|a bishop moves diagonally.|But is that *gtrue*?
Nobody asks whether it’s true|that a bishop|moves diagonally.|If you move it straight ahead,|you aren’t wrong.|You just|*garen’t playing chess*.
Mathematics has rules|like that, too.|They’re called *gaxioms*.
But wait.|Then I could make up|any rules I like?|You could,|and nobody would stop you.|But *ggood rules*|are hard to find.|First of all, they mustn’t|*rcontradict* each other,|or the game is broken|before it begins.|There should be|only a few of them,|and still,|a lot should follow.|The rules of chess|fit on a single page,|and after a thousand years,|it’s still|*gfull of surprises*."""
