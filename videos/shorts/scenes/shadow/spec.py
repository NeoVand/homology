import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('5'); FILM='5'; MUSIC=810; TAIL=3
PARTS=[('new','shadow-24',0,11,.9),F('hold a cloud of points','the whole time',.9),F('so what does a shadow','get wrong',.7),F('look at these two','the height got lost',.9),F('in a shadow two points','never further apart',.9),('new','shadow-24',12,-1,0)]
NUM={}
CAPS="""In this shadow,|two points *gtouch*.|But they’re nowhere near|each other.
Hold a cloud of points|into the light,|and it throws a flat picture|on the floor.|From this side,|it’s just a blob.|Now turn it slowly,|and suddenly|there’s a *gring*.|It’s been the same cloud|the whole time.
So what does a shadow|get wrong?
Look at these two points|on the floor.|They lie right|on top of each other.|But up here,|one of them|is far above the other.|The light came|straight from above,|so the *vheight* got lost.
In a shadow,|two points can look|*rcloser* than they are,|but never further apart.
So if two points|are far apart|in the shadow,|they really are.|If they’re close together,|*gturn it*,|and look again."""
