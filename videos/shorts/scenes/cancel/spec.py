import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('2'); FILM='2'; MUSIC=190; TAIL=3
PARTS=[('new','cancel-24',0,-1,.9),F('look at two triangles','side by side',.7),F('walk around the first','each direction',.9),F('so it cancels','two together',1.0),F('now take many','the rim remains',.9),F('and what if they','into a torus',.6),F("then there's no rim",'left at all',0)]
NUM={}
CAPS="""Walk around|every one of these triangles.|Almost everything you do|*gcancels*.
Look at two triangles,|side by side.|Walk around the first one,|and around the second,|both in the same sense.|The edge they share|gets walked twice,|once in each direction.
So it *gcancels*.|And what’s left|is the boundary|of the two together.
Now take many triangles.|On the inside,|everything cancels,|and only the *grim* remains.
And what if they close up|into a torus?|Then there’s no rim.|Every single step cancels,|and *gnothing is left* at all."""
