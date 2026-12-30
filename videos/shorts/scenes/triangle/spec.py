import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('4'); FILM='4'; MUSIC=805; TAIL=3
PARTS=[('new','triangle-24',0,13,.9),F('walk once around','still once around',1.0,805),F('and what about the angles','inside always',1.0),('new','triangle-24',14,-1,0)]
NUM={'180°':'a hundred and eighty degrees','180':'a hundred and eighty','540':'five hundred and forty'}
CAPS="""Why is it always *g180°*?|Let’s go for a walk.
Walk once around a triangle.|At every corner,|you turn a little.|When you’re back|where you started,|looking the same way as before,|how much have you turned?
Once around. 360°.|Make the triangle|long, or thin, or tiny,|and it’s still once around.
And what about|the angles inside?|At every corner,|the turn and the angle inside|make a straight line together,|and that’s 180.|There are three corners,|so all of it together is 540.
Take away the full turn,|and *g180* is left.|That’s the three angles inside.|Always.
That’s every triangle there is,|and nobody had to measure|a single one."""
