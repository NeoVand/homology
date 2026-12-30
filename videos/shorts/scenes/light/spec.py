import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('3'); FILM='3'; MUSIC=376; TAIL=3
PARTS=[('new','light-24',0,11,.9),('new','light-24',12,35,.7),('new','light-24',36,-1,.6),F('eight ways','good at it',.9,380),F('so two to the zero','over the power',0)]
NUM={'8': 'eight', '4': 'four'}
CAPS="""Why is two|to the power of zero *gone*,|and not zero?
Here are three lights.|Every one of them|is on or off,|so there are two|times two times two ways|to set them.
Now take the lights away,|one at a time.
8 ways, 4 ways, two.|Every step down|is half of the one before.|And with no light at all?
*gOne*.|There’s exactly one way|to do nothing,|and most of us|are quite good at it.
So two to the zero is one.|And nobody says|we have to stop there.|One half, one quarter,|one eighth.|A minus in the exponent|means one over the power."""
