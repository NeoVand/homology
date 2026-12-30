import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('4'); FILM='4'; MUSIC=178; TAIL=3
PARTS=[('new','point-24',0,6,1.0),F('take the smallest photo','and it moves up',.9),F('with three tiles','in a cube',.8),F('and with four','exactly as before',.9),F('twenty eight tiles across','one long address',.9,228),F('and one address','eighty four dimensions',1.0),('new','point-24',7,-1,0)]
NUM={'784': 'seven hundred and eighty four', '28': 'twenty eight', '72': 'seventy two'}
CAPS="""This whole portrait|is a *gsingle point*.
Take the smallest photo|in the world.|It has two tiles.|Each of them can be|any shade of gray,|from zero, that’s black,|to one, that’s white.|Two tiles, two numbers.|So the photo is a point|in a square.|Make the left tile brighter,|and the point|moves to the right.|Make the right tile brighter,|and it moves up.
With three tiles,|there’s one more direction,|and the point moves around|in a cube.
And with four?|Nobody can draw that.|But four tiles|are still four numbers,|and you can calculate with them|exactly as before.
28 tiles across|and 28 down.|For every tile,|write down how bright it is.|That’s *g784 numbers*|in one long address.
And one address|is one point.|The whole portrait|is a single point|in a space with|*v784 dimensions*.
And between two points,|there’s a *gdistance*.|So a computer can tell|how alike two portraits are,|without knowing|what a face is."""
