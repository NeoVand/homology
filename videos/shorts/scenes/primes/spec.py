import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('3'); FILM='3'; MUSIC=104; TAIL=3
PARTS=[('new','primes-24',0,12,.9),F('walk around it in steps','every day',1.0,106),F('you will',"you're home",.8),F("with steps of two it's",'four or five',.9),F('then try a clock','twelve again',.9),F('the other nine hours','get a visit',1.0),F('four goes into twelve','seven itself',.9),('new','primes-24',13,-1,0)]
NUM={'12':'twelve','4':'four','8':'eight','7':'seven'}
CAPS="""A week has *gseven days*,|and that’s a very special number.|Here’s why.
Walk around it|in steps of three.|Tuesday, Friday,|Monday, Thursday.|Will you ever get to see|every day?
You will. All seven,|and then you’re home.|With steps of two,|it’s the same,|and with four, or five.
Then try a clock,|with steps of four.|12, 4, 8,|and 12 again.|The *rother nine hours*|never get a visit.
4 goes into 12.|But nothing goes into 7,|except for one,|and 7 itself.
So on a week,|every step takes you|everywhere.|That’s what|a *gprime number* can do."""
