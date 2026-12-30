import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('4'); FILM='4'; MUSIC=566; TAIL=3
PARTS=[('new','cones-24',0,-1,.9),F('two cones tip','to tip',.7),F('take a flat sheet','the glass a little',.8),F('an ellipse','around the sun',.8),F('tilt it more','never closes',.8),F('a parabola','you throw it',.8),F('and even steeper','in two pieces',.8),F('a hyperbola','on the wall',.9),F('the greeks knew','in the sky',.9),F('sometimes the answer','for the question',0)]
NUM={'1800': 'eighteen hundred'}
CAPS="""One sheet of glass|makes all of these curves.|You only have to *gtilt* it.
Two cones, tip to tip.
Take a flat sheet of glass,|and cut the cones with it.|Straight across, it’s a *gcircle*.|That one we know.|Now tilt the glass a little.
An *vellipse*.|That’s the path of a comet|around the sun.
Tilt it more,|until it’s exactly as steep|as the side of the cone.|Now the curve never closes.
A *tparabola*.|That’s the path of a ball|when you throw it.
And even steeper,|the glass cuts|both of the cones,|and the curve|comes in two pieces.
A *rhyperbola*.|You can look at one tonight.|A lamp with a shade|paints it on the wall.
The Greeks|knew all of them,|about 1800 years|before anyone found|an ellipse in the sky.
Sometimes|the answer comes first,|and then it has to wait|for the *gquestion*."""
