import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('7'); FILM='7'; MUSIC=955; TAIL=3
PARTS=[('new','comet-24',0,-1,.9),F('every even number from four','two primes',.9,980),F('four is two plus two','five plus five',.9),F('in 1742 christian goldbach','prove it',.9),F('we can draw it','higher the dot',.8),F('now we go further','climbs and climbs',.8),F('and not one dot','on the ground',.8),F('computers have tried','every single time',.9),F("it's called a conjecture",'good manners',0)]
NUM={'1742': '1742'}
CAPS="""This sentence|is almost *gthree hundred years old*,|and nobody knows|whether it’s true.
Every even number,|from four on,|is the *gsum of two primes*.
Four is two plus two.|Six is three plus three.|Eight is three plus five.|And for ten,|there are even two ways,|three plus seven,|and five plus five.
In 1742,|Christian Goldbach wrote|to Leonhard Euler about it.|And Euler wrote back|that he was completely certain|that this sentence is true,|and that he *rcouldn’t prove it*.
We can draw it.|The even numbers|stand along the bottom.|And above each of them,|we count in how many ways|it can be done.|Four, one way.|Ten, two ways.|The more ways there are,|the higher the dot.
Now we go further out.|It looks like a *gcomet*,|and it climbs and climbs.
And not one dot|is on the ground.
Computers have tried|every even number|up to four billion billion,|and it has worked|every single time.
It’s called a *vconjecture*,|and that’s a guess|with very good manners."""
