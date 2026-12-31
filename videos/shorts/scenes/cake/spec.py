import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('7'); FILM='7'; MUSIC=705; TAIL=3
PARTS=[('new','cake-24',0,-1,.9),F('with one candle','so why do they',.9) if 0 else F('with one candle','it doubles every time',.8),F('then with six candles','thirty one',.8,733),F('and you haven\'t missed one','same as always',1.0),F('but why','the proof is for',.7,812),F('every cut adds one piece','adds one more',.9),F('now the knife starts','for every crossing',.9),F('one plus fifteen plus','thirty one',0,809)]
NUM={'31': 'thirty one', '32': 'thirty two'}
CAPS="""One, two, four, eight, sixteen.|What comes *gnext*?|Put candles on a cake,|cut from every one|to every other one,|and count the pieces.
With one candle,|there’s nothing to cut,|so it’s *gone* piece.|With two candles, it’s *gtwo*.|With three, it’s *gfour*.|With four candles, it’s *geight*.|And with five,|you can count them,|it’s *gsixteen*.|Hang on, I can see that.|One, two, four, eight, sixteen.|It doubles every time.
Then with six candles,|it’s *r32*.|Count them.|*g31*.
And you haven’t missed one.|It never was a doubling.|It only looked like one,|five times in a row.|*g“Always, so far”*|isn’t the same as “always”.
But why?|That’s what the proof is for.
Every cut adds one piece,|and every crossing|adds one more.
Now the knife|starts at a candle.|Whenever it runs|into an earlier cut,|it has just divided|one piece into two.|And when it arrives at the edge,|it has divided one more.|So it’s true.|One new piece for the *gcut*,|and one for every *tcrossing*.
One, plus fifteen,|plus fifteen.|*g31*."""
