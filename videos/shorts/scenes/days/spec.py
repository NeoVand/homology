import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('3'); FILM='3'; MUSIC=545; TAIL=3
PARTS=[('new','days-24',0,-1,.6),F("that's a number with",'goes that far',1.0),F('a week is a ring','tuesday again',1.0),F('in one day',"one step again",.8,555),F('sixteen days two','one again',.8,585),F('but wait can we','what is left' if 0 else "what's left",.6),F('we can take nine' if 0 else 'we can','anything else',.9,604),F('so the steps go around','two steps from tuesday',.7),F('the sun will be long','a thursday',0)]
NUM={'2':'two','100':'a hundred','31':'thirty one','16':'sixteen','32':'thirty two','64':'sixty four','33':'thirty three'}
CAPS="""Today is Tuesday.|What day is it|in *g2 to the power of 100* days?|That’s a number|with 31 digits,|and no calendar|goes that far.
A week is a ring.|Every seven days,|it’s Tuesday again.
In one day,|we’re one step from Tuesday.|In two days, two steps.|In four days, four.|And in eight days?|That’s a week and a day,|so it’s *gone step* again.
16 days, two steps.|32 days, four.|64, and it’s *gone* again.
But wait. Can we really|throw the full weeks away,|and go on doubling|only what’s left?
We can.|Take nine days.|That’s one week and two days.|Double it, and it’s two weeks|and four days.|The weeks stay weeks.|They never turn|into anything else.
So the steps go around|in a ring of their own.|*gOne, two, four*,|*gone, two, four*.|After three doublings,|we’re back where we were.|And a hundred doublings|are 33 rounds of three,|and *gone is left*.|One doubling.|So that’s two steps|from Tuesday.
The sun will be long gone|by then,|but it’ll be a *gThursday*."""
