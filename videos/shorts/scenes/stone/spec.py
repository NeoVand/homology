import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=1180; TAIL=3
PARTS=[('new','stone-24',0,13,.9),('new','stone-24',14,-1,.9),F('and now we take away one','still there',.9),F('and it\'s really like that','much too much',.9),F('so if somebody tells you','where',0,1210)]
NUM={}
CAPS="""Take a *gsingle stone*|out of this house,|and watch which lights|go out.
The house is a piece|of geometry.|At the bottom,|there are *gfive sentences*|by Euclid,|and everything else|stands on them.|The *gtheorem* says,|the angles of a triangle|make half a turn.
And now,|we take away one stone.|Only the *gfifth*.|The lemma goes dark,|because its proof|needed that stone.|And then the theorem,|because it stands|on the lemma.|And then the corollary,|because it stands|on the theorem.|Only the plan|is still there.
And it’s really like that.|On a ball,|start at the North Pole,|and go down to the equator,|a quarter of the way around,|and back up again.|*rThree right angles.*|That’s much too much.
So if somebody tells you|that the angles of a triangle|make a hundred|and eighty degrees,|there’s a very good answer.|*gWhere?*"""
