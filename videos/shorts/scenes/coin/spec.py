import sys; sys.path.insert(0,'kit')
from cut import cutter
F=cutter('6'); FILM='6'; MUSIC=1036; TAIL=3
PARTS=[('new','coin-24',0,-1,1.0),F('these two coins are','on the way',1.0,1040),F('both rims are equally','say once',.9),F('then keep an eye','turned twice',1.0),F('one turn because it','be missing',1.0),F('in 1982 a question','scored again',.9),F('the right answer is','one for going around',0)]
NUM={'300,000':'three hundred thousand','4':'four'}
CAPS="""This exam question|had five answers|to choose from.|*rAll five were wrong.*
These two coins|are exactly the same size.|One of them|stays where it is,|and the other one|rolls around it|until it’s back|where it started.|*gHow often does it turn*|on the way?
Both rims are equally long,|so I’d say once.
Then keep an eye on the arrow.|Halfway around,|it’s already pointing up again.|So by the end,|it has turned *gtwice*.
One turn,|because it rolls along a rim|that’s as long as its own.|And one more,|because that rim|goes around once.|On a straight road,|the second one|would be missing.
In 1982, a question like that|was in the SAT,|the exam for American colleges,|with one coin|that’s three times as wide|as the other.|There were five answers|to choose from,|and all five of them|were wrong.|Three students wrote in,|and 300,000 exams|had to be scored again.
The right answer is *g4*.|Three turns for the way,|and one for going around."""
