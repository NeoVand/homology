import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('6'); FILM='6'; MUSIC=182; TAIL=3
PARTS=[('new','trap-24',0,-1,1.0),F('archimedes','could work' if 0 else 'a better idea',.8,184),F('he put one polygon','three point one four',1.0,193),F('in 1424 in samarkand',"is right",1.0),F('it never ends','never repeats',0)]
NUM={'6':'six','12':'twelve','96':'ninety six','3.14':'three point one four','16':'sixteen','π':'pi','al-Kashi':'al kashi'}
CAPS="""How do you measure something|that no ruler fits?|You *gtrap* it.
Archimedes had a better idea.
He put one polygon|inside of it,|and another one around it.|They’re made of straight sides,|so he could work out exactly|how long they are.|And the circle has to be|*tlonger than the one*,|and *rshorter than the other*.|With 6 corners,|there’s still a lot of room|between them.|With 12, it gets tight.|He went on|until he had 96 corners,|and then he knew|the first digits:|*g3.14*.
In 1424, in Samarkand,|Jamshid al-Kashi|wanted π so exactly|that a circle as large|as the whole universe|would come out right|to the width|of a *ghorse’s hair*.|He worked out|16 decimal places by hand,|and every one of them is right.
It never ends,|and it never repeats."""
