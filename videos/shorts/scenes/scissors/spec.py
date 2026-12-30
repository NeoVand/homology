import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('3'); FILM='3'; MUSIC=205; TAIL=3
PARTS=[('new','scissors-24',0,-1,.9),F('now take two numbers','both of them',1.0),F("there's a beautiful way",'pair of scissors',.9,213),F("here's a sheet",'without a gap',1.0,222),F('why does that work','stays the same',0,248)]
NUM={'48':'forty eight','18':'eighteen','6':'six'}
CAPS="""You can find a number|with a pair of *gscissors*.
Now take two numbers,|48 and 18.|What’s the *glargest number*|that goes into both of them?
There’s a beautiful way|to find out.|It’s in the work of Euclid,|more than|two thousand years old,|and all you need|is a pair of scissors.
Here’s a sheet,|48 by 18.|Cut off the largest square|you can.|And once more.|Now the rest is 12 by 18.|So cut off a square of 12.|And from what’s left, one of six,|and that leaves another one,|and nothing else.
*g6*.|It’s called the|greatest common divisor.|And a tile of 6 by 6|covers the whole sheet|without a gap.
Why does that work?|Build both numbers out of sixes.|If you take the short one away|from the long one,|what’s left is made of sixes too.|The sheet gets|smaller and smaller,|and the greatest common divisor|*gstays the same*."""
