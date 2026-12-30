import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('3'); FILM='3'; MUSIC=296; TAIL=3
PARTS=[('new','tesseract-24',0,10,1.0),F("here's a light",'there are eight',.9),F('every new light doubles','the list',1.0),F('and each list has a shape' if 0 else 'each list has a','its shadow',1.0,317),('new','tesseract-24',11,-1,0)]
NUM={'16':'sixteen'}
CAPS="""This is the *gshadow* of a cube|that nobody can build.
Here’s a light.|It’s either off or on.|With two lights,|there are four different ways,|and with three, there are eight.
Every new light|*gdoubles* the list.
Each list has a shape.|Two ways,|the two ends of a line.|Four ways,|the corners of a square.|Eight ways,|the corners of a cube.|And 16?|That’s a cube as well,|but it needs|*gone more direction*|than we have.|This is its shadow.
Nobody has ever seen it.|But we know|it has *g16 corners*,|because we counted them."""
