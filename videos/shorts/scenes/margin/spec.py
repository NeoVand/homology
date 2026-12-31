import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('7'); FILM='7'; MUSIC=1362; TAIL=3
PARTS=[F('pierre de fermat','and fifty years',.9),F('the one who finally','dark again',.9),F('when he was through','fermat was right',0)]
NUM={}
CAPS="""Pierre de Fermat once wrote|into the margin of a book|that two cubes never add up|to another cube,|and that it’s the same|for all the higher powers.|He’d found|a *gwonderful proof*, he wrote,|but the margin|was *rtoo narrow* for it.|And then people looked|for a proof|for more than|three hundred and fifty years.
The one who finally found one|had read about it in a library,|when he was *gten years old*.|*tAndrew Wiles*.|And he said that his work|was like walking|through a dark mansion.|You stumble around|in the first room, for months,|until you find|the light switch.|And then you go on|to the next room,|and it’s dark again.
When he was through|with all the rooms,|his proof was more than|a *ghundred pages* long.|So about the margin,|Fermat was *gright*."""
