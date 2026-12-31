import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('7'); FILM='7'; MUSIC=860; TAIL=3
PARTS=[('new','crumb-24',0,-1,1.0),F('so what happens if they do','piece of cake',0)]
NUM={'31': 'thirty one', '30': 'thirty'}
CAPS="""This cake|is *gmissing a piece*,|and nobody ate it.|There are six candles,|with a cut from every one|to every other one.|That makes *g31 pieces*.|But the theorem says,|only *vif* no three lines|meet in one point.
So what happens if they do?|Put the six candles|at exactly the same distance,|and watch the small triangle|in the middle.|It shrinks,|and it’s gone.|*r30 pieces*.|That wasn’t small print.|That was a *gpiece of cake*."""
