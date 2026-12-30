import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('2'); FILM='2'; MUSIC=236; TAIL=3
PARTS=[('new','zero-24',0,10,.9),F('take the whole line','far from zero',.7,239),F('multiply by a half','it shrinks',.7),F('and multiply by zero','on a single point',.9),('new','zero-24',11,-1,.9),F("there's no way back",'divide by zero',0)]
NUM={'2':'two'}
CAPS="""Why can nobody|divide by *gzero*?|Let’s try to do it.
Take the whole line,|and multiply every number|on it by *g2*.|Everything moves|twice as far from zero.
Multiply by a half,|and it shrinks.
And multiply by *gzero*,|and the whole line|lands on a single point.
Everything ends up on zero.|So where did it come from?
There’s *gno way back*|from there.|And that’s why nobody|can divide by zero."""
