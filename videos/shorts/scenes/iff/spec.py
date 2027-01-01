import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=1436; TAIL=3
PARTS=[('new','iff-24',0,7,.9),F('in the plane if a triangle','isn\'t a typo',.9),('new','iff-24',8,-1,0)]
NUM={}
CAPS="""*gIf*, with two f’s.|Is that a typo?
In the plane,|if a triangle has|*gthree equal sides*,|then it has|three equal angles.|And if it has|*tthree equal angles*,|then it has|three equal sides.|Then people say,|*gif and only if*.|And because they say that|so often,|they squeeze it together,|until there’s only|an if left,|with two F’s.|That isn’t a typo.
So whenever you see it,|you’re getting *gtwo sentences*|for the price of one.|One goes there,|and one *tcomes back*."""
