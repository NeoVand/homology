import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('3'); FILM='3'; MUSIC=268; TAIL=3
PARTS=[('new','knot-24',0,9,.9),F('wind a thread around','a single line',.9),F('now six times one','four times the other',.8),F('two lines','two in common',.9),('new','knot-24',10,-1,1.0),F('if they look knotted','because they are',0)]
NUM={'3':'three','6':'six','4':'four','2':'twice' if 0 else 'two'}
CAPS="""This knot is made|of *gtwo numbers*.|Three, and two.
Wind a thread around a torus,|*g3 times* one way,|and *ttwice* the other.|It closes up|into a single line.
Now 6 times one way,|and 4 times the other.
*gTwo lines*.|6 and 4|have the two in common.
So two numbers can tell you|how many threads there are.
If they look knotted to you,|that’s because they are."""
