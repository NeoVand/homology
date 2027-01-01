import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=272; TAIL=3
PARTS=[('new','father-24',0,15,.9),('new','father-24',16,27,.7),F('through a point beside','meets the first',.9,207),F('farkas bolyai gave it','parallels alone',1.0),F('and the son did','he went on',.9),('new','father-24',28,-1,.7),F('through a point beside','meets the first',.9,300),F('so he walked and he drew','changing its shape',.9),F('every one of these sounds','contradict each other',.9),F('this road wasn\'t a dead end','standing in it',.9) if 0 else F('in 1823 he wrote','out of nothing',0)]
NUM={'1823': '1823'}
CAPS="""This is a *gwarning*,|from a father to his son.|And it’s about|two parallel lines.
For two thousand years,|people had tried to prove|this one sentence.
Through a point beside a line,|there’s *gexactly one* line|that never meets the first.
Farkas Bolyai gave it|years of his life,|and got nowhere.|And when he heard|that his son|had started on it, too,|he wrote him a letter.|I have traversed|this *vbottomless night*,|which extinguished|all light and joy|of my life.|I entreat you,|leave the science|of parallels alone.
And the son did|what sons do.|*gHe went on.*
He took the opposite,|and looked where|it would lead him.
Through a point beside a line,|there’s *tmore than one* line|that never meets the first.
So he walked,|and he drew one conclusion|after the other.|The angles of a triangle|always add up to|less than half a turn.|No rectangle can exist,|*rnot a single one*.|And you can’t make|a triangle bigger|without changing its shape.
Every one of these|sounds crazy.|But no two of them|contradict each other.
In 1823,|he wrote home to his father.|I have created|a *gnew and different world*|out of nothing."""
