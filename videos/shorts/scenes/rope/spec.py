import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('6'); FILM='6'; MUSIC=255; TAIL=3
PARTS=[('new','rope-24',0,18,1.0),F('put a rope around the whole','does it float',1.0,257),F('one meter','even notice',.7,276),F("but it's sixteen centimeters",'wherever it likes',1.0,280),F("the way around is two pi times",'matter at all',1.0,290),('new','rope-24',19,-1,.7),F("it's sixteen centimeters again",'centimeters again',0,300)]
NUM={'40,000':'forty thousand','16':'sixteen','2π':'two pi'}
CAPS="""Could a *gcat* walk|under a rope|around the whole Earth,|if you made it|just one meter longer?
Put a rope|around the whole Earth,|40,000 kilometers of it.|Now make it|just *gone meter* longer,|and lift it up|evenly everywhere.|How high does it float?
One meter|on 40,000 kilometers.|You’d think that nobody|would even notice.
But it’s *g16 centimeters*,|all the way around the world.|So yes, the cat gets through|wherever it likes.
The way around|is 2π times the radius.|So if the rope gets|one meter longer,|the radius grows by|one meter divided by 2π,|and that’s *g16 centimeters*.|How large it was before|doesn’t matter at all.
And what about a football?|How far does the rope|float there?
It’s *g16 centimeters* again."""
