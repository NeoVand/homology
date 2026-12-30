import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('1'); FILM='1'; MUSIC=560; TAIL=3
PARTS=[('new','crystal-24',0,-1,1.0),F('cool a very thin','astonishing precision',.9),F('they come from the same','of a surface',.9),F('the explanation was part','prize in physics',.9),F("that's where the precision",'drift a little',0)]
NUM={}
CAPS="""This crystal can *gcount*.|And it never|makes a mistake.
Cool a very thin sheet|of the right material,|and put it|in a strong magnetic field.|Its conductance|climbs in *gsteps*,|and every step|is a whole number|times one basic unit,|with astonishing precision.
They come from|the same kind of sum|as the total curvature|of a surface.|The explanation|was part of the 2016|Nobel Prize in physics.
That’s where the precision|comes from.|A *gwhole number*|can’t drift a little."""
