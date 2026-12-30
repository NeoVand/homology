import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('6'); FILM='6'; MUSIC=362; TAIL=3
PARTS=[('new','pizza-24',0,-1,.9),F('cut it into slices','a rectangle',.9,364),F('only a mathematician','measure it',.7),F("it's as high as the",'the radius squared',.9),F('and nothing was stretched','the appetite',0)]
NUM={'π':'pi'}
CAPS="""Turn this *gpizza*|into a rectangle,|and you’ll know|how much of it there is.
Cut it into slices,|and put them side by side,|one up and one down.|Half of the crust|is at the top now,|and the other half|is at the bottom.|It’s still quite bumpy.|But if you take more slices,|the bumps get flatter.|And if you take even more,|it’s a *grectangle*.
Only a mathematician|would do that to a pizza.|But now we can measure it.
It’s as high as the radius,|and it’s as long|as half of the crust,|and that’s π times the radius.|So what’s inside|is *gπ times the radius squared*.
And nothing was stretched,|and nothing was lost,|except, maybe,|the appetite."""
