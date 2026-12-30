import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('6'); FILM='6'; MUSIC=990; TAIL=3
PARTS=[('new','letter-24',0,-1,.8),('new','letter2-24',0,-1,.9),F('the boat move','the boat move',.0,979) if 0 else F("out here it's zero",'by exactly one',1.0),F('when a computer draws','the outline',.8,1019),F('so it asks every','around you',.9),F('if the answer is zero','into ink',0)]
NUM={'0':'zero','1':'one','2':'two','3':'three'}
CAPS="""How does a computer know|what’s *ginside* a letter?
Somebody walks|along this line.|And in a boat,|somebody keeps a lamp|pointed at them.
Out here, it’s *t0*.|The lamp swings a little|to one side,|and a little to the other,|but it never goes|all the way around.|Now the boat crosses the path,|and it’s *t1*.|It crosses it again,|and it’s *t2*.|And in here, it’s *t3*.|Every field has a number|of its own,|and whenever|you cross the path,|the number changes|by exactly one.
When a computer draws a letter,|all it knows is the outline.
So it asks every single point:|how often does the outline|go around you?
If the answer is zero,|it stays paper.|If it’s anything else,|it turns into *gink*."""
