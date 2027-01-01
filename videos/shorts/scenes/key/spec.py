import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('8'); FILM='8'; MUSIC=1570; TAIL=3
PARTS=[('new','key-24',0,-1,.9),F('for every lock there','opens every lock',.9),F('and what has changed','lock you like',.9),F('that\'s so important','1935',0)]
NUM={'1897': '1897', '1935': '1935'}
CAPS="""Two sentences|with the same words.|In the first town,|you’d like to live.|And from the second one,|you’d *gmove away*.
*gFor every lock*,|there exists a key|that opens it.|And now I’ll just|change the order.|*vThere exists a key*|that opens every lock.
And what has changed|is only *gwho goes first*.|In the first sentence,|you show me a lock,|and then|I look for the key.|In the second one,|I have to choose|my key first,|and then you can come|with any lock you like.
That’s so important|that both words|have a symbol|of their own.|*gFor every*,|it’s an A|that stands on its head.|And for, *tthere exists*|at least one,|it’s an E|that looks the other way.|Giuseppe Peano|invented that symbol,|in 1897.|The A had to wait|until 1935."""
