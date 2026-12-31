import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('7'); FILM='7'; MUSIC=195; TAIL=3
PARTS=[('new','xyz-24',0,-1,.9),F('for all this time','the thing',.9),F('then at the end of the sixteenth',"that's really new",.8),F('and in 1637','do it today',0)]
NUM={'François': 'fran ois', 'Viète': 'vi te'}
CAPS="""Why is it always *gx*|that we’re looking for?
For all this time,|a number that you didn’t know|was simply called *g“the thing”*.
Then, at the end|of the sixteenth century,|François Viète|begins to write|letters for numbers,|and that’s really new.
And in 1637,|Descartes puts them in order.|The first letters|of the alphabet,|*va* and *vb*,|stand for numbers|that you’re *vgiven*.|The last ones,|*gx*, *gy* and *gz*,|stand for numbers|that you want to *gfind*.|That’s how we still do it today."""
