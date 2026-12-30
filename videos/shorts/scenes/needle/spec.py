import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('5'); FILM='5'; MUSIC=628; TAIL=3
PARTS=[('new','needle-24',0,-1,1.0),F("here's a box that's",'to the other',1.0,645),F('that takes two triangles','is seven',1.0),F('so the needle fits','for every direction',0)]
NUM={'2':'two','6':'six','9':'nine','13':'thirteen','36':'thirty six','49':'forty nine','6²':'six squared','2²':'two squared','3²':'three squared'}
CAPS="""This needle is *g7* long.|No side of this box|is longer than 6.|Does it fit?
Here’s a box|that’s 2 wide, 3 long,|and 6 high.|Put one tip of the needle|into this corner at the bottom,|and let it point|to the opposite corner|at the top.|How long is the way|from one to the other?
That takes two triangles.|The first one lies flat|on the bottom of the box.|Its short sides are 2 and 3,|so the square on its long side|is 4 plus 9: 13.
And on that long side|stands the second triangle,|6 high.|So to the 13|we add 6², 36.|That makes 49,|and the root of 49 is *g7*.
So the needle fits,|from tip to tip.|And look at what’s|under the root.|2² plus 3²|plus 6².|*gOne square*|for every direction."""
