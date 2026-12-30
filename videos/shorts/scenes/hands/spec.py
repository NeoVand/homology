import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('3'); FILM='3'; MUSIC=430; TAIL=3
PARTS=[('new','hands-24',0,22,1.0),F('seven people meet','many handshakes is that',1.1),F('everyone shakes six','twenty one',1.0),F('we can check it','of them is twenty one',1.0),('new','hands-24',23,-1,.8),F('one plus a hundred','five thousand and fifty',0,510)]
NUM={'1':'one','2':'two','3':'three','6':'six','100':'a hundred','42':'forty two','21':'twenty one','101':'a hundred and one','99':'ninety nine','10,100':'ten thousand one hundred','5,050':'five thousand and fifty'}
CAPS="""How do you add up|all the numbers|from *g1 to 100*|in a few seconds?|You count too much|on purpose.
Seven people meet,|and everybody shakes hands|with everybody else,|once.|How many handshakes is that?
Everyone shakes six hands,|and there are seven people.|That’s 42.|But every handshake|has two ends,|and we’ve counted it at both.|So it’s half of that.|*g21*.
We can check it, too.|Let them come in|one at a time.|The second one shakes one hand,|the third one, two,|and the last one, six.|1 plus 2 plus 3,|up to 6.|It’s a *gstaircase*.|And two of the same staircase|make a rectangle,|six by seven.|So one of them is *g21*.
And now all the numbers|from *g1 to 100*.
1 plus 100 is 101.|2 plus 99|is 101.|And so it goes on,|all the way.|Two staircases again.|A hundred columns,|and every one of them|is 101 high.|That’s 10,100,|and half of it is|*g5,050*."""
