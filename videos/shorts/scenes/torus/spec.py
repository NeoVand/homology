import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('1'); FILM='1'; MUSIC=150; TAIL=3
PARTS=[('new','torus-24',0,-1,.9),F('there are infinitely many ways','missed the right one',1.0),F('take a cube','six is two',.8,150),F('now take an icosahedron',"that's two again",1.0),F('draw a new edge','the sphere underneath',1.0),F('now cut a torus','however you cut it',1.0),F('two is not zero','into a torus',0)]
NUM={'8':'eight','6':'six','2':'two','30':'thirty','20':'twenty'}
CAPS="""Nobody will ever|bend this ball|into this ring.|And you can prove it,|just by counting.
There are infinitely many ways|to bend a sphere.|You could try for a hundred years,|and fail every time,|and maybe you just missed|the right one.
Take a cube.|It has *g8 corners*,|*t12 edges*,|and *v6 faces*.|8 minus 12 plus 6|is *g2*.
Now take an icosahedron.|It has 12 corners,|30 edges, and 20 faces.|12 minus 30 plus 20.|That’s *g2* again.
Draw a new edge|across one of the faces.|That’s one more edge,|and it splits the face in two,|so that’s one more face.|In the sum, they cancel.|You can cut the surface|as finely as you want,|and the number doesn’t move.|So it was never really|about the cube.|It belongs to the sphere|underneath.
Now cut a torus into patches,|and count again.|This time, it’s *gzero*,|however you cut it.
*g2* is not *gzero*,|so no deformation|will ever turn a sphere|into a torus."""
