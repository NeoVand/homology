import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('2'); FILM='2'; MUSIC=118; TAIL=3
PARTS=[('new','turns-24',0,-1,.9),F('with steps on a line','never matters',.8,125),F('take a block turn','other order',1.0),F("and it doesn't end up",'the same way',1.0),('new','turn2-24',0,-1,0)]
NUM={}
CAPS="""Do the same two things|in another order,|and you end up|*gsomewhere else*.
With steps on a line,|the order never matters.
Take a block,|turn it to the right,|and then tip it forward.|Now do the same two things|in the *rother order*.
And it doesn’t end up|the same way.|Numbers don’t care|about the order.|*gTurns do.*"""
